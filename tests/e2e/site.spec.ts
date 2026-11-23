import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { comEscolhaFeita, ROTAS } from './apoio';

test.describe('páginas', () => {
  test.beforeEach(async ({ context }) => comEscolhaFeita(context));

  for (const rota of ROTAS) {
    test(`${rota} tem SEO básico, um único H1 e nenhum erro`, async ({ page }) => {
      const erros: string[] = [];
      page.on('pageerror', (e) => erros.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') erros.push(m.text());
      });

      const resposta = await page.goto(rota);
      expect(resposta?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
      await expect(page.locator('h1')).toHaveCount(1);
      expect((await page.title()).length).toBeGreaterThan(10);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      expect(erros).toEqual([]);
    });

    test(`${rota} passa na auditoria de acessibilidade WCAG AA`, async ({ page }) => {
      await page.goto(rota);
      const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(resultado.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }

  test('títulos e descrições são únicos', async ({ page }) => {
    const titulos = new Set<string>();
    const descricoes = new Set<string>();
    for (const rota of ROTAS) {
      await page.goto(rota);
      titulos.add(await page.title());
      descricoes.add((await page.locator('meta[name="description"]').getAttribute('content')) ?? '');
    }
    expect(titulos.size).toBe(ROTAS.length);
    expect(descricoes.size).toBe(ROTAS.length);
  });

  for (const largura of [360, 768, 1280]) {
    test(`sem rolagem horizontal em ${largura}px`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 800 });
      for (const rota of ROTAS) {
        await page.goto(rota);
        const excesso = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(excesso, rota).toBeLessThanOrEqual(0);
      }
    });
  }

  test('áreas de toque têm pelo menos 44px', async ({ page }) => {
    for (const rota of ['/', '/trabalhos', '/contato']) {
      await page.goto(rota);
      const pequenos = await page.evaluate(() =>
        [...document.querySelectorAll('a.botao, button, .navegacao__link, .link-acao, .rodape a')]
          .filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.height < 44;
          })
          .map((e) => e.textContent?.trim()),
      );
      expect(pequenos, rota).toEqual([]);
    }
  });

  test('todos os links internos respondem', async ({ page, request }) => {
    const encontrados = new Set<string>();
    for (const rota of ROTAS) {
      await page.goto(rota);
      const links = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href') ?? ''));
      links.forEach((l) => encontrados.add(l.split('#')[0] as string));
    }
    for (const link of encontrados) {
      expect((await request.get(link)).status(), link).toBe(200);
    }
  });

  test('link de pular para o conteúdo funciona pelo teclado', async ({ page }) => {
    await page.goto('/sobre');
    await page.keyboard.press('Tab');
    const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
    await expect(pular).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('imagem principal carrega com prioridade e as demais sob demanda', async ({ page }) => {
    await page.goto('/');
    const principal = page.locator('.abertura__foto img');
    await expect(principal).toHaveAttribute('fetchpriority', 'high');
    await expect(principal).toHaveAttribute('loading', 'eager');
    await expect(page.locator('.grade-trabalhos img').first()).toHaveAttribute('loading', 'lazy');
    const semDimensao = await page.$$eval('img', (is) =>
      is.filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).length,
    );
    expect(semDimensao).toBe(0);
  });

  test('página inexistente mostra saída útil e status 404', async ({ page }) => {
    const resposta = await page.goto('/pagina-que-nao-existe');
    expect(resposta?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
    await page.getByRole('link', { name: 'Ver trabalhos' }).click();
    await expect(page).toHaveURL(/\/trabalhos$/);
  });

  test('sitemap e robots existem', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(await robots.text()).toContain('sitemap-index.xml');
    const mapa = await request.get('/sitemap-0.xml');
    const texto = await mapa.text();
    expect(texto).toContain('/trabalhos');
    expect(texto).not.toContain('/404');
  });
});

test.describe('menu do celular', () => {
  test('abre, navega e fecha com Esc', async ({ page, context, isMobile }) => {
    test.skip(!isMobile, 'Só no celular');
    await comEscolhaFeita(context);
    await page.goto('/sobre');
    const botao = page.locator('[data-menu-botao]');
    const link = page.locator('.navegacao').getByRole('link', { name: 'Trabalhos' });
    await expect(link).toBeHidden();
    await botao.click();
    await expect(botao).toHaveAttribute('aria-expanded', 'true');
    await expect(link).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(link).toBeHidden();
    await expect(botao).toBeFocused();
    await botao.click();
    await link.click();
    await expect(page).toHaveURL(/\/trabalhos$/);
  });
});

test.describe('portfólio', () => {
  test.beforeEach(async ({ context, page }) => {
    await comEscolhaFeita(context);
    await page.goto('/trabalhos');
  });

  test('filtro por região mostra só os itens certos', async ({ page }) => {
    const visiveis = page.locator('.trabalho:visible');
    await expect(visiveis).toHaveCount(13);
    await page.getByRole('button', { name: 'Fineline' }).click();
    await expect(visiveis).toHaveCount(9);
    await expect(page.getByRole('status')).toHaveText('Mostrando 9 de 9 trabalhos');
    await expect(page.locator('[data-ver-mais]')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Fineline' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Personagens' }).click();
    await expect(visiveis).toHaveCount(8);
    await page.getByRole('button', { name: 'Todos' }).click();
    await expect(visiveis).toHaveCount(13);
    await page.locator('[data-ver-mais]').click();
    await expect(visiveis).toHaveCount(26);
    await page.locator('[data-ver-mais]').click();
    await expect(visiveis).toHaveCount(29);
    await expect(page.locator('[data-ver-mais]')).toBeHidden();
  });

  test('imagem amplia, navega por teclado e devolve o foco', async ({ page }) => {
    const primeiro = page.locator('[data-ampliar]').first();
    await primeiro.focus();
    await page.keyboard.press('Enter');
    const dialogo = page.locator('dialog[open]');
    await expect(dialogo).toBeVisible();
    await expect(dialogo.locator('[data-ampliada-posicao]')).toHaveText('1 de 29');
    await expect
      .poll(() => dialogo.locator('img').evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0);
    await page.keyboard.press('ArrowRight');
    await expect(dialogo.locator('[data-ampliada-posicao]')).toHaveText('2 de 29');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(dialogo.locator('[data-ampliada-posicao]')).toHaveText('29 de 29');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(primeiro).toBeFocused();
  });

  test('ampliação respeita o filtro ativo', async ({ page }) => {
    await page.getByRole('button', { name: 'Fineline' }).click();
    await page.locator('.trabalho:visible [data-ampliar]').first().click();
    await expect(page.locator('[data-ampliada-posicao]')).toHaveText('1 de 9');
  });
});
