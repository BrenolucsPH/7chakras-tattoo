import { segredoDeHash, type Env } from './ambiente';

export const DIAS_REGISTRO_ACESSO = 183;

async function chaveDeCifra(env: Env): Promise<CryptoKey> {
  const material = new TextEncoder().encode(`registro-acesso:${segredoDeHash(env)}`);
  const resumo = await crypto.subtle.digest('SHA-256', material);
  return crypto.subtle.importKey('raw', resumo, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

const paraBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const deBase64 = (texto: string) => Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));

export async function cifrarIp(env: Env, ip: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cifrado = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await chaveDeCifra(env),
    new TextEncoder().encode(ip),
  );
  return `${paraBase64(iv)}.${paraBase64(new Uint8Array(cifrado))}`;
}

export async function decifrarIp(env: Env, valor: string): Promise<string> {
  const [iv, dados] = valor.split('.');
  if (!iv || !dados) throw new Error('Registro inválido');
  const aberto = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: deBase64(iv) },
    await chaveDeCifra(env),
    deBase64(dados),
  );
  return new TextDecoder().decode(aberto);
}

export async function registrarAcesso(env: Env, protocolo: string, ip: string, em: string): Promise<void> {
  await env.DB.prepare('INSERT INTO registros_acesso (protocolo, ip_cifrado, em) VALUES (?1, ?2, ?3)')
    .bind(protocolo, await cifrarIp(env, ip), em)
    .run();
}
