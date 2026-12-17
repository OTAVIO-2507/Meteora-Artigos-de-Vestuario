import '../css/main.css';
import { iniciarHeader } from './header.js';
import { iniciarLikes } from './likes.js';
import { iniciarCarrossel } from './carrossel.js';
import { iniciarFiltros } from './filtros.js';
import { iniciarFormularios } from './formularios.js';
import { iniciarCupons } from './cupons.js';
import { iniciarSacola } from './sacola.js';
import { iniciarBusca } from './busca.js';
import { iniciarRelogio } from './relogio.js';
import { iniciarMovimento } from './movimento.js';
import { iniciarPreloader } from './preloader.js';
import { iniciarCursor } from './cursor.js';
import { iniciarQuickview } from './quickview.js';
import { iniciarCategorias } from './categorias.js';
import { iniciarLojas } from './lojas.js';
import { iniciarPromocoes } from './promocoes.js';
import { iniciarBotoes } from './botoes.js';

// Cada módulo verifica se os elementos dele existem na página antes de agir,
// então o mesmo script serve para todas as páginas sem gerar erros.
// Carregou certo: libera uma nova recarga de recuperação no próximo deploy.
try {
  sessionStorage.removeItem('meteora:recarregou');
} catch {}

iniciarHeader();
iniciarLikes();
iniciarCarrossel();
iniciarFiltros();
iniciarFormularios();
iniciarCupons();
iniciarSacola();
iniciarBusca();
iniciarRelogio();
iniciarQuickview();
iniciarCategorias();
iniciarLojas();
iniciarPromocoes();
iniciarBotoes();

// Movimento por último: mede a página já montada pelos módulos acima.
const pronto = iniciarPreloader();
iniciarMovimento(pronto);
iniciarCursor();

// Hero em WebGL: só na home, sem "reduzir movimento" e carregado sob demanda,
// depois do load e com a thread livre, para não disputar com a primeira pintura.
if (
  document.querySelector('[data-carrossel]') &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  const quandoLivre = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));
  const carregarGL = () =>
    quandoLivre(
      () =>
        import('./hero-gl.js')
          .then((m) => m.iniciarHeroGL())
          .catch(() => document.querySelector('[data-carrossel]')?.classList.remove('is-gl')),
      { timeout: 1500 },
    );
  if (document.readyState === 'complete') carregarGL();
  else window.addEventListener('load', carregarGL, { once: true });
}
