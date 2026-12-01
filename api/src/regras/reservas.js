// Regras de negócio do Studio Movimento
import { db } from '../db/conexao.js'
import { ErroApp } from '../middlewares/erros.js'

export const HORAS_MINIMAS_CANCELAMENTO = 2

// Funções puras: fáceis de testar sem banco
export function decidirStatus(confirmadas, vagas) {
  return confirmadas < vagas ? 'confirmada' : 'espera'
}

export function podeCancelar(dataHoraAula, agora = new Date()) {
  const aula = new Date(String(dataHoraAula).replace(' ', 'T'))
  return aula - agora >= HORAS_MINIMAS_CANCELAMENTO * 60 * 60 * 1000
}

export async function reservar(aulaId, usuarioId) {
  const conexao = await db.getConnection()
  try {
    await conexao.beginTransaction()
    // FOR UPDATE trava a aula até o fim: duas pessoas não pegam a última vaga juntas
    const [[aula]] = await conexao.query('SELECT * FROM aulas WHERE id = ? FOR UPDATE', [aulaId])
    if (!aula) throw new ErroApp(404, 'Aula não encontrada.')
    if (new Date(aula.data_hora.replace(' ', 'T')) < new Date()) throw new ErroApp(400, 'Esta aula já aconteceu.')

    const [[jaTem]] = await conexao.query('SELECT id FROM reservas WHERE aula_id = ? AND usuario_id = ?', [aulaId, usuarioId])
    if (jaTem) throw new ErroApp(409, 'Você já tem reserva nesta aula.')

    const [[{ confirmadas }]] = await conexao.query(
      "SELECT COUNT(*) AS confirmadas FROM reservas WHERE aula_id = ? AND status = 'confirmada'", [aulaId])
    const status = decidirStatus(confirmadas, aula.vagas)
    const [r] = await conexao.query('INSERT INTO reservas (aula_id, usuario_id, status) VALUES (?, ?, ?)', [aulaId, usuarioId, status])
    await conexao.commit()

    let posicao = null
    if (status === 'espera') {
      const [[p]] = await db.query("SELECT COUNT(*) AS n FROM reservas WHERE aula_id = ? AND status = 'espera' AND id <= ?", [aulaId, r.insertId])
      posicao = p.n
    }
    return { id: r.insertId, status, posicao }
  } catch (err) {
    await conexao.rollback()
    throw err
  } finally {
    conexao.release()
  }
}

export async function cancelar(reservaId, usuario) {
  const conexao = await db.getConnection()
  try {
    await conexao.beginTransaction()
    const [[reserva]] = await conexao.query(
      `SELECT r.*, a.data_hora FROM reservas r JOIN aulas a ON a.id = r.aula_id WHERE r.id = ? FOR UPDATE`, [reservaId])
    if (!reserva) throw new ErroApp(404, 'Reserva não encontrada.')
    if (reserva.usuario_id !== usuario.id && usuario.perfil !== 'admin') throw new ErroApp(403, 'Esta reserva não é sua.')
    if (usuario.perfil !== 'admin' && !podeCancelar(reserva.data_hora)) {
      throw new ErroApp(400, `O cancelamento só pode ser feito até ${HORAS_MINIMAS_CANCELAMENTO} horas antes da aula.`)
    }

    await conexao.query('DELETE FROM reservas WHERE id = ?', [reservaId])
    let promovido = null
    if (reserva.status === 'confirmada') {
      // A vaga liberada vai para o primeiro da lista de espera
      const [[proximo]] = await conexao.query(
        "SELECT id, usuario_id FROM reservas WHERE aula_id = ? AND status = 'espera' ORDER BY criado_em, id LIMIT 1", [reserva.aula_id])
      if (proximo) {
        await conexao.query("UPDATE reservas SET status = 'confirmada' WHERE id = ?", [proximo.id])
        promovido = proximo.usuario_id
      }
    }
    await conexao.commit()
    return { cancelada: true, promovido }
  } catch (err) {
    await conexao.rollback()
    throw err
  } finally {
    conexao.release()
  }
}
