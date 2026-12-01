import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../servicos/api'
import { useBuscar } from '../servicos/useBuscar'
import { useAuth } from '../contexto/AuthContext'
import CardAula from '../componentes/CardAula'
import { Carregando, MensagemErro } from '../componentes/Estados'

export default function Aulas() {
  const { dados: aulas, carregando, erro, recarregar } = useBuscar('/aulas')
  const [aviso, setAviso] = useState('')
  const { usuario } = useAuth()
  const navegar = useNavigate()

  async function reservar(aula) {
    if (!usuario) return navegar('/entrar')
    setAviso('')
    try {
      const r = await api(`/aulas/${aula.id}/reservar`, { metodo: 'POST' })
      setAviso(r.status === 'confirmada'
        ? `Reserva confirmada em ${aula.nome}! Até lá.`
        : `Turma cheia: você é o ${r.posicao}º da lista de espera de ${aula.nome}.`)
      recarregar()
    } catch (e) {
      setAviso(e.message)
    }
  }

  return (
    <section>
      <div className="cabecalho-pagina">
        <h1>Aulas da semana</h1>
        <p>Escolha uma aula e garanta a sua vaga.</p>
      </div>
      {aviso && <p className="aviso" role="status">{aviso}</p>}
      {carregando && <Carregando texto="Buscando as aulas…" />}
      {erro && <MensagemErro mensagem={erro} aoTentarDeNovo={recarregar} />}
      {!carregando && aulas && (
        <div className="grade">
          {aulas.map((a) => (
            <CardAula key={a.id} aula={a} acao={
              <button className="botao" onClick={() => reservar(a)}>
                {a.vagas - a.confirmadas > 0 ? 'Reservar' : 'Entrar na espera'}
              </button>
            } />
          ))}
        </div>
      )}
    </section>
  )
}
