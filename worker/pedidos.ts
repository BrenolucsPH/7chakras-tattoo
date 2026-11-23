import { VERSAO_POLITICA, type Motivo, type PedidoValido } from '../shared/validacao';
import type { Env } from './ambiente';
import { enviarPedido, type PedidoParaEmail } from './email';
import { registrar } from './log';
import { registrarAcesso } from './registros';

const CINCO_ANOS_MS = 5 * 365 * 24 * 60 * 60 * 1000;
const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function gerarProtocolo(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const codigo = [...bytes].map((b) => ALFABETO[b % ALFABETO.length]).join('');
  return `7C-${codigo}`;
}

export async function salvarPedido(
  env: Env,
  dados: PedidoValido,
  ip: string,
  agora = new Date(),
): Promise<PedidoParaEmail> {
  const protocolo = gerarProtocolo();
  const em = agora.toISOString();
  const expira = new Date(agora.getTime() + CINCO_ANOS_MS).toISOString();

  await env.DB.prepare(
    `INSERT INTO pedidos
       (protocolo, nome, whatsapp, motivo, mensagem, criado_em, aceite_em, versao_politica, expira_em)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6, ?7, ?8)`,
  )
    .bind(protocolo, dados.nome, dados.whatsapp, dados.motivo, dados.mensagem, em, VERSAO_POLITICA, expira)
    .run();

  await registrarAcesso(env, protocolo, ip, em);
  return { protocolo, ...dados, aceite_em: em, versao_politica: VERSAO_POLITICA };
}

/** Entrega o pedido e, se der certo, apaga os dados pessoais do banco. */
export async function entregarPedido(env: Env, pedido: PedidoParaEmail): Promise<boolean> {
  const resultado = await enviarPedido(env, pedido);

  if (resultado === 'enviado') {
    await env.DB.prepare(
      `UPDATE pedidos
       SET status = 'entregue', entregue_em = ?2, nome = NULL, whatsapp = NULL, mensagem = NULL,
           tentativas = tentativas + 1
       WHERE protocolo = ?1`,
    )
      .bind(pedido.protocolo, new Date().toISOString())
      .run();
    registrar('info', 'pedido.entregue', { protocolo: pedido.protocolo });
    return true;
  }

  if (resultado === 'falhou') {
    await env.DB.prepare('UPDATE pedidos SET tentativas = tentativas + 1 WHERE protocolo = ?1')
      .bind(pedido.protocolo)
      .run();
    registrar('erro', 'pedido.nao_entregue', { protocolo: pedido.protocolo });
  }
  return false;
}

interface LinhaPendente {
  protocolo: string;
  nome: string;
  whatsapp: string;
  motivo: Motivo;
  mensagem: string;
  aceite_em: string;
  versao_politica: string;
}

export async function buscarPendentes(env: Env, limite = 20): Promise<PedidoParaEmail[]> {
  const { results } = await env.DB.prepare(
    `SELECT protocolo, nome, whatsapp, motivo, mensagem, aceite_em, versao_politica
     FROM pedidos
     WHERE status = 'pendente'
     ORDER BY tentativas, criado_em
     LIMIT ?1`,
  )
    .bind(Math.min(limite, 50))
    .all<LinhaPendente>();
  return results;
}
