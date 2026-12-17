// Carrossel do hero: troca a cada 6 s, com pausa visível (WCAG 2.2.2),
// setas, teclado e sem autoplay quando o usuário prefere menos movimento.
const INTERVALO = 6000;

export function iniciarCarrossel() {
  const raiz = document.querySelector('[data-carrossel]');
  if (!raiz) return;

  const slides = [...raiz.querySelectorAll('[data-slide]')];
  const legendas = [...raiz.querySelectorAll('[data-legenda]')];
  const contador = raiz.querySelector('[data-contador]');
  const pausa = raiz.querySelector('[data-pausa]');
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const total = slides.length;
  let atual = 0;
  let timer = null;
  let pausadoPeloUsuario = menosMovimento.matches;
  let pausadoTemporario = false;

  const doisDigitos = (n) => String(n).padStart(2, '0');

  function mostrar(indice) {
    atual = (indice + total) % total;
    slides.forEach((slide, i) => {
      const ativo = i === atual;
      slide.classList.toggle('is-ativo', ativo);
      slide.setAttribute('aria-hidden', String(!ativo));
    });
    legendas.forEach((legenda, i) => legenda.classList.toggle('is-ativo', i === atual));
    if (contador) contador.textContent = `${doisDigitos(atual + 1)} / ${doisDigitos(total)}`;
  }

  function agendar() {
    clearInterval(timer);
    timer = null;
    if (pausadoPeloUsuario || pausadoTemporario || total < 2) return;
    timer = setInterval(() => mostrar(atual + 1), INTERVALO);
  }

  function atualizarBotaoPausa() {
    if (!pausa) return;
    pausa.setAttribute('aria-pressed', String(pausadoPeloUsuario));
    pausa.setAttribute('aria-label', pausadoPeloUsuario ? 'Retomar troca automática' : 'Pausar troca automática');
  }

  raiz.querySelector('[data-anterior]')?.addEventListener('click', () => {
    mostrar(atual - 1);
    agendar();
  });

  raiz.querySelector('[data-proximo]')?.addEventListener('click', () => {
    mostrar(atual + 1);
    agendar();
  });

  pausa?.addEventListener('click', () => {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    atualizarBotaoPausa();
    agendar();
  });

  raiz.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    else if (e.key === 'ArrowRight') mostrar(atual + 1);
    else return;
    agendar();
  });

  // Pausa enquanto o mouse ou o foco estão no carrossel.
  const pausarTemp = () => {
    pausadoTemporario = true;
    agendar();
  };
  const retomarTemp = () => {
    pausadoTemporario = false;
    agendar();
  };
  raiz.addEventListener('mouseenter', pausarTemp);
  raiz.addEventListener('mouseleave', retomarTemp);
  raiz.addEventListener('focusin', pausarTemp);
  raiz.addEventListener('focusout', (e) => {
    if (!raiz.contains(e.relatedTarget)) retomarTemp();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInterval(timer);
      timer = null;
    } else {
      agendar();
    }
  });

  mostrar(0);
  atualizarBotaoPausa();
  agendar();
}
