import { useState } from 'react'
import { api, formatarData } from '../servicos/api'
import { useBuscar } from '../servicos/useBuscar'
import { Carregando, MensagemErro } from '../componentes/Estados'

export default function MinhasReservas() {
  const { dados: lista, erro, carregando, recarregar } = useBuscar('/reservas/minhas')
  const [aviso, setAviso] = useState('')

  async function cancelar(r) {
    if (!confirm(`Cancelar a reserva de ${r.nome}?`)) return
    try {
      await api(`/reservas/${r.id}`, { metodo: 'DELETE' })
      setAviso('Reserva cancelada.')
      recarregar()
    } catch (e) {
      setAviso(e.message)
    }
  }

  return (
    <section>
      <div className="cabecalho-pagina"><h1>Minhas reservas</h1><p>Cancelamentos até 2 horas antes da aula.</p></div>
      {aviso && <p className="aviso" role="status">{aviso}</p>}
      {erro && <MensagemErro mensagem={erro} aoTentarDeNovo={recarregar} />}
      {carregando && <Carregando />}
      {lista?.length === 0 && <p className="vazio">Você ainda não tem reservas. Que tal escolher uma aula?</p>}
      <ul className="lista-reservas">
        {lista?.map((r) => (
          <li key={r.id} className="cartao linha">
            <div>
              <strong>{r.nome}</strong>
              <span>{formatarData(r.data_hora)} · Prof. {r.professor || 'a definir'}</span>
            </div>
            <span className={r.status === 'confirmada' ? 'selo' : 'selo espera'}>{r.status === 'confirmada' ? 'Confirmada' : 'Na espera'}</span>
            <button className="botao secundario" onClick={() => cancelar(r)}>Cancelar</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
