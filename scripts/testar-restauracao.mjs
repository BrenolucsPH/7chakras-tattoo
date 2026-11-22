// Ensaio de backup e restauração em dois bancos locais descartáveis.
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const origem = '.wrangler/restauracao-origem';
const destino = '.wrangler/restauracao-destino';
const arquivo = 'backups/ensaio-restauracao.sql';
const ambiente = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' };

const rodar = (comando) =>
  execSync(`npx wrangler ${comando}`, { encoding: 'utf8', env: ambiente, stdio: ['ignore', 'pipe', 'pipe'] });

// Cada banco tem a própria configuração para nunca tocar no banco de desenvolvimento.
function prepararBanco(pasta) {
  rmSync(pasta, { recursive: true, force: true });
  mkdirSync(pasta, { recursive: true });
  const config = join(pasta, 'wrangler.json');
  writeFileSync(
    config,
    JSON.stringify({
      name: 'ensaio-restauracao',
      compatibility_date: '2026-11-01',
      d1_databases: [
        {
          binding: 'DB',
          database_name: 'ensaio',
          database_id: '00000000-0000-0000-0000-000000000000',
          migrations_dir: '../../migrations',
        },
      ],
    }),
  );
  return config;
}

function consultar(config, sql) {
  const saida = rodar(`d1 execute DB --local -c ${config} --json --command "${sql}"`);
  return JSON.parse(saida)[0].results;
}

const CONSULTA = 'SELECT protocolo, status, versao_politica, motivo FROM pedidos ORDER BY protocolo';

const configOrigem = prepararBanco(origem);
const configDestino = prepararBanco(destino);
mkdirSync('backups', { recursive: true });

rodar(`d1 migrations apply DB --local -c ${configOrigem}`);
rodar(
  `d1 execute DB --local -c ${configOrigem} --command "INSERT INTO pedidos (protocolo, motivo, status, criado_em, aceite_em, versao_politica, expira_em) VALUES ('7C-ENSAIO01', 'orcamento', 'entregue', '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z', '1.0', '2031-11-21T12:00:00.000Z'), ('7C-ENSAIO02', 'parceria', 'entregue', '2026-11-22T13:00:00.000Z', '2026-11-22T13:00:00.000Z', '1.0', '2031-11-21T13:00:00.000Z')"`,
);
const antes = consultar(configOrigem, CONSULTA);

rodar(`d1 export DB --local -c ${configOrigem} --output ${arquivo}`);
const tamanho = readFileSync(arquivo).byteLength;

rodar(`d1 execute DB --local -c ${configDestino} --file ${arquivo}`);
const depois = consultar(configDestino, CONSULTA);

rmSync(origem, { recursive: true, force: true });
rmSync(destino, { recursive: true, force: true });
rmSync(arquivo, { force: true });

if (antes.length !== 2 || JSON.stringify(antes) !== JSON.stringify(depois)) {
  console.error('Falha: os dados restaurados são diferentes dos originais.');
  process.exit(1);
}
console.log(`Restauração confirmada: ${depois.length} registros idênticos, backup de ${tamanho} bytes.`);
