import { ErroApp } from './middlewares/erros.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PERFIS = ['aluno', 'professor', 'admin']

export function validarUsuario({ nome, email, senha, perfil }, { senhaObrigatoria = true } = {}) {
  if (!nome || nome.trim().length < 3) throw new ErroApp(400, 'Informe o nome com pelo menos 3 letras.')
  if (!email || !EMAIL.test(email)) throw new ErroApp(400, 'Informe um e-mail válido.')
  if ((senhaObrigatoria || senha) && (!senha || senha.length < 6)) throw new ErroApp(400, 'A senha precisa ter pelo menos 6 caracteres.')
  if (perfil && !PERFIS.includes(perfil)) throw new ErroApp(400, 'Perfil inválido.')
}

export function validarAula({ nome, data_hora, vagas }) {
  if (!nome || nome.trim().length < 3) throw new ErroApp(400, 'Informe o nome da aula.')
  if (!data_hora || Number.isNaN(Date.parse(data_hora))) throw new ErroApp(400, 'Informe a data e a hora da aula.')
  if (!Number.isInteger(Number(vagas)) || Number(vagas) < 1) throw new ErroApp(400, 'As vagas precisam ser um número maior que zero.')
}
