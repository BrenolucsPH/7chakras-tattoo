# Relatório final: 7Chakras Tattoo

Data: 22/11/2026. Versão avaliada: branch `main`.

## 1. Resumo

Site completo em pt-BR com início, portfólio filtrável, sobre, como chegar com mapa, orçamento, páginas legais e 404.
Backend próprio com validação, limite de tentativas, retenção automática de dados e 209 testes automatizados aprovados.
Lighthouse mobile: 100 em Performance, Acessibilidade, Boas Práticas e SEO nas cinco páginas principais, em servidor local.
**Não foi publicado.** Domínio, Cloudflare, e-mail real, DNS e backup em nuvem dependem das suas contas e não foram testados em produção.
Faltam de você: logo original, fotos de fineline, autorização das imagens e revisão jurídica. Nenhuma falha crítica ou alta está aberta.

## 2. Tabela de conformidade

Contagem das 141 regras: **96 Atendidas, 13 Parciais, 0 Não atendidas e 32 Não se aplica**. Toda linha Parcial explica o que falta.

### Design

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| DES-01 | Atendida | `src/styles/global.css` | Sem gradientes. Amarelo sólido da logo |
| DES-02 | Atendida | `src/styles/global.css` | Fundo branco, contraste AA, um destaque amarelo. Sem neon |
| DES-03 | Atendida | `src/styles/global.css` | Sem blur ou transparência |
| DES-04 | Atendida | `src/styles/global.css` | Nenhuma sombra |
| DES-05 | Atendida | Revisão das páginas | Nenhum eyebrow |
| DES-06 | Atendida | Revisão das páginas | Sem tag ao vivo. A nota do Google informa a data da consulta |
| DES-07 | Atendida | `src/pages/trabalhos.astro` | Filtros em um único estilo neutro |
| DES-08 | Não se aplica | Revisão das páginas | Sem KPIs |
| DES-09 | Não se aplica | Revisão das páginas | Sem indicadores de variação |
| DES-10 | Atendida | Busca nos arquivos da interface | Nenhum emoji |
| DES-11 | Atendida | `src/components/Icone.astro` | Sem ícone de brilho |
| DES-12 | Não se aplica | Revisão das páginas | Sem gráficos |
| DES-13 | Não se aplica | Revisão das páginas | Sem gráficos |
| DES-14 | Não se aplica | Revisão das páginas | Sem gráficos |
| DES-15 | Não se aplica | Revisão das páginas | Sem sparklines |
| DES-16 | Atendida | Revisão das páginas | Sem saudação genérica |
| DES-17 | Atendida | `src/styles/global.css` | Sem faixa colorida em cards |
| DES-18 | Atendida | `src/components/Cabecalho.astro` | Menu no topo, só com telas reais |
| DES-19 | Atendida | `tests/e2e/site.spec.ts` | Filtros, menu, galeria e links testados. Sem JavaScript, os controles que dependem dele somem |
| DES-20 | Atendida | Revisão das páginas | Sem blocos de texto genérico |
| DES-21 | Atendida | `docs/PLANO.md`, `src/styles/global.css` | Marca, ação, 9 neutros e 3 semânticas |
| DES-22 | Atendida | `src/styles/global.css` | 2 famílias, 5 tamanhos, corpo de 16px |
| DES-23 | Atendida | `src/styles/global.css`, `Icone.astro` | Múltiplos de 4px, raio único de 4px, ícones lineares de 2px |
| DES-24 | Atendida | `src/data/` | Só conteúdo real, com fontes em `LICENSES.md` |
| DES-25 | Atendida | `src/styles/global.css` | Sem modo escuro |
| DES-26 | Atendida | Capturas em 360px e 1280px | Revisão tela a tela. Saíram: CTA duplicado no celular, bloco lateral na tela de sucesso e frase sem função em Sobre |

