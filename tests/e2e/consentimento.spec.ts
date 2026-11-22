import { expect, test, type Page } from '@playwright/test';
import { comEscolhaFeita } from './apoio';

const BASE = 'http://127.0.0.1:8788';

function vigiarTerceiros(pagina: Page): string[] {
  const terceiros: string[] = [];
  pagina.on('request', (r) => {
    if (!r.url().startsWith(BASE) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) {
      terceiros.push(r.url());
    }
  });
  return terceiros;
}

const stubGoogle = (pagina: Page) =>
  pagina.route('https://www.google.com/**', (rota) =>
    rota.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Mapa</title><p>Mapa</p>' }),
  );

test.describe('cookies e consentimento', () => {
  test('nenhum terceiro carrega nem cookie é gravado antes do aceite', async ({ page, context }) => {
    const terceiros = vigiarTerceiros(page);
    for (const rota of ['/', '/trabalhos', '/sobre', '/como-chegar', '/contato']) {
      await page.goto(rota, { waitUntil: 'networkidle' });
    }
    expect(terceiros).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  });

  test('Recusar é tão visível quanto Aceitar', async ({ page }) => {
    await page.goto('/');
    const recusar = page.getByRole('button', { name: 'Recusar' });
    const aceitar = page.getByRole('button', { name: 'Aceitar' });
    await expect(recusar).toBeVisible();
    const estilo = (b: typeof recusar) =>
      b.evaluate((e) => {
        const s = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        return { fundo: s.backgroundColor, cor: s.color, fonte: s.fontSize, altura: Math.round(r.height) };
      });
    expect(await estilo(recusar)).toEqual(await estilo(aceitar));
  });

  test('Recusar guarda a escolha e não mede nem abre mapa', async ({ page }) => {
    const terceiros = vigiarTerceiros(page);
    const medidas: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/api/vitais')) medidas.push(r.url());
    });
    await page.goto('/como-chegar');
    await page.getByRole('button', { name: 'Recusar' }).click();
    await expect(page.locator('#cookies')).toBeHidden();
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('#cookies')).toBeHidden();
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(terceiros).toEqual([]);
    expect(medidas).toEqual([]);
  });

  test('escolha por categoria funciona', async ({ page }) => {
    await stubGoogle(page);
    await page.goto('/como-chegar');
    await page.getByRole('button', { name: 'Escolher categorias' }).click();
    await expect(page.getByLabel(/Medição de velocidade/)).not.toBeChecked();
    await expect(page.getByLabel(/Mapa do Google/)).not.toBeChecked();
    await page.getByLabel(/Mapa do Google/).check();
    await page.getByRole('button', { name: 'Salvar escolhas' }).click();
    await expect(page.locator('iframe')).toHaveCount(1);
    const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem('7c-consentimento') ?? '{}'));
    expect(salvo).toMatchObject({ medicao: false, mapa: true });
  });

  test('link do rodapé reabre e permite mudar a escolha', async ({ page, context }) => {
    await comEscolhaFeita(context, true);
    await stubGoogle(page);
    await page.goto('/sobre');
    await expect(page.locator('#cookies')).toBeHidden();
    const abrir = page.locator('.rodape').getByRole('button', { name: 'Preferências de cookies' });
    await abrir.click();
    await expect(page.locator('#cookies')).toBeVisible();
    await expect(page.getByLabel(/Mapa do Google/)).toBeChecked();
    await page.getByRole('button', { name: 'Recusar' }).click();
    await expect(abrir).toBeFocused();
    const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem('7c-consentimento') ?? '{}'));
    expect(salvo.mapa).toBe(false);
  });

  test('Aceitar liga a medição de velocidade', async ({ page }) => {
    await page.goto('/sobre');
    const medicao = page.waitForRequest((r) => r.url().includes('/api/vitais') && r.method() === 'POST');
    await page.getByRole('button', { name: 'Aceitar' }).click();
    await page.getByRole('heading', { level: 1 }).click();
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const pedido = await medicao;
    const corpo = pedido.postDataJSON() as Record<string, string>;
    expect(Object.keys(corpo).sort()).toEqual(['metrica', 'nota', 'rota']);
    expect(corpo.rota).toBe('/sobre');
  });
});

test.describe('mapa', () => {
  test('só carrega depois do clique e guarda a escolha', async ({ page, context }) => {
    await comEscolhaFeita(context);
    await stubGoogle(page);
    await page.goto('/como-chegar');
    await expect(page.locator('iframe')).toHaveCount(0);
    await page.getByRole('button', { name: 'Mostrar mapa' }).click();
    const quadro = page.locator('iframe');
    await expect(quadro).toHaveCount(1);
    await expect(quadro).toHaveAttribute('title', /Mapa com a localização/);
    await expect(page.locator('[data-mapa-fachada]')).toBeHidden();
    await page.reload();
    await expect(page.locator('iframe')).toHaveCount(1);
  });

  test('sem o mapa, a rota continua disponível', async ({ page, context }) => {
    await comEscolhaFeita(context);
    await page.route('https://www.google.com/**', (rota) => rota.abort());
    await page.goto('/como-chegar');
    await page.getByRole('button', { name: 'Mostrar mapa' }).click();
    const rota = page.getByRole('link', { name: 'Traçar rota no Google Maps' });
    await expect(rota).toBeVisible();
    await expect(rota).toHaveAttribute('href', /google\.com\/maps\/dir/);
  });
});
