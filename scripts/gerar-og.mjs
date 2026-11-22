// Gera a imagem de compartilhamento a partir da própria abertura do site.
// Uso, com o site rodando: node scripts/gerar-og.mjs [endereco]
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:8788';
const navegador = await chromium.launch();
const contexto = await navegador.newContext({ viewport: { width: 1200, height: 630 }, bypassCSP: true });
await contexto.addInitScript(() => {
  localStorage.setItem('7c-consentimento', JSON.stringify({ versao: 1, medicao: false, mapa: false, em: '2026-11-22T00:00:00.000Z' }));
});
const pagina = await contexto.newPage();
await pagina.goto(base, { waitUntil: 'networkidle' });
await pagina.addStyleTag({
  content: `.topo,.abertura__acoes,.barra-acao{display:none!important}
    .abertura__grade{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)!important;height:630px;min-height:630px!important}
    .abertura__texto{display:flex;flex-direction:column;justify-content:center;padding:0 0 0 56px!important}
    .abertura__titulo{font-size:172px!important}
    .abertura__descricao{margin-top:24px!important;max-width:34ch!important}
    .abertura__foto,.abertura__foto picture,.abertura__foto img{height:630px!important;aspect-ratio:auto!important}`,
});
await pagina.evaluate(() => document.fonts.ready);
await pagina.waitForTimeout(400);
await pagina.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await navegador.close();
console.log('public/og.jpg gerada');
