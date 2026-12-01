// Cria as tabelas e coloca dados de teste: npm run db:criar
// Funciona no MySQL e no PostgreSQL (Supabase), conforme DB_CLIENTE no .env
import fs from 'node:fs'
import bcrypt from 'bcryptjs'
import { config } from '../config.js'
import { db } from './conexao.js'

const arquivo = config.dbCliente === 'postgres' ? 'schema-postgres.sql' : 'schema.sql'
const sql = fs.readFileSync(new URL(`./${arquivo}`, import.meta.url), 'utf8')
await db.query('DROP TABLE IF EXISTS reservas, aulas, usuarios')
for (const comando of sql.split(';').map((c) => c.replace(/--.*$/gm, '').trim()).filter(Boolean)) {
  await db.query(comando)
}
console.log('✔ Tabelas criadas: usuarios, aulas, reservas')

const senha = await bcrypt.hash('studio123', 10)
const pessoas = [
  ['Marina Costa', 'admin@studio.com', 'admin'],
  ['Diego Ramos', 'diego@studio.com', 'professor'],
  ['Ana Lima', 'ana@studio.com', 'professor'],
  ['Lucas Souza', 'lucas@email.com', 'aluno'],
  ['Bia Torres', 'bia@email.com', 'aluno'],
]
for (const [nome, email, perfil] of pessoas) {
  await db.query('INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES (?, ?, ?, ?)', [nome, email, senha, perfil])
}
console.log(`✔ ${pessoas.length} usuários de teste (senha: studio123)`)

// Aulas nos próximos dias, sempre a partir de amanhã (horário de Brasília)
function daquiA(dias, hora) {
  const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })
  const d = new Date(`${hoje}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return `${d.toISOString().slice(0, 10)} ${hora}:00`
}
const aulas = [
  ['Funcional', 1, '07:00', 2, 8],
  ['Pilates', 1, '12:00', 3, 4],
  ['Spinning', 2, '19:00', 2, 10],
  ['Yoga', 2, '20:00', 3, 12],
  ['Funcional', 3, '18:00', 2, 8],
  ['Pilates', 4, '09:00', 3, 1],
]
for (const [nome, dias, hora, professor, vagas] of aulas) {
  await db.query('INSERT INTO aulas (nome, data_hora, professor_id, vagas) VALUES (?, ?, ?, ?)', [nome, daquiA(dias, hora), professor, vagas])
}
console.log(`✔ ${aulas.length} aulas de teste`)
await db.end()