### UX/UI

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| UX-01 | Atendida | `Cabecalho.astro` | 4 itens no menu e um CTA principal |
| UX-02 | Atendida | `trabalhos.astro`, `shared/validacao.ts` | Galeria filtrável em blocos e telefone agrupado |
| UX-03 | Atendida | `Cabecalho.astro` | Trabalhos no início e orçamento no fim do menu |
| UX-04 | Atendida | `global.css` | Um botão de destaque por seção |
| UX-05 | Atendida | `site.spec.ts` (áreas de toque) | Mínimo de 44px e barra fixa na zona do polegar |
| UX-06 | Atendida | `Cabecalho.astro` | Logo no topo à esquerda leva à home |
| UX-07 | Atendida | `contato.astro` | `autocomplete` e motivo padrão. Busca por CEP não se aplica: não há campo de endereço |
| UX-08 | Atendida | `validacao.test.ts` | Telefone aceito em vários formatos e normalizado |
| UX-09 | Atendida | Capturas | Uma tarefa principal por tela |
| UX-10 | Atendida | `contato.astro` | Formulário com 4 campos e 2 confirmações |
| UX-11 | Atendida | `global.css` | Rótulo junto do campo |
| UX-12 | Atendida | `global.css` | Um estilo para cada função |
| UX-13 | Atendida | `global.css` | Seções, listas e tabelas agrupadas por fundo e linha |
| UX-14 | Atendida | `formulario.spec.ts`, `medicoes/rede-lenta.json` | Estado de envio imediato e INP medido de 32ms |
| UX-15 | Atendida | `contato.astro`, `formulario.spec.ts` | Tela de sucesso com protocolo e próximo passo |
| UX-16 | Atendida | `contato.astro`, `formulario.ts` | Informa 2 minutos e salva rascunho |
| UX-17 | Atendida | `formulario.spec.ts` | Barra de progresso e recuperação de rascunho. Sem lembrete por e-mail |
| UX-18 | Atendida | `formulario.spec.ts` | "Faltam N itens" |
| UX-19 | Atendida | `formulario.spec.ts`, `404.astro` | Validação em tempo real, erros que orientam e 404 útil |
| UX-20 | Atendida | `formulario.spec.ts`, `consentimento.spec.ts` | Carregando, vazio, erro e sucesso no formulário, na galeria e no mapa |

### Performance

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| PERF-01 | Atendida | `CartaoTrabalho.astro`, `site.spec.ts` | AVIF, WebP, `srcset`, largura e altura |
| PERF-02 | Atendida | `site.spec.ts` | Imagem principal com prioridade, demais sob demanda |
| PERF-03 | Não se aplica | Revisão | Sem busca ou autocomplete remoto |
| PERF-04 | Não se aplica | Revisão | O único envio precisa da confirmação do servidor |
| PERF-05 | Atendida | `dist/_astro` | JavaScript por página, 21 KB somando todas as páginas, antes da compressão. Nenhum terceiro antes do aceite |
| PERF-06 | Atendida | `astro.config.mjs` | Páginas estáticas |
| PERF-07 | Não se aplica | Revisão | 7 itens na galeria |
| PERF-08 | Atendida | `Base.astro` | Fontes próprias, 3 pesos, `font-display: swap` |
| PERF-09 | Atendida | `formulario.ts` | Botão bloqueado durante o envio |
| PERF-10 | Não se aplica | Revisão | Sem chat ou respostas em streaming |
| PERF-11 | Atendida | `package.json` | 5 dependências de produção |
| PERF-12 | Atendida | `worker/pedidos.ts` | Consulta limitada a 50 linhas no servidor. Não há listagem pública |
| PERF-13 | Não se aplica | `worker/` | Sem consultas relacionadas |
| PERF-14 | Atendida | Busca por `SELECT *` | 0 ocorrências |
| PERF-15 | Atendida | `EXPLAIN QUERY PLAN` | Passou de `SCAN` com ordenação temporária para `SEARCH` por índice |
| PERF-16 | Não se aplica | `wrangler.jsonc` | O D1 é acessado por binding gerenciado |
| PERF-17 | Atendida | `worker/email.ts`, `api.test.ts` | Limite de 8s e uma nova tentativa com espera |
| PERF-18 | Atendida | `worker/retencao.ts` | E-mail em segundo plano e reenvio a cada 15 minutos |
| PERF-19 | Não se aplica | Medições | Sem consulta lenta |
| PERF-20 | Atendida | `curl` com `Content-Encoding: br` | Brotli confirmado no runtime local |
| PERF-21 | Atendida | `worker/seguranca.ts` | Um ano e `immutable` para arquivos com hash |
| PERF-22 | Parcial | `wrangler.jsonc` | A CDN da Cloudflare só entra após publicar. Não testado em produção |
| PERF-23 | Parcial | `README.md` | D1 não tem região no Brasil. O guia usa a mais próxima (`enam`). Só o formulário acessa o banco |
| PERF-24 | Não se aplica | Plataforma | Distribuição automática nos Workers |
| PERF-25 | Parcial | `/api/vitais`, `npm run vitais` | Medição real pronta, ativa só com aceite. Ainda não há visitantes reais |
| PERF-26 | Atendida | `medicoes/` | Medido antes e depois. Todas as metas atingidas |
| PERF-27 | Não se aplica | `wrangler.jsonc` | Backend com 2 rotas. Os logs do Worker bastam |
| PERF-28 | Atendida | `medicoes/rede-lenta.json` | Celular emulado, 4G lento e 3G. Não testado em aparelho físico |

