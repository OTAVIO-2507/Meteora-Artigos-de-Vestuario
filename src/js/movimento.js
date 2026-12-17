// Sistema de movimento: scroll suave (Lenis) + GSAP/ScrollTrigger/SplitText.
// Tudo nasce dentro de um gsap.matchMedia(): com "reduzir movimento" ligado,
// nada disso roda e a página fica estática, completa e legível.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

// Os mesmos easings do CSS (--ease-meteor e --ease-impact).
CustomEase.create('meteor', '0.16, 1, 0.3, 1');
CustomEase.create('impact', '0.34, 1.56, 0.64, 1');

export const SEM_MOVIMENTO = '(prefers-reduced-motion: reduce)';
const COM_MOVIMENTO = '(prefers-reduced-motion: no-preference)';

export let lenis = null;

function iniciarLenis() {
  lenis = new Lenis({ lerp: 0.1, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (tempo) => lenis.raf(tempo * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  // Com um <dialog> aberto (sacola, busca), a página de trás não rola.
  const dialogs = document.querySelectorAll('dialog');
  const sincronizar = () => {
    const algumAberto = [...dialogs].some((d) => d.open);
    if (algumAberto) lenis.stop();
    else lenis.start();
  };
  const observador = new MutationObserver(sincronizar);
  dialogs.forEach((d) => observador.observe(d, { attributes: true, attributeFilter: ['open'] }));

  return () => {
    observador.disconnect();
    gsap.ticker.remove(raf);
    lenis.destroy();
    lenis = null;
  };
}

// Título do hero: letras caem uma a uma, com leve rotação.
function heroTitulo(pronto) {
  const titulo = document.querySelector('.hero__titulo, .hero-promo__titulo');
  if (!titulo) return;
  const split = SplitText.create(titulo, { type: 'chars', mask: 'chars' });
  const promo = titulo.classList.contains('hero-promo__titulo');
  const tl = gsap.timeline({ paused: true, delay: 0.1 });
  tl.from(split.chars, {
    yPercent: -115,
    rotate: () => gsap.utils.random(-12, 12),
    duration: 1,
    ease: 'meteor',
    stagger: 0.04,
  });
  // Em Promoções o título chega com um "impacto": escala rápida e tremor curto.
  if (promo) {
    tl.fromTo(titulo, { scale: 1.06 }, { scale: 1, duration: 0.35, ease: 'impact' }, '-=0.35')
      .to(titulo, { x: 4, duration: 0.03, repeat: 3, yoyo: true, ease: 'none' }, '<')
      .set(titulo, { x: 0 });
  }
  // Espera o preloader (quando houver) para começar.
  pronto.then(() => tl.play());
}

// Hero da home: as duas linhas do título seguem o ponteiro em profundidades
// diferentes e, ao rolar, se afastam (uma para cada lado) enquanto o hero sai.
function heroInteracao() {
  const hero = document.querySelector('.hero');
  const linhas = hero?.querySelectorAll('.hero__linha');
  if (!hero || linhas?.length !== 2) return;
  const [cima, baixo] = linhas;

  if (window.matchMedia('(pointer: fine)').matches) {
    const qx1 = gsap.quickTo(cima, 'x', { duration: 1.2, ease: 'power3.out' });
    const qy1 = gsap.quickTo(cima, 'y', { duration: 1.2, ease: 'power3.out' });
    const qx2 = gsap.quickTo(baixo, 'x', { duration: 1.6, ease: 'power3.out' });
    const qy2 = gsap.quickTo(baixo, 'y', { duration: 1.6, ease: 'power3.out' });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      qx1(nx * -18);
      qy1(ny * -10);
      qx2(nx * 30);
      qy2(ny * 14);
    });
    hero.addEventListener('pointerleave', () => {
      qx1(0);
      qy1(0);
      qx2(0);
      qy2(0);
    });
  }

  const sai = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
  gsap.to(cima, { xPercent: -14, ease: 'none', scrollTrigger: sai });
  gsap.to(baixo, { xPercent: 18, ease: 'none', scrollTrigger: sai });
  gsap.to(hero.querySelectorAll('.hero__topo, .hero__rodape, .hero__selo'), {
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: '45% top', scrub: true },
  });
}

// Títulos de seção: linhas sobem de trás de uma máscara.
function titulosSecao() {
  document.querySelectorAll('main h2:not(.sr-only), main .titulo-revela').forEach((h) => {
    if (h.closest('dialog, .hero, .hero-promo')) return;
    SplitText.create(h, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 110,
          duration: 1,
          ease: 'meteor',
          stagger: 0.08,
          scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        }),
    });
  });
}

// Imagens dos cards: revelação por clip-path com a foto saindo de 1.15 para 1.
function imagens() {
  const midias = gsap.utils.toArray('.produto__midia, .categoria__midia, .loja__midia');
  gsap.set(midias, { clipPath: 'inset(100% 0% 0% 0%)' });
  ScrollTrigger.batch(midias, {
    start: 'top 92%',
    once: true,
    onEnter: (lote) => {
      gsap.to(lote, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'meteor', stagger: 0.1 });
      gsap.fromTo(
        lote.map((m) => m.querySelector('img')),
        { scale: 1.15 },
        { scale: 1, duration: 1.4, ease: 'meteor', stagger: 0.1, clearProps: 'transform' },
      );
    },
  });
}

