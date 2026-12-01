import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexto/AuthContext'

// Só mostra a página para quem está logado (e com o perfil certo, se informado)
export default function RotaProtegida({ perfis, children }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/entrar" replace />
  if (perfis && !perfis.includes(usuario.perfil)) return <Navigate to="/" replace />
  return children
}
