import type { Env } from './ambiente';
import { nomeDoErro, registrar } from './log';
import { buscarPendentes, entregarPedido } from './pedidos';
import { DIAS_REGISTRO_ACESSO } from './registros';

const HORA_MS = 60 * 60 * 1000;
const DIA_MS = 24 * HORA_MS;

export const PRAZOS = {
  pedidoNaoEntregueDias: 30,
  limitesHoras: 48,
  vitaisDias: 400,
} as const;

export interface ResumoRotina {
  reenviados: number;
  anonimizados: number;
  aceitesExcluidos: number;
  limitesExcluidos: number;
  vitaisExcluidos: number;
  registrosExcluidos: number;
  atrasados: number;
}

/** Aplica os prazos de guarda da Política de Privacidade. */
export async function aplicarRetencao(env: Env, agora = new Date()): Promise<Omit<ResumoRotina, 'reenviados' | 'atrasados'>> {
  const limitePedido = new Date(agora.getTime() - PRAZOS.pedidoNaoEntregueDias * DIA_MS).toISOString();
  const limiteLimites = Math.floor((agora.getTime() - PRAZOS.limitesHoras * HORA_MS) / 1000);
  const limiteVitais = new Date(agora.getTime() - PRAZOS.vitaisDias * DIA_MS).toISOString().slice(0, 10);

  const limiteRegistros = new Date(agora.getTime() - DIAS_REGISTRO_ACESSO * DIA_MS).toISOString();

  const [anonimizados, aceites, limites, vitais, registros] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE pedidos SET status = 'expirado', nome = NULL, whatsapp = NULL, mensagem = NULL
       WHERE status = 'pendente' AND criado_em < ?1`,
    ).bind(limitePedido),
    env.DB.prepare('DELETE FROM pedidos WHERE expira_em <= ?1').bind(agora.toISOString()),
    env.DB.prepare('DELETE FROM limites WHERE atualizado_em < ?1').bind(limiteLimites),
    env.DB.prepare('DELETE FROM vitais WHERE dia < ?1').bind(limiteVitais),
    env.DB.prepare('DELETE FROM registros_acesso WHERE em < ?1').bind(limiteRegistros),
  ]);

  return {
    anonimizados: anonimizados?.meta.changes ?? 0,
    aceitesExcluidos: aceites?.meta.changes ?? 0,
    limitesExcluidos: limites?.meta.changes ?? 0,
    vitaisExcluidos: vitais?.meta.changes ?? 0,
    registrosExcluidos: registros?.meta.changes ?? 0,
  };
}

const LIMITE_BLOQUEIOS_ATIVOS = 10;

async function alertar(env: Env, evento: string, quantidade: number, texto: string): Promise<void> {
  registrar('erro', evento, { quantidade });
  if (!env.ALERTA_WEBHOOK_URL) return;
  try {
    await fetch(env.ALERTA_WEBHOOK_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `7Chakras (${env.AMBIENTE}): ${texto}`,
      }),
    });
  } catch (erro) {
    registrar('aviso', 'alerta.falhou', { erro: nomeDoErro(erro) });
  }
}

/** Rotina agendada: reenvia pendentes, aplica retenção e avisa se a entrega estiver parada. */
export async function executarRotina(env: Env, agora = new Date()): Promise<ResumoRotina> {
  const pendentes = await buscarPendentes(env);
  let reenviados = 0;
  for (const pedido of pendentes) {
    if (await entregarPedido(env, pedido)) reenviados += 1;
  }

  const retencao = await aplicarRetencao(env, agora);

  const umaHoraAtras = new Date(agora.getTime() - HORA_MS).toISOString();
  const atraso = await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM pedidos WHERE status = 'pendente' AND criado_em < ?1`,
  )
    .bind(umaHoraAtras)
    .first<{ total: number }>();
  const atrasados = atraso?.total ?? 0;

  // A rotina roda a cada 15 minutos, mas o alerta sai no máximo uma vez por hora.
  if (agora.getUTCMinutes() < 15) {
    if (atrasados > 0) {
      await alertar(env, 'alerta.entrega_atrasada', atrasados, `${atrasados} pedido(s) sem entrega há mais de 1 hora.`);
    }
    const bloqueios = await env.DB.prepare('SELECT COUNT(*) AS total FROM limites WHERE bloqueado_ate > ?1')
      .bind(Math.floor(agora.getTime() / 1000))
      .first<{ total: number }>();
    const ativos = bloqueios?.total ?? 0;
    if (ativos >= LIMITE_BLOQUEIOS_ATIVOS) {
      await alertar(env, 'alerta.pico_de_bloqueios', ativos, `${ativos} origens bloqueadas por excesso de tentativas.`);
    }
  }

  const resumo = { reenviados, atrasados, ...retencao };
  registrar('info', 'rotina.concluida', { quantidade: reenviados });
  return resumo;
}
