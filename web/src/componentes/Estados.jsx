export function Carregando({ texto = 'Carregando…' }) {
  return <div className="estado carregando" role="status"><span className="giro" aria-hidden="true" />{texto}</div>
}

export function MensagemErro({ mensagem, aoTentarDeNovo }) {
  return (
    <div className="estado erro" role="alert">
      <strong>Ops!</strong> {mensagem}
      {aoTentarDeNovo && <button className="botao secundario" onClick={aoTentarDeNovo}>Tentar de novo</button>}
    </div>
  )
}
