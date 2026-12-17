// Sacola lateral: itens no localStorage, quantidade, cupom, frete grátis e checkout simulado.
// Os dados de cada produto vêm do próprio card (data-produto, data-valor, título e imagem).
import { ler, salvar, moeda } from './armazenamento.js';

const CHAVE = 'meteora:sacola';
const CHAVE_CUPOM = 'meteora:cupom';
const FRETE_GRATIS = 200;
const FRETE = 19.9;
const CUPONS = { OUTONO30: 0.3 };

export function iniciarSacola() {
  const dialog = document.getElementById('sacola');
  if (!dialog) return;

  let itens = ler(CHAVE, []);
  let cupom = ler(CHAVE_CUPOM, null);

  const $ = (sel) => dialog.querySelector(sel);
  const lista = $('[data-sacola-lista]');
  const vazia = $('[data-sacola-vazia]');
  const resumo = $('[data-sacola-resumo]');
  const freteBloco = $('[data-frete]');
  const aviso = $('[data-cupom-aviso]');
  const checkoutAviso = $('[data-checkout-aviso]');

  const contar = () => itens.reduce((t, it) => t + it.qtd, 0);

  function totais() {
    const subtotal = itens.reduce((t, it) => t + it.valor * it.qtd, 0);
    const desconto = cupom && CUPONS[cupom] ? subtotal * CUPONS[cupom] : 0;
    const base = subtotal - desconto;
    const frete = base >= FRETE_GRATIS || base === 0 ? 0 : FRETE;
    return { subtotal, desconto, base, frete, total: base + frete };
  }

  function linha(it) {
    const li = document.createElement('li');
    li.className = 'sacola__item';
    li.dataset.id = it.id;
    li.innerHTML = `
      <img class="sacola__miniatura" src="${it.img}" alt="" width="72" height="90" loading="lazy">
      <div class="sacola__info">
        <p class="sacola__nome"></p>
        <p class="preco">${moeda.format(it.valor)}</p>
        <div class="sacola__qtd" role="group">
          <button type="button" data-menos></button>
          <output aria-live="polite">${it.qtd}</output>
          <button type="button" data-mais></button>
        </div>
      </div>
      <button class="link sacola__remover" type="button" data-remover>Remover</button>`;
    li.querySelector('.sacola__nome').textContent = it.nome;
    li.querySelector('[role="group"]').setAttribute('aria-label', `Quantidade de ${it.nome}`);
    const menos = li.querySelector('[data-menos]');
    const mais = li.querySelector('[data-mais]');
    menos.innerHTML = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
    mais.innerHTML = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>';
    menos.setAttribute('aria-label', `Diminuir ${it.nome}`);
    mais.setAttribute('aria-label', `Aumentar ${it.nome}`);
    li.querySelector('[data-remover]').setAttribute('aria-label', `Remover ${it.nome} da sacola`);
    return li;
  }

  function render() {
    const n = contar();
    const { subtotal, desconto, base, frete, total } = totais();

    document.querySelectorAll('[data-contador-sacola]').forEach((el) => {
      el.textContent = n;
      el.hidden = n === 0;
    });
    document.querySelectorAll('[data-abrir-sacola]').forEach((el) => {
      el.setAttribute('aria-label', n ? `Sacola, ${n} ${n === 1 ? 'item' : 'itens'}` : 'Sacola vazia');
    });

    $('[data-sacola-qtd]').textContent = `(${n})`;
    lista.replaceChildren(...itens.map(linha));
    vazia.hidden = n > 0;
    resumo.hidden = n === 0;
    freteBloco.hidden = n === 0;

    const falta = Math.max(FRETE_GRATIS - base, 0);
    $('[data-frete-texto]').textContent =
      falta > 0 ? `Faltam ${moeda.format(falta)} para o frete grátis` : 'Frete grátis liberado';
    $('[data-frete-barra]').style.transform = `scaleX(${Math.min(base / FRETE_GRATIS, 1)})`;
    freteBloco.classList.toggle('is-completo', falta === 0);

    $('[data-subtotal]').textContent = moeda.format(subtotal);
    $('[data-linha-desconto]').hidden = desconto === 0;
    $('[data-cupom-nome]').textContent = cupom ? `(${cupom})` : '';
    $('[data-desconto]').textContent = `– ${moeda.format(desconto)}`;
    $('[data-frete-valor]').textContent = frete === 0 ? 'Grátis' : moeda.format(frete);
    $('[data-total]').textContent = moeda.format(total);
  }

  function persistir() {
    salvar(CHAVE, itens);
    render();
  }

  function adicionar(card, tamanho = '') {
    const id = tamanho ? `${card.dataset.produto}-${tamanho}` : card.dataset.produto;
    const existente = itens.find((it) => it.id === id);
    if (existente) {
      existente.qtd += 1;
    } else {
      const img = card.querySelector('img');
      const nome = card.querySelector('h3')?.textContent.trim() ?? card.dataset.produto;
      itens.push({
        id,
        nome: tamanho ? `${nome} · ${tamanho}` : nome,
        valor: Number(card.dataset.valor),
        img: img?.currentSrc || img?.src || '',
        qtd: 1,
      });
    }
    persistir();
  }

  // Abrir e fechar. <dialog> com showModal já prende o foco e fecha com Esc.
  let gatilho = null;
  function abrir(origem) {
    gatilho = origem ?? document.activeElement;
    checkoutAviso.textContent = 'Loja de demonstração: nenhum pagamento é cobrado.';
    if (!dialog.open) dialog.showModal();
  }
  dialog.addEventListener('close', () => gatilho?.focus?.());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-fechar]')) dialog.close();
  });

  document.querySelectorAll('[data-abrir-sacola]').forEach((btn) =>
    btn.addEventListener('click', () => abrir(btn)),
  );

  document.querySelectorAll('[data-adicionar]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const card = btn.closest('[data-produto]');
      if (!card) return;
      adicionar(card);
      abrir(btn);
    }),
  );

  // A visualização rápida pede para adicionar com o tamanho escolhido.
  document.addEventListener('meteora:adicionar', (e) => {
    const { card, tamanho, origem } = e.detail;
    adicionar(card, tamanho);
    abrir(origem);
  });

  lista.addEventListener('click', (e) => {
    const li = e.target.closest('.sacola__item');
    if (!li) return;
    const item = itens.find((it) => it.id === li.dataset.id);
    if (!item) return;
    let foco = null;
    if (e.target.closest('[data-mais]')) {
      item.qtd += 1;
      foco = '[data-mais]';
    } else if (e.target.closest('[data-menos]')) {
      item.qtd -= 1;
      foco = '[data-menos]';
    } else if (e.target.closest('[data-remover]')) {
      item.qtd = 0;
    } else {
      return;
    }
    itens = itens.filter((it) => it.qtd > 0);
    persistir();
    // Devolve o foco ao mesmo controle depois de redesenhar a lista.
    const alvo = foco && lista.querySelector(`[data-id="${item.id}"] ${foco}`);
    (alvo || $('[data-fechar]')).focus();
  });

  $('[data-cupom-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const campo = e.currentTarget.elements.cupom;
    const codigo = campo.value.trim().toUpperCase();
    if (!codigo) return;
    if (CUPONS[codigo]) {
      cupom = codigo;
      salvar(CHAVE_CUPOM, cupom);
      aviso.textContent = `Cupom ${codigo} aplicado: ${CUPONS[codigo] * 100}% de desconto.`;
      campo.value = '';
    } else {
      aviso.textContent = `O cupom ${codigo} não existe ou expirou.`;
    }
    render();
  });

  $('[data-finalizar]').addEventListener('click', () => {
    checkoutAviso.textContent = 'Este é um checkout simulado: a Meteora é uma loja de demonstração e nenhum pedido foi feito.';
  });

  // Outra aba mudou a sacola: sincroniza.
  window.addEventListener('storage', (e) => {
    if (e.key === CHAVE) {
      itens = ler(CHAVE, []);
      render();
    }
  });

  render();
}
