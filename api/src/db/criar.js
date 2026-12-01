// Cria as tabelas e coloca dados de teste: npm run db:criar
import fs from 'node:fs'
import bcrypt from 'bcryptjs'
import mysql from 'mysql2/promise'
import { config } from '../config.js'

const conexao = await mysql.createConnection({ ...config.db, multipleStatements: true })
const sql = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')
await conexao.query('DROP TABLE IF EXISTS reservas, aulas, usuarios')
await conexao.query(sql)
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
  await conexao.query('INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES (?, ?, ?, ?)', [nome, email, senha, perfil])
}
console.log(`✔ ${pessoas.length} usuários de teste (senha: studio123)`)

// Aulas nos próximos dias, sempre a partir de amanhã
const aulas = [
  ['Funcional', 1, '07:00', 2, 8],
  ['Pilates', 1, '12:00', 3, 4],
  ['Spinning', 2, '19:00', 2, 10],
  ['Yoga', 2, '20:00', 3, 12],
  ['Funcional', 3, '18:00', 2, 8],
  ['Pilates', 4, '09:00', 3, 1],
]
for (const [nome, dias, hora, professor, vagas] of aulas) {
  await conexao.query(
    `INSERT INTO aulas (nome, data_hora, professor_id, vagas)
     VALUES (?, TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL ? DAY), ?), ?, ?)`,
    [nome, dias, hora, professor, vagas],
  )
}
console.log(`✔ ${aulas.length} aulas de teste`)
await conexao.end()
