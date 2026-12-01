import express from 'express'
import cors from 'cors'
import { config } from './config.js'
import { rotasAuth } from './rotas/auth.js'
import { rotasAulas } from './rotas/aulas.js'
import { rotasReservas } from './rotas/reservas.js'
import { rotasAlunos } from './rotas/alunos.js'
import { tratarErros } from './middlewares/erros.js'

export const app = express()
app.use(cors({ origin: config.frontUrl }))
app.use(express.json())

app.get('/api/saude', (req, res) => res.json({ ok: true, app: 'Studio Movimento API' }))
app.use('/api/auth', rotasAuth)
app.use('/api/aulas', rotasAulas)
app.use('/api/reservas', rotasReservas)
app.use('/api/alunos', rotasAlunos)

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }))
app.use(tratarErros)
