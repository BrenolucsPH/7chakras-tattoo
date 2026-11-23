# Plano de resposta a incidente de dados

Plano adotado pela 7 Chakras Tattoo Studio LTDA.

## Responsáveis

| Função | Pessoa | Contato |
| --- | --- | --- |
| Responsável pelo incidente | Júnior Sparcks | WhatsApp (31) 99880-7642 |
| Suporte técnico | Quem mantém o site | Anotar quando contratar |
| Assessoria jurídica | Contador ou advogado da empresa | Anotar se houver |

## Primeira hora

1. Anote data e hora em que soube do problema. O prazo legal conta a partir daqui.
2. Conte o mínimo de pessoas necessário e não apague registros.
3. Contenha o problema:
   - troque `RESEND_API_KEY` e `IP_HASH_SECRET` com `npx wrangler secret put NOME --env producao`. Guarde o `IP_HASH_SECRET` antigo em local seguro por 6 meses, pois ele abre os registros de acesso já gravados;
   - revogue tokens de API na Cloudflare e na Resend;
   - troque senhas e ative dois fatores na Cloudflare, na Resend e no e-mail do estúdio;
   - se necessário, retire o formulário do ar removendo `RESEND_API_KEY`. O site passa a orientar o contato pelo WhatsApp.

## Até 24 horas

Levante:

- o que aconteceu e como foi descoberto;
- quais dados foram afetados (nome, WhatsApp, mensagem) e quantas pessoas;
- se os dados estavam no banco do site ou na caixa de e-mail;
- período exposto, usando os logs do Worker no painel da Cloudflare.

Os logs não têm dados pessoais. O campo `protocolo` permite localizar um pedido na caixa de e-mail.

## Até 3 dias úteis

Se o incidente puder causar risco ou dano relevante aos titulares, comunique a **ANPD** e as **pessoas afetadas** em até 3 dias úteis contados da ciência (Resolução CD/ANPD nº 15/2024). Faça a comunicação à ANPD pelo canal indicado no site oficial da autoridade. Se faltar alguma informação, comunique assim mesmo e complemente depois.

### Modelo de comunicado aos titulares

> **Aviso sobre seus dados na 7Chakras Tattoo**
>
> Em [data], identificamos [descrição simples do ocorrido]. Os dados possivelmente afetados são: [dados]. O período foi [período].
>
> Já tomamos estas medidas: [medidas]. Para se proteger, recomendamos: [por exemplo, desconfiar de mensagens pedindo pagamento em nome do estúdio].
>
> Para tirar dúvidas ou exercer seus direitos, fale com a gente pelo WhatsApp (31) 99880-7642.
>
> 7 Chakras Tattoo Studio LTDA, CNPJ 43.546.876/0001-40

## Depois

Registre o incidente, as decisões e as provas, e guarde por pelo menos 5 anos. Corrija a causa, teste a correção e atualize este plano.