### Segurança

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| SEG-01 | Não se aplica | Revisão | Sem login |
| SEG-02 | Não se aplica | Revisão | Sem senhas |
| SEG-03 | Não se aplica | `api.test.ts` | Sem admin. `/admin` e `/painel` respondem 404 |
| SEG-04 | Não se aplica | Revisão | Sem redefinição de senha |
| SEG-05 | Não se aplica | `consentimento.spec.ts` | O site não grava cookies |
| SEG-06 | Atendida | `worker/api.ts`, `api.test.ts` | Origin e JSON obrigatórios |
| SEG-07 | Não se aplica | `api.test.ts` | Nenhuma rota lê registro por ID |
| SEG-08 | Parcial | `migrations/`, `wrangler.jsonc` | Banco sem acesso público, só pelo Worker. D1 não tem RLS. Backup em nuvem não testado |
| SEG-09 | Atendida | `worker/`, `api.test.ts` | Consultas parametrizadas. A única coluna dinâmica vem de lista fixa |
| SEG-10 | Atendida | `shared/validacao.ts`, testes | Tipo, tamanho, formato e lista permitida |
| SEG-11 | Atendida | CSP, `formulario.spec.ts` | Sem `innerHTML` com conteúdo do usuário e e-mail só em texto |
| SEG-12 | Não se aplica | Revisão | Sem envio de arquivos |
| SEG-13 | Não se aplica | Revisão | Sem pagamento |
| SEG-14 | Atendida | `worker/`, `dist/` | Chaves só no servidor |
| SEG-15 | Atendida | `worker/ambiente.ts`, `verificar-ambiente.mjs` | Validação por ambiente, `.env` ignorado |
| SEG-16 | Atendida | `npm run segredos`, busca no histórico | Secretlint limpo. Única ocorrência no histórico é valor fictício de teste. Gitleaks não foi usado |
| SEG-17 | Atendida | Seção 7 | Nenhuma chave real foi criada ou exposta, nada a revogar |
| SEG-18 | Atendida | `worker/api.ts`, `api.test.ts` | Erros genéricos ao usuário |
| SEG-19 | Parcial | `api.test.ts` | Redirecionamento e HSTS testados no código. Certificado real depende do domínio |
| SEG-20 | Atendida | `api.test.ts` | Nenhum CORS liberado |
| SEG-21 | Atendida | `worker/seguranca.ts`, `api.test.ts` | Todos os cabeçalhos, sem `unsafe-inline` |
| SEG-22 | Atendida | `worker/limites.ts`, `api.test.ts` | 6 por hora e bloqueio progressivo de 15 min a 24 h |
| SEG-23 | Parcial | `worker/log.ts`, `retencao.ts` | Logs e alertas prontos. O aviso externo precisa do webhook |
| SEG-24 | Atendida | `npm audit` | 0 vulnerabilidades, lockfile versionado |
| SEG-25 | Atendida | `api.test.ts` | `.env`, `.git`, configs, código e backups respondem 404. 0 source maps |
| SEG-26 | Atendida | Seção 3 | Revisão regra por regra |
| SEG-27 | Atendida | Seção 3 | Ataques executados. Teste de invasão externo não foi feito |

