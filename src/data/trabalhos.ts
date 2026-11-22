import type { ImageMetadata } from 'astro';
import caveira from '../assets/trabalhos/caveira.jpg';
import espiritoLivre from '../assets/trabalhos/espirito-livre.jpg';
import felino from '../assets/trabalhos/felino.jpg';
import gueixa from '../assets/trabalhos/gueixa.jpg';
import poseidon from '../assets/trabalhos/poseidon.jpg';
import tigreCostas from '../assets/trabalhos/tigre-costas.jpg';
import tigreSamurai from '../assets/trabalhos/tigre-samurai.jpg';

export const REGIOES = { braco: 'Braço', perna: 'Perna', tronco: 'Tronco' } as const;
export type Regiao = keyof typeof REGIOES;

export interface Trabalho {
  id: string;
  titulo: string;
  estilo: string;
  regiao: Regiao;
  imagem: ImageMetadata;
  alt: string;
}

export const TRABALHOS: Trabalho[] = [
  {
    id: 'poseidon',
    titulo: 'Poseidon',
    estilo: 'Blackwork',
    regiao: 'braco',
    imagem: poseidon,
    alt: 'Braço fechado em preto e cinza com o rosto de Poseidon, barba longa e ondas descendo até o punho.',
  },
  {
    id: 'tigre-samurai',
    titulo: 'Tigre samurai',
    estilo: 'Blackwork',
    regiao: 'tronco',
    imagem: tigreSamurai,
    alt: 'Peito tatuado com um tigre rugindo sob uma armadura de samurai e uma caveira no elmo.',
  },
  {
    id: 'tigre-costas',
    titulo: 'Tigre nas costas',
    estilo: 'Blackwork',
    regiao: 'tronco',
    imagem: tigreCostas,
    alt: 'Tigre em movimento atravessando a parte superior das costas, feito em preto e cinza.',
  },
  {
    id: 'felino',
    titulo: 'Felino e folhagem',
    estilo: 'Blackwork',
    regiao: 'braco',
    imagem: felino,
    alt: 'Antebraço com um felino rugindo, pelagem pontilhada, uma flor e folhas em preto e cinza.',
  },
  {
    id: 'espirito-livre',
    titulo: 'Espírito livre',
    estilo: 'Blackwork',
    regiao: 'braco',
    imagem: espiritoLivre,
    alt: 'Antebraço com a cabeça de uma águia de perfil e penas longas em traços pretos.',
  },
  {
    id: 'caveira',
    titulo: 'Caveira, primeira etapa',
    estilo: 'Blackwork',
    regiao: 'perna',
    imagem: caveira,
    alt: 'Perna com uma caveira alongada em preto, primeira etapa de um projeto maior.',
  },
  {
    id: 'gueixa',
    titulo: 'Gueixa, decalque',
    estilo: 'Estudo old school',
    regiao: 'perna',
    imagem: gueixa,
    alt: 'Decalque roxo de uma gueixa com sombrinha aplicado na panturrilha antes da sessão.',
  },
];
