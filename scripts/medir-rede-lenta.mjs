// Mede LCP, CLS e INP em celular emulado, com 3G e CPU 4x mais lenta.
// Uso, com o site rodando: node scripts/medir-rede-lenta.mjs [endereco]
import { chromium, devices } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:8788';
const perfis = {
  '4G lento': { downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8, latency: 150 },
  '3G': { downloadThroughput: (780 * 1024) / 8, uploadThroughput: (330 * 1024) / 8, latency: 300 },
};
const roteiros = [
  { rota: '/', alvo: '.menu-botao' },
  { rota: '/trabalhos', alvo: '[data-filtro="fineline"]' },
  { rota: '/contato', alvo: '#aceite' },
];

const navegador = await chromium.launch();
const resultados = [];

for (const [perfil, rede] of Object.entries(perfis)) {
  for (const { rota, alvo } of roteiros) {
    const contexto = await navegador.newContext({ ...devices['Pixel 7'], viewport: { width: 360, height: 760 } });
    await contexto.addInitScript(() => {
      window.__m = { lcp: 0, cls: 0, inp: 0 };
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__m.lcp = e.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__m.inp = Math.max(window.__m.inp, e.duration);
      }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    });
    const pagina = await contexto.newPage();
    const cdp = await contexto.newCDPSession(pagina);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, ...rede });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    await pagina.goto(base + rota, { waitUntil: 'load', timeout: 60_000 });
    await pagina.waitForTimeout(1500);
    await pagina.getByRole('button', { name: 'Recusar' }).tap();
    await pagina.locator(alvo).tap();
    await pagina.waitForTimeout(500);

    const m = await pagina.evaluate(() => window.__m);
    resultados.push({
      perfil,
      rota,
      lcpSegundos: Number((m.lcp / 1000).toFixed(2)),
      cls: Number(m.cls.toFixed(3)),
      inpMs: Math.round(m.inp),
    });
    console.log(JSON.stringify(resultados.at(-1)));
    await contexto.close();
  }
}
await navegador.close();

mkdirSync('medicoes', { recursive: true });
writeFileSync(
  'medicoes/rede-lenta.json',
  `${JSON.stringify({ ferramenta: 'Playwright com Chromium, Pixel 7 emulado em 360px, CPU 4x mais lenta', endereco: 'servidor local (workerd)', resultados }, null, 2)}\n`,
);
