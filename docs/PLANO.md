# Plano do projeto 7Chakras Tattoo

## Objetivo

Apresentar o trabalho, o tatuador e o ateliê, e transformar visitantes em pedidos de orçamento.

## Telas

| Rota | Função |
| --- | --- |
| `/` | Apresentação, trabalhos em destaque, como funciona e localização |
| `/trabalhos` | Portfólio com filtro por região do corpo e ampliação de imagem |
| `/sobre` | Júnior Sparcks, o ateliê e os reconhecimentos |
| `/como-chegar` | Endereço, horários, rotas e mapa (carrega só com consentimento) |
| `/contato` | Formulário de orçamento |
| `/privacidade`, `/termos`, `/cookies` | Textos legais |
| `/404` | Página de erro útil, com status HTTP 404 |

## Modelo de dados (Cloudflare D1)

- `pedidos`: pedido em trânsito e registro de aceite. Nome, WhatsApp e mensagem são apagados assim que o e-mail é entregue.
- `limites`: controle de requisições por hash de IP. Sem IP em texto.
- `vitais`: contagem diária de métricas de velocidade por página. Sem dado pessoal.

## Dados pessoais coletados

| Campo | Finalidade |
| --- | --- |
| Nome | Saber com quem o estúdio vai falar |
| WhatsApp | Responder o pedido, que é o canal de atendimento do estúdio |
| Motivo | Separar orçamento de clientes e contato de tatuadores |
| Mensagem | Entender a ideia para fazer o orçamento |
| Aceite da política | Comprovar ciência da Política de Privacidade |
| Declaração de 18 anos | Impedir coleta de dados de crianças e adolescentes |

Não há e-mail do cliente, CPF, data de nascimento, endereço, dado de saúde nem envio de arquivos.

## Stack

- Astro (páginas estáticas) e TypeScript.
- Cloudflare Workers (API, cabeçalhos e rotina agendada) e D1 (SQLite gerenciado).
- Resend para o e-mail ao estúdio.
- Vitest, Playwright, axe e Lighthouse para verificação.

Motivo da escolha: o plano gratuito da Cloudflare permite uso comercial, inclui CDN, Brotli, banco com recuperação no tempo e rotina agendada, e o mesmo runtime roda localmente para teste.

## Design tokens

- Marca: amarelo `#FFB401`, extraído da logo.
- Ação principal: botão preto `#000000` com texto amarelo.
- Neutros: nove tons de cinza puro, de `#F5F5F5` a `#171717`, sobre branco.
- Semânticas: erro `#B3261E`, aviso `#7A5200`, sucesso `#1B6E33`.
- Tipografia: Grenze Gotisch 700 nos títulos e Hanken Grotesk 400 e 600 no texto, em cinco tamanhos, com corpo de 16px ou mais.
- Espaçamento em múltiplos de 4px, raio único de 4px, ícones lineares com traço de 2px.

## Direção visual

O site funciona como uma folha de flash impressa em duas cores. O elemento memorável é a abertura: amarelo chapado, lema do tatuador em letra gótica gigante e uma foto real de braço fechado. Todo o resto fica branco, preto e silencioso, para que as tatuagens sejam a única coisa com textura na página.
