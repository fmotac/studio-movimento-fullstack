# Studio Movimento · app fullstack

App de agendamento de aulas do e-book **Fullstack com Claude Code** (Coleção Claude · QiMaterial · Prof. Flávio Mota).

- **web/** React 19 + Vite + React Router
- **api/** Node.js + Express 5, login com JWT e senhas com bcrypt
- **Banco:** MySQL 8 no seu computador ou PostgreSQL no Supabase

Perfis: aluno, professor e administrador. Regras: limite de vagas, lista de espera automática e cancelamento até 2 horas antes da aula.

## Rodando no seu computador

Requisitos: Node.js 22+, Git e MySQL 8 (ou uma conta no Supabase).

```bash
# 1. API
cd api
npm install
cp .env.example .env      # preencha os dados do banco
npm run db:criar          # cria as tabelas e os dados de teste
npm run dev               # http://localhost:3001

# 2. Front-end (em outro terminal)
cd web
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

Usuários de teste (senha `studio123`): `admin@studio.com`, `diego@studio.com` (professor) e `lucas@email.com` (aluno).

### Usando o Supabase no lugar do MySQL

1. Crie um projeto no Supabase.
2. No **SQL Editor**, cole o arquivo `api/src/db/supabase.sql` e clique em **Run**.
3. Em **Connect › Session pooler**, copie a URL de conexão.
4. No `api/.env`, use `DB_CLIENTE=postgres` e `DATABASE_URL=` com a URL copiada (troque `[YOUR-DATABASE-PASSWORD]` pela senha do banco).

## Testes

```bash
cd api && npm test        # 10 testes: login, perfis, vagas, espera e cancelamento
```

## Publicação

- **Front-end:** Vercel, com a pasta raiz `web` e a variável `VITE_API_URL`.
- **API:** Render, com a pasta raiz `api`, `npm install` e `npm start`, e as variáveis `DB_CLIENTE=postgres`, `DATABASE_URL`, `JWT_SEGREDO` e `FRONT_URL`. Os horários seguem sempre o fuso de Brasília (api/src/horario.js).

> Nunca envie o arquivo `.env` para o GitHub: ele guarda senhas. O `.gitignore` já cuida disso.
