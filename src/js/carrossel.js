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
  const passos = [...raiz.querySelectorAll('[data-ir]')];
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const total = slides.length;
  let atual = 0;
  let timer = null;
  let pausadoPeloUsuario = menosMovimento.matches;
  let pausadoTemporario = false;

  // Depois que a página carrega, busca as outras fotos para a troca não
  // revelar um slide vazio.
  const carregarResto = () =>
    slides.forEach((s) => s.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = 'eager')));
  if (document.readyState === 'complete') carregarResto();
  else window.addEventListener('load', carregarResto, { once: true });


  function mostrar(indice) {
    atual = (indice + total) % total;
    slides.forEach((slide, i) => {
      const ativo = i === atual;
      slide.classList.toggle('is-ativo', ativo);
      slide.setAttribute('aria-hidden', String(!ativo));
    });
    legendas.forEach((legenda, i) => legenda.classList.toggle('is-ativo', i === atual));
    passos.forEach((passo, i) => {
      passo.classList.toggle('is-ativo', i === atual);
      passo.classList.toggle('is-visto', i < atual);
      passo.setAttribute('aria-current', i === atual ? 'true' : 'false');
    });
    if (contador) contador.textContent = String(atual + 1).padStart(2, '0');
  }

  // A barra do passo ativo enche em INTERVALO ms (animação CSS). Toda vez que o
  // relógio recomeça, a animação recomeça junto, para as duas andarem iguais.
  raiz.style.setProperty('--intervalo', `${INTERVALO}ms`);
  function reiniciarBarra() {
    const barra = passos[atual]?.querySelector('.hero__passo-barra');
    if (!barra) return;
    barra.style.animation = 'none';
    void barra.offsetWidth;
    barra.style.animation = '';
  }

  function agendar() {
    clearInterval(timer);
    timer = null;
    const parado = pausadoPeloUsuario || pausadoTemporario || total < 2;
    raiz.classList.toggle('is-pausado', parado);
    if (parado) return;
    reiniciarBarra();
    timer = setInterval(() => {
      mostrar(atual + 1);
      reiniciarBarra();
    }, INTERVALO);
  }

  passos.forEach((passo) =>
    passo.addEventListener('click', () => {
      mostrar(Number(passo.dataset.ir));
      agendar();
    }),
  );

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
  // Só os controles pausam no hover: o hero ocupa a tela toda, e pausar com o
  // mouse em qualquer ponto dele faria a troca automática quase nunca andar.
  const zona = raiz.querySelector('.hero__rodape') ?? raiz;
  zona.addEventListener('mouseenter', pausarTemp);
  zona.addEventListener('mouseleave', retomarTemp);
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
