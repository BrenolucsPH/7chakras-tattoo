const grade = document.querySelector<HTMLElement>('[data-galeria]');
const total = document.querySelector<HTMLElement>('[data-filtro-total]');
const botoes = [...document.querySelectorAll<HTMLButtonElement>('[data-filtro]')];
const dialogo = document.querySelector<HTMLDialogElement>('[data-ampliada]');
const verMais = document.querySelector<HTMLButtonElement>('[data-ver-mais]');

if (grade && total && dialogo && verMais) {
  const porVez = Number(grade.dataset.porVez ?? 12);
  const itens = [...grade.querySelectorAll<HTMLElement>('.trabalho')];
  const palco = dialogo.querySelector('[data-ampliada-palco]') as HTMLElement;
  const imagem = new Image();
  const titulo = dialogo.querySelector('[data-ampliada-titulo]') as HTMLElement;
  const posicao = dialogo.querySelector('[data-ampliada-posicao]') as HTMLElement;
  let filtrados = itens;
  let limite = porVez;
  let indice = 0;
  let origem: HTMLElement | null = null;

  const descrever = (n: number) => (n === 1 ? '1 trabalho' : `${n} trabalhos`);

  const desenhar = () => {
    const visiveis = new Set(filtrados.slice(0, limite));
    for (const item of itens) {
      item.hidden = !visiveis.has(item);
      item.classList.remove('trabalho--destaque');
    }
    filtrados[0]?.classList.add('trabalho--destaque');
    total.textContent = `Mostrando ${Math.min(limite, filtrados.length)} de ${descrever(filtrados.length)}`;
    const faltam = filtrados.length - limite;
    verMais.hidden = faltam <= 0;
    verMais.textContent = `Ver mais ${Math.min(faltam, porVez)} trabalhos`;
  };

  const filtrar = (filtro: string) => {
    filtrados = itens.filter(
      (item) => filtro === 'todos' || (item.dataset.filtros ?? '').split(' ').includes(filtro),
    );
    limite = porVez;
    for (const botao of botoes) {
      botao.setAttribute('aria-pressed', String(botao.dataset.filtro === filtro));
    }
    desenhar();
  };

  const mostrar = (novo: number) => {
    indice = (novo + filtrados.length) % filtrados.length;
    const link = filtrados[indice]?.querySelector<HTMLAnchorElement>('[data-ampliar]');
    if (!link) return;
    imagem.alt = link.dataset.alt ?? '';
    imagem.src = link.href;
    if (!imagem.isConnected) palco.append(imagem);
    titulo.textContent = `${link.dataset.titulo}. ${link.dataset.detalhe}`;
    posicao.textContent = `${indice + 1} de ${filtrados.length}`;
  };

  for (const botao of botoes) {
    botao.addEventListener('click', () => filtrar(botao.dataset.filtro ?? 'todos'));
  }

  verMais.addEventListener('click', () => {
    const primeiroNovo = filtrados[limite];
    limite += porVez;
    desenhar();
    primeiroNovo?.querySelector('a')?.focus();
  });

  grade.addEventListener('click', (evento) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
    const link = (evento.target as HTMLElement).closest<HTMLAnchorElement>('[data-ampliar]');
    if (!link) return;
    evento.preventDefault();
    origem = link;
    mostrar(filtrados.findIndex((item) => item.contains(link)));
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
    // Se a navegação chegou a um item ainda oculto, o foco volta para o último visível aberto.
    if (origem && !origem.closest<HTMLElement>('.trabalho')?.hidden) origem.focus();
  });

  filtrar('todos');
}
