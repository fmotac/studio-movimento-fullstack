import { createContext, useContext, useState } from 'react'
import { api } from '../servicos/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('usuario')
    return salvo ? JSON.parse(salvo) : null
  })

  function guardar({ usuario, token }) {
    localStorage.setItem('token', token)
    localStorage.setItem('usuario', JSON.stringify(usuario))
    setUsuario(usuario)
  }

  const entrar = async (email, senha) => guardar(await api('/auth/login', { metodo: 'POST', corpo: { email, senha } }))
  const cadastrar = async (dados) => guardar(await api('/auth/cadastro', { metodo: 'POST', corpo: dados }))
  function sair() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  return <AuthContext.Provider value={{ usuario, entrar, cadastrar, sair }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
