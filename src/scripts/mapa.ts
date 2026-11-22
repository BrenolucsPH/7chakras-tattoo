import { EVENTO_CONSENTIMENTO, lerConsentimento, salvarConsentimento } from './consentimento';

const area = document.querySelector<HTMLElement>('[data-mapa]');
const botao = document.querySelector<HTMLButtonElement>('[data-mapa-carregar]');
const estado = document.querySelector<HTMLElement>('[data-mapa-estado]');
const fachada = document.querySelector<HTMLElement>('[data-mapa-fachada]');

function carregar(): void {
  if (!area || !fachada || !estado || area.querySelector('iframe')) return;

  estado.textContent = 'Carregando o mapa...';
  const quadro = document.createElement('iframe');
  quadro.title = 'Mapa com a localização do ateliê 7Chakras Tattoo em Igarapé';
  quadro.loading = 'lazy';
  quadro.referrerPolicy = 'strict-origin-when-cross-origin';
  quadro.src = area.dataset.mapa ?? '';

  const limite = window.setTimeout(() => {
    quadro.remove();
    estado.textContent = 'O mapa não carregou. Use o botão de rotas para abrir no Google Maps.';
  }, 12000);

  quadro.addEventListener('load', () => {
    window.clearTimeout(limite);
    fachada.hidden = true;
    area.classList.add('mapa--carregado');
  });
  area.append(quadro);
}

if (area && botao) {
  botao.addEventListener('click', () => {
    const atual = lerConsentimento();
    salvarConsentimento({ medicao: atual?.medicao ?? false, mapa: true });
    carregar();
  });

  document.addEventListener(EVENTO_CONSENTIMENTO, () => {
    if (lerConsentimento()?.mapa) carregar();
  });

  if (lerConsentimento()?.mapa) carregar();
}
