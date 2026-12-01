// Erro que a API pode mostrar para quem usa o app
export class ErroApp extends Error {
  constructor(status, mensagem) {
    super(mensagem)
    this.status = status
  }
}

export function tratarErros(err, req, res, next) {
  if (err instanceof ErroApp) return res.status(err.status).json({ erro: err.message })
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Este registro já existe.' })
  console.error(err)
  res.status(500).json({ erro: 'Algo deu errado no servidor. Tente de novo.' })
}
