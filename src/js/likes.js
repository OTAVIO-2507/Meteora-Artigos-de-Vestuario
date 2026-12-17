// Like: alterna aria-pressed; o CSS troca a FORMA do ícone (coração vazio ↔ cheio).
// Os favoritos ficam salvos no localStorage, pela id do produto.
import { ler, salvar } from './armazenamento.js';

const CHAVE = 'meteora:favoritos';

export const lerFavoritos = () => new Set(ler(CHAVE, []));

function atualizarContador(favoritos) {
  const n = favoritos.size;
  document.querySelectorAll('[data-contador-favoritos]').forEach((el) => {
    el.textContent = n;
    el.hidden = n === 0;
  });
  document.querySelectorAll('[data-link-favoritos]').forEach((el) => {
    el.setAttribute('aria-label', n ? `Favoritos, ${n} ${n === 1 ? 'peça' : 'peças'}` : 'Favoritos');
  });
}

export function iniciarLikes() {
  const favoritos = lerFavoritos();
  atualizarContador(favoritos);

  document.querySelectorAll('.like').forEach((btn) => {
    const id = btn.closest('[data-produto]')?.dataset.produto;
    if (id && favoritos.has(id)) btn.setAttribute('aria-pressed', 'true');

    btn.addEventListener('click', () => {
      const ativo = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(ativo));
      if (!id) return;
      ativo ? favoritos.add(id) : favoritos.delete(id);
      salvar(CHAVE, [...favoritos]);
      atualizarContador(favoritos);
    });
  });
}
