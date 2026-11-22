import {
  erroMensagem,
  erroMotivo,
  erroNome,
  erroWhatsapp,
  formatarWhatsapp,
  normalizarWhatsapp,
  TAMANHOS,
  type CampoPedido,
} from '../../shared/validacao';

const CHAVE_RASCUNHO = '7c-rascunho';
const TEMPO_LIMITE_MS = 15000;
const ORDEM: CampoPedido[] = ['nome', 'whatsapp', 'motivo', 'mensagem', 'aceite', 'maiorIdade'];

const form = document.querySelector<HTMLFormElement>('[data-formulario]');

if (form) iniciar(form);

function iniciar(formulario: HTMLFormElement): void {
  const campo = <T extends HTMLElement>(nome: string) => formulario.elements.namedItem(nome) as unknown as T;
  const nome = campo<HTMLInputElement>('nome');
  const whatsapp = campo<HTMLInputElement>('whatsapp');
  const motivo = campo<HTMLSelectElement>('motivo');
  const mensagem = campo<HTMLTextAreaElement>('mensagem');
  const aceite = campo<HTMLInputElement>('aceite');
  const maiorIdade = campo<HTMLInputElement>('maiorIdade');
  const isca = campo<HTMLInputElement>('site');

  const enviar = formulario.querySelector('[data-enviar]') as HTMLButtonElement;
  const rotuloEnviar = enviar.querySelector('[data-enviar-rotulo]') as HTMLElement;
  const iconeEnviar = enviar.querySelector('[data-enviar-icone]') as HTMLElement;
  const avisoErro = formulario.querySelector('[data-aviso-erro]') as HTMLElement;
  const avisoTitulo = formulario.querySelector('[data-aviso-titulo]') as HTMLElement;
  const avisoTexto = formulario.querySelector('[data-aviso-texto]') as HTMLElement;
  const rascunho = formulario.querySelector('[data-rascunho]') as HTMLElement;
  const barra = formulario.querySelector('progress') as HTMLProgressElement;
  const faltam = formulario.querySelector('[data-faltam]') as HTMLElement;
  const contador = formulario.querySelector('[data-contador]') as HTMLElement;
  const sucesso = document.querySelector('[data-sucesso]') as HTMLElement;
  const sucessoTitulo = sucesso.querySelector('h2') as HTMLElement;
  const protocolo = sucesso.querySelector('[data-protocolo]') as HTMLElement;
  const linkSucesso = sucesso.querySelector('[data-whatsapp-protocolo]') as HTMLAnchorElement;
  const introducao = document.querySelector('[data-introducao]') as HTMLElement | null;

  const elementos: Record<CampoPedido, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> = {
    nome,
    whatsapp,
    motivo,
    mensagem,
    aceite,
    maiorIdade,
  };

  const regras: Record<CampoPedido, () => string | null> = {
    nome: () => erroNome(nome.value),
    whatsapp: () => erroWhatsapp(whatsapp.value),
    motivo: () => erroMotivo(motivo.value),
    mensagem: () => erroMensagem(mensagem.value),
    aceite: () => (aceite.checked ? null : 'Para enviar, aceite a Política de Privacidade.'),
    maiorIdade: () => (maiorIdade.checked ? null : 'O formulário é só para maiores de 18 anos.'),
  };

  const tocados = new Set<CampoPedido>();

  const mostrarErro = (chave: CampoPedido, texto: string | null) => {
    const elemento = elementos[chave];
    const saida = document.getElementById(`erro-${chave}`);
    if (saida) saida.textContent = texto ?? '';
    if (texto) elemento.setAttribute('aria-invalid', 'true');
    else elemento.removeAttribute('aria-invalid');
    elemento.closest('.marcacao')?.classList.toggle('marcacao--erro', Boolean(texto));
  };

  const atualizarProgresso = () => {
    const prontos = ORDEM.filter((chave) => regras[chave]() === null).length;
    barra.value = prontos;
    const restantes = ORDEM.length - prontos;
    faltam.textContent =
      restantes === 0
        ? 'Tudo pronto para enviar.'
        : restantes === 1
          ? 'Falta 1 item.'
          : `Faltam ${restantes} itens.`;
  };

  const atualizarContador = () => {
    contador.textContent = `${mensagem.value.length} de ${TAMANHOS.mensagemMax} caracteres`;
  };

  const salvarRascunho = () => {
    try {
      sessionStorage.setItem(
        CHAVE_RASCUNHO,
        JSON.stringify({
          nome: nome.value,
          whatsapp: whatsapp.value,
          motivo: motivo.value,
          mensagem: mensagem.value,
        }),
      );
    } catch {
      // Sem armazenamento, o formulário segue funcionando.
    }
  };

  const limparRascunho = () => {
    try {
      sessionStorage.removeItem(CHAVE_RASCUNHO);
    } catch {
      // Nada a limpar.
    }
  };

  const restaurarRascunho = () => {
    try {
      const bruto = sessionStorage.getItem(CHAVE_RASCUNHO);
      if (!bruto) return;
      const dados = JSON.parse(bruto) as Record<string, string>;
      nome.value = dados.nome ?? '';
      whatsapp.value = dados.whatsapp ?? '';
      if (dados.motivo) motivo.value = dados.motivo;
      mensagem.value = dados.mensagem ?? '';
      if (nome.value || whatsapp.value || mensagem.value) rascunho.hidden = false;
    } catch {
      // Rascunho inválido é ignorado.
    }
  };

  const ocupado = (sim: boolean) => {
    enviar.disabled = sim;
    rotuloEnviar.textContent = sim ? 'Enviando...' : 'Enviar pedido';
    iconeEnviar.hidden = !sim;
  };

  const falha = (titulo: string, texto: string) => {
    avisoTitulo.textContent = titulo;
    avisoTexto.textContent = texto;
    avisoErro.hidden = false;
    avisoErro.focus();
  };

  for (const chave of ORDEM) {
    const elemento = elementos[chave];
    elemento.addEventListener('blur', () => {
      tocados.add(chave);
      mostrarErro(chave, regras[chave]());
    });
    const aoMudar = () => {
      if (tocados.has(chave)) mostrarErro(chave, regras[chave]());
      atualizarProgresso();
      if (chave !== 'aceite' && chave !== 'maiorIdade') salvarRascunho();
    };
    elemento.addEventListener('input', aoMudar);
    elemento.addEventListener('change', aoMudar);
  }

  whatsapp.addEventListener('blur', () => {
    const normalizado = normalizarWhatsapp(whatsapp.value);
    if (normalizado) whatsapp.value = formatarWhatsapp(normalizado);
  });
  mensagem.addEventListener('input', atualizarContador);

  formulario.querySelector('[data-limpar]')?.addEventListener('click', () => {
    formulario.reset();
    limparRascunho();
    rascunho.hidden = true;
    tocados.clear();
    ORDEM.forEach((chave) => mostrarErro(chave, null));
    atualizarProgresso();
    atualizarContador();
    nome.focus();
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (enviar.disabled) return;
    avisoErro.hidden = true;

    let primeiro: CampoPedido | null = null;
    for (const chave of ORDEM) {
      tocados.add(chave);
      const erro = regras[chave]();
      mostrarErro(chave, erro);
      if (erro && !primeiro) primeiro = chave;
    }
    if (primeiro) {
      elementos[primeiro].focus();
      return;
    }

    ocupado(true);
    try {
      const resposta = await fetch('/api/contato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
        body: JSON.stringify({
          nome: nome.value,
          whatsapp: whatsapp.value,
          motivo: motivo.value,
          mensagem: mensagem.value,
          aceite: aceite.checked,
          maiorIdade: maiorIdade.checked,
          site: isca.value,
        }),
      });
      const corpo = (await resposta.json().catch(() => ({}))) as {
        protocolo?: string;
        erros?: Partial<Record<CampoPedido, string>>;
      };

      if (resposta.status === 201 && corpo.protocolo) {
        limparRascunho();
        protocolo.textContent = corpo.protocolo;
        const texto = `Olá! Enviei um pedido pelo site. Protocolo ${corpo.protocolo}.`;
        linkSucesso.href = `${linkSucesso.dataset.base}?text=${encodeURIComponent(texto)}`;
        formulario.hidden = true;
        if (introducao) introducao.hidden = true;
        document.querySelector<HTMLElement>('[data-lateral]')?.setAttribute('hidden', '');
        sucesso.hidden = false;
        sucessoTitulo.focus();
        return;
      }

      if (resposta.status === 422 && corpo.erros) {
        let foco: CampoPedido | null = null;
        for (const chave of ORDEM) {
          const erro = corpo.erros[chave] ?? null;
          mostrarErro(chave, erro);
          if (erro && !foco) foco = chave;
        }
        if (foco) elementos[foco].focus();
        return;
      }

      if (resposta.status === 429) {
        const segundos = Number(resposta.headers.get('Retry-After') ?? 900);
        const minutos = Math.max(1, Math.ceil(segundos / 60));
        falha(
          'Muitas tentativas seguidas.',
          `Tente de novo em ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'} ou chame no WhatsApp.`,
        );
        return;
      }

      falha('O pedido não foi enviado.', 'Seu texto continua aqui. Tente de novo ou chame no WhatsApp.');
    } catch {
      falha('Sem resposta do servidor.', 'Confira sua conexão e tente de novo. Seu texto continua aqui.');
    } finally {
      ocupado(false);
    }
  });

  restaurarRascunho();
  const pedido = new URLSearchParams(location.search).get('motivo');
  if (pedido && erroMotivo(pedido) === null) motivo.value = pedido;
  atualizarProgresso();
  atualizarContador();
}
