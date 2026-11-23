import {
  createExecutionContext,
  createScheduledController,
  env as ambienteDeTeste,
  waitOnExecutionContext,
} from 'cloudflare:test';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../../worker/ambiente';
import { montarEmail } from '../../worker/email';
import worker from '../../worker/index';
import { LIMITE_CONTATO, verificarLimite } from '../../worker/limites';
import { decifrarIp } from '../../worker/registros';
import { aplicarRetencao, executarRotina } from '../../worker/retencao';

const env = ambienteDeTeste as unknown as Env;
const ORIGEM = 'http://localhost:8787';

const comEmail: Env = {
  ...env,
  RESEND_API_KEY: 'chave-de-teste',
  EMAIL_DESTINO: 'estudio@exemplo.test',
  EMAIL_REMETENTE: 'Site <site@exemplo.test>',
};

const producao: Env = {
  ...comEmail,
  AMBIENTE: 'producao',
  ORIGENS_PERMITIDAS: 'https://exemplo.test',
  IP_HASH_SECRET: 'segredo-de-teste-com-mais-de-32-caracteres',
};

const pedido = {
  nome: 'Maria da Silva',
  whatsapp: '(31) 99888-7766',
  motivo: 'orcamento',
  mensagem: 'Quero um leão em blackwork no antebraço.',
  aceite: true,
  maiorIdade: true,
  site: '',
};

let ipSequencial = 0;
const novoIp = () => `203.0.113.${(ipSequencial += 1)}`;

