export interface Consentimento {
  versao: 1;
  medicao: boolean;
  mapa: boolean;
  em: string;
}

const CHAVE = '7c-consentimento';
export const EVENTO_CONSENTIMENTO = 'consentimento-alterado';

export function lerConsentimento(): Consentimento | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const valor = JSON.parse(bruto) as Partial<Consentimento>;
    if (valor.versao !== 1 || typeof valor.medicao !== 'boolean' || typeof valor.mapa !== 'boolean') {
      return null;
    }
    return valor as Consentimento;
  } catch {
    return null;
  }
}

export function salvarConsentimento(escolha: { medicao: boolean; mapa: boolean }): Consentimento {
  const registro: Consentimento = { versao: 1, ...escolha, em: new Date().toISOString() };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(registro));
  } catch {
    // Em navegação privada a escolha vale só nesta página.
  }
  document.dispatchEvent(new CustomEvent(EVENTO_CONSENTIMENTO, { detail: registro }));
  return registro;
}

let vitaisIniciado = false;

async function iniciarVitais(): Promise<void> {
  if (vitaisIniciado) return;
  vitaisIniciado = true;
  const { onCLS, onINP, onLCP } = await import('web-vitals');
  const rota = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const enviar = (metrica: { name: string; rating: string }) => {
    void fetch('/api/vitais', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rota, metrica: metrica.name, nota: metrica.rating }),
    }).catch(() => undefined);
  };
  onLCP(enviar);
  onINP(enviar);
  onCLS(enviar);
}

export function iniciarBanner(): void {
  const banner = document.getElementById('cookies');
  const categorias = document.getElementById('cookies-categorias');
  const medicao = document.getElementById('cookies-medicao') as HTMLInputElement | null;
  const mapa = document.getElementById('cookies-mapa') as HTMLInputElement | null;
  const escolher = document.querySelector<HTMLButtonElement>('[data-cookies-escolher]');
  if (!banner || !categorias || !medicao || !mapa || !escolher) return;

  let origemDoFoco: HTMLElement | null = null;

  const fechar = () => {
    banner.hidden = true;
    document.body.classList.remove('banner-aberto');
    categorias.hidden = true;
    escolher.textContent = 'Escolher categorias';
    origemDoFoco?.focus();
    origemDoFoco = null;
  };

  const abrir = (gatilho?: HTMLElement) => {
    const atual = lerConsentimento();
    medicao.checked = atual?.medicao ?? false;
    mapa.checked = atual?.mapa ?? false;
    banner.hidden = false;
    document.body.classList.add('banner-aberto');
    if (gatilho) {
      origemDoFoco = gatilho;
      categorias.hidden = false;
      escolher.textContent = 'Salvar escolhas';
      banner.focus();
    }
  };

  const decidir = (escolha: { medicao: boolean; mapa: boolean }) => {
    salvarConsentimento(escolha);
    if (escolha.medicao) void iniciarVitais();
    fechar();
  };

  banner.querySelector('[data-cookies-recusar]')?.addEventListener('click', () => {
    decidir({ medicao: false, mapa: false });
  });
  banner.querySelector('[data-cookies-aceitar]')?.addEventListener('click', () => {
    decidir({ medicao: true, mapa: true });
  });
  escolher.addEventListener('click', () => {
    if (categorias.hidden) {
      categorias.hidden = false;
      escolher.textContent = 'Salvar escolhas';
      medicao.focus();
    } else {
      decidir({ medicao: medicao.checked, mapa: mapa.checked });
    }
  });

  document.querySelectorAll<HTMLElement>('[data-abrir-cookies]').forEach((botao) => {
    botao.addEventListener('click', () => abrir(botao));
  });

  banner.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && origemDoFoco) fechar();
  });

  const atual = lerConsentimento();
  if (!atual) abrir();
  else if (atual.medicao) void iniciarVitais();
}
