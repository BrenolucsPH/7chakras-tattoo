# Origem e licenças

## Fontes

| Fonte | Pesos | Licença | Origem |
| --- | --- | --- | --- |
| Grenze Gotisch | 700 | SIL Open Font License 1.1 | Pacote `@fontsource/grenze-gotisch` |
| Hanken Grotesk | 400, 600 | SIL Open Font License 1.1 | Pacote `@fontsource/hanken-grotesk` |

As fontes são servidas pelo próprio site. A OFL permite uso comercial.

## Imagens e marca

Todo o material abaixo pertence ao estúdio ou às pessoas retratadas. Não tem licença aberta.

| Arquivo | Conteúdo | Origem | Situação |
| --- | --- | --- | --- |
| `src/assets/logo.png`, `public/favicon.png`, `public/apple-touch-icon.png` | Logo do estúdio | Foto de perfil de @7chakras.tattoo, 150x150px | Confirmar titularidade e enviar o arquivo original |
| `src/assets/junior-sparcks.jpg` | Retrato do tatuador | Post de 24/08/2026 de @7chakras.tattoo | Confirmar autorização de uso da imagem |
| `src/assets/trabalhos/poseidon.jpg` | Tatuagem | Post de 25/03/2026 | Confirmar autorização da pessoa tatuada |
| `src/assets/trabalhos/tigre-samurai.jpg` | Tatuagem | Post de 19/12/2025 | Confirmar autorização da pessoa tatuada |
| `src/assets/trabalhos/tigre-costas.jpg` | Tatuagem | Post de 28/08/2026 | Confirmar autorização da pessoa tatuada |
| `src/assets/trabalhos/felino.jpg` | Tatuagem | Post de 10/11/2026 | Confirmar autorização da pessoa tatuada |
| `src/assets/trabalhos/espirito-livre.jpg` | Tatuagem | Reel de 08/09/2026 | Confirmar autorização da pessoa tatuada |
| `src/assets/trabalhos/caveira.jpg` | Tatuagem | Post de 04/09/2026 | Confirmar autorização da pessoa tatuada |
| `src/assets/trabalhos/gueixa.jpg` | Decalque | Post de 31/08/2026 | Confirmar autorização da pessoa tatuada |
| `public/og.jpg` | Imagem de compartilhamento | Composição da abertura do site | Mesma situação da foto Poseidon |

Metadados das fotos, incluindo localização, foram removidos.

Ficaram de fora do site, por retratarem personagens de terceiros protegidos por direito autoral: Ghost Face, Dhalsim e Gaara. A foto com a marca da Milênio Expo Tattoo também não foi usada.

Os ícones são traços simples desenhados para este projeto, em `src/components/Icone.astro`.

## Dados públicos

| Dado | Fonte | Consulta |
| --- | --- | --- |
| Endereço, telefone, horários e nota | Ficha do Google da 7Chakras Tattoo | 22/11/2026 |
| Razão social e CNPJ | Dados públicos da Receita Federal, via Econodata | 22/11/2026 |
| CEP e bairro | ViaCEP | 22/11/2026 |
| Biografia, prêmios e convenções | Perfis @7chakras.tattoo e @7chakras_tattoo | 22/11/2026 |

## Dependências

Enviada ao navegador:

| Pacote | Licença |
| --- | --- |
| `web-vitals` | Apache-2.0 |

Usadas para construir o site, sem ir para o navegador: `astro` (MIT), `@astrojs/sitemap` (MIT), `sharp` (Apache-2.0).

Ferramentas de desenvolvimento: `wrangler` (MIT ou Apache-2.0), `vitest` (MIT), `@cloudflare/vitest-plugin` (MIT), `@playwright/test` (Apache-2.0), `@axe-core/playwright` (MPL-2.0), `lighthouse` (Apache-2.0), `eslint` (MIT), `typescript` (Apache-2.0), `secretlint` (MIT).

### Aviso sobre licença LGPL

O binário `@img/sharp-win32-x64` inclui a biblioteca libvips, sob LGPL-3.0. Ele só roda no computador ou servidor de build para gerar as imagens e não é distribuído com o site. Isso não obriga a abrir o código do site.

Nenhuma dependência usa GPL ou AGPL.
