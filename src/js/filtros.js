import { lerFavoritos } from './likes.js';

// Filtro por categoria + busca + ordenação, lendo os data-attributes dos cards.
// Filtro e ordenação se compõem: a ordenação só reordena os itens visíveis.
const ROTULOS = { 1: 'peça', n: 'peças' };

const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function iniciarFiltros() {
  const container = document.getElementById('catalogo-grid');
  if (!container) return;

  const items = Array.from(container.querySelectorAll('[data-cat]'));
  const ordemOriginal = items.slice();
  const chips = document.querySelectorAll('.chip[data-filter]');
  const select = document.getElementById('ordenar');
  const contagem = document.querySelector('[data-contagem]');
  const vazio = document.querySelector('[data-vazio]');
  const avisoBusca = document.querySelector('[data-busca-ativa]');
  const termoBusca = document.querySelector('[data-busca-termo]');
  const campoBusca = document.getElementById('busca-campo');
  const avisoFavoritos = document.querySelector('[data-favoritos-ativo]');

  const params = new URLSearchParams(window.location.search);
  let filtro = '*';
  let busca = (params.get('q') ?? '').trim();
  const soFavoritos = params.has('favoritos');

  const categoriaUrl = params.get('categoria');
  if (categoriaUrl && [...chips].some((c) => c.dataset.filter === categoriaUrl)) {
    filtro = categoriaUrl;
  }

  function aplicar() {
    const termo = normalizar(busca);
    const favoritos = soFavoritos ? lerFavoritos() : null;
    let visiveis = 0;

    items.forEach((it) => {
      const bateCategoria = filtro === '*' || it.dataset.cat === filtro;
      const bateBusca = !termo || normalizar(it.textContent).includes(termo);
      const bateFavorito = !soFavoritos || favoritos.has(it.dataset.produto);
      const show = bateCategoria && bateBusca && bateFavorito;
      it.hidden = !show;
      if (show) visiveis += 1;
    });

    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === filtro)));

    if (contagem) contagem.textContent = `${visiveis} ${visiveis === 1 ? ROTULOS[1] : ROTULOS.n}`;
    if (vazio) vazio.hidden = visiveis > 0;
    if (avisoBusca) avisoBusca.hidden = !busca;
    if (avisoFavoritos) avisoFavoritos.hidden = !soFavoritos;
    if (termoBusca) termoBusca.textContent = busca;
    if (campoBusca && busca) campoBusca.value = busca;

    ordenar();
  }

  function ordenar() {
    if (!select) return;
    const v = select.value;
    const visiveis = items.filter((it) => !it.hidden);
    let sorted = visiveis.slice();

    if (v === 'preco-asc') {
      sorted.sort((a, b) => +a.dataset.preco - +b.dataset.preco);
    } else if (v === 'preco-desc') {
      sorted.sort((a, b) => +b.dataset.preco - +a.dataset.preco);
    } else if (v === 'novo') {
      sorted.sort((a, b) => new Date(b.dataset.novo) - new Date(a.dataset.novo));
    } else {
      sorted = ordemOriginal.filter((it) => !it.hidden);
    }

    sorted.forEach((el) => container.appendChild(el));
  }

  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      filtro = chip.dataset.filter;
      aplicar();
    }),
  );

  select?.addEventListener('change', ordenar);

  document.querySelector('[data-limpar-busca]')?.addEventListener('click', () => {
    busca = '';
    if (campoBusca) campoBusca.value = '';
    const url = new URL(window.location.href);
    url.searchParams.delete('q');
    history.replaceState(null, '', url);
    aplicar();
  });

  aplicar();
}
