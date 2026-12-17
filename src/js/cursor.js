// Cursor próprio (só em mouse/trackpad): um ponto que segue exato e um anel
// que chega atrasado. Sobre produtos e categorias o anel cresce e mostra um
// rótulo ("Ver", "Abrir"). Em campos de texto ele some e o cursor nativo volta.
// Os CTAs principais (.btn com data-magnetico) puxam levemente o cursor.
import { gsap } from 'gsap';

const PONTEIRO_FINO = '(pointer: fine) and (hover: hover)';
const SEM_MOVIMENTO = '(prefers-reduced-motion: reduce)';

function magneticos() {
  document.querySelectorAll('[data-magnetico]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      x(dx * 8);
      y(dy * 8);
    });
    el.addEventListener('pointerleave', () => {
      x(0);
      y(0);
    });
  });
}

export function iniciarCursor() {
  if (!window.matchMedia(PONTEIRO_FINO).matches) return;
  const reduzido = window.matchMedia(SEM_MOVIMENTO).matches;

  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor__anel"><span class="cursor__rotulo"></span></span><span class="cursor__ponto"></span>';
  document.body.append(cursor);
  document.documentElement.classList.add('com-cursor');

  // Sacola, busca e quick view abrem com showModal(), na camada superior, que
  // fica acima de qualquer z-index. O cursor vira um popover e é reaberto
  // depois de cada modal, para ficar por cima dele.
  if ('showPopover' in HTMLElement.prototype) {
    cursor.popover = 'manual';
    const trazerParaFrente = () => {
      if (cursor.matches(':popover-open')) cursor.hidePopover();
      cursor.showPopover();
    };
    trazerParaFrente();
    new MutationObserver((mudancas) => {
      if (mudancas.some((m) => m.target.matches('dialog[open]'))) trazerParaFrente();
    }).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
  } else {
    // Sem popover: devolve o cursor nativo enquanto houver um modal aberto.
    new MutationObserver(() => {
      document.documentElement.classList.toggle('com-cursor', !document.querySelector('dialog[open]'));
    }).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
  }

  const anel = cursor.querySelector('.cursor__anel');
  const ponto = cursor.querySelector('.cursor__ponto');
  const rotulo = cursor.querySelector('.cursor__rotulo');

  const atraso = reduzido ? 0.01 : 0.45;
  const anelX = gsap.quickTo(anel, 'x', { duration: atraso, ease: 'power3.out' });
  const anelY = gsap.quickTo(anel, 'y', { duration: atraso, ease: 'power3.out' });
  const pontoX = gsap.quickSetter(ponto, 'x', 'px');
  const pontoY = gsap.quickSetter(ponto, 'y', 'px');

  window.addEventListener('pointermove', (e) => {
    cursor.classList.add('is-visivel');
    pontoX(e.clientX);
    pontoY(e.clientY);
    anelX(e.clientX);
    anelY(e.clientY);
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-visivel'));
  window.addEventListener('pointerdown', () => cursor.classList.add('is-pressionado'));
  window.addEventListener('pointerup', () => cursor.classList.remove('is-pressionado'));

  // Estado conforme o que está sob o ponteiro.
  document.addEventListener('pointerover', (e) => {
    const alvo = e.target;
    const comRotulo = alvo.closest('[data-cursor]');
    const campo = alvo.closest('input, textarea, select, [contenteditable]');
    const clicavel = alvo.closest('a, button, label, summary, [role="button"]');

    cursor.classList.toggle('is-oculto', Boolean(campo));
    cursor.classList.toggle('is-rotulo', Boolean(comRotulo));
    cursor.classList.toggle('is-link', Boolean(clicavel) && !comRotulo);
    rotulo.textContent = comRotulo ? comRotulo.dataset.cursor : '';
  });

  if (!reduzido) magneticos();
}
