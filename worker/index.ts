import type { Env } from './ambiente';
import { tratarApi } from './api';
import { nomeDoErro, registrar } from './log';
import { executarRotina } from './retencao';
import { comCabecalhos, ehLocal } from './seguranca';

async function servirArquivo(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Método não permitido', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  // A página de erro nunca responde 200, nem quando acessada pelo próprio endereço.
  if (url.pathname === '/404' || url.pathname === '/404.html') {
    const pagina = await env.ASSETS.fetch(new URL('/404', url));
    return new Response(pagina.body, { status: 404, headers: pagina.headers });
  }
  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.protocol === 'http:' && !ehLocal(url.hostname)) {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    try {
      const resposta = url.pathname.startsWith('/api/')
        ? await tratarApi(request, env, ctx, url.pathname)
        : await servirArquivo(request, env, url);
      const final = comCabecalhos(resposta, url);
      // Homologação nunca aparece em buscadores.
      if (env.AMBIENTE === 'homologacao') final.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return final;
    } catch (erro) {
      registrar('erro', 'site.erro', { erro: nomeDoErro(erro) });
      return comCabecalhos(
        new Response('Não foi possível carregar a página agora.', {
          status: 500,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }),
        url,
      );
    }
  },

  async scheduled(evento: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(
      executarRotina(env, new Date(evento.scheduledTime)).catch((erro: unknown) => {
        registrar('erro', 'rotina.erro', { erro: nomeDoErro(erro) });
      }),
    );
  },
} satisfies ExportedHandler<Env>;
