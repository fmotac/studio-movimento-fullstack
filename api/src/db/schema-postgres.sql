-- Studio Movimento · estrutura do banco no PostgreSQL (Supabase)
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(100) NOT NULL,
  perfil VARCHAR(10) NOT NULL DEFAULT 'aluno' CHECK (perfil IN ('aluno', 'professor', 'admin')),
  criado_em TIMESTAMP DEFAULT LOCALTIMESTAMP(0)
);

CREATE TABLE IF NOT EXISTS aulas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(60) NOT NULL,
  data_hora TIMESTAMP(0) NOT NULL,
  professor_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
  vagas INT NOT NULL CHECK (vagas > 0)
);

CREATE TABLE IF NOT EXISTS reservas (
  id SERIAL PRIMARY KEY,
  aula_id INT NOT NULL REFERENCES aulas(id) ON DELETE CASCADE,
  usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  status VARCHAR(12) NOT NULL CHECK (status IN ('confirmada', 'espera')),
  criado_em TIMESTAMP(3) DEFAULT LOCALTIMESTAMP(3),
  CONSTRAINT uma_por_aluno UNIQUE (aula_id, usuario_id)
);
