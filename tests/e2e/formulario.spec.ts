import { expect, test } from '@playwright/test';
import { comEscolhaFeita, preencherFormulario } from './apoio';

test.describe('formulário de orçamento', () => {
  test.beforeEach(async ({ context, page }) => {
    await comEscolhaFeita(context);
    await page.goto('/contato');
  });

  test('checkboxes começam desmarcados', async ({ page }) => {
    await expect(page.getByLabel('Li e aceito a Política de Privacidade.')).not.toBeChecked();
    await expect(page.getByLabel('Tenho 18 anos ou mais.')).not.toBeChecked();
  });

  test('envio vazio mostra os erros e foca o primeiro campo', async ({ page }) => {
    let chamou = false;
    await page.route('**/api/contato', (rota) => {
      chamou = true;
      return rota.abort();
    });
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    const nome = page.getByLabel('Nome', { exact: true });
    await expect(nome).toBeFocused();
    await expect(nome).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#erro-nome')).toHaveText('Informe seu nome.');
    await expect(page.locator('#erro-aceite')).toContainText('Política de Privacidade');
    expect(chamou).toBe(false);
  });

  test('valida ao sair do campo e normaliza o telefone', async ({ page }) => {
    const telefone = page.getByLabel('WhatsApp com DDD');
    await telefone.fill('123');
    await telefone.blur();
    await expect(page.locator('#erro-whatsapp')).toContainText('Confira o número');
    await telefone.fill('+55 31 99888.7766');
    await telefone.blur();
    await expect(page.locator('#erro-whatsapp')).toBeEmpty();
    await expect(telefone).toHaveValue('(31) 99888-7766');
  });

  test('mostra quanto falta para concluir', async ({ page }) => {
    await expect(page.locator('[data-faltam]')).toHaveText('Faltam 5 itens.');
    await preencherFormulario(page);
    await expect(page.locator('[data-faltam]')).toHaveText('Tudo pronto para enviar.');
  });

  test('pedido real chega ao servidor e mostra o protocolo', async ({ page }) => {
    await preencherFormulario(page);
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    const titulo = page.getByRole('heading', { name: 'Pedido recebido' });
    await expect(titulo).toBeVisible();
    await expect(titulo).toBeFocused();
    await expect(page.locator('[data-protocolo]')).toHaveText(/^7C-[2-9A-Z]{8}$/);
    const link = page.getByRole('link', { name: 'Adiantar a conversa no WhatsApp' });
    const destino = (await link.getAttribute('href')) ?? '';
    expect(destino).toContain('wa.me/5531998807642');
    expect(decodeURIComponent(destino)).toContain('Protocolo 7C-');
    expect(decodeURIComponent(destino)).not.toContain('Maria');
    await expect(page.locator('[data-formulario]')).toBeHidden();
  });

  test('mostra carregando enquanto envia', async ({ page }) => {
    await page.route('**/api/contato', async (rota) => {
      await new Promise((r) => setTimeout(r, 500));
      await rota.fulfill({ status: 201, json: { ok: true, protocolo: '7C-ABCDEFGH' } });
    });
    await preencherFormulario(page);
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    await expect(page.getByRole('button', { name: 'Enviando...' })).toBeDisabled();
    await expect(page.getByRole('heading', { name: 'Pedido recebido' })).toBeVisible();
  });

  test('falha no servidor mantém o texto e oferece o WhatsApp', async ({ page }) => {
    await page.route('**/api/contato', (rota) => rota.fulfill({ status: 500, json: { ok: false } }));
    await preencherFormulario(page);
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    const aviso = page.locator('[data-aviso-erro]');
    await expect(aviso).toBeVisible();
    await expect(aviso).toContainText('O pedido não foi enviado.');
    await expect(aviso.getByRole('link', { name: 'Chamar no WhatsApp' })).toBeVisible();
    await expect(page.getByLabel('Sua ideia')).toHaveValue(/leão/);
    await expect(page.getByRole('button', { name: 'Enviar pedido' })).toBeEnabled();
  });

  test('sem conexão explica o que fazer', async ({ page }) => {
    await page.route('**/api/contato', (rota) => rota.abort());
    await preencherFormulario(page);
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    await expect(page.locator('[data-aviso-erro]')).toContainText('Sem resposta do servidor.');
  });

  test('excesso de tentativas informa quando tentar de novo', async ({ page }) => {
    await page.route('**/api/contato', (rota) =>
      rota.fulfill({ status: 429, headers: { 'Retry-After': '900' }, json: { ok: false } }),
    );
    await preencherFormulario(page);
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    await expect(page.locator('[data-aviso-erro]')).toContainText('Tente de novo em 15 minutos');
  });

  test('erro devolvido pelo servidor aparece no campo certo', async ({ page }) => {
    await page.route('**/api/contato', (rota) =>
      rota.fulfill({ status: 422, json: { ok: false, erros: { mensagem: 'Texto recusado pelo servidor.' } } }),
    );
    await preencherFormulario(page);
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    await expect(page.locator('#erro-mensagem')).toHaveText('Texto recusado pelo servidor.');
    await expect(page.getByLabel('Sua ideia')).toBeFocused();
  });

  test('recupera o rascunho, sem recuperar os aceites', async ({ page }) => {
    await preencherFormulario(page);
    await page.goto('/sobre');
    await page.goto('/contato');
    await expect(page.locator('[data-rascunho]')).toBeVisible();
    await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Maria da Silva');
    await expect(page.getByLabel('Li e aceito a Política de Privacidade.')).not.toBeChecked();
    await page.getByRole('button', { name: 'Limpar formulário' }).click();
    await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('');
    await expect(page.locator('[data-rascunho]')).toBeHidden();
  });

  test('script digitado não é executado na página', async ({ page }) => {
    let executou = false;
    page.on('dialog', async (d) => {
      executou = true;
      await d.dismiss();
    });
    await page.getByLabel('Sua ideia').fill('<img src=x onerror=alert(1)><script>alert(2)</script> minha ideia');
    await page.getByLabel('Nome', { exact: true }).fill('<img src=x onerror=alert(3)>');
    await page.getByLabel('Nome', { exact: true }).blur();
    await page.getByRole('button', { name: 'Enviar pedido' }).click();
    await page.waitForTimeout(300);
    expect(executou).toBe(false);
    await expect(page.locator('main img[src="x"]')).toHaveCount(0);
  });

  test('link de parceria já escolhe o motivo', async ({ page }) => {
    await page.goto('/contato?motivo=parceria');
    await expect(page.getByLabel('Motivo do contato')).toHaveValue('parceria');
    await page.goto('/contato?motivo=invalido');
    await expect(page.getByLabel('Motivo do contato')).toHaveValue('orcamento');
  });
});
