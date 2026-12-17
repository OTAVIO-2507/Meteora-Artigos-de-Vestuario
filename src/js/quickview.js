// Visualização rápida: clicar na foto de um produto abre um painel com a foto
// grande (que "cresce" a partir do card, com GSAP Flip), descrição, tamanhos e
// o botão de adicionar à sacola. Os dados vêm do próprio card.
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG'];
const NUMERACAO = ['37', '38', '39', '40', '41', '42', '43'];
const TAMANHO_UNICO = ['acessorios', 'bolsas', 'oculos'];
const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function criarDialog() {
  const d = document.createElement('dialog');
  d.className = 'quickview';
  d.id = 'quickview';
  d.setAttribute('aria-labelledby', 'quickview-titulo');
  d.setAttribute('data-lenis-prevent', '');
  d.innerHTML = `
    <div class="quickview__painel">
      <div class="quickview__midia" data-qv-midia>
        <img data-qv-img data-flip-id="qv" alt="" width="720" height="900">
      </div>
      <div class="quickview__info">
        <button class="quickview__fechar" type="button" data-qv-fechar autofocus aria-label="Fechar detalhes do produto">
          <svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>
        </button>
        <p class="indice qv-entra"><em data-qv-numero></em> <span data-qv-badge></span></p>
        <h2 class="quickview__titulo qv-entra" id="quickview-titulo" data-qv-nome></h2>
        <p class="quickview__preco qv-entra" data-qv-preco></p>
        <p class="quickview__desc qv-entra" data-qv-desc></p>
        <fieldset class="quickview__tamanhos qv-entra">
          <legend>Tamanho</legend>
          <div class="quickview__opcoes" data-qv-tamanhos></div>
        </fieldset>
        <button class="btn quickview__adicionar qv-entra" type="button" data-qv-adicionar>
          Adicionar à sacola
          <svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16"/><path d="m14 6 6 6-6 6"/></svg>
        </button>
        <p class="quickview__nota qv-entra">Frete grátis acima de R$ 200 e troca grátis em 30 dias.</p>
      </div>
    </div>`;
  document.body.append(d);
  return d;
}

