type Nivel = 'info' | 'aviso' | 'erro';
type Valor = string | number | boolean | null;

// Só estes campos chegam ao log. Nome, telefone, mensagem e IP nunca passam por aqui.
const CAMPOS_PERMITIDOS = new Set([
  'ambiente',
  'rota',
  'metodo',
  'status',
  'protocolo',
  'tentativas',
  'quantidade',
  'motivo',
  'erro',
  'bloqueio_segundos',
  'infracoes',
  'variaveis',
]);

export function registrar(nivel: Nivel, evento: string, dados: Record<string, Valor> = {}): void {
  const seguro: Record<string, Valor> = {};
  for (const [campo, valor] of Object.entries(dados)) {
    if (CAMPOS_PERMITIDOS.has(campo)) seguro[campo] = valor;
  }
  const linha = JSON.stringify({ nivel, evento, em: new Date().toISOString(), ...seguro });
  if (nivel === 'erro') console.error(linha);
  else if (nivel === 'aviso') console.warn(linha);
  else console.log(linha);
}

/** Nome do erro sem a mensagem, que pode carregar conteúdo de terceiros. */
export function nomeDoErro(erro: unknown): string {
  return erro instanceof Error ? erro.name : 'ErroDesconhecido';
}