// Parallax leve (até 10%) só nas imagens grandes de topo.
function parallax() {
  document.querySelectorAll('.hero__slides, .hero-promo__midia').forEach((el) => {
    gsap.to(el, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true },
    });
  });
}

// Faixa verde: anda sozinha e acelera (ou inverte) com a velocidade do scroll.
function marquee() {
  const trilho = document.querySelector('.marquee__trilho');
  if (!trilho) return;
  trilho.classList.add('is-gsap');
  const volta = gsap.to(trilho, { xPercent: -50, duration: 36, ease: 'none', repeat: -1 });
  let direcao = 1;
  const alvo = { velocidade: 1 };
  ScrollTrigger.create({
    onUpdate: (self) => {
      direcao = self.direction;
      const extra = Math.min(Math.abs(self.getVelocity()) / 300, 6);
      gsap.to(alvo, {
        velocidade: direcao * (1 + extra),
        duration: 0.2,
        overwrite: true,
        onUpdate: () => volta.timeScale(alvo.velocidade),
      });
      gsap.to(alvo, {
        velocidade: direcao,
        duration: 1.2,
        delay: 0.25,
        ease: 'power2.out',
        onUpdate: () => volta.timeScale(alvo.velocidade),
      });
    },
  });
  const faixa = trilho.parentElement;
  faixa.addEventListener('mouseenter', () => gsap.to(volta, { timeScale: 0, duration: 0.4 }));
  faixa.addEventListener('mouseleave', () => gsap.to(volta, { timeScale: direcao, duration: 0.4 }));
}

// Header some ao descer e volta ao subir.
function header() {
  const el = document.querySelector('[data-header]');
  if (!el) return;
  ScrollTrigger.create({
    start: 'top -120',
    end: 'max',
    onUpdate: (self) => {
      if (el.classList.contains('is-aberto')) return;
      el.classList.toggle('is-oculto', self.direction === 1);
    },
    onLeaveBack: () => el.classList.remove('is-oculto'),
  });
}

// Manifesto: palavras acendem de 0.2 a 1 conforme o scroll.
function manifesto() {
  document.querySelectorAll('[data-manifesto]').forEach((texto) => {
    const split = SplitText.create(texto, { type: 'words', aria: 'hidden' });
    gsap.fromTo(
      split.words,
      { opacity: 0.18 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: texto, start: 'top 80%', end: 'bottom 45%', scrub: true },
      },
    );
  });
}

// Wordmark do rodapé: letras sobem do chão ao chegar no fim da página.
function wordmark() {
  const marca = document.querySelector('.footer__wordmark');
  if (!marca) return;
  // Sem máscara: o rodapé já corta o que passa da borda e o kerning fica intacto.
  const split = SplitText.create(marca, { type: 'chars' });
  gsap.from(split.chars, {
    yPercent: 60,
    opacity: 0,
    ease: 'meteor',
    duration: 1.2,
    stagger: 0.06,
    scrollTrigger: { trigger: marca, start: 'top 98%', once: true },
  });
}

// "Bombando": no desktop a seção fica presa e os cards correm na horizontal
// conforme o scroll. No celular é uma fileira arrastável com scroll-snap (CSS).
function bombandoHorizontal() {
  const trilho = document.querySelector('.bombando');
  const secao = trilho?.closest('section');
  if (!trilho || !secao) return undefined;
  secao.classList.add('is-horizontal');
  // O título vira a primeira "coluna" da fileira.
  const titulo = secao.querySelector('.titulo-secao');
  const lugarOriginal = titulo?.nextSibling;
  if (titulo) trilho.prepend(titulo);
  const barra = secao.querySelector('[data-bombando-barra]');
  const distancia = () => trilho.scrollWidth - trilho.parentElement.clientWidth;
  const tween = gsap.to(trilho, {
    x: () => -distancia(),
    ease: 'none',
    scrollTrigger: {
      trigger: secao,
      start: 'top top',
      end: () => `+=${distancia()}`,
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
      onUpdate: (self) => barra && gsap.set(barra, { scaleX: self.progress }),
    },
  });
  // Cada card gira levemente conforme passa, para dar profundidade.
  gsap.utils.toArray(trilho.querySelectorAll('.produto')).forEach((card) => {
    gsap.fromTo(
      card.querySelector('.produto__midia'),
      { rotate: 2 },
      {
        rotate: -2,
        ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
      },
    );
  });
  return () => {
    secao.classList.remove('is-horizontal');
    if (titulo && lugarOriginal) lugarOriginal.parentNode.insertBefore(titulo, lugarOriginal);
  };
}

export function iniciarMovimento(pronto = Promise.resolve()) {
  const mm = gsap.matchMedia();

  mm.add(COM_MOVIMENTO, () => {
    document.documentElement.classList.add('com-movimento');
    const pararLenis = iniciarLenis();
    heroTitulo(pronto);
    heroInteracao();
    titulosSecao();
    imagens();
    parallax();
    marquee();
    header();
    manifesto();
    wordmark();
    // Fontes podem mudar as medidas depois de carregar.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      pararLenis();
      document.documentElement.classList.remove('com-movimento');
    };
  });

  mm.add('(min-width: 64em) and (prefers-reduced-motion: no-preference)', () => bombandoHorizontal());

  return mm;
}
