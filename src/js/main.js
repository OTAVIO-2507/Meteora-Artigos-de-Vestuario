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

// Cada módulo verifica se os elementos dele existem na página antes de agir,
// então o mesmo script serve para todas as páginas sem gerar erros.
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

// Movimento por último: mede a página já montada pelos módulos acima.
const pronto = iniciarPreloader();
iniciarMovimento(pronto);
iniciarCursor();

// Hero em WebGL: só na home, sem "reduzir movimento" e carregado sob demanda.
if (
  document.querySelector('[data-carrossel]') &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  import('./hero-gl.js')
    .then((m) => m.iniciarHeroGL())
    .catch(() => document.querySelector('[data-carrossel]')?.classList.remove('is-gl'));
}
