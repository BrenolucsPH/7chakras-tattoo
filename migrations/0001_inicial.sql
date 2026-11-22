-- Pedido em trânsito e registro de aceite.
-- nome, whatsapp e mensagem ficam nulos assim que o e-mail ao estúdio é entregue.
CREATE TABLE pedidos (
  protocolo        TEXT PRIMARY KEY,
  nome             TEXT,
  whatsapp         TEXT,
  motivo           TEXT NOT NULL CHECK (motivo IN ('orcamento', 'parceria', 'outro')),
  mensagem         TEXT,
  status           TEXT NOT NULL DEFAULT 'pendente'
                   CHECK (status IN ('pendente', 'entregue', 'expirado')),
  tentativas       INTEGER NOT NULL DEFAULT 0,
  criado_em        TEXT NOT NULL,
  entregue_em      TEXT,
  aceite_em        TEXT NOT NULL,
  versao_politica  TEXT NOT NULL,
  expira_em        TEXT NOT NULL
) STRICT;

CREATE INDEX idx_pedidos_status_criado ON pedidos (status, criado_em);
CREATE INDEX idx_pedidos_expira ON pedidos (expira_em);

-- Limite de requisições. A chave é um HMAC do IP, nunca o IP em texto.
CREATE TABLE limites (
  chave          TEXT PRIMARY KEY,
  janela_inicio  INTEGER NOT NULL,
  contagem       INTEGER NOT NULL,
  infracoes      INTEGER NOT NULL DEFAULT 0,
  bloqueado_ate  INTEGER NOT NULL DEFAULT 0,
  atualizado_em  INTEGER NOT NULL
) STRICT;

CREATE INDEX idx_limites_atualizado ON limites (atualizado_em);

-- Core Web Vitals de visitantes que aceitaram a medição. Só contagens agregadas.
CREATE TABLE vitais (
  dia      TEXT NOT NULL,
  rota     TEXT NOT NULL,
  metrica  TEXT NOT NULL CHECK (metrica IN ('LCP', 'INP', 'CLS')),
  bom      INTEGER NOT NULL DEFAULT 0,
  medio    INTEGER NOT NULL DEFAULT 0,
  ruim     INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, rota, metrica)
) STRICT;
