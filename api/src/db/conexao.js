// Uma só "porta" para o banco: o resto da API não sabe se é MySQL ou PostgreSQL.
// Toda consulta usa ? nos valores e devolve [linhas] ou [{ insertId, affectedRows }].
import { config } from '../config.js'

export let db

if (config.dbCliente === 'postgres') {
  const { default: pg } = await import('pg')
  pg.types.setTypeParser(1114, (texto) => texto.slice(0, 19)) // data e hora como texto, igual ao MySQL
  pg.types.setTypeParser(20, Number) // COUNT(*) como número

  const local = /localhost|127\.0\.0\.1/.test(config.databaseUrl || '')
  const pool = new pg.Pool({
    connectionString: config.databaseUrl,
    // Supabase exige conexão criptografada (SSL); no seu computador não precisa
    ssl: local ? false : { rejectUnauthorized: false },
    max: 10,
  })
  // As aulas são gravadas no horário de Brasília
  pool.on('connect', (cliente) => cliente.query("SET TIME ZONE 'America/Sao_Paulo'"))

  const numerar = (sql) => { let i = 0; return sql.replace(/\?/g, () => `$${++i}`) }
  async function rodar(cliente, sql, valores = []) {
    let texto = numerar(sql)
    if (/^\s*insert/i.test(texto) && !/returning/i.test(texto)) texto += ' RETURNING id'
    const r = await cliente.query(texto, valores)
    if (r.command === 'SELECT') return [r.rows]
    return [{ insertId: r.rows?.[0]?.id, affectedRows: r.rowCount }]
  }

  db = {
    query: (sql, valores) => rodar(pool, sql, valores),
    async getConnection() {
      const c = await pool.connect()
      return {
        query: (sql, valores) => rodar(c, sql, valores),
        beginTransaction: () => c.query('BEGIN'),
        commit: () => c.query('COMMIT'),
        rollback: () => c.query('ROLLBACK'),
        release: () => c.release(),
      }
    },
    end: () => pool.end(),
  }
} else {
  const { default: mysql } = await import('mysql2/promise')
  db = mysql.createPool({ ...config.db, waitForConnections: true, connectionLimit: 10, dateStrings: true })
}