### LGPD

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| LGPD-01 | Atendida | `/privacidade`, `/termos` | Modelos. Exigem revisão jurídica |
| LGPD-02 | Atendida | `worker/pedidos.ts`, `api.test.ts` | Desmarcado, com data, versão e protocolo |
| LGPD-03 | Atendida | `consentimento.spec.ts` | Recusar igual a Aceitar, categorias e link no rodapé |
| LGPD-04 | Atendida | `consentimento.spec.ts` | 0 terceiros e 0 cookies antes do aceite |
| LGPD-05 | Não se aplica | Revisão | Sem marketing |
| LGPD-06 | Não se aplica | Revisão | Sem e-mail de marketing |
| LGPD-07 | Atendida | Seção 4 | Cada campo tem finalidade |
| LGPD-08 | Parcial | `worker/retencao.ts`, `docs/LGPD-OPERACAO.md` | Automático no banco. Na caixa de e-mail, a exclusão é manual |
| LGPD-09 | Atendida | `/privacidade`, `docs/LGPD-OPERACAO.md` | Canal com prazo de 15 dias e procedimento |
| LGPD-10 | Atendida | `/privacidade` | Canal de privacidade. Falta definir um e-mail dedicado, se desejar |
| LGPD-11 | Parcial | `docs/PLANO-INCIDENTE.md` | Plano e comunicado prontos. Falta preencher os responsáveis |
| LGPD-12 | Atendida | `validacao.ts`, `api.test.ts` | Bloqueio para menores de 18 por autodeclaração |
| LGPD-13 | Atendida | `/privacidade` | Transferência internacional informada |

### Consumidor

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| CDC-01 | Não se aplica | `Rodape.astro` | Sem venda. Razão social, CNPJ e endereço aparecem mesmo assim |
| CDC-02 | Não se aplica | Revisão | Sem compra a distância |
| CDC-03 | Não se aplica | Revisão | Sem assinatura |
| CDC-04 | Não se aplica | Revisão | Sem renovação |
| CDC-05 | Não se aplica | Revisão | Sem preço no site |
| CDC-06 | Não se aplica | Revisão | Sem promoção |
| CDC-07 | Atendida | `sobre.astro` | Sem depoimentos. Só a nota real do Google, com data |

### Direitos autorais

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| IP-01 | Parcial | `LICENSES.md` | Fontes e código ok. Fotos e logo precisam da sua confirmação. Personagens de terceiros foram retirados |
| IP-02 | Atendida | `LICENSES.md` | Nenhum logo de parceiro ou evento |
| IP-03 | Atendida | `LICENSES.md` | Sem GPL. LGPL só na ferramenta de imagens, usada no build |

### Acessibilidade

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| A11Y-01 | Atendida | axe em 8 páginas, 2 tamanhos | 0 violações WCAG 2.1 AA |
| A11Y-02 | Atendida | `src/data/trabalhos.ts`, axe | Descrição em toda foto |
| A11Y-03 | Atendida | `site.spec.ts` | Teclado, foco, pular conteúdo e galeria |
| A11Y-04 | Atendida | axe, `contato.astro` | HTML semântico e erros anunciados. Não testado com leitor de tela real |
| A11Y-05 | Atendida | `global.css` | Erro com texto, não só cor. `prefers-reduced-motion` respeitado |

### Itens extras

