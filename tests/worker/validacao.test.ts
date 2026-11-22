import { describe, expect, it } from 'vitest';
import {
  erroNome,
  formatarWhatsapp,
  limparLinha,
  limparTexto,
  normalizarWhatsapp,
  validarPedido,
} from '../../shared/validacao';

const valido = {
  nome: 'Maria da Silva',
  whatsapp: '(31) 99888-7766',
  motivo: 'orcamento',
  mensagem: 'Quero um leão em blackwork no antebraço.',
  aceite: true,
  maiorIdade: true,
};

describe('normalizarWhatsapp', () => {
  it.each([
    ['(31) 99888-7766', '5531998887766'],
    ['31998887766', '5531998887766'],
    ['+55 31 99888 7766', '5531998887766'],
    ['031 99888-7766', '5531998887766'],
    ['55 31 99888.7766', '5531998887766'],
    ['31 9888-7766', '5531998887766'],
    ['55 99123-4567', '5555991234567'],
  ])('aceita %s', (entrada, esperado) => {
    expect(normalizarWhatsapp(entrada)).toBe(esperado);
  });

  it.each(['', '123', '(00) 99888-7766', '(20) 99888-7766', '(31) 3333-4444', '(31) 99999-9999', 'abc'])(
    'recusa %s',
    (entrada) => {
      expect(normalizarWhatsapp(entrada)).toBeNull();
    },
  );

  it('exibe no padrão brasileiro', () => {
    expect(formatarWhatsapp('5531998887766')).toBe('(31) 99888-7766');
  });
});

describe('limpeza de texto', () => {
  it('normaliza espaços e remove caracteres invisíveis', () => {
    expect(limparLinha('  Maria​   da\tSilva\u0000 ')).toBe('Maria da Silva');
  });

  it('preserva parágrafos e reduz excessos', () => {
    expect(limparTexto('linha 1\r\n\r\n\r\n\r\nlinha   2  ')).toBe('linha 1\n\nlinha 2');
  });
});

describe('erroNome', () => {
  it.each(['Maria', "Joana D'Arc", 'Ana-Clara', 'José Antônio Jr.'])('aceita %s', (nome) => {
    expect(erroNome(nome)).toBeNull();
  });

  it.each(['', 'A', '123', '<script>alert(1)</script>', "x'); DROP TABLE pedidos;--", 'a'.repeat(81)])(
    'recusa %s',
    (nome) => {
      expect(erroNome(nome)).not.toBeNull();
    },
  );
});

describe('validarPedido', () => {
  it('aprova e normaliza um pedido correto', () => {
    const resultado = validarPedido({ ...valido, nome: '  Maria   da Silva ' });
    expect(resultado).toEqual({
      ok: true,
      dados: {
        nome: 'Maria da Silva',
        whatsapp: '5531998887766',
        motivo: 'orcamento',
        mensagem: valido.mensagem,
      },
    });
  });

  it('ignora campos extras', () => {
    const resultado = validarPedido({ ...valido, status: 'entregue', protocolo: 'X' });
    expect(resultado.ok && Object.keys(resultado.dados).sort()).toEqual(['mensagem', 'motivo', 'nome', 'whatsapp']);
  });

  it.each([
    ['aceite', { aceite: false }],
    ['aceite', { aceite: 'true' }],
    ['maiorIdade', { maiorIdade: false }],
    ['motivo', { motivo: 'admin' }],
    ['motivo', { motivo: 'constructor' }],
    ['mensagem', { mensagem: 'curta' }],
    ['mensagem', { mensagem: 'x'.repeat(1001) }],
    ['whatsapp', { whatsapp: 12345 }],
    ['nome', { nome: { $ne: null } }],
  ])('aponta erro em %s', (campo, alteracao) => {
    const resultado = validarPedido({ ...valido, ...alteracao });
    expect(resultado.ok).toBe(false);
    if (!resultado.ok) expect(resultado.erros).toHaveProperty(campo);
  });

  it.each([null, undefined, 'texto', 42, []])('recusa entrada %s', (entrada) => {
    expect(validarPedido(entrada).ok).toBe(false);
  });
});
