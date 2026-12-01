// Toda conversa com o back-end passa por aqui
const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export async function api(caminho, { metodo = 'GET', corpo } = {}) {
  const token = localStorage.getItem('token')
  let resposta
  try {
    resposta = await fetch(URL_API + caminho, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo ? JSON.stringify(corpo) : undefined,
    })
  } catch {
    throw new Error('Não foi possível falar com o servidor. A API está rodando?')
  }
  if (resposta.status === 204) return null
  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) throw new Error(dados.erro || 'Algo deu errado. Tente de novo.')
  return dados
}

export function formatarData(dataHora) {
  const d = new Date(dataHora.replace(' ', 'T'))
  const dia = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${dia.charAt(0).toUpperCase() + dia.slice(1)} · ${hora}`
}
