/** Dados públicos do estúdio. Fontes registradas em LICENSES.md e RELATORIO.md. */
export const ESTUDIO = {
  nome: '7Chakras Tattoo',
  razaoSocial: '7 Chakras Tattoo Studio LTDA',
  cnpj: '43.546.876/0001-40',
  tatuador: 'Júnior Sparcks',
  lema: 'Torne-te quem tu és',
  endereco: {
    rua: 'Rua João Rosa, 307',
    complemento: 'Sala 103',
    bairro: 'Centro',
    cidade: 'Igarapé',
    uf: 'MG',
    cep: '32510-016',
  },
  geo: { latitude: -20.0721241, longitude: -44.30426 },
  telefone: '(31) 99880-7642',
  whatsapp: '5531998807642',
  instagram: 'https://www.instagram.com/7chakras.tattoo/',
  instagramNome: '@7chakras.tattoo',
  mapa:
    'https://www.google.com/maps/place/7Chakras+Tattoo/@-20.0721241,-44.30426,17z/data=!4m6!3m5!1s0xa6d15f048481b1:0xe9fc9ce86483aa66!8m2!3d-20.0721241!4d-44.30426',
  rotas:
    'https://www.google.com/maps/dir/?api=1&destination=7Chakras+Tattoo%2C+Rua+Jo%C3%A3o+Rosa%2C+307%2C+Igarap%C3%A9+-+MG',
  mapaIncorporado: 'https://www.google.com/maps?q=-20.0721241,-44.30426&z=17&hl=pt-BR&output=embed',
  horarios: [
    { dias: 'Segunda a sexta', horas: '9h às 17h' },
    { dias: 'Sábado', horas: '9h às 13h' },
    { dias: 'Domingo', horas: 'Fechado' },
  ],
  avaliacao: { nota: '5,0', total: 23, consultadoEm: '22/11/2026' },
} as const;

export const enderecoCompleto = `${ESTUDIO.endereco.rua}, ${ESTUDIO.endereco.complemento}, ${ESTUDIO.endereco.bairro}, ${ESTUDIO.endereco.cidade} (${ESTUDIO.endereco.uf}), CEP ${ESTUDIO.endereco.cep}`;

export function linkWhatsapp(texto: string): string {
  return `https://wa.me/${ESTUDIO.whatsapp}?text=${encodeURIComponent(texto)}`;
}

export const WHATSAPP_ORCAMENTO = linkWhatsapp('Olá! Gostaria de fazer um orçamento.');
export const WHATSAPP_PRIVACIDADE = linkWhatsapp('Olá! Quero falar sobre meus dados pessoais (privacidade).');
