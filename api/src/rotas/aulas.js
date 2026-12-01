import { Router } from 'express'
import { db } from '../db/conexao.js'
import { agora } from '../horario.js'
import { ErroApp } from '../middlewares/erros.js'
import { exigeLogin, exigePerfil } from '../middlewares/auth.js'
import { validarAula } from '../validacao.js'
import { reservar } from '../regras/reservas.js'

export const rotasAulas = Router()

const LISTA = `
  SELECT a.id, a.nome, a.data_hora, a.vagas, a.professor_id, u.nome AS professor,
    (SELECT COUNT(*) FROM reservas r WHERE r.aula_id = a.id AND r.status = 'confirmada') AS confirmadas,
    (SELECT COUNT(*) FROM reservas r WHERE r.aula_id = a.id AND r.status = 'espera') AS na_espera
  FROM aulas a LEFT JOIN usuarios u ON u.id = a.professor_id`

// Listar (público): próximas aulas
rotasAulas.get('/', async (req, res) => {
  const [aulas] = await db.query(`${LISTA} WHERE a.data_hora >= ? ORDER BY a.data_hora`, [agora()])
  res.json(aulas)
})

rotasAulas.get('/:id', async (req, res) => {
  const [[aula]] = await db.query(`${LISTA} WHERE a.id = ?`, [req.params.id])
  if (!aula) throw new ErroApp(404, 'Aula não encontrada.')
  res.json(aula)
})

// Criar, editar e excluir: professor ou administrador
rotasAulas.post('/', exigeLogin, exigePerfil('professor', 'admin'), async (req, res) => {
  validarAula(req.body)
  const { nome, data_hora, vagas } = req.body
  const professorId = req.usuario.perfil === 'professor' ? req.usuario.id : (req.body.professor_id || null)
  const [r] = await db.query('INSERT INTO aulas (nome, data_hora, professor_id, vagas) VALUES (?, ?, ?, ?)',
    [nome.trim(), data_hora.replace('T', ' '), professorId, Number(vagas)])
  res.status(201).json({ id: r.insertId })
})

rotasAulas.put('/:id', exigeLogin, exigePerfil('professor', 'admin'), async (req, res) => {
  validarAula(req.body)
  const { nome, data_hora, vagas, professor_id } = req.body
  const [r] = await db.query('UPDATE aulas SET nome = ?, data_hora = ?, vagas = ?, professor_id = ? WHERE id = ?',
    [nome.trim(), data_hora.replace('T', ' '), Number(vagas), professor_id || null, req.params.id])
  if (!r.affectedRows) throw new ErroApp(404, 'Aula não encontrada.')
  res.json({ atualizada: true })
})

rotasAulas.delete('/:id', exigeLogin, exigePerfil('professor', 'admin'), async (req, res) => {
  const [r] = await db.query('DELETE FROM aulas WHERE id = ?', [req.params.id])
  if (!r.affectedRows) throw new ErroApp(404, 'Aula não encontrada.')
  res.status(204).end()
})

// Reservar: qualquer pessoa logada
rotasAulas.post('/:id/reservar', exigeLogin, async (req, res) => {
  const resultado = await reservar(Number(req.params.id), req.usuario.id)
  res.status(201).json(resultado)
})