| Código | Status | Evidência | Observação |
| --- | --- | --- | --- |
| EXT-01 | Atendida | `npm run verificar`, `npm run test:e2e` | 108 testes de API e 101 no navegador, em celular e desktop |
| EXT-02 | Parcial | `npm run db:testar-restauracao` | Restauração ensaiada localmente. Time Travel em nuvem não testado |
| EXT-03 | Parcial | `wrangler.jsonc` | Três ambientes configurados. Homologação e produção ainda não foram criadas |
| EXT-04 | Atendida | `site.spec.ts` | 360, 768 e 1280px sem rolagem horizontal |
| EXT-05 | Atendida | `site.spec.ts`, `Base.astro` | Title, description, H1, sitemap, robots, OG e 404 real |
| EXT-06 | Atendida | `validacao.ts`, `estudio.ts` | pt-BR, dd/mm/aaaa, America/Sao_Paulo e telefone. Sem CPF, CNPJ digitado ou moeda |
| EXT-07 | Parcial | `README.md` | Registros listados. Depende do seu domínio |
| EXT-08 | Parcial | `worker/log.ts` | Logs sem dados pessoais testados. Alerta externo depende do webhook |
| EXT-09 | Atendida | `formulario.spec.ts`, `consentimento.spec.ts`, `api.test.ts` | Queda de e-mail, mapa e servidor tratadas |
| EXT-10 | Não se aplica | Revisão | O site não tem esse tipo de recurso |
| EXT-11 | Atendida | `README.md`, `.env.example`, `LICENSES.md` | Projeto refeito do zero a partir do README |
| EXT-12 | Atendida | `git log` | Commits pequenos e nenhum segredo versionado |

## 3. Relatório de falhas de segurança

### Falhas encontradas

| Falha | Severidade | Como reproduzir | Correção | Status |
| --- | --- | --- | --- | --- |
| Propriedades herdadas passavam pela lista de notas em `/api/vitais` e geravam erro 500 | Baixa | `POST /api/vitais` com `{"rota":"/","metrica":"LCP","nota":"constructor"}` | `Object.hasOwn` e teste | Corrigida |
| Caminho da URL era gravado no log de erro e poderia conter dado pessoal | Baixa | Provocar erro em URL com texto livre | Caminho removido do log | Corrigida |
| Tentativas feitas durante o bloqueio inflavam a contagem seguinte | Baixa | Insistir durante o bloqueio | Contagem congelada no bloqueio | Corrigida |
| HSTS com `includeSubDomains` poderia derrubar subdomínios sem HTTPS | Baixa | Publicar em domínio com subdomínio HTTP | Diretiva removida | Corrigida |

Nenhuma falha crítica, alta ou média foi encontrada.

### Testes de ataque (SEG-27)

| O que foi tentado | Resultado | Evidência | Severidade se falhasse | Correção |
| --- | --- | --- | --- | --- |
| SQL injection no nome | Passou, 422 | `api.test.ts` | Crítica | Não precisou |
| SQL injection na mensagem | Passou, salvo como texto | `api.test.ts` | Crítica | Não precisou |
| SQL injection na coluna de medição | Passou, 422 | `api.test.ts` | Crítica | Não precisou |
| Script nos campos | Passou, sem execução | `formulario.spec.ts` | Alta | Não precisou |
| Injeção de cabeçalho no e-mail | Passou, 422 | `api.test.ts` | Alta | Não precisou |
| Envio sem Origin, de outro site, parecido e nulo (CSRF) | Passou, 403 | `api.test.ts` | Alta | Não precisou |
| Formatos que evitam preflight | Passou, 415 | `api.test.ts` | Alta | Não precisou |
| CORS de outra origem | Passou, sem liberação | `api.test.ts` | Alta | Não precisou |
| Força bruta no formulário | Passou, 429 e bloqueio progressivo | `api.test.ts` | Média | Não precisou |
| Corpo gigante e JSON quebrado | Passou, 413 e 400 | `api.test.ts` | Média | Não precisou |
| Propriedades herdadas | Falhou, depois passou | `api.test.ts` | Baixa | Corrigida |
| Rotas de admin | Passou, 404 | `api.test.ts` | Crítica | Não precisou |
| Dados de outro usuário trocando o ID | Passou, rota não existe | `api.test.ts` | Crítica | Não precisou |
| `.env`, `.git`, configs, código e backups | Passou, 404 | `api.test.ts` | Crítica | Não precisou |
| Dados pessoais em logs | Passou, ausentes | `api.test.ts` | Alta | Não precisou |
| Rastreador antes do aceite | Passou, 0 requisições | `consentimento.spec.ts` | Alta | Não precisou |
| Força bruta em login | Não testado: não há login | Revisão | Não se aplica | Não se aplica |
| Upload de arquivo proibido | Não testado: não há upload | Revisão | Não se aplica | Não se aplica |
| Alterar preço na requisição | Não testado: não há preço | Revisão | Não se aplica | Não se aplica |
| Ataques contra o ambiente publicado | **Não testado** | Site ainda não publicado | Variável | Repetir após publicar |