function post(caminho: string, corpo: unknown, cabecalhos: Record<string, string> = {}): Request {
  return new Request(`${ORIGEM}${caminho}`, {
    method: 'POST',
    headers: {
      Origin: ORIGEM,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': novoIp(),
      ...cabecalhos,
    },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
}

async function chamar(request: Request, e: Env = env): Promise<Response> {
  const ctx = createExecutionContext();
  const resposta = await worker.fetch(request, e, ctx);
  await waitOnExecutionContext(ctx);
  return resposta;
}

const contar = async (tabela: string) =>
  (await env.DB.prepare(`SELECT COUNT(*) AS total FROM ${tabela}`).first<{ total: number }>())?.total ?? 0;

const linha = (protocolo: string) =>
  env.DB.prepare(
    'SELECT nome, whatsapp, mensagem, status, tentativas, versao_politica, aceite_em FROM pedidos WHERE protocolo = ?1',
  )
    .bind(protocolo)
    .first<Record<string, string | number | null>>();

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM pedidos'),
    env.DB.prepare('DELETE FROM limites'),
    env.DB.prepare('DELETE FROM vitais'),
    env.DB.prepare('DELETE FROM registros_acesso'),
  ]);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/contato', () => {
  it('salva o pedido com o registro de aceite', async () => {
    const resposta = await chamar(post('/api/contato', pedido));
    expect(resposta.status).toBe(201);
    const { protocolo } = (await resposta.json()) as { protocolo: string };
    expect(protocolo).toMatch(/^7C-[2-9A-HJKMNP-Z]{8}$/);

    const salvo = await linha(protocolo);
    expect(salvo).toMatchObject({
      nome: 'Maria da Silva',
      whatsapp: '5531998887766',
      status: 'pendente',
      versao_politica: '1.0',
    });
    expect(salvo?.aceite_em).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('apaga nome, WhatsApp e mensagem depois de entregar o e-mail', async () => {
    const envio = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', envio);

    const resposta = await chamar(post('/api/contato', pedido), comEmail);
    const { protocolo } = (await resposta.json()) as { protocolo: string };

    expect(envio).toHaveBeenCalledOnce();
    const [, opcoes] = envio.mock.calls[0] as unknown as [string, RequestInit];
    expect((opcoes.headers as Record<string, string>)['Idempotency-Key']).toBe(protocolo);
    const corpo = JSON.parse(opcoes.body as string) as Record<string, unknown>;
    expect(corpo).not.toHaveProperty('html');

    expect(await linha(protocolo)).toMatchObject({
      nome: null,
      whatsapp: null,
      mensagem: null,
      status: 'entregue',
    });
  });

  it('mantém o pedido pendente se o e-mail cair e a rotina reenvia depois', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('falha', { status: 503 })));
    const resposta = await chamar(post('/api/contato', pedido), comEmail);
    expect(resposta.status).toBe(201);
    const { protocolo } = (await resposta.json()) as { protocolo: string };
    expect((await linha(protocolo))?.status).toBe('pendente');

    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
    const ctx = createExecutionContext();
    await worker.scheduled(createScheduledController({ scheduledTime: Date.now(), cron: '*/15 * * * *' }), comEmail, ctx);
    await waitOnExecutionContext(ctx);
    expect(await linha(protocolo)).toMatchObject({ status: 'entregue', nome: null });
  }, 15000);

  it('não grava dados pessoais nos logs', async () => {
    const saidas: string[] = [];
    for (const metodo of ['log', 'warn', 'error'] as const) {
      vi.spyOn(console, metodo).mockImplementation((...args: unknown[]) => {
        saidas.push(args.join(' '));
      });
    }
    vi.stubGlobal('fetch', vi.fn(async () => new Response('falha', { status: 400 })));
    await chamar(post('/api/contato', pedido, { 'CF-Connecting-IP': '198.51.100.77' }), comEmail);
    const texto = saidas.join('\n');
    expect(texto).toContain('pedido.recebido');
    for (const dado of ['Maria', '99888', '998887766', 'leão', '198.51.100.77']) {
      expect(texto).not.toContain(dado);
    }
  });

  it('guarda o registro de acesso cifrado por 6 meses (Marco Civil)', async () => {
    const resposta = await chamar(post('/api/contato', pedido, { 'CF-Connecting-IP': '198.51.100.44' }));
    const { protocolo } = (await resposta.json()) as { protocolo: string };
    const salvo = await env.DB.prepare('SELECT ip_cifrado, em FROM registros_acesso WHERE protocolo = ?1')
      .bind(protocolo)
      .first<{ ip_cifrado: string; em: string }>();
    expect(salvo?.ip_cifrado).not.toContain('198.51');
    expect(await decifrarIp(env, salvo?.ip_cifrado ?? '')).toBe('198.51.100.44');

    const depois = new Date(new Date(salvo?.em ?? '').getTime() + 184 * 24 * 60 * 60 * 1000);
    expect((await aplicarRetencao(env, depois)).registrosExcluidos).toBe(1);
  });

  it('guarda o IP apenas como hash', async () => {
    await chamar(post('/api/contato', pedido, { 'CF-Connecting-IP': '198.51.100.9' }));
    const { results } = await env.DB.prepare('SELECT chave FROM limites').all<{ chave: string }>();
    expect(results).toHaveLength(1);
    expect(results[0]?.chave).toMatch(/^[0-9a-f]{32}$/);
    expect(results[0]?.chave).not.toContain('198');
  });

  it('robô que preenche o campo invisível não gera registro', async () => {
    const resposta = await chamar(post('/api/contato', { ...pedido, site: 'http://spam.test' }));
    expect(resposta.status).toBe(201);
    expect(await contar('pedidos')).toBe(0);
  });

  it('exige aceite da política e maioridade no servidor', async () => {
    const resposta = await chamar(post('/api/contato', { ...pedido, aceite: false, maiorIdade: false }));
    expect(resposta.status).toBe(422);
    const corpo = (await resposta.json()) as { erros: Record<string, string> };
    expect(corpo.erros).toHaveProperty('aceite');
    expect(corpo.erros).toHaveProperty('maiorIdade');
    expect(await contar('pedidos')).toBe(0);
  });

  it('responde 503 em produção com variável faltando, sem salvar', async () => {
    const incompleto: Env = { ...producao, RESEND_API_KEY: undefined };
    const resposta = await chamar(
      post('/api/contato', pedido, { Origin: 'https://exemplo.test' }),
      incompleto,
    );
    expect(resposta.status).toBe(503);
    expect(await resposta.text()).not.toContain('RESEND');
    expect(await contar('pedidos')).toBe(0);
  });
});

