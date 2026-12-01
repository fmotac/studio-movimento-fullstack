import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db } from '../db/conexao.js'
import { ErroApp } from '../middlewares/erros.js'
import { exigeLogin, exigePerfil } from '../middlewares/auth.js'
import { validarUsuario } from '../validacao.js'

// CRUD de pessoas: só o administrador
export const rotasAlunos = Router()
rotasAlunos.use(exigeLogin, exigePerfil('admin'))

rotasAlunos.get('/', async (req, res) => {
  const [lista] = await db.query('SELECT id, nome, email, perfil, criado_em FROM usuarios ORDER BY nome')
  res.json(lista)
})

rotasAlunos.post('/', async (req, res) => {
  validarUsuario(req.body)
  const { nome, email, senha, perfil = 'aluno' } = req.body
  const hash = await bcrypt.hash(senha, 10)
  const [r] = await db.query('INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES (?, ?, ?, ?)', [nome.trim(), email.toLowerCase(), hash, perfil])
  res.status(201).json({ id: r.insertId })
})

rotasAlunos.put('/:id', async (req, res) => {
  validarUsuario(req.body, { senhaObrigatoria: false })
  const { nome, email, perfil = 'aluno', senha } = req.body
  const [r] = await db.query('UPDATE usuarios SET nome = ?, email = ?, perfil = ? WHERE id = ?', [nome.trim(), email.toLowerCase(), perfil, req.params.id])
  if (!r.affectedRows) throw new ErroApp(404, 'Pessoa não encontrada.')
  if (senha) await db.query('UPDATE usuarios SET senha_hash = ? WHERE id = ?', [await bcrypt.hash(senha, 10), req.params.id])
  res.json({ atualizado: true })
})

rotasAlunos.delete('/:id', async (req, res) => {
  if (Number(req.params.id) === req.usuario.id) throw new ErroApp(400, 'Você não pode excluir a própria conta.')
  const [r] = await db.query('DELETE FROM usuarios WHERE id = ?', [req.params.id])
  if (!r.affectedRows) throw new ErroApp(404, 'Pessoa não encontrada.')
  res.status(204).end()
})
