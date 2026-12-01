import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexto/AuthContext'
import Layout from './componentes/Layout'
import RotaProtegida from './componentes/RotaProtegida'
import Aulas from './paginas/Aulas'
import Entrar from './paginas/Entrar'
import Cadastro from './paginas/Cadastro'
import MinhasReservas from './paginas/MinhasReservas'
import GerenciarAulas from './paginas/admin/GerenciarAulas'
import GerenciarAlunos from './paginas/admin/GerenciarAlunos'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Aulas />} />
            <Route path="/entrar" element={<Entrar />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/minhas-reservas" element={<RotaProtegida><MinhasReservas /></RotaProtegida>} />
            <Route path="/admin/aulas" element={<RotaProtegida perfis={['professor', 'admin']}><GerenciarAulas /></RotaProtegida>} />
            <Route path="/admin/alunos" element={<RotaProtegida perfis={['admin']}><GerenciarAlunos /></RotaProtegida>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