Os testes reduzem o risco, mas não provam ausência total de falhas.

## 4. Mapa de dados pessoais

| Campo | Finalidade | Base legal | Prazo de guarda | Onde fica |
| --- | --- | --- | --- | --- |
| Nome | Identificar quem pediu | Art. 7º, V | Até a entrega do e-mail, máximo de 30 dias no banco. Até 12 meses no e-mail | Cloudflare D1, Resend em trânsito, e-mail do estúdio |
| WhatsApp | Responder o pedido | Art. 7º, V | Igual ao nome | Igual ao nome |
| Mensagem | Fazer o orçamento | Art. 7º, V | Igual ao nome | Igual ao nome |
| Motivo | Separar o tipo de contato | Art. 7º, V | 5 anos, sem identificar a pessoa | Cloudflare D1 e e-mail |
| Aceite (data, versão, protocolo) | Comprovar ciência da política | Art. 7º, IX | 5 anos | Cloudflare D1 e e-mail |
| Declaração de 18 anos | Evitar dados de menores | Art. 7º, IX | Não é armazenada, só validada no envio | Nenhum |
| Hash do IP | Bloquear abuso | Art. 7º, IX | 48 horas sem novas tentativas | Cloudflare D1 |
| Medição de velocidade | Avaliar desempenho | Art. 7º, I | 400 dias, agregada e sem identificação | Cloudflare D1 |
| Rascunho do formulário | Não perder o texto | Art. 7º, V | Até fechar a aba | Navegador do visitante |
| Escolha de cookies | Respeitar a preferência | Art. 7º, IX | Até limpar o navegador | Navegador do visitante |

Cloudflare, Resend e Google podem tratar dados fora do Brasil, o que está informado na política.

## 5. Medições de performance

Ferramenta: Lighthouse 13.6.0, perfil móvel, 4G lento simulado e CPU 4x mais lenta. Servidor local (workerd), sem a latência real da internet. Arquivos em `medicoes/`.

| Página | Performance antes | Depois | LCP antes | LCP depois | CLS | Peso antes | Peso depois |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 100 | 100 | 1,66s | 1,28s | 0 | 362 KB | 208 KB |
| `/trabalhos` | 99 | 100 | 2,16s | 1,41s | 0 | 232 KB | 138 KB |
| `/sobre` | 100 | 100 | 1,68s | 1,69s | 0 | 129 KB | 129 KB |
| `/como-chegar` | 100 | 100 | 1,41s | 1,39s | 0 | 69 KB | 69 KB |
| `/contato` | 100 | 100 | 1,40s | 1,40s | 0 | 72 KB | 72 KB |

Na medição final, Acessibilidade, Boas Práticas e SEO ficaram em 100 nas cinco páginas. As páginas legais não passaram pelo Lighthouse, mas passaram no axe e nos testes de SEO.

