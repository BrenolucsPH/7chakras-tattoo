// Abre um registro de acesso, somente para cumprir ordem judicial.
// Uso: $env:IP_HASH_SECRET="..."; node scripts/abrir-registro.mjs "<ip_cifrado>"
import { webcrypto as cripto } from 'node:crypto';

const segredo = process.env.IP_HASH_SECRET;
const [iv, dados] = (process.argv[2] ?? '').split('.');
if (!segredo || !iv || !dados) {
  console.error('Informe IP_HASH_SECRET e o valor de ip_cifrado.');
  process.exit(1);
}
const resumo = await cripto.subtle.digest('SHA-256', new TextEncoder().encode(`registro-acesso:${segredo}`));
const chave = await cripto.subtle.importKey('raw', resumo, 'AES-GCM', false, ['decrypt']);
const aberto = await cripto.subtle.decrypt(
  { name: 'AES-GCM', iv: Buffer.from(iv, 'base64') },
  chave,
  Buffer.from(dados, 'base64'),
);
console.log(new TextDecoder().decode(aberto));
