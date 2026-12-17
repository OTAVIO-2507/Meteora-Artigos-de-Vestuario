// Página de Promoções: contagem regressiva até a meia-noite de São Paulo e
// selo de desconto calculado a partir do preço "de" e "por" de cada oferta.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SEM_MOVIMENTO = window.matchMedia('(prefers-reduced-motion: reduce)');

const relogioSP = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const doisDigitos = (n) => String(n).padStart(2, '0');
const valor = (texto) => Number(texto.replace(/[^\d,]/g, '').replace(',', '.'));
const real = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function contagem() {
  const raiz = document.querySelector('[data-contagem]');
  if (!raiz) return;
  const campos = { h: raiz.querySelector('[data-h]'), m: raiz.querySelector('[data-m]'), s: raiz.querySelector('[data-s]') };

  const trocar = (el, texto) => {
    if (el.textContent === texto) return;
    el.textContent = texto;
    if (!SEM_MOVIMENTO.matches) {
      gsap.fromTo(el, { yPercent: -60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'meteor' });
    }
  };

  const atualizar = () => {
    const [h, m, s] = relogioSP.format(new Date()).split(':').map(Number);
    const resta = 86400 - (h * 3600 + m * 60 + s);
    trocar(campos.h, doisDigitos(Math.floor(resta / 3600) % 24));
    trocar(campos.m, doisDigitos(Math.floor((resta % 3600) / 60)));
    trocar(campos.s, doisDigitos(resta % 60));
    raiz.querySelector('.contagem__relogio').setAttribute(
      'aria-label',
      `Faltam ${Math.floor(resta / 3600)} horas e ${Math.floor((resta % 3600) / 60)} minutos`,
    );
  };
  atualizar();
  setInterval(atualizar, 1000);
}

// Selo redondo com o desconto e um texto girando em volta.
function selos() {
  document.querySelectorAll('.produto').forEach((card) => {
    const de = card.querySelector('.preco del');
    const por = card.querySelector('.preco ins');
    const midia = card.querySelector('.produto__midia');
    if (!de || !por || !midia) return;
    const desconto = Math.round((1 - valor(por.textContent) / valor(de.textContent)) * 100);
    if (!(desconto > 0)) return;

    const id = `selo-${card.dataset.produto}`;
    const selo = document.createElement('span');
    selo.className = 'selo';
    selo.setAttribute('aria-hidden', 'true');
    selo.innerHTML = `
      <svg class="selo__anel" viewBox="0 0 110 110">
        <defs><path id="${id}" d="M55,55 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"/></defs>
        <text textLength="266" lengthAdjust="spacing"><textPath href="#${id}">oferta · outono · oferta · outono ·</textPath></text>
      </svg>
      <span class="selo__valor">−${desconto}<small>%</small></span>`;
    midia.append(selo);
  });
}

// Preço: o risco atravessa o preço antigo e o novo "cai" contando até o valor.
function precos() {
  if (SEM_MOVIMENTO.matches) return;
  document.querySelectorAll('.ofertas .preco').forEach((preco) => {
    const de = preco.querySelector('del');
    const por = preco.querySelector('ins');
    if (!de || !por) return;
    const inicio = valor(de.textContent);
    const fim = valor(por.textContent);
    preco.classList.add('is-animado');
    const n = { v: inicio };
    por.textContent = `R$ ${real(inicio)}`;
    gsap
      .timeline({ scrollTrigger: { trigger: preco, start: 'top 92%', once: true } })
      .to(preco, { '--risco': 1, duration: 0.5, ease: 'power2.inOut' })
      .to(n, {
        v: fim,
        duration: 0.9,
        ease: 'power3.out',
        onUpdate: () => (por.textContent = `R$ ${real(n.v)}`),
      });
  });
}

export function iniciarPromocoes() {
  if (!document.querySelector('.hero-promo')) return;
  contagem();
  selos();
  precos();
}