export function iniciarQuickview() {
  const cards = [...document.querySelectorAll('.produto[data-produto]')];
  if (!cards.length) return;

  const dialog = criarDialog();
  const $ = (s) => dialog.querySelector(s);
  const img = $('[data-qv-img]');
  const midia = $('[data-qv-midia]');
  let cardAtual = null;
  let gatilho = null;
  let fechando = false;

  // Um botão cobrindo a foto de cada card abre o painel.
  cards.forEach((card) => {
    const m = card.querySelector('.produto__midia');
    if (!m) return;
    const nome = card.querySelector('h3')?.textContent.trim() ?? '';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'produto__abrir';
    b.dataset.cursor = 'Ver';
    b.setAttribute('aria-label', `Ver detalhes de ${nome}`);
    b.addEventListener('click', () => abrir(card, b));
    m.append(b);
  });

  function maiorDoSrcset(foto) {
    const lista = (foto.currentSrc.includes('.avif') ? foto.closest('picture')?.querySelector('source')?.srcset : foto.srcset) || '';
    const url = lista.split(',').pop()?.trim().split(/\s+/)[0];
    return url ? new URL(url, document.baseURI).href : '';
  }

  function preencher(card) {
    const foto = card.querySelector('.produto__midia img');
    img.src = foto.currentSrc || foto.src;
    img.alt = foto.alt;
    // O card pode ter carregado a versão pequena do srcset: começa com ela (já está
    // em cache, o Flip não pisca) e troca pela maior quando ela chegar.
    const maior = maiorDoSrcset(foto);
    if (maior && maior !== img.src) {
      const pre = new Image();
      pre.onload = () => {
        if (img.alt === foto.alt) img.src = maior;
      };
      pre.src = maior;
    }
    $('[data-qv-nome]').textContent = card.querySelector('h3')?.textContent.trim() ?? '';
    $('[data-qv-preco]').textContent = card.querySelector('.preco')?.textContent.trim() ?? '';
    $('[data-qv-desc]').textContent = card.querySelector('.produto__desc')?.textContent.trim() ?? '';
    $('[data-qv-badge]').textContent = card.querySelector('.badge')?.textContent.trim() ?? '';
    $('[data-qv-numero]').textContent = card.querySelector('.produto__numero')?.textContent.trim() ?? '';

    const unico = TAMANHO_UNICO.includes(card.dataset.cat) || ['bolsa', 'oculos'].includes(card.dataset.produto);
    const calcado = card.dataset.cat === 'calcados' || card.dataset.produto === 'tenis';
    const lista = unico ? ['Único'] : calcado ? NUMERACAO : TAMANHOS;
    const padrao = unico ? 'Único' : calcado ? '40' : 'M';
    $('[data-qv-tamanhos]').innerHTML = lista
      .map(
        (t) => `<label class="quickview__tamanho"><input type="radio" name="qv-tamanho" value="${t}"${t === padrao ? ' checked' : ''}><span>${t}</span></label>`,
      )
      .join('');
  }

  function abrir(card, origem) {
    cardAtual = card;
    gatilho = origem;
    preencher(card);
    const foto = card.querySelector('.produto__midia img');

    if (semMovimento()) {
      dialog.showModal();
      return;
    }

    // A foto do card e a do painel compartilham o data-flip-id: o Flip
    // anima uma até a posição da outra.
    foto.dataset.flipId = 'qv';
    const estado = Flip.getState(foto);
    delete foto.dataset.flipId;
    dialog.showModal();
    Flip.from(estado, { targets: img, duration: 0.9, ease: 'power3.inOut', scale: true });
    gsap.fromTo(
      dialog.querySelectorAll('.qv-entra'),
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'meteor', stagger: 0.06, delay: 0.25 },
    );
  }

  function fechar() {
    if (fechando || !dialog.open) return;
    if (semMovimento()) {
      dialog.close();
      return;
    }
    fechando = true;
    gsap.to(dialog.querySelector('.quickview__painel'), {
      opacity: 0,
      y: 24,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        dialog.close();
        gsap.set(dialog.querySelector('.quickview__painel'), { clearProps: 'opacity,transform' });
        fechando = false;
      },
    });
  }

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    fechar();
  });
  dialog.addEventListener('close', () => gatilho?.focus());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-qv-fechar]')) fechar();
  });

  $('[data-qv-adicionar]').addEventListener('click', () => {
    const tamanho = dialog.querySelector('input[name="qv-tamanho"]:checked')?.value ?? '';
    const card = cardAtual;
    const origem = gatilho;
    dialog.close();
    document.dispatchEvent(new CustomEvent('meteora:adicionar', { detail: { card, tamanho, origem } }));
  });

  // Abre o produto pedido pela busca: pelo endereço (#p-...) ao chegar na
  // página, ou por evento quando o resultado está na própria página.
  function abrirPorId(id) {
    const card = id && document.getElementById(id);
    if (!card || !cards.includes(card)) return;
    if (dialog.open) dialog.close();
    card.scrollIntoView({ block: 'center' });
    // Espera um quadro para o card estar no lugar antes do Flip.
    requestAnimationFrame(() => abrir(card, card.querySelector('.produto__abrir')));
  }
  document.addEventListener('meteora:ver-produto', (e) => abrirPorId(e.detail?.id));
  window.addEventListener('hashchange', () => abrirPorId(location.hash.slice(1)));
  if (location.hash.startsWith('#p-')) {
    window.addEventListener('load', () => setTimeout(() => abrirPorId(location.hash.slice(1)), 300), { once: true });
  }

  // Inclinação leve da foto seguindo o mouse (efeito 2.5D).
  if (window.matchMedia('(pointer: fine)').matches && !semMovimento()) {
    const rx = gsap.quickTo(img, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(img, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    midia.addEventListener('pointermove', (e) => {
      const r = midia.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
    });
    midia.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
    });
  }
}
