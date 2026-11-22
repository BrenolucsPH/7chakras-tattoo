// Ensaio de backup e restauração em um banco local descartável.
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

const origem = '.wrangler/restauracao-origem';
const destino = '.wrangler/restauracao-destino';
const arquivo = 'backups/ensaio-restauracao.sql';
const ambiente = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' };

const rodar = (comando) => execSync(`npx wrangler ${comando}`, { encoding: 'utf8', env: ambiente, stdio: ['ignore', 'pipe', 'pipe'] });

function consultar(pasta, sql) {
  const saida = rodar(`d1 execute DB --local --persist-to ${pasta} --json --command "${sql}"`);
  return JSON.parse(saida)[0].results;
}

const CONSULTA =
  'SELECT protocolo, status, versao_politica, motivo FROM pedidos ORDER BY protocolo';

rmSync(origem, { recursive: true, force: true });
rmSync(destino, { recursive: true, force: true });
mkdirSync('backups', { recursive: true });

rodar(`d1 migrations apply DB --local --persist-to ${origem}`);
rodar(
  `d1 execute DB --local --persist-to ${origem} --command "INSERT INTO pedidos (protocolo, motivo, status, criado_em, aceite_em, versao_politica, expira_em) VALUES ('7C-ENSAIO01', 'orcamento', 'entregue', '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z', '1.0', '2031-11-21T12:00:00.000Z'), ('7C-ENSAIO02', 'parceria', 'entregue', '2026-11-22T13:00:00.000Z', '2026-11-22T13:00:00.000Z', '1.0', '2031-11-21T13:00:00.000Z')"`,
);
const antes = consultar(origem, CONSULTA);

rodar(`d1 export DB --local --persist-to ${origem} --output ${arquivo}`);
const tamanho = readFileSync(arquivo).byteLength;

rodar(`d1 execute DB --local --persist-to ${destino} --file ${arquivo}`);
const depois = consultar(destino, CONSULTA);

rmSync(origem, { recursive: true, force: true });
rmSync(destino, { recursive: true, force: true });
rmSync(arquivo, { force: true });

if (antes.length !== 2 || JSON.stringify(antes) !== JSON.stringify(depois)) {
  console.error('Falha: os dados restaurados são diferentes dos originais.');
  process.exit(1);
}
console.log(`Restauração confirmada: ${depois.length} registros idênticos, backup de ${tamanho} bytes.`);
