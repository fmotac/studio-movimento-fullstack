import dotenv from 'dotenv'
dotenv.config({ quiet: true })

export const config = {
  porta: Number(process.env.PORTA || 3001),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORTA || 3306),
    user: process.env.DB_USUARIO,
    password: process.env.DB_SENHA,
    database: process.env.DB_NOME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    // MySQL 8 no seu computador: libera a troca de chave só em localhost
    allowPublicKeyRetrieval: ['localhost', '127.0.0.1'].includes(process.env.DB_HOST),
  },
  jwtSegredo: process.env.JWT_SEGREDO,
  frontUrl: process.env.FRONT_URL || 'http://localhost:5173',
}

if (!config.jwtSegredo) {
  throw new Error('Falta a variável JWT_SEGREDO no arquivo .env')
}