describe('testes de ataque', () => {
  it('SQL injection no nome é recusado', async () => {
    const resposta = await chamar(post('/api/contato', { ...pedido, nome: "x'); DROP TABLE pedidos;--" }));
    expect(resposta.status).toBe(422);
    expect(await contar('pedidos')).toBe(0);
  });

  it('SQL injection na mensagem vira texto e não executa', async () => {
    const ataque = "'); DROP TABLE pedidos; DELETE FROM limites; --";
    const resposta = await chamar(post('/api/contato', { ...pedido, mensagem: ataque }));
    expect(resposta.status).toBe(201);
    const { protocolo } = (await resposta.json()) as { protocolo: string };
    expect((await linha(protocolo))?.mensagem).toBe(ataque);
    expect(await contar('limites')).toBe(1);
  });

  it('script na mensagem não volta na resposta e o e-mail é só texto', async () => {
    const ataque = '<script>alert(document.cookie)</script> minha ideia';
    const resposta = await chamar(post('/api/contato', { ...pedido, mensagem: ataque }));
    expect(await resposta.text()).not.toContain('<script');
    const email = montarEmail({
      protocolo: '7C-TESTE',
      nome: 'Maria',
      whatsapp: '5531998887766',
      motivo: 'orcamento',
      mensagem: ataque,
      aceite_em: '2026-11-22T12:00:00.000Z',
      versao_politica: '1.0',
    });
    expect(email.assunto).not.toContain('<');
    expect(email.texto).toContain('22/11/2026');
  });

  it('quebra de linha no nome não injeta cabeçalho de e-mail', async () => {
    const resposta = await chamar(post('/api/contato', { ...pedido, nome: 'Maria\r\nBcc: alvo@exemplo.test' }));
    expect(resposta.status).toBe(422);
  });

  it.each([
    ['sem Origin', { Origin: '' }],
    ['Origin de outro site', { Origin: 'https://site-malicioso.test' }],
    ['Origin parecida', { Origin: 'http://localhost:8787.site-malicioso.test' }],
    ['Origin nula', { Origin: 'null' }],
  ])('bloqueia envio %s (CSRF)', async (_nome, cabecalhos) => {
    const request = post('/api/contato', pedido, cabecalhos);
    if (!cabecalhos.Origin) request.headers.delete('Origin');
    expect((await chamar(request)).status).toBe(403);
    expect(await contar('pedidos')).toBe(0);
  });

  it.each(['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'])(
    'recusa formato %s, que dispensaria preflight',
    async (tipo) => {
      const resposta = await chamar(post('/api/contato', pedido, { 'Content-Type': tipo }));
      expect(resposta.status).toBe(415);
    },
  );

  it('não libera CORS para outra origem', async () => {
    const opcoes = new Request(`${ORIGEM}/api/contato`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://site-malicioso.test', 'Access-Control-Request-Method': 'POST' },
    });
    const resposta = await chamar(opcoes);
    expect(resposta.status).toBe(405);
    expect(resposta.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  it('bloqueia excesso de tentativas com tempo progressivo', async () => {
    const ip = '192.0.2.50';
    let agora = 1_800_000_000;
    for (let i = 0; i < LIMITE_CONTATO.maximo; i++) {
      expect((await verificarLimite(env, ip, LIMITE_CONTATO, agora)).permitido).toBe(true);
    }
    const primeiro = await verificarLimite(env, ip, LIMITE_CONTATO, agora);
    expect(primeiro).toEqual({ permitido: false, tenteEmSegundos: 900 });
    expect((await verificarLimite(env, ip, LIMITE_CONTATO, agora + 10)).permitido).toBe(false);

    agora += 901;
    for (let i = 0; i < LIMITE_CONTATO.maximo; i++) {
      expect((await verificarLimite(env, ip, LIMITE_CONTATO, agora)).permitido).toBe(true);
    }
    const segundo = await verificarLimite(env, ip, LIMITE_CONTATO, agora);
    expect(segundo).toEqual({ permitido: false, tenteEmSegundos: 1800 });
  });

  it('responde 429 com Retry-After na sétima tentativa', async () => {
    const ip = '192.0.2.60';
    for (let i = 0; i < 6; i++) {
      await chamar(post('/api/contato', { ...pedido, aceite: false }, { 'CF-Connecting-IP': ip }));
    }
    const resposta = await chamar(post('/api/contato', pedido, { 'CF-Connecting-IP': ip }));
    expect(resposta.status).toBe(429);
    expect(Number(resposta.headers.get('Retry-After'))).toBeGreaterThan(0);
  });

  it('recusa corpo grande demais', async () => {
    const resposta = await chamar(post('/api/contato', { ...pedido, mensagem: 'x'.repeat(10_000) }));
    expect(resposta.status).toBe(413);
  });

  it.each(['{quebrado', '[]', '"texto"', 'null'])('recusa JSON inválido: %s', async (corpo) => {
    expect((await chamar(post('/api/contato', corpo))).status).toBe(400);
  });

  it.each(['GET', 'PUT', 'DELETE', 'PATCH'])('recusa método %s na API', async (metodo) => {
    const resposta = await chamar(new Request(`${ORIGEM}/api/contato`, { method: metodo }));
    expect(resposta.status).toBe(405);
    expect(resposta.headers.get('Allow')).toBe('POST');
  });

  it.each(['/api/pedidos', '/api/admin', '/api/contato/1', '/admin', '/painel'])(
    'não existe rota de leitura ou administração em %s',
    async (caminho) => {
      expect((await chamar(new Request(`${ORIGEM}${caminho}`))).status).toBe(404);
    },
  );

  it.each([
    '/.env',
    '/.dev.vars',
    '/.git/config',
    '/.gitignore',
    '/package.json',
    '/wrangler.jsonc',
    '/migrations/0001_inicial.sql',
    '/RELATORIO.md',
    '/worker/index.ts',
    '/backup.sql',
    '/_astro/',
  ])('arquivo interno não fica exposto: %s', async (caminho) => {
    const resposta = await chamar(new Request(`${ORIGEM}${caminho}`));
    expect(resposta.status).toBe(404);
  });

  it('medição recusa rota e coluna fora da lista', async () => {
    const coluna = await chamar(
      post('/api/vitais', { rota: '/', metrica: 'LCP', nota: 'bom = 1; DROP TABLE vitais;--' }),
    );
    expect(coluna.status).toBe(422);
    const rota = await chamar(post('/api/vitais', { rota: '/qualquer', metrica: 'LCP', nota: 'good' }));
    expect(rota.status).toBe(422);
    expect(await contar('vitais')).toBe(0);
  });
});

describe('POST /api/vitais com propriedades herdadas', () => {
  it.each(['constructor', '__proto__', 'toString', 'hasOwnProperty'])('recusa nota %s', async (nota) => {
    const resposta = await chamar(post('/api/vitais', { rota: '/', metrica: 'LCP', nota }));
    expect(resposta.status).toBe(422);
    expect(await contar('vitais')).toBe(0);
  });
});

describe('POST /api/vitais', () => {
  it('soma contagens por dia, rota e métrica', async () => {
    const corpo = { rota: '/trabalhos', metrica: 'LCP', nota: 'good' };
    expect((await chamar(post('/api/vitais', corpo))).status).toBe(204);
    await chamar(post('/api/vitais', corpo));
    await chamar(post('/api/vitais', { ...corpo, nota: 'poor' }));
    const salvo = await env.DB.prepare('SELECT bom, ruim FROM vitais WHERE rota = ?1').bind('/trabalhos').first();
    expect(salvo).toEqual({ bom: 2, ruim: 1 });
  });
});

describe('retenção de dados', () => {
  const inserir = (protocolo: string, status: string, criado: string, expira: string) =>
    env.DB.prepare(
      `INSERT INTO pedidos (protocolo, nome, whatsapp, motivo, mensagem, status, criado_em, aceite_em, versao_politica, expira_em)
       VALUES (?1, 'Nome', '5531998887766', 'outro', 'Mensagem de teste', ?2, ?3, ?3, '1.0', ?4)`,
    )
      .bind(protocolo, status, criado, expira)
      .run();

  it('anonimiza pedido não entregue após 30 dias', async () => {
    const agora = new Date('2026-12-31T12:00:00.000Z');
    await inserir('7C-VELHO', 'pendente', '2026-11-30T12:00:00.000Z', '2031-01-01T00:00:00.000Z');
    await inserir('7C-NOVO', 'pendente', '2026-12-30T12:00:00.000Z', '2031-01-01T00:00:00.000Z');

    expect((await aplicarRetencao(env, agora)).anonimizados).toBe(1);
    expect(await linha('7C-VELHO')).toMatchObject({ nome: null, whatsapp: null, mensagem: null, status: 'expirado' });
    expect(await linha('7C-NOVO')).toMatchObject({ nome: 'Nome', status: 'pendente' });
  });

  it('exclui o registro de aceite ao fim de 5 anos', async () => {
    const agora = new Date('2031-06-01T00:00:00.000Z');
    await inserir('7C-EXPIRADO', 'entregue', '2026-01-01T00:00:00.000Z', '2031-01-01T00:00:00.000Z');
    await inserir('7C-VALIDO', 'entregue', '2026-12-01T00:00:00.000Z', '2031-12-01T00:00:00.000Z');
    expect((await aplicarRetencao(env, agora)).aceitesExcluidos).toBe(1);
    expect(await linha('7C-EXPIRADO')).toBeNull();
    expect(await linha('7C-VALIDO')).not.toBeNull();
  });

  it('exclui hash de IP após 48 horas e medições após 400 dias', async () => {
    const agora = new Date('2026-12-31T12:00:00.000Z');
    const segundos = Math.floor(agora.getTime() / 1000);
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO limites (chave, janela_inicio, contagem, atualizado_em) VALUES ('velha', 1, 1, ?1), ('nova', 1, 1, ?2)`,
      ).bind(segundos - 49 * 3600, segundos - 3600),
      env.DB.prepare(
        `INSERT INTO vitais (dia, rota, metrica, bom) VALUES ('2025-01-01', '/', 'LCP', 1), ('2026-12-01', '/', 'LCP', 1)`,
      ),
    ]);
    const resumo = await aplicarRetencao(env, agora);
    expect(resumo.limitesExcluidos).toBe(1);
    expect(resumo.vitaisExcluidos).toBe(1);
  });

  it('avisa quando há pedido parado há mais de 1 hora', async () => {
    const erros = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const agora = new Date('2026-12-31T12:05:00.000Z');
    await inserir('7C-PARADO', 'pendente', '2026-12-31T10:00:00.000Z', '2031-01-01T00:00:00.000Z');
    const resumo = await executarRotina(env, agora);
    expect(resumo.atrasados).toBe(1);
    expect(erros.mock.calls.flat().join(' ')).toContain('alerta.entrega_atrasada');
  });
});

describe('cabeçalhos e rede', () => {
  it('redireciona HTTP para HTTPS', async () => {
    const resposta = await chamar(new Request('http://exemplo.test/sobre?x=1', { redirect: 'manual' }), producao);
    expect(resposta.status).toBe(301);
    expect(resposta.headers.get('Location')).toBe('https://exemplo.test/sobre?x=1');
  });

  it('envia HSTS e todos os cabeçalhos em HTTPS', async () => {
    const resposta = await chamar(new Request('https://exemplo.test/'), producao);
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
    expect(resposta.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(resposta.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(resposta.headers.get('Permissions-Policy')).toContain('camera=()');
    const csp = resposta.headers.get('Content-Security-Policy') ?? '';
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
  });

  it('só produção pode ser indexada por buscadores', async () => {
    const homologacao: Env = { ...producao, AMBIENTE: 'homologacao' };
    const teste = await chamar(new Request('https://exemplo.test/'), homologacao);
    expect(teste.headers.get('X-Robots-Tag')).toContain('noindex');
    const real = await chamar(new Request('https://exemplo.test/'), producao);
    expect(real.headers.get('X-Robots-Tag')).toBeNull();
  });

  it('avisa quando muitas origens estão bloqueadas ao mesmo tempo', async () => {
    const erros = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const agora = new Date('2026-12-31T12:05:00.000Z');
    const segundos = Math.floor(agora.getTime() / 1000);
    await env.DB.batch(
      Array.from({ length: 10 }, (_, i) =>
        env.DB.prepare(
          'INSERT INTO limites (chave, janela_inicio, contagem, infracoes, bloqueado_ate, atualizado_em) VALUES (?1, ?2, 0, 1, ?3, ?2)',
        ).bind(`origem-${i}`, segundos, segundos + 900),
      ),
    );
    await executarRotina(env, agora);
    expect(erros.mock.calls.flat().join(' ')).toContain('alerta.pico_de_bloqueios');
  });

  it('página inexistente responde 404 de verdade com a página útil', async () => {
    const resposta = await chamar(new Request(`${ORIGEM}/nao-existe`));
    expect(resposta.status).toBe(404);
    expect(await resposta.text()).toContain('Esta página não existe');
  });

  it('o próprio endereço /404 também responde 404', async () => {
    expect((await chamar(new Request(`${ORIGEM}/404`))).status).toBe(404);
  });

  it('não aceita POST em páginas', async () => {
    expect((await chamar(new Request(`${ORIGEM}/contato`, { method: 'POST' }))).status).toBe(405);
  });

  it('API nunca fica em cache', async () => {
    const resposta = await chamar(post('/api/contato', { ...pedido, aceite: false }));
    expect(resposta.headers.get('Cache-Control')).toBe('no-store');
  });
});
