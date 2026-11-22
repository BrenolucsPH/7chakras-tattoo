const CSP_BASE = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  'frame-src https://www.google.com',
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
];

const PERMISSOES =
  'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()';

export function cabecalhosDeSeguranca(https: boolean): Record<string, string> {
  const csp = https ? [...CSP_BASE, 'upgrade-insecure-requests'] : CSP_BASE;
  const cabecalhos: Record<string, string> = {
    'Content-Security-Policy': csp.join('; '),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': PERMISSOES,
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };
  if (https) cabecalhos['Strict-Transport-Security'] = 'max-age=31536000';
  return cabecalhos;
}

export function politicaDeCache(caminho: string, status: number): string {
  if (caminho.startsWith('/api/') || status >= 400) return 'no-store';
  if (caminho.startsWith('/_astro/')) return 'public, max-age=31536000, immutable';
  if (/\.(?:png|jpe?g|webp|avif|svg|ico|woff2)$/.test(caminho)) return 'public, max-age=86400';
  return 'public, max-age=0, must-revalidate';
}

export function comCabecalhos(resposta: Response, url: URL): Response {
  const cabecalhos = new Headers(resposta.headers);
  for (const [nome, valor] of Object.entries(cabecalhosDeSeguranca(url.protocol === 'https:'))) {
    cabecalhos.set(nome, valor);
  }
  if (resposta.status !== 304) {
    cabecalhos.set('Cache-Control', politicaDeCache(url.pathname, resposta.status));
  }
  // A imagem de compartilhamento precisa abrir nas prévias de outros sites.
  if (url.pathname === '/og.jpg') cabecalhos.set('Cross-Origin-Resource-Policy', 'cross-origin');
  cabecalhos.delete('Access-Control-Allow-Origin');
  cabecalhos.delete('Server');
  return new Response(resposta.body, {
    status: resposta.status,
    statusText: resposta.statusText,
    headers: cabecalhos,
  });
}

export function ehLocal(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}
