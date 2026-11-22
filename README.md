# 7Chakras Tattoo

Site do ateliê 7Chakras Tattoo, em Igarapé (MG): portfólio, apresentação do tatuador, localização e pedido de orçamento.

Feito com Astro (páginas estáticas), Cloudflare Workers (API e cabeçalhos) e Cloudflare D1 (banco).

## Rodar no computador

Requisito: Node.js 22 ou mais novo.

```powershell
npm ci
```

```powershell
npm run preview
```

Abra <http://localhost:8787>. O formulário funciona localmente. Sem chave de e-mail, o pedido fica salvo como pendente no banco local.

Para editar o visual com recarga automática, use `npm run dev` e abra <http://localhost:4321>. Para o formulário funcionar nesse modo, rode `npm run dev:api` em outro terminal.

## Verificar antes de publicar

| Comando | O que faz |
| --- | --- |
| `npm run verificar` | Lint, tipos, build e testes da API |
| `npm run test:e2e` | Testes no navegador, em celular e desktop. Na primeira vez, rode `npx playwright install chromium` |
| `npm run segredos` | Procura chaves e senhas nos arquivos |
| `npm run db:testar-restauracao` | Ensaia backup e restauração em bancos descartáveis |
| `npm run medir:lighthouse` | Mede as páginas com o site rodando na porta 8788 |

## Variáveis

| Nome | Onde | Obrigatória | Para quê |
| --- | --- | --- | --- |
| `PUBLIC_SITE_URL` | `.env` ou build | Em produção | Endereço público, usado em SEO e sitemap |
| `IP_HASH_SECRET` | Segredo do Worker | Homologação e produção | Protege o hash de IP do limite de tentativas |
| `RESEND_API_KEY` | Segredo do Worker | Homologação e produção | Envio do pedido por e-mail |
| `EMAIL_DESTINO` | Segredo do Worker | Homologação e produção | E-mail do estúdio |
| `EMAIL_REMETENTE` | Segredo do Worker | Homologação e produção | Remetente em domínio verificado |
| `ALERTA_WEBHOOK_URL` | Segredo do Worker | Não | Recebe alertas de falha de entrega e de bloqueios |

Modelos: [.env.example](.env.example) e [.dev.vars.example](.dev.vars.example). Sem as variáveis obrigatórias, o formulário responde que está fora do ar e oferece o WhatsApp, sem salvar dados.

## Publicar

1. Crie uma conta na Cloudflare e adicione o domínio.
2. Crie os bancos na região mais próxima do Brasil:

   ```powershell
   npx wrangler d1 create 7chakras-producao --location enam
   ```

   ```powershell
   npx wrangler d1 create 7chakras-homologacao --location enam
   ```

3. Em [wrangler.jsonc](wrangler.jsonc), troque `SUBSTITUIR-ID-D1-*` pelos IDs e `SUBSTITUIR-DOMINIO` pelo domínio. Se usar `www`, inclua as duas origens separadas por vírgula.
4. Cadastre os segredos, um por vez:

   ```powershell
   npx wrangler secret put IP_HASH_SECRET --env producao
   ```

   Repita para `RESEND_API_KEY`, `EMAIL_DESTINO` e `EMAIL_REMETENTE`.

5. Crie as tabelas:

   ```powershell
   npm run db:migrar:producao
   ```

6. Crie o arquivo `.env` com `PUBLIC_SITE_URL=https://seudominio.com.br` e publique:

   ```powershell
   npm run publicar:producao
   ```

7. Ligue o domínio ao Worker em Workers e Pages, Settings, Domains. Ative "Always Use HTTPS" em SSL/TLS.

### DNS do e-mail

Verifique o domínio na Resend e copie para o DNS os registros que ela mostrar (SPF e DKIM). Depois adicione o DMARC:

```text
_dmarc  TXT  v=DMARC1; p=quarantine; rua=mailto:SEU-EMAIL@seudominio.com.br
```

## Backup e restauração

O D1 mantém recuperação automática no tempo (Time Travel): 30 dias no plano pago e 7 dias no gratuito.

Ver o ponto de restauração de uma data:

```powershell
npx wrangler d1 time-travel info 7chakras-producao --timestamp 2026-12-01T12:00:00Z --env producao
```

Restaurar:

```powershell
npx wrangler d1 time-travel restore 7chakras-producao --timestamp 2026-12-01T12:00:00Z --env producao
```

Exportar uma cópia manual:

```powershell
npx wrangler d1 export 7chakras-producao --remote --env producao --output backup.sql
```

Depois de restaurar, rode a rotina de retenção esperando o próximo ciclo de 15 minutos, para que dados vencidos voltem a ser apagados.

## Trocar ou adicionar trabalhos

1. Coloque a foto em `src/assets/trabalhos/`, de preferência com 1600px de largura.
2. Adicione um item em [src/data/trabalhos.ts](src/data/trabalhos.ts), com título, estilo, região do corpo e descrição da imagem.
3. Publique de novo. Os tamanhos e formatos são gerados no build.

Dados de contato, endereço e horários ficam em [src/data/estudio.ts](src/data/estudio.ts).

## Documentos

- [RELATORIO.md](RELATORIO.md): conformidade, testes, medições e pendências.
- [LICENSES.md](LICENSES.md): origem e licença de fontes, imagens e dependências.
- [docs/LGPD-OPERACAO.md](docs/LGPD-OPERACAO.md): como atender pedidos de titulares e aplicar os prazos.
- [docs/PLANO-INCIDENTE.md](docs/PLANO-INCIDENTE.md): o que fazer em caso de vazamento.
