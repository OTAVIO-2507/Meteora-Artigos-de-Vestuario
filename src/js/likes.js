// Like: alterna aria-pressed; o CSS troca a FORMA do ícone (coração vazio ↔ cheio).
// Os favoritos ficam salvos no localStorage, pela id do produto.
const CHAVE = 'meteora:favoritos';

function lerFavoritos() {
  try {
    return new Set(JSON.parse(localStorage.getItem(CHAVE)) ?? []);
  } catch {
    return new Set();
  }
}

function salvarFavoritos(favoritos) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify([...favoritos]));
  } catch {
    // Sem armazenamento (modo privado restrito): o like funciona só na sessão.
  }
}

export function iniciarLikes() {
  const botoes = document.querySelectorAll('.like');
  if (!botoes.length) return;

  const favoritos = lerFavoritos();

  botoes.forEach((btn) => {
    const id = btn.closest('[data-produto]')?.dataset.produto;
    if (id && favoritos.has(id)) btn.setAttribute('aria-pressed', 'true');

    btn.addEventListener('click', () => {
      const ativo = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(ativo));
      if (!id) return;
      ativo ? favoritos.add(id) : favoritos.delete(id);
      salvarFavoritos(favoritos);
    });
  });
}
