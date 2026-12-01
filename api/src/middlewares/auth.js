import jwt from 'jsonwebtoken'
import { config } from '../config.js'

// Confere o token enviado no cabeçalho Authorization: Bearer <token>
export function exigeLogin(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ')
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ erro: 'Faça login para continuar.' })
  try {
    req.usuario = jwt.verify(token, config.jwtSegredo)
    next()
  } catch {
    res.status(401).json({ erro: 'Sessão expirada. Entre de novo.' })
  }
}

// Libera a rota só para os perfis informados
export function exigePerfil(...perfis) {
  return (req, res, next) => {
    if (!perfis.includes(req.usuario.perfil)) return res.status(403).json({ erro: 'Você não tem permissão para isso.' })
    next()
  }
}
