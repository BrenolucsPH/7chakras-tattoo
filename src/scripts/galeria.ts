const grade = document.querySelector<HTMLElement>('[data-galeria]');
const total = document.querySelector<HTMLElement>('[data-filtro-total]');
const botoes = [...document.querySelectorAll<HTMLButtonElement>('[data-filtro]')];
const dialogo = document.querySelector<HTMLDialogElement>('[data-ampliada]');

if (grade && total && dialogo) {
  const itens = [...grade.querySelectorAll<HTMLElement>('.trabalho')];
  const palco = dialogo.querySelector('[data-ampliada-palco]') as HTMLElement;
  const imagem = new Image();
  const titulo = dialogo.querySelector('[data-ampliada-titulo]') as HTMLElement;
  const posicao = dialogo.querySelector('[data-ampliada-posicao]') as HTMLElement;
  let visiveis = itens;
  let indice = 0;
  let origem: HTMLElement | null = null;

  const descrever = (n: number) => (n === 1 ? '1 trabalho' : `${n} trabalhos`);

  const filtrar = (regiao: string) => {
    visiveis = itens.filter((item) => regiao === 'todos' || item.dataset.regiao === regiao);
    for (const item of itens) {
      item.hidden = !visiveis.includes(item);
      item.classList.remove('trabalho--destaque');
    }
    visiveis[0]?.classList.add('trabalho--destaque');
    for (const botao of botoes) {
      botao.setAttribute('aria-pressed', String(botao.dataset.filtro === regiao));
    }
    total.textContent = `Mostrando ${descrever(visiveis.length)}`;
  };

  const mostrar = (novo: number) => {
    indice = (novo + visiveis.length) % visiveis.length;
    const link = visiveis[indice]?.querySelector<HTMLAnchorElement>('[data-ampliar]');
    if (!link) return;
    imagem.alt = link.dataset.alt ?? '';
    imagem.src = link.href;
    if (!imagem.isConnected) palco.append(imagem);
    titulo.textContent = `${link.dataset.titulo}. ${link.dataset.detalhe}`;
    posicao.textContent = `${indice + 1} de ${visiveis.length}`;
  };

  for (const botao of botoes) {
    botao.addEventListener('click', () => filtrar(botao.dataset.filtro ?? 'todos'));
  }

  grade.addEventListener('click', (evento) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
    const link = (evento.target as HTMLElement).closest<HTMLAnchorElement>('[data-ampliar]');
    if (!link) return;
    evento.preventDefault();
    origem = link;
    mostrar(visiveis.findIndex((item) => item.contains(link)));
    dialogo.showModal();
  });

  dialogo.querySelector('[data-ampliada-fechar]')?.addEventListener('click', () => dialogo.close());
  dialogo.querySelector('[data-ampliada-anterior]')?.addEventListener('click', () => mostrar(indice - 1));
  dialogo.querySelector('[data-ampliada-proximo]')?.addEventListener('click', () => mostrar(indice + 1));
  dialogo.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowLeft') mostrar(indice - 1);
    if (evento.key === 'ArrowRight') mostrar(indice + 1);
  });
  dialogo.addEventListener('close', () => {
    imagem.remove();
    origem?.focus();
  });

  filtrar('todos');
}
