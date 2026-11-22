import { formatarWhatsapp, MOTIVOS, type Motivo } from '../shared/validacao';
import type { Env } from './ambiente';
import { nomeDoErro, registrar } from './log';

export interface PedidoParaEmail {
  protocolo: string;
  nome: string;
  whatsapp: string;
  motivo: Motivo;
  mensagem: string;
  aceite_em: string;
  versao_politica: string;
}

export type ResultadoEnvio = 'enviado' | 'desativado' | 'falhou';

const TEMPO_LIMITE_MS = 8000;
const ESPERA_NOVA_TENTATIVA_MS = 600;
const DOZE_MESES_MS = 365 * 24 * 60 * 60 * 1000;

const dataHoraBR = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short',
});
const dataBR = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/** E-mail só em texto: o conteúdo do visitante nunca é interpretado como HTML. */
export function montarEmail(pedido: PedidoParaEmail): { assunto: string; texto: string } {
  const aceite = new Date(pedido.aceite_em);
  const excluirAte = new Date(aceite.getTime() + DOZE_MESES_MS);
  const motivo = MOTIVOS[pedido.motivo];

  return {
    assunto: `${motivo}: pedido ${pedido.protocolo}`,
    texto: [
      `Novo pedido pelo site (${pedido.protocolo})`,
      '',
      `Nome: ${pedido.nome}`,
      `WhatsApp: ${formatarWhatsapp(pedido.whatsapp)}`,
      `Responder: https://wa.me/${pedido.whatsapp}`,
      `Motivo: ${motivo}`,
      '',
      'Mensagem:',
      pedido.mensagem,
      '',
      '---',
      `Aceite da Política de Privacidade v${pedido.versao_politica} em ${dataHoraBR.format(aceite)} (horário de Brasília).`,
      `Se não virar atendimento, apague este e-mail até ${dataBR.format(excluirAte)}.`,
    ].join('\n'),
  };
}

async function tentarEnvio(env: Env, pedido: PedidoParaEmail): Promise<'ok' | 'repetir' | 'erro'> {
  const { assunto, texto } = montarEmail(pedido);
  try {
    const resposta = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        // A mesma chave impede e-mail duplicado se a rotina reenviar o pedido.
        'Idempotency-Key': pedido.protocolo,
      },
      body: JSON.stringify({
        from: env.EMAIL_REMETENTE,
        to: [env.EMAIL_DESTINO],
        subject: assunto,
        text: texto,
      }),
    });
    if (resposta.ok) return 'ok';
    registrar('aviso', 'email.recusado', { protocolo: pedido.protocolo, status: resposta.status });
    return resposta.status === 429 || resposta.status >= 500 ? 'repetir' : 'erro';
  } catch (erro) {
    registrar('aviso', 'email.indisponivel', {
      protocolo: pedido.protocolo,
      erro: nomeDoErro(erro),
    });
    return 'repetir';
  }
}

/** Uma tentativa e, no máximo, uma repetição com espera. */
export async function enviarPedido(env: Env, pedido: PedidoParaEmail): Promise<ResultadoEnvio> {
  if (!env.RESEND_API_KEY || !env.EMAIL_DESTINO || !env.EMAIL_REMETENTE) return 'desativado';

  const primeira = await tentarEnvio(env, pedido);
  if (primeira === 'ok') return 'enviado';
  if (primeira === 'erro') return 'falhou';

  await new Promise((resolver) => setTimeout(resolver, ESPERA_NOVA_TENTATIVA_MS));
  return (await tentarEnvio(env, pedido)) === 'ok' ? 'enviado' : 'falhou';
}
