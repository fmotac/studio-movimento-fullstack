-- Studio Movimento · cole tudo no SQL Editor do Supabase e clique em Run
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

-- Dados de teste (senha de todos: studio123)
INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES
  ('Marina Costa', 'admin@studio.com', '$2b$10$OHSbPfpjT9Fc/nssLTJc2u.Tv2fYeJK2FRB9YpGLqUpIpNRIzwpt6', 'admin'),
  ('Diego Ramos', 'diego@studio.com', '$2b$10$OHSbPfpjT9Fc/nssLTJc2u.Tv2fYeJK2FRB9YpGLqUpIpNRIzwpt6', 'professor'),
  ('Ana Lima', 'ana@studio.com', '$2b$10$OHSbPfpjT9Fc/nssLTJc2u.Tv2fYeJK2FRB9YpGLqUpIpNRIzwpt6', 'professor'),
  ('Lucas Souza', 'lucas@email.com', '$2b$10$OHSbPfpjT9Fc/nssLTJc2u.Tv2fYeJK2FRB9YpGLqUpIpNRIzwpt6', 'aluno'),
  ('Bia Torres', 'bia@email.com', '$2b$10$OHSbPfpjT9Fc/nssLTJc2u.Tv2fYeJK2FRB9YpGLqUpIpNRIzwpt6', 'aluno');

INSERT INTO aulas (nome, data_hora, professor_id, vagas) VALUES
  ('Funcional', CURRENT_DATE + 1 + TIME '07:00', 2, 8),
  ('Pilates',   CURRENT_DATE + 1 + TIME '12:00', 3, 4),
  ('Spinning',  CURRENT_DATE + 2 + TIME '19:00', 2, 10),
  ('Yoga',      CURRENT_DATE + 2 + TIME '20:00', 3, 12),
  ('Funcional', CURRENT_DATE + 3 + TIME '18:00', 2, 8),
  ('Pilates',   CURRENT_DATE + 4 + TIME '09:00', 3, 1);
