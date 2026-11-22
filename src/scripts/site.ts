import { iniciarBanner } from './consentimento';

function iniciarMenu(): void {
  const botao = document.querySelector<HTMLButtonElement>('[data-menu-botao]');
  const navegacao = document.getElementById('navegacao');
  const rotulo = document.querySelector('[data-menu-rotulo]');
  if (!botao || !navegacao || !rotulo) return;

  const definir = (aberto: boolean) => {
    navegacao.classList.toggle('aberta', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    rotulo.textContent = aberto ? 'Fechar' : 'Menu';
  };

  botao.addEventListener('click', () => {
    definir(botao.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') {
      definir(false);
      botao.focus();
    }
  });
}

/** Na página inicial, a barra fixa só aparece depois que o botão da abertura sai da tela. */
function iniciarBarraAcao(): void {
  const barra = document.querySelector<HTMLElement>('.barra-acao');
  const alvo = document.querySelector('[data-esconde-barra]');
  if (!barra || !alvo || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entrada]) => {
    barra.classList.toggle('barra-acao--oculta', entrada?.isIntersecting ?? false);
  }).observe(alvo);
}

iniciarMenu();
iniciarBarraAcao();
iniciarBanner();
