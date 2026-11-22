/** Regras de formulário usadas no navegador (conforto) e no servidor (proteção). */

export const VERSAO_POLITICA = '1.0';

export const MOTIVOS = {
  orcamento: 'Orçamento de tatuagem',
  parceria: 'Parceria entre tatuadores',
  outro: 'Outro assunto',
} as const;

export type Motivo = keyof typeof MOTIVOS;

export const TAMANHOS = {
  nomeMin: 2,
  nomeMax: 80,
  mensagemMin: 10,
  mensagemMax: 1000,
} as const;

export type CampoPedido = 'nome' | 'whatsapp' | 'motivo' | 'mensagem' | 'aceite' | 'maiorIdade';

export interface PedidoValido {
  nome: string;
  whatsapp: string;
  motivo: Motivo;
  mensagem: string;
}

export type ResultadoValidacao =
  | { ok: true; dados: PedidoValido }
  | { ok: false; erros: Partial<Record<CampoPedido, string>> };

const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43,
  44, 45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77,
  79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

// Remove caracteres de controle e marcas invisíveis de direção de texto.
const CONTROLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F​-‏‪-‮⁠-⁩﻿]/g;

/** Texto de uma linha: sem caracteres de controle e com espaços normalizados. */
export function limparLinha(valor: string): string {
  return valor.replace(CONTROLE, '').replace(/\s+/g, ' ').trim();
}

/** Texto de várias linhas: preserva parágrafos e remove excessos. */
export function limparTexto(valor: string): string {
  return valor
    .replace(/\r\n?/g, '\n')
    .replace(CONTROLE, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Aceita o número em qualquer formato comum e devolve só os dígitos com 55 na frente.
 * Celulares antigos sem o nono dígito são corrigidos. Retorna null se não for celular válido.
 */
export function normalizarWhatsapp(valor: string): string | null {
  let digitos = valor.replace(/\D/g, '').replace(/^0+/, '');
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) {
    digitos = digitos.slice(2);
  }
  if (digitos.length === 10 && /^[6-9]/.test(digitos.slice(2))) {
    digitos = `${digitos.slice(0, 2)}9${digitos.slice(2)}`;
  }
  if (digitos.length !== 11 || digitos[2] !== '9') return null;
  if (!DDDS.has(Number(digitos.slice(0, 2)))) return null;
  if (/^(\d)\1+$/.test(digitos.slice(3))) return null;
  return `55${digitos}`;
}

/** Exibe o número no padrão brasileiro: (31) 99880-7642. */
export function formatarWhatsapp(normalizado: string): string {
  const n = normalizado.replace(/^55/, '');
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
}

export function erroNome(valor: string): string | null {
  const nome = limparLinha(valor);
  if (!nome) return 'Informe seu nome.';
  if (nome.length > TAMANHOS.nomeMax) return `Use até ${TAMANHOS.nomeMax} caracteres no nome.`;
  const letras = nome.match(/\p{L}/gu)?.length ?? 0;
  if (letras < TAMANHOS.nomeMin || !/^\p{L}[\p{L}\p{M}' .-]*$/u.test(nome)) {
    return 'Use apenas letras, espaços, hífen e apóstrofo no nome.';
  }
  return null;
}

export function erroWhatsapp(valor: string): string | null {
  if (!limparLinha(valor)) return 'Informe seu WhatsApp com DDD.';
  return normalizarWhatsapp(valor) ? null : 'Confira o número. Exemplo: (31) 99999-1234.';
}

export function erroMotivo(valor: string): string | null {
  return Object.hasOwn(MOTIVOS, valor) ? null : 'Escolha o motivo do contato.';
}

export function erroMensagem(valor: string): string | null {
  const mensagem = limparTexto(valor);
  if (!mensagem) return 'Conte sua ideia em poucas palavras.';
  if (mensagem.length < TAMANHOS.mensagemMin) {
    return `Escreva pelo menos ${TAMANHOS.mensagemMin} caracteres.`;
  }
  if (mensagem.length > TAMANHOS.mensagemMax) {
    return `Use até ${TAMANHOS.mensagemMax} caracteres. Agora são ${mensagem.length}.`;
  }
  return null;
}

const comoTexto = (valor: unknown): string => (typeof valor === 'string' ? valor : '');

/** Validação completa do pedido. Campos extras são ignorados. */
export function validarPedido(entrada: unknown): ResultadoValidacao {
  const bruto = (typeof entrada === 'object' && entrada !== null ? entrada : {}) as Record<
    string,
    unknown
  >;
  const nome = comoTexto(bruto.nome);
  const whatsapp = comoTexto(bruto.whatsapp);
  const motivo = comoTexto(bruto.motivo);
  const mensagem = comoTexto(bruto.mensagem);

  const erros: Partial<Record<CampoPedido, string>> = {};
  const registrar = (campo: CampoPedido, erro: string | null) => {
    if (erro) erros[campo] = erro;
  };

  registrar('nome', erroNome(nome));
  registrar('whatsapp', erroWhatsapp(whatsapp));
  registrar('motivo', erroMotivo(motivo));
  registrar('mensagem', erroMensagem(mensagem));
  if (bruto.aceite !== true) erros.aceite = 'Para enviar, aceite a Política de Privacidade.';
  if (bruto.maiorIdade !== true) {
    erros.maiorIdade = 'O formulário é só para maiores de 18 anos.';
  }

  if (Object.keys(erros).length > 0) return { ok: false, erros };

  return {
    ok: true,
    dados: {
      nome: limparLinha(nome),
      whatsapp: normalizarWhatsapp(whatsapp) as string,
      motivo: motivo as Motivo,
      mensagem: limparTexto(mensagem),
    },
  };
}
