import type { ImageMetadata } from 'astro';
import andorinha from '../assets/trabalhos/andorinha.jpg';
import batman from '../assets/trabalhos/batman.jpg';
import borboleta from '../assets/trabalhos/borboleta.jpg';
import borboletasDelicadas from '../assets/trabalhos/borboletas-delicadas.jpg';
import caveiraSerpente from '../assets/trabalhos/caveira-serpente.jpg';
import caveira from '../assets/trabalhos/caveira.jpg';
import dhalsim from '../assets/trabalhos/dhalsim.jpg';
import espiritoLivre from '../assets/trabalhos/espirito-livre.jpg';
import felino from '../assets/trabalhos/felino.jpg';
import floralAntebraco from '../assets/trabalhos/floral-antebraco.jpg';
import floralBraco from '../assets/trabalhos/floral-braco.jpg';
import folhagem from '../assets/trabalhos/folhagem.jpg';
import gaara from '../assets/trabalhos/gaara.jpg';
import ghostFace from '../assets/trabalhos/ghost-face.jpg';
import gueixa from '../assets/trabalhos/gueixa.jpg';
import johnLennon from '../assets/trabalhos/john-lennon.jpg';
import libelula from '../assets/trabalhos/libelula.jpg';
import lirio from '../assets/trabalhos/lirio.jpg';
import mariposa from '../assets/trabalhos/mariposa.jpg';
import nefertiti from '../assets/trabalhos/nefertiti.jpg';
import oncaPintada from '../assets/trabalhos/onca-pintada.jpg';
import olho from '../assets/trabalhos/olho.jpg';
import poseidon from '../assets/trabalhos/poseidon.jpg';
import retratoOriental from '../assets/trabalhos/retrato-oriental.jpg';
import rosaBraco from '../assets/trabalhos/rosa-braco.jpg';
import serpente from '../assets/trabalhos/serpente.jpg';
import tigreCostas from '../assets/trabalhos/tigre-costas.jpg';
import tigreOmbro from '../assets/trabalhos/tigre-ombro.jpg';
import tigreSamurai from '../assets/trabalhos/tigre-samurai.jpg';

export const REGIOES = { braco: 'Braço', perna: 'Perna', tronco: 'Tronco' } as const;
export type Regiao = keyof typeof REGIOES;

export const FILTROS = { blackwork: 'Blackwork', fineline: 'Fineline', personagens: 'Personagens' } as const;
export type Filtro = keyof typeof FILTROS;

export const ITENS_POR_VEZ = 13;

export interface Trabalho {
  id: string;
  titulo: string;
  estilo: string;
  regiao: Regiao;
  filtros: Filtro[];
  imagem: ImageMetadata;
  alt: string;
}

