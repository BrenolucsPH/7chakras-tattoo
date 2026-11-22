export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  AMBIENTE: 'desenvolvimento' | 'homologacao' | 'producao';
  ORIGENS_PERMITIDAS: string;
  IP_HASH_SECRET?: string;
  RESEND_API_KEY?: string;
  EMAIL_DESTINO?: string;
  EMAIL_REMETENTE?: string;
  ALERTA_WEBHOOK_URL?: string;
}

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const REMETENTE = /^(?:[^<>\r\n]+<)?[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>?$/;

/** Lista o que falta para o ambiente operar. Nomes de variáveis apenas, nunca os valores. */
export function problemasDeAmbiente(env: Env): string[] {
  const problemas: string[] = [];
  if (!env.DB) problemas.push('DB');
  if (!env.ORIGENS_PERMITIDAS) problemas.push('ORIGENS_PERMITIDAS');
  if (env.AMBIENTE === 'desenvolvimento') return problemas;

  if (!env.IP_HASH_SECRET || env.IP_HASH_SECRET.length < 32) problemas.push('IP_HASH_SECRET');
  if (!env.RESEND_API_KEY) problemas.push('RESEND_API_KEY');
  if (!env.EMAIL_DESTINO || !EMAIL.test(env.EMAIL_DESTINO)) problemas.push('EMAIL_DESTINO');
  if (!env.EMAIL_REMETENTE || !REMETENTE.test(env.EMAIL_REMETENTE)) {
    problemas.push('EMAIL_REMETENTE');
  }
  const origens = origensPermitidas(env);
  if (origens.length === 0 || origens.some((o) => !o.startsWith('https://'))) {
    problemas.push('ORIGENS_PERMITIDAS');
  }
  return [...new Set(problemas)];
}

export function origensPermitidas(env: Env): string[] {
  return (env.ORIGENS_PERMITIDAS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
}

// Em desenvolvimento, sem segredo definido, usa um valor aleatório que dura só enquanto o processo vive.
let segredoLocal: string | undefined;

export function segredoDeHash(env: Env): string {
  if (env.IP_HASH_SECRET) return env.IP_HASH_SECRET;
  if (env.AMBIENTE !== 'desenvolvimento') throw new Error('IP_HASH_SECRET ausente');
  segredoLocal ??= crypto.randomUUID();
  return segredoLocal;
}
