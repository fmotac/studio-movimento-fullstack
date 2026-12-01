import { useState } from 'react'
import { api, formatarData } from '../../servicos/api'
import { useBuscar } from '../../servicos/useBuscar'
import { Carregando, MensagemErro } from '../../componentes/Estados'

const VAZIO = { id: null, nome: '', data_hora: '', vagas: 8 }

export default function GerenciarAulas() {
  const [form, setForm] = useState(VAZIO)
  const [aviso, setAviso] = useState('')

  const { dados: aulas, erro, carregando, recarregar } = useBuscar('/aulas')

  async function salvar(e) {
    e.preventDefault()
    setAviso('')
    try {
      if (form.id) await api(`/aulas/${form.id}`, { metodo: 'PUT', corpo: form })
      else await api('/aulas', { metodo: 'POST', corpo: form })
      setAviso(form.id ? 'Aula atualizada.' : 'Aula criada.')
      setForm(VAZIO)
      recarregar()
    } catch (e) {
      setAviso(e.message)
    }
  }

  async function excluir(a) {
    if (!confirm(`Excluir ${a.nome}? As reservas dela também serão apagadas.`)) return
    await api(`/aulas/${a.id}`, { metodo: 'DELETE' })
    recarregar()
  }

  return (
    <section>
      <div className="cabecalho-pagina"><h1>Gerenciar aulas</h1><p>Crie, edite e exclua as aulas da grade.</p></div>
      <form className="formulario cartao em-linha" onSubmit={salvar}>
        <label>Aula<input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex.: Funcional" required /></label>
        <label>Data e hora<input type="datetime-local" value={form.data_hora} onChange={(e) => setForm({ ...form, data_hora: e.target.value })} required /></label>
        <label>Vagas<input type="number" min="1" value={form.vagas} onChange={(e) => setForm({ ...form, vagas: e.target.value })} required /></label>
        <div className="acoes">
          <button className="botao">{form.id ? 'Salvar alterações' : 'Criar aula'}</button>
          {form.id && <button type="button" className="botao secundario" onClick={() => setForm(VAZIO)}>Cancelar</button>}
        </div>
      </form>
      {aviso && <p className="aviso" role="status">{aviso}</p>}
      {erro && <MensagemErro mensagem={erro} aoTentarDeNovo={recarregar} />}
      {carregando && <Carregando />}
      {aulas && (
        <table className="tabela">
          <thead><tr><th>Aula</th><th>Quando</th><th>Ocupação</th><th></th></tr></thead>
          <tbody>
            {aulas.map((a) => (
              <tr key={a.id}>
                <td><strong>{a.nome}</strong><br /><small>Prof. {a.professor || '—'}</small></td>
                <td>{formatarData(a.data_hora)}</td>
                <td>{a.confirmadas}/{a.vagas}{a.na_espera > 0 && ` (+${a.na_espera})`}</td>
                <td className="acoes">
                  <button className="botao pequeno secundario" onClick={() => setForm({ id: a.id, nome: a.nome, data_hora: a.data_hora.slice(0, 16).replace(' ', 'T'), vagas: a.vagas, professor_id: a.professor_id })}>Editar</button>
                  <button className="botao pequeno perigo" onClick={() => excluir(a)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
