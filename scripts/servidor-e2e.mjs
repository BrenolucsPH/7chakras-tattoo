// Sobe o site com um banco local descartável para os testes de navegador.
import { execSync, spawn } from 'node:child_process';
import { rmSync } from 'node:fs';

const porta = process.argv[2] ?? '8788';
if (!/^\d{4,5}$/.test(porta)) throw new Error('Porta inválida');
const banco = '.wrangler/e2e';
const ambiente = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' };

rmSync(banco, { recursive: true, force: true });
execSync('npx astro build', { stdio: 'ignore', env: ambiente });
execSync(`npx wrangler d1 migrations apply DB --local --persist-to ${banco}`, { stdio: 'ignore', env: ambiente });

const servidor = spawn(
  'npx',
  [
    'wrangler',
    'dev',
    '--port',
    porta,
    '--ip',
    '127.0.0.1',
    '--persist-to',
    banco,
    '--show-interactive-dev-session=false',
    '--var',
    `ORIGENS_PERMITIDAS:http://127.0.0.1:${porta}`,
  ],
  { stdio: 'inherit', env: ambiente, shell: true },
);

const encerrar = () => {
  servidor.kill();
  process.exit(0);
};
process.on('SIGTERM', encerrar);
process.on('SIGINT', encerrar);
servidor.on('exit', (codigo) => process.exit(codigo ?? 0));
