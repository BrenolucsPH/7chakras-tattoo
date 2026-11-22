// Mede as páginas no perfil móvel do Lighthouse (4G lento simulado e CPU 4x mais lenta).
// Uso: node scripts/medir-lighthouse.mjs <rotulo> [endereco]
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const rotulo = (process.argv[2] ?? 'medicao').replace(/[^a-z0-9-]/gi, '');
const base = process.argv[3] ?? 'http://127.0.0.1:8788';
const rotas = ['/', '/trabalhos', '/sobre', '/como-chegar', '/contato'];
const brutas = 'medicoes/brutas';
mkdirSync(brutas, { recursive: true });

const cli = join('node_modules', 'lighthouse', 'cli', 'index.js');
const resultados = [];

for (const rota of rotas) {
  const nome = `${rotulo}-${rota === '/' ? 'inicio' : rota.slice(1)}.json`;
  const arquivo = join(brutas, nome);
  try {
    execFileSync(
      process.execPath,
      [
        cli,
        `${base}${rota}`,
        '--quiet',
        '--output=json',
        `--output-path=${arquivo}`,
        '--only-categories=performance,accessibility,best-practices,seo',
        `--chrome-path=${chromium.executablePath()}`,
        '--chrome-flags=--headless=new --no-sandbox',
      ],
      { stdio: 'ignore', timeout: 120_000 },
    );
  } catch {
    // No Windows o Lighthouse pode falhar ao apagar a pasta temporária depois de gravar o resultado.
  }
  const r = JSON.parse(readFileSync(arquivo, 'utf8'));
  const nota = (c) => Math.round((r.categories[c]?.score ?? 0) * 100);
  resultados.push({
    rota,
    performance: nota('performance'),
    acessibilidade: nota('accessibility'),
    boasPraticas: nota('best-practices'),
    seo: nota('seo'),
    lcpSegundos: Number((r.audits['largest-contentful-paint'].numericValue / 1000).toFixed(2)),
    cls: Number(r.audits['cumulative-layout-shift'].numericValue.toFixed(3)),
    tbtMs: Math.round(r.audits['total-blocking-time'].numericValue),
    pesoKB: Math.round(r.audits['total-byte-weight'].numericValue / 1024),
    falhas: Object.values(r.audits)
      .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual')
      .map((a) => a.id),
  });
  console.log(JSON.stringify(resultados.at(-1)));
}

writeFileSync(
  join('medicoes', `lighthouse-${rotulo}.json`),
  `${JSON.stringify({ ferramenta: `Lighthouse ${JSON.parse(readFileSync(join('node_modules', 'lighthouse', 'package.json'), 'utf8')).version}`, perfil: 'mobile, 4G lento simulado, CPU 4x', endereco: 'servidor local (workerd)', resultados }, null, 2)}\n`,
);
