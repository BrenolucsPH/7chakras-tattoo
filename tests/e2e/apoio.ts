import type { BrowserContext, Page } from '@playwright/test';

export const ROTAS = ['/', '/trabalhos', '/sobre', '/como-chegar', '/contato', '/privacidade', '/termos', '/cookies'];

/** Marca a escolha de cookies como já feita, para testar a página sem o aviso. */
export async function comEscolhaFeita(contexto: BrowserContext, mapa = false): Promise<void> {
  await contexto.addInitScript((aceitaMapa) => {
    if (!localStorage.getItem('7c-consentimento')) {
      localStorage.setItem(
        '7c-consentimento',
        JSON.stringify({ versao: 1, medicao: false, mapa: aceitaMapa, em: '2026-11-22T12:00:00.000Z' }),
      );
    }
  }, mapa);
}

export async function preencherFormulario(pagina: Page): Promise<void> {
  await pagina.getByLabel('Nome', { exact: true }).fill('Maria da Silva');
  await pagina.getByLabel('WhatsApp com DDD').fill('31 99888 7766');
  await pagina.getByLabel('Sua ideia').fill('Quero um leão em blackwork no antebraço.');
  await pagina.getByLabel('Li e aceito a Política de Privacidade.').check();
  await pagina.getByLabel('Tenho 18 anos ou mais.').check();
}