export const TRABALHOS: Trabalho[] = [
  { id: 'poseidon', titulo: 'Poseidon', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork', 'personagens'], imagem: poseidon, alt: 'Braço fechado em preto e cinza com o rosto de Poseidon, barba longa e ondas descendo até o punho.' },
  { id: 'floral-antebraco', titulo: 'Peônias', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: floralAntebraco, alt: 'Antebraço com peônias e folhas em traço fino e sombra suave.' },
  { id: 'ghost-face', titulo: 'Ghost Face', estilo: 'Blackwork', regiao: 'perna', filtros: ['blackwork', 'personagens'], imagem: ghostFace, alt: 'Panturrilha com a máscara do Ghost Face e capuz em preto e cinza.' },
  { id: 'tigre-samurai', titulo: 'Tigre samurai', estilo: 'Blackwork', regiao: 'tronco', filtros: ['blackwork'], imagem: tigreSamurai, alt: 'Peito tatuado com um tigre rugindo sob uma armadura de samurai e uma caveira no elmo.' },
  { id: 'libelula', titulo: 'Libélula', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: libelula, alt: 'Libélula pequena e delicada em traço fino na parte de trás do braço.' },
  { id: 'nefertiti', titulo: 'Nefertiti', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork', 'personagens'], imagem: nefertiti, alt: 'Busto de Nefertiti com coroa e colar egípcio em pontilhismo no braço.' },
  { id: 'dhalsim', titulo: 'Dhalsim', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork', 'personagens'], imagem: dhalsim, alt: 'Ombro e braço com o rosto de Dhalsim, com faixas pintadas e colar de caveiras.' },
  { id: 'floral-braco', titulo: 'Floral no braço', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: floralBraco, alt: 'Composição vertical de flores grandes em traço fino no braço.' },
  { id: 'tigre-costas', titulo: 'Tigre nas costas', estilo: 'Blackwork', regiao: 'tronco', filtros: ['blackwork'], imagem: tigreCostas, alt: 'Tigre em movimento atravessando a parte superior das costas, feito em preto e cinza.' },
  { id: 'gaara', titulo: 'Gaara', estilo: 'Blackwork', regiao: 'perna', filtros: ['blackwork', 'personagens'], imagem: gaara, alt: 'Gaara adulto e criança abraçando um urso de pelúcia, em preto e cinza.' },
  { id: 'borboleta', titulo: 'Borboleta', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: borboleta, alt: 'Borboleta de asas abertas com padrões detalhados em preto.' },
  { id: 'batman', titulo: 'Batman', estilo: 'Blackwork', regiao: 'perna', filtros: ['blackwork', 'personagens'], imagem: batman, alt: 'Composição com o Batman em preto e cinza na perna.' },
  { id: 'lirio', titulo: 'Flor e folhas', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: lirio, alt: 'Flor aberta com folhas em traço fino no antebraço.' },
  { id: 'felino', titulo: 'Felino e folhagem', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: felino, alt: 'Antebraço com um felino rugindo, pelagem pontilhada, uma flor e folhas em preto e cinza.' },
  { id: 'john-lennon', titulo: 'John Lennon', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork', 'personagens'], imagem: johnLennon, alt: 'Retrato de John Lennon de óculos redondos, com uma pequena flor ao lado.' },
  { id: 'andorinha', titulo: 'Andorinha', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: andorinha, alt: 'Andorinha em voo, pequena, no antebraço.' },
  { id: 'caveira-serpente', titulo: 'Caveira e serpente', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: caveiraSerpente, alt: 'Caveira com uma serpente saindo da boca, em pontilhismo no antebraço.' },
  { id: 'espirito-livre', titulo: 'Espírito livre', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: espiritoLivre, alt: 'Antebraço com a cabeça de uma águia de perfil e penas longas em traços pretos.' },
  { id: 'rosa-braco', titulo: 'Flor em sombra', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: rosaBraco, alt: 'Flor volumosa com sombra escura e pétalas soltas no antebraço.' },
  { id: 'mariposa', titulo: 'Mariposa no peito', estilo: 'Blackwork', regiao: 'tronco', filtros: ['blackwork'], imagem: mariposa, alt: 'Mariposa de asas abertas no centro do peito.' },
  { id: 'olho', titulo: 'Olho geométrico', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: olho, alt: 'Olho realista dentro de linhas geométricas finas no antebraço.' },
  { id: 'borboletas-delicadas', titulo: 'Borboletas', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: borboletasDelicadas, alt: 'Duas borboletas pequenas em traço fino na parte de trás do braço.' },
  { id: 'onca-pintada', titulo: 'Onça-pintada', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: oncaPintada, alt: 'Onça-pintada caminhando ao longo do antebraço.' },
  { id: 'retrato-oriental', titulo: 'Retrato oriental', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: retratoOriental, alt: 'Rosto de mulher oriental com coque e detalhe em vermelho no braço.' },
  { id: 'folhagem', titulo: 'Ramo de folhas', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: folhagem, alt: 'Ramo vertical de folhas em traço fino na parte de trás do braço.' },
  { id: 'tigre-ombro', titulo: 'Tigre no braço', estilo: 'Blackwork', regiao: 'braco', filtros: ['blackwork'], imagem: tigreOmbro, alt: 'Cabeça de tigre rugindo, com manchas pretas, no braço.' },
  { id: 'caveira', titulo: 'Caveira, primeira etapa', estilo: 'Blackwork', regiao: 'perna', filtros: ['blackwork'], imagem: caveira, alt: 'Perna com uma caveira alongada em preto, primeira etapa de um projeto maior.' },
  { id: 'serpente', titulo: 'Serpente', estilo: 'Fineline', regiao: 'braco', filtros: ['fineline'], imagem: serpente, alt: 'Serpente sinuosa em traço fino subindo pelo antebraço.' },
  { id: 'gueixa', titulo: 'Gueixa, decalque', estilo: 'Estudo old school', regiao: 'perna', filtros: ['personagens'], imagem: gueixa, alt: 'Decalque roxo de uma gueixa com sombrinha aplicado na panturrilha antes da sessão.' },
];
