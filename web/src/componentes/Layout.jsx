import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexto/AuthContext'

export default function Layout() {
  const { usuario, sair } = useAuth()
  const [aberto, setAberto] = useState(false)
  const navegar = useNavigate()
  const fechar = () => setAberto(false)

  return (
    <>
      <header className="topo">
        <div className="topo-faixa">
          <NavLink to="/" className="marca" onClick={fechar}>Studio <span>Movimento</span></NavLink>
          <button className="botao-menu" aria-label="Abrir menu" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>☰</button>
          <nav className={aberto ? 'menu aberto' : 'menu'} onClick={fechar}>
            <NavLink to="/" end>Aulas</NavLink>
            {usuario && <NavLink to="/minhas-reservas">Minhas reservas</NavLink>}
            {usuario && usuario.perfil !== 'aluno' && <NavLink to="/admin/aulas">Gerenciar aulas</NavLink>}
            {usuario?.perfil === 'admin' && <NavLink to="/admin/alunos">Pessoas</NavLink>}
            {usuario ? (
              <button className="link-sair" onClick={() => { sair(); navegar('/') }}>Sair ({usuario.nome.split(' ')[0]})</button>
            ) : (
              <NavLink to="/entrar" className="destaque">Entrar</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="conteudo"><Outlet /></main>
      <footer className="rodape">Studio Movimento · Rua das Palmeiras, 120 · (11) 90000-0000</footer>
    </>
  )
}
