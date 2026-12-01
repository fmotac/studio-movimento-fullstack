// Erro que a API pode mostrar para quem usa o app
export class ErroApp extends Error {
  constructor(status, mensagem) {
    super(mensagem)
    this.status = status
  }
}

export function tratarErros(err, req, res, next) {
  if (err instanceof ErroApp) return res.status(err.status).json({ erro: err.message })
  // ER_DUP_ENTRY no MySQL, 23505 no PostgreSQL: valor repetido num campo único
  if (err.code === 'ER_DUP_ENTRY' || err.code === '23505') return res.status(409).json({ erro: 'Este registro já existe.' })
  console.error(err)
  res.status(500).json({ erro: 'Algo deu errado no servidor. Tente de novo.' })
}
