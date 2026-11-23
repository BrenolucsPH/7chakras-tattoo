# Rotina de privacidade do estúdio

Rotina adotada pela 7 Chakras Tattoo Studio LTDA.

## O que o sistema faz sozinho

A cada 15 minutos, o site:

- reenvia pedidos que ainda não chegaram ao e-mail;
- apaga nome, WhatsApp e mensagem assim que o e-mail é entregue;
- anonimiza pedidos não entregues após 30 dias;
- exclui códigos derivados de IP após 48 horas sem novas tentativas;
- exclui registros de acesso do formulário após 6 meses (Marco Civil, art. 15);
- exclui registros de aceite após 5 anos;
- exclui medições de velocidade após 400 dias.

## O que o estúdio faz

### Todo mês

Abra a caixa de e-mail que recebe os pedidos e apague os que passaram da data informada no fim de cada mensagem ("apague este e-mail até dd/mm/aaaa") e não viraram atendimento. Esvazie também a lixeira.

Faça o mesmo com conversas de orçamento no WhatsApp que não viraram atendimento.

### Quando alguém pedir acesso, correção ou exclusão

1. Confirme que a pessoa é a titular: a conversa deve vir do mesmo número informado no pedido.
2. Procure o pedido na caixa de e-mail pelo nome, pelo telefone ou pelo protocolo (`7C-XXXXXXXX`).
3. Atenda:
   - **Acesso ou portabilidade:** envie uma cópia do conteúdo do pedido.
   - **Correção:** ajuste os dados no atendimento.
   - **Exclusão:** apague o e-mail e a conversa, salvo o que a lei obrigar a manter.
4. Se o pedido ainda estiver no banco por falha de entrega, apague com:

   ```powershell
   npx wrangler d1 execute DB --remote --env producao --command "UPDATE pedidos SET nome = NULL, whatsapp = NULL, mensagem = NULL, status = 'expirado' WHERE protocolo = '7C-XXXXXXXX'"
   ```

5. Responda em até 15 dias e anote data, pedido e resposta, sem copiar dados desnecessários.

### Ordem judicial sobre registros de acesso

O IP fica cifrado. Só abra com ordem judicial, usando `scripts/abrir-registro.mjs` e o `IP_HASH_SECRET`.

### Foto de cliente no portfólio

Publique apenas com autorização da pessoa. Para os próximos clientes, use [o modelo de autorização](modelos/autorizacao-de-imagem.md). Se ela pedir a retirada, remova o item de `src/data/trabalhos.ts`, apague a foto e publique o site de novo.

## Quando mudar a política

Ao alterar a Política de Privacidade, atualize `VERSAO_POLITICA` em `shared/validacao.ts`, para que os novos aceites registrem a versão correta.
