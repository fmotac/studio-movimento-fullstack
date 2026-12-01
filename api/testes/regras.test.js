import { test } from 'node:test'
import assert from 'node:assert/strict'
process.env.JWT_SEGREDO ||= 'teste'
const { decidirStatus, podeCancelar } = await import('../src/regras/reservas.js')

test('com vaga sobrando, a reserva é confirmada', () => {
  assert.equal(decidirStatus(3, 8), 'confirmada')
})

test('com a turma cheia, vai para a lista de espera', () => {
  assert.equal(decidirStatus(8, 8), 'espera')
})

test('cancelar 3 horas antes é permitido', () => {
  const agora = new Date('2026-12-02T07:00:00')
  assert.equal(podeCancelar('2026-12-02 10:00:00', agora), true)
})

test('cancelar 1 hora antes é bloqueado', () => {
  const agora = new Date('2026-12-02T09:00:00')
  assert.equal(podeCancelar('2026-12-02 10:00:00', agora), false)
})
