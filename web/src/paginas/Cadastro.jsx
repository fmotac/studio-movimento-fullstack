import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexto/AuthContext'

export default function Cadastro() {
  const { cadastrar } = useAuth()
  const navegar = useNavigate()
  const [dados, setDados] = useState({ nome: '', email: '', senha: '' })
  const [erro, setErro] = useState('')
  const mudar = (campo) => (e) => setDados({ ...dados, [campo]: e.target.value })

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    try {
      await cadastrar(dados)
      navegar('/')
    } catch (e) {
      setErro(e.message)
    }
  }

  return (
    <form className="formulario cartao" onSubmit={enviar}>
      <h1>Criar conta</h1>
      <label>Nome<input value={dados.nome} onChange={mudar('nome')} required /></label>
      <label>E-mail<input type="email" value={dados.email} onChange={mudar('email')} required /></label>
      <label>Senha<input type="password" value={dados.senha} onChange={mudar('senha')} minLength={6} required /></label>
      {erro && <p className="erro-campo" role="alert">{erro}</p>}
      <button className="botao">Criar conta</button>
      <p className="nota">Já tem conta? <Link to="/entrar">Entrar</Link></p>
    </form>
  )
}
