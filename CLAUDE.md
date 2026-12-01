# Studio Movimento — app fullstack de agendamento

## Stack
- web/: React 19 + Vite + React Router (front-end)
- api/: Node.js + Express 5 (back-end), JWT para login, bcryptjs para senhas
- Banco: MySQL 8 (mysql2) ou PostgreSQL/Supabase (pg), escolhido por DB_CLIENTE no .env
- api/src/db/conexao.js deixa as consultas iguais nos dois bancos (sempre ? nos valores)

## Comandos
- `cd api && npm run dev` inicia a API em http://localhost:3001
- `cd api && npm run db:criar` recria as tabelas com dados de teste
- `cd api && npm test` roda os testes da API
- `cd web && npm run dev` inicia o front-end em http://localhost:5173
- `cd web && npm run build` e `npm run lint` conferem o front-end

## Estrutura
- api/src/rotas/ uma rota por recurso (auth, aulas, reservas, alunos)
- api/src/regras/ regras de negócio (vagas, lista de espera, cancelamento)
- api/src/middlewares/ login, perfis e tratamento de erros
- web/src/paginas/ telas; web/src/componentes/ peças reutilizáveis
- web/src/servicos/ chamadas à API (api.js, useBuscar.js)

## Padrões
- Textos, nomes de variáveis e mensagens de erro em português do Brasil
- Toda rota valida os dados antes de usar o banco; SQL sempre com `?` (nunca concatenar)
- Senhas e segredos só no .env, que nunca vai para o Git
- Regra nova = teste novo em api/testes
- Uma mudança por vez; explique o que mudou e como testar
