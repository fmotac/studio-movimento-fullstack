import { useState } from 'react'
import { api } from '../../servicos/api'
import { useBuscar } from '../../servicos/useBuscar'
import { Carregando, MensagemErro } from '../../componentes/Estados'

const VAZIO = { id: null, nome: '', email: '', senha: '', perfil: 'aluno' }
const NOMES = { aluno: 'Aluno', professor: 'Professor', admin: 'Administrador' }

export default function GerenciarAlunos() {
  const [form, setForm] = useState(VAZIO)
  const [aviso, setAviso] = useState('')
  const mudar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  const { dados: pessoas, erro, carregando, recarregar } = useBuscar('/alunos')

  async function salvar(e) {
    e.preventDefault()
    setAviso('')
    try {
      if (form.id) await api(`/alunos/${form.id}`, { metodo: 'PUT', corpo: form })
      else await api('/alunos', { metodo: 'POST', corpo: form })
      setAviso(form.id ? 'Cadastro atualizado.' : 'Pessoa cadastrada.')
      setForm(VAZIO)
      recarregar()
    } catch (e) {
      setAviso(e.message)
    }
  }

  async function excluir(p) {
    if (!confirm(`Excluir ${p.nome}?`)) return
    try {
      await api(`/alunos/${p.id}`, { metodo: 'DELETE' })
      recarregar()
    } catch (e) {
      setAviso(e.message)
    }
  }

  return (
    <section>
      <div className="cabecalho-pagina"><h1>Pessoas</h1><p>Alunos, professores e administradores do Studio.</p></div>
      <form className="formulario cartao em-linha" onSubmit={salvar}>
        <label>Nome<input value={form.nome} onChange={mudar('nome')} required /></label>
        <label>E-mail<input type="email" value={form.email} onChange={mudar('email')} required /></label>
        <label>Senha{form.id && <small> (vazio = manter)</small>}<input type="password" value={form.senha} onChange={mudar('senha')} required={!form.id} /></label>
        <label>Perfil
          <select value={form.perfil} onChange={mudar('perfil')}>
            {Object.entries(NOMES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
        <div className="acoes">
          <button className="botao">{form.id ? 'Salvar' : 'Cadastrar'}</button>
          {form.id && <button type="button" className="botao secundario" onClick={() => setForm(VAZIO)}>Cancelar</button>}
        </div>
      </form>
      {aviso && <p className="aviso" role="status">{aviso}</p>}
      {erro && <MensagemErro mensagem={erro} aoTentarDeNovo={recarregar} />}
      {carregando && <Carregando />}
      {pessoas && (
        <table className="tabela">
          <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th></th></tr></thead>
          <tbody>
            {pessoas.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.nome}</strong></td>
                <td>{p.email}</td>
                <td><span className={`perfil ${p.perfil}`}>{NOMES[p.perfil]}</span></td>
                <td className="acoes">
                  <button className="botao pequeno secundario" onClick={() => setForm({ ...p, senha: '' })}>Editar</button>
                  <button className="botao pequeno perigo" onClick={() => excluir(p)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
