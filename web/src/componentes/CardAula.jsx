import { formatarData } from '../servicos/api'

export default function CardAula({ aula, acao }) {
  const livres = aula.vagas - aula.confirmadas
  return (
    <article className="card-aula">
      <div className="card-topo">
        <h3>{aula.nome}</h3>
        <span className={livres > 0 ? 'selo' : 'selo cheio'}>
          {livres > 0 ? `${livres} ${livres === 1 ? 'vaga' : 'vagas'}` : 'Lotada'}
        </span>
      </div>
      <p className="quando">{formatarData(aula.data_hora)}</p>
      <p className="quem">Prof. {aula.professor || 'a definir'}{aula.na_espera > 0 && ` · ${aula.na_espera} na espera`}</p>
      {acao}
    </article>
  )
}
