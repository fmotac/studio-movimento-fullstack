import { Router } from 'express'
import { db } from '../db/conexao.js'
import { agora } from '../horario.js'
import { exigeLogin } from '../middlewares/auth.js'
import { cancelar } from '../regras/reservas.js'

export const rotasReservas = Router()
rotasReservas.use(exigeLogin)

// Minhas reservas
rotasReservas.get('/minhas', async (req, res) => {
  const [lista] = await db.query(
    `SELECT r.id, r.status, a.id AS aula_id, a.nome, a.data_hora, u.nome AS professor
     FROM reservas r JOIN aulas a ON a.id = r.aula_id LEFT JOIN usuarios u ON u.id = a.professor_id
     WHERE r.usuario_id = ? AND a.data_hora >= ? ORDER BY a.data_hora`, [req.usuario.id, agora()])
  res.json(lista)
})

rotasReservas.delete('/:id', async (req, res) => {
  res.json(await cancelar(Number(req.params.id), req.usuario))
})
