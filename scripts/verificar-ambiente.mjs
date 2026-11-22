// Impede build de produção sem o endereço público correto.
try {
  process.loadEnvFile('.env');
} catch {
  // As variáveis podem vir do ambiente de publicação.
}

const site = process.env.PUBLIC_SITE_URL ?? '';
const url = URL.canParse(site) ? new URL(site) : null;
const valido =
  url?.protocol === 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname) && url.pathname === '/';

if (!valido) {
  console.error('PUBLIC_SITE_URL precisa ser o endereço https de produção. Exemplo: https://seudominio.com.br');
  process.exit(1);
}
console.log('Ambiente de build verificado.');
