// Testa a API de verdade, num banco separado (studio_teste)
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import request from 'supertest'

// Banco separado para os testes
if (process.env.DB_CLIENTE === 'postgres') process.env.DATABASE_URL = process.env.DATABASE_URL_TESTE
else process.env.DB_NOME = 'studio_teste'
execSync('node src/db/criar.js', { env: process.env })
const { app } = await import('../src/app.js')
const { db } = await import('../src/db/conexao.js')

const entrar = async (email) => (await request(app).post('/api/auth/login').send({ email, senha: 'studio123' })).body.token
let admin, lucas, bia
before(async () => {
  admin = await entrar('admin@studio.com')
  lucas = await entrar('lucas@email.com')
  bia = await entrar('bia@email.com')
})
after(() => db.end())

test('login com senha errada é recusado', async () => {
  const r = await request(app).post('/api/auth/login').send({ email: 'lucas@email.com', senha: 'errada' })
  assert.equal(r.status, 401)
})

test('aluno não cria aula (403)', async () => {
  const r = await request(app).post('/api/aulas').set('Authorization', `Bearer ${lucas}`).send({ nome: 'Zumba', data_hora: '2030-01-01T10:00', vagas: 5 })
  assert.equal(r.status, 403)
})

test('aula com 1 vaga: o segundo aluno vai para a espera e sobe quando o primeiro cancela', async () => {
  const nova = await request(app).post('/api/aulas').set('Authorization', `Bearer ${admin}`).send({ nome: 'Pilates teste', data_hora: '2030-01-01T10:00', vagas: 1 })
  assert.equal(nova.status, 201)
  const id = nova.body.id
  const r1 = await request(app).post(`/api/aulas/${id}/reservar`).set('Authorization', `Bearer ${lucas}`)
  const r2 = await request(app).post(`/api/aulas/${id}/reservar`).set('Authorization', `Bearer ${bia}`)
  assert.equal(r1.body.status, 'confirmada')
  assert.equal(r2.body.status, 'espera')
  assert.equal(r2.body.posicao, 1)
  const repetida = await request(app).post(`/api/aulas/${id}/reservar`).set('Authorization', `Bearer ${lucas}`)
  assert.equal(repetida.status, 409)

  const c = await request(app).delete(`/api/reservas/${r1.body.id}`).set('Authorization', `Bearer ${lucas}`)
  assert.equal(c.status, 200)
  const minhas = await request(app).get('/api/reservas/minhas').set('Authorization', `Bearer ${bia}`)
  assert.equal(minhas.body.find((m) => m.aula_id === id).status, 'confirmada')
})

test('cancelamento em cima da hora é bloqueado', async () => {
  const daqui1h = new Date(Date.now() + 60 * 60 * 1000)
  const p = (n) => String(n).padStart(2, '0')
  const dh = `${daqui1h.getFullYear()}-${p(daqui1h.getMonth() + 1)}-${p(daqui1h.getDate())}T${p(daqui1h.getHours())}:${p(daqui1h.getMinutes())}`
  const nova = await request(app).post('/api/aulas').set('Authorization', `Bearer ${admin}`).send({ nome: 'Yoga relâmpago', data_hora: dh, vagas: 5 })
  const r = await request(app).post(`/api/aulas/${nova.body.id}/reservar`).set('Authorization', `Bearer ${lucas}`)
  const c = await request(app).delete(`/api/reservas/${r.body.id}`).set('Authorization', `Bearer ${lucas}`)
  assert.equal(c.status, 400)
  assert.match(c.body.erro, /2 horas/)
})

test('admin faz o CRUD de alunos', async () => {
  const novo = await request(app).post('/api/alunos').set('Authorization', `Bearer ${admin}`).send({ nome: 'Carla Dias', email: 'carla@email.com', senha: 'segredo1' })
  assert.equal(novo.status, 201)
  const ed = await request(app).put(`/api/alunos/${novo.body.id}`).set('Authorization', `Bearer ${admin}`).send({ nome: 'Carla Dias Silva', email: 'carla@email.com', perfil: 'aluno' })
  assert.equal(ed.status, 200)
  const del = await request(app).delete(`/api/alunos/${novo.body.id}`).set('Authorization', `Bearer ${admin}`)
  assert.equal(del.status, 204)
})

test('dados inválidos recebem mensagem clara', async () => {
  const r = await request(app).post('/api/auth/cadastro').send({ nome: 'Jo', email: 'x', senha: '1' })
  assert.equal(r.status, 400)
  assert.ok(r.body.erro)
})
