import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from '../db/conexao.js'
import { config } from '../config.js'
import { ErroApp } from '../middlewares/erros.js'
import { exigeLogin } from '../middlewares/auth.js'
import { validarUsuario } from '../validacao.js'

export const rotasAuth = Router()

function gerarToken(u) {
  return jwt.sign({ id: u.id, nome: u.nome, perfil: u.perfil }, config.jwtSegredo, { expiresIn: '8h' })
}

// Cadastro público: sempre entra como aluno
rotasAuth.post('/cadastro', async (req, res) => {
  const { nome, email, senha } = req.body
  validarUsuario({ nome, email, senha })
  const hash = await bcrypt.hash(senha, 10)
  const [r] = await db.query('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)', [nome.trim(), email.toLowerCase(), hash])
  const usuario = { id: r.insertId, nome: nome.trim(), email: email.toLowerCase(), perfil: 'aluno' }
  res.status(201).json({ usuario, token: gerarToken(usuario) })
})

rotasAuth.post('/login', async (req, res) => {
  const { email, senha } = req.body
  const [[u]] = await db.query('SELECT * FROM usuarios WHERE email = ?', [String(email || '').toLowerCase()])
  // Mesma mensagem para e-mail ou senha errados: não entrega quais e-mails existem
  if (!u || !(await bcrypt.compare(String(senha || ''), u.senha_hash))) throw new ErroApp(401, 'E-mail ou senha incorretos.')
  const usuario = { id: u.id, nome: u.nome, email: u.email, perfil: u.perfil }
  res.json({ usuario, token: gerarToken(usuario) })
})

rotasAuth.get('/eu', exigeLogin, (req, res) => res.json({ usuario: req.usuario }))
