-- Studio Movimento · estrutura do banco
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(100) NOT NULL,
  perfil ENUM('aluno', 'professor', 'admin') NOT NULL DEFAULT 'aluno',
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS aulas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL,
  data_hora DATETIME NOT NULL,
  professor_id INT,
  vagas INT NOT NULL CHECK (vagas > 0),
  FOREIGN KEY (professor_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reservas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  aula_id INT NOT NULL,
  usuario_id INT NOT NULL,
  status ENUM('confirmada', 'espera') NOT NULL,
  criado_em DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY uma_por_aluno (aula_id, usuario_id),
  FOREIGN KEY (aula_id) REFERENCES aulas(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
