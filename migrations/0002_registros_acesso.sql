-- Registro de acesso exigido pelo art. 15 do Marco Civil da Internet (6 meses, sob sigilo).
-- O IP fica cifrado e só é aberto com o segredo do servidor, em caso de ordem judicial.
CREATE TABLE registros_acesso (
  id          INTEGER PRIMARY KEY,
  protocolo   TEXT NOT NULL,
  ip_cifrado  TEXT NOT NULL,
  em          TEXT NOT NULL
) STRICT;

CREATE INDEX idx_registros_em ON registros_acesso (em);
