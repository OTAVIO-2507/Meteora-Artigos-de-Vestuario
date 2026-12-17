// Busca em tela cheia: filtra ao digitar, a partir dos cards de produto da página
// Novidades (lidos do próprio HTML, sem uma lista paralela em JavaScript).
const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

let catalogo = null;

async function carregarCatalogo(url) {
  if (catalogo) return catalogo;
  let doc = document;
  if (!document.getElementById('catalogo-grid')) {
    const resposta = await fetch(url);
    doc = new DOMParser().parseFromString(await resposta.text(), 'text/html');
  }
  catalogo = [...doc.querySelectorAll('#catalogo-grid [data-produto]')].map((card) => ({
    id: card.id,
    nome: card.querySelector('h3')?.textContent.trim() ?? '',
    preco: card.querySelector('.preco')?.textContent.trim() ?? '',
    texto: normalizar(card.textContent),
  }));
  return catalogo;
}

export function iniciarBusca() {
  const dialog = document.getElementById('busca');
  if (!dialog) return;

  const form = dialog.querySelector('form');
  const campo = dialog.querySelector('#busca-campo');
  const lista = dialog.querySelector('[data-busca-resultados]');
  const status = dialog.querySelector('[data-busca-status]');
  const urlNovidades = new URL(form.getAttribute('action'), document.baseURI).href;
  let gatilho = null;

  function mostrar(resultados, termo) {
    lista.replaceChildren(
      ...resultados.map((r) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.className = 'busca-overlay__item';
        a.href = `${urlNovidades}#${r.id}`;
        a.innerHTML = '<span class="busca-overlay__nome"></span><span class="preco"></span>';
        a.querySelector('.busca-overlay__nome').textContent = r.nome;
        a.querySelector('.preco').textContent = r.preco;
        li.append(a);
        return li;
      }),
    );
    if (!termo) status.textContent = '';
    else if (!resultados.length) status.textContent = `Nada encontrado para “${termo}”.`;
    else status.textContent = `${resultados.length} ${resultados.length === 1 ? 'resultado' : 'resultados'}`;
  }

  async function buscar() {
    const termo = campo.value.trim();
    if (!termo) return mostrar([], '');
    try {
      const itens = await carregarCatalogo(urlNovidades);
      const t = normalizar(termo);
      mostrar(itens.filter((it) => it.texto.includes(t)), termo);
    } catch {
      status.textContent = 'Aperte Enter para buscar em Novidades.';
    }
  }

  campo.addEventListener('input', buscar);

  // Setas: do campo para a lista e entre os resultados.
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = [...lista.querySelectorAll('a')];
    if (!links.length) return;
    const i = links.indexOf(document.activeElement);
    e.preventDefault();
    if (e.key === 'ArrowDown') (links[i + 1] ?? links[0]).focus();
    else if (i <= 0) campo.focus();
    else links[i - 1].focus();
  });

  // Ao escolher um resultado: se o produto está nesta página, abre o painel
  // dele aqui mesmo; senão segue o link e a página de Novidades abre o painel.
  lista.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const id = new URL(link.href).hash.slice(1);
    dialog.close();
    if (document.getElementById(id)?.matches('[data-produto]')) {
      e.preventDefault();
      history.replaceState(null, '', `#${id}`);
      document.dispatchEvent(new CustomEvent('meteora:ver-produto', { detail: { id } }));
    }
  });

  document.querySelectorAll('[data-abrir-busca]').forEach((btn) =>
    btn.addEventListener('click', () => {
      gatilho = btn;
      dialog.showModal();
      campo.select();
      carregarCatalogo(urlNovidades).catch(() => {});
    }),
  );

  dialog.addEventListener('close', () => gatilho?.focus?.());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-fechar]')) dialog.close();
  });
}
