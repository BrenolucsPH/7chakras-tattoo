import { validarPedido } from '../shared/validacao';
import { origensPermitidas, problemasDeAmbiente, type Env } from './ambiente';
import { LIMITE_CONTATO, LIMITE_VITAIS, verificarLimite } from './limites';
import { nomeDoErro, registrar } from './log';
import { entregarPedido, gerarProtocolo, salvarPedido } from './pedidos';

const TAMANHO_MAXIMO_CONTATO = 4 * 1024;
const TAMANHO_MAXIMO_VITAIS = 512;

export const ROTAS_MEDIDAS = new Set(['/', '/trabalhos', '/sobre', '/como-chegar', '/contato']);
const METRICAS = new Set(['LCP', 'INP', 'CLS']);
const NOTAS = { good: 'bom', 'needs-improvement': 'medio', poor: 'ruim' } as const;

function json(corpo: unknown, status: number, extras: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...extras },
  });
}

const erro = (codigo: string, mensagem: string, status: number, extras?: Record<string, string>) =>
  json({ ok: false, codigo, mensagem }, status, extras);

/** Sem cookies e só com JSON da mesma origem, um site de terceiros não consegue forjar o envio. */
function barrarOrigem(request: Request, env: Env, rota: string): Response | null {
  const origem = request.headers.get('Origin');
  if (!origem || !origensPermitidas(env).includes(origem)) {
    registrar('aviso', 'acesso.origem_negada', { rota, status: 403 });
    return erro('origem', 'Envio não autorizado.', 403);
  }
  const tipo = (request.headers.get('Content-Type') ?? '').split(';')[0]?.trim().toLowerCase();
  if (tipo !== 'application/json') {
    return erro('tipo', 'Formato de envio inválido.', 415);
  }
  return null;
}

async function lerCorpo(request: Request, maximo: number): Promise<string | null> {
  const declarado = Number(request.headers.get('Content-Length') ?? 0);
  if (declarado > maximo || !request.body) return declarado > maximo ? null : '';

  const leitor = request.body.getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.byteLength;
    if (total > maximo) {
      await leitor.cancel();
      return null;
    }
    partes.push(value);
  }
  const junto = new Uint8Array(total);
  let posicao = 0;
  for (const parte of partes) {
    junto.set(parte, posicao);
    posicao += parte.byteLength;
  }
  return new TextDecoder().decode(junto);
}

function analisarJson(texto: string): Record<string, unknown> | null {
  try {
    const valor: unknown = JSON.parse(texto);
    return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
      ? (valor as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

const ipDe = (request: Request) => request.headers.get('CF-Connecting-IP') ?? 'local';

async function tratarContato(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const barrado = barrarOrigem(request, env, 'contato');
  if (barrado) return barrado;

  const problemas = problemasDeAmbiente(env);
  if (problemas.length > 0) {
    registrar('erro', 'ambiente.incompleto', { variaveis: problemas.join(',') });
    return erro('indisponivel', 'O formulário está fora do ar agora.', 503);
  }

  const texto = await lerCorpo(request, TAMANHO_MAXIMO_CONTATO);
  if (texto === null) return erro('tamanho', 'Mensagem grande demais.', 413);

  const limite = await verificarLimite(env, ipDe(request), LIMITE_CONTATO);
  if (!limite.permitido) {
    return erro('limite', 'Muitas tentativas seguidas.', 429, {
      'Retry-After': String(limite.tenteEmSegundos),
    });
  }

  const corpo = analisarJson(texto);
  if (!corpo) return erro('json', 'Não foi possível ler o envio.', 400);

  // Campo invisível: robô recebe resposta normal e nada é guardado.
  if (typeof corpo.site === 'string' && corpo.site.length > 0) {
    registrar('aviso', 'contato.robo', { rota: 'contato' });
    return json({ ok: true, protocolo: gerarProtocolo() }, 201);
  }

  const validacao = validarPedido(corpo);
  if (!validacao.ok) {
    return json(
      { ok: false, codigo: 'validacao', mensagem: 'Revise os campos.', erros: validacao.erros },
      422,
    );
  }

  const pedido = await salvarPedido(env, validacao.dados, ipDe(request));
  ctx.waitUntil(
    entregarPedido(env, pedido).catch((falha: unknown) => {
      registrar('erro', 'pedido.falha_entrega', {
        protocolo: pedido.protocolo,
        erro: nomeDoErro(falha),
      });
    }),
  );
  registrar('info', 'pedido.recebido', { protocolo: pedido.protocolo, motivo: pedido.motivo });
  return json({ ok: true, protocolo: pedido.protocolo }, 201);
}

async function tratarVitais(request: Request, env: Env): Promise<Response> {
  const barrado = barrarOrigem(request, env, 'vitais');
  if (barrado) return barrado;

  const texto = await lerCorpo(request, TAMANHO_MAXIMO_VITAIS);
  if (texto === null) return erro('tamanho', 'Envio grande demais.', 413);

  const limite = await verificarLimite(env, ipDe(request), LIMITE_VITAIS);
  if (!limite.permitido) return new Response(null, { status: 429 });

  const corpo = analisarJson(texto);
  const nota = String(corpo?.nota);
  const coluna = Object.hasOwn(NOTAS, nota) ? NOTAS[nota as keyof typeof NOTAS] : null;
  const rota = String(corpo?.rota);
  const metrica = String(corpo?.metrica);
  if (!coluna || !ROTAS_MEDIDAS.has(rota) || !METRICAS.has(metrica)) {
    return erro('validacao', 'Medição inválida.', 422);
  }

  // A coluna vem de uma lista fixa do servidor, nunca do texto recebido.
  const dia = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(
    `INSERT INTO vitais (dia, rota, metrica, ${coluna}) VALUES (?1, ?2, ?3, 1)
     ON CONFLICT (dia, rota, metrica) DO UPDATE SET ${coluna} = ${coluna} + 1`,
  )
    .bind(dia, rota, metrica)
    .run();
  return new Response(null, { status: 204 });
}

export async function tratarApi(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  caminho: string,
): Promise<Response> {
  const manipulador =
    caminho === '/api/contato'
      ? () => tratarContato(request, env, ctx)
      : caminho === '/api/vitais'
        ? () => tratarVitais(request, env)
        : null;

  if (!manipulador) return erro('nao_encontrado', 'Rota não encontrada.', 404);
  if (request.method !== 'POST') {
    return erro('metodo', 'Método não permitido.', 405, { Allow: 'POST' });
  }

  try {
    return await manipulador();
  } catch (falha) {
    registrar('erro', 'api.erro', { rota: caminho, erro: nomeDoErro(falha) });
    return erro('interno', 'Não foi possível concluir agora.', 500);
  }
}