Celular emulado em 360px, CPU 4x mais lenta (Playwright):

| Rede | Página | LCP | CLS | INP |
| --- | --- | --- | --- | --- |
| 4G lento | `/` | 0,91s | 0 | 32ms |
| 4G lento | `/trabalhos` | 0,99s | 0 | 32ms |
| 4G lento | `/contato` | 0,73s | 0 | 32ms |
| 3G | `/` | 2,00s | 0 | 32ms |
| 3G | `/trabalhos` | 2,51s | 0 | 32ms |
| 3G | `/contato` | 1,21s | 0 | 32ms |

A galeria em 3G ficou 0,01s acima do limite de 2,5s. A meta do projeto no perfil móvel foi cumprida.

## 6. Suposições

- Stack: Astro, Cloudflare Workers, D1 e Resend, por custo baixo, uso comercial permitido no plano gratuito e teste local fiel à produção.
- Endereço: usei Centro e CEP 32510-016, confirmados na Receita e no ViaCEP. O Google mostra Senhora de Fátima e CEP 32900-000.
- Nome artístico "Júnior Sparcks". O nome civil do sócio, público no CNPJ, não foi exposto no site.
- Prêmio Top Of Mind Brazil veio da bio de @7chakras_tattoo, sem ano ou comprovante.
- Tatuadores são atendidos pelo motivo "Parceria entre tatuadores" no formulário.
- Formulário só para maiores de 18 anos, por autodeclaração.
- Prazos de guarda propostos: 30 dias, 12 meses, 5 anos, 48 horas e 400 dias.
- WhatsApp usado como canal de privacidade, por não haver e-mail público do estúdio.

### Onde segui um caminho diferente do documento

- **Critério "toda regra Atendida ou Não se aplica":** não dá para cumprir antes de publicar. As linhas Parciais dependem das suas contas, e marcá-las como Atendidas seria falso.
- **LGPD-02:** mantive o checkbox, mas a base legal para responder um orçamento é procedimento preliminar a contrato, não consentimento. Assim, retirar o aceite não impede o estúdio de guardar o que a lei exige. O advogado deve validar.
- **Personagens de terceiros:** Ghost Face, Dhalsim e Gaara ficaram fora, mesmo sendo trabalhos importantes, por risco de direito autoral. Podem voltar se você assumir esse risco.

## 7. O que você precisa fazer

**Antes de publicar**

1. Enviar a **logo em alta resolução**. A disponível tem só 150x150px.
2. Enviar **fotos de fineline**. O site anuncia o estilo, mas o portfólio coletado só tem blackwork e um estudo old school.
3. Confirmar **autorização de imagem** das pessoas nas fotos e do retrato do tatuador.
4. Levar **Política de Privacidade, Termos, Cookies e plano de incidente** para revisão de um advogado.
5. Confirmar o **Prêmio Top Of Mind** e o **endereço**, e corrigir a ficha do Google se for o caso.
6. Preencher os responsáveis em `docs/PLANO-INCIDENTE.md`.

**Para publicar** (passo a passo no `README.md`)

7. Criar contas na **Cloudflare** e na **Resend** e registrar o **domínio**.
8. Criar os bancos, preencher os IDs e o domínio em `wrangler.jsonc`.
9. Cadastrar `IP_HASH_SECRET`, `RESEND_API_KEY`, `EMAIL_DESTINO` e `EMAIL_REMETENTE`.
10. Configurar no DNS: **SPF, DKIM e DMARC**.
11. Ativar a proteção de dois fatores na Cloudflare, na Resend e no e-mail do estúdio.

**Depois de publicar**

12. Enviar um pedido real, repetir o Lighthouse e testar um restore do D1.
13. Configurar `ALERTA_WEBHOOK_URL` para receber alertas.
14. Apagar todo mês os pedidos vencidos da caixa de e-mail (`docs/LGPD-OPERACAO.md`).

Não há chaves comprometidas a trocar. Como o site não tem pagamento, teste de invasão contratado é opcional.
