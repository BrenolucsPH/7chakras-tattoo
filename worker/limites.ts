import { segredoDeHash, type Env } from './ambiente';
import { registrar } from './log';

export interface RegraDeLimite {
  rota: string;
  maximo: number;
  janelaSegundos: number;
}

export const LIMITE_CONTATO: RegraDeLimite = { rota: 'contato', maximo: 6, janelaSegundos: 3600 };
export const LIMITE_VITAIS: RegraDeLimite = { rota: 'vitais', maximo: 60, janelaSegundos: 3600 };

const BLOQUEIO_BASE = 900;
const BLOQUEIO_MAXIMO = 86_400;

export type ResultadoLimite = { permitido: true } | { permitido: false; tenteEmSegundos: number };

/** HMAC do IP com a rota: permite contar tentativas sem guardar o IP. */
export async function chaveDeLimite(env: Env, ip: string, rota: string): Promise<string> {
  const codificador = new TextEncoder();
  const chave = await crypto.subtle.importKey(
    'raw',
    codificador.encode(segredoDeHash(env)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const assinatura = await crypto.subtle.sign('HMAC', chave, codificador.encode(`${rota}:${ip}`));
  return [...new Uint8Array(assinatura).slice(0, 16)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Conta a tentativa de forma atômica. Cada nova infração dobra o tempo de bloqueio. */
export async function verificarLimite(
  env: Env,
  ip: string,
  regra: RegraDeLimite,
  agora = Math.floor(Date.now() / 1000),
): Promise<ResultadoLimite> {
  const chave = await chaveDeLimite(env, ip, regra.rota);

  const linha = await env.DB.prepare(
    `INSERT INTO limites (chave, janela_inicio, contagem, infracoes, bloqueado_ate, atualizado_em)
     VALUES (?1, ?2, 1, 0, 0, ?2)
     ON CONFLICT (chave) DO UPDATE SET
       contagem = CASE
         WHEN bloqueado_ate > ?2 THEN contagem
         WHEN ?2 - janela_inicio >= ?3 THEN 1
         ELSE contagem + 1
       END,
       janela_inicio = CASE
         WHEN bloqueado_ate <= ?2 AND ?2 - janela_inicio >= ?3 THEN ?2
         ELSE janela_inicio
       END,
       atualizado_em = ?2
     RETURNING contagem, infracoes, bloqueado_ate`,
  )
    .bind(chave, agora, regra.janelaSegundos)
    .first<{ contagem: number; infracoes: number; bloqueado_ate: number }>();

  if (!linha) throw new Error('Limite sem retorno');

  if (linha.bloqueado_ate > agora) {
    return { permitido: false, tenteEmSegundos: linha.bloqueado_ate - agora };
  }
  if (linha.contagem <= regra.maximo) return { permitido: true };

  const infracoes = linha.infracoes + 1;
  const bloqueio = Math.min(BLOQUEIO_BASE * 2 ** (infracoes - 1), BLOQUEIO_MAXIMO);
  await env.DB.prepare(
    `UPDATE limites
     SET infracoes = ?2, bloqueado_ate = ?3, contagem = 0, janela_inicio = ?4
     WHERE chave = ?1`,
  )
    .bind(chave, infracoes, agora + bloqueio, agora)
    .run();

  registrar('aviso', 'limite.bloqueado', {
    rota: regra.rota,
    infracoes,
    bloqueio_segundos: bloqueio,
  });
  return { permitido: false, tenteEmSegundos: bloqueio };
}
