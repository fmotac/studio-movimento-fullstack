import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexto/AuthContext'

export default function Entrar() {
  const { entrar } = useAuth()
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await entrar(email, senha)
      navegar('/')
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="formulario cartao" onSubmit={enviar}>
      <h1>Entrar</h1>
      <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label>Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required /></label>
      {erro && <p className="erro-campo" role="alert">{erro}</p>}
      <button className="botao" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      <p className="nota">Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
    </form>
  )
}
