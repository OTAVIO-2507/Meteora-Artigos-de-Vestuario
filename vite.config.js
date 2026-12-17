import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';

const raiz = import.meta.dirname;
const base = '/Meteora-Artigos-de-Vestuario/';
const paginas = ['index', 'novidades', 'promocoes', 'Lojas', '404'];

// Injeta o header e o footer compartilhados (partials/*.html) em cada página,
// marcando o link da página atual com aria-current="page".
function partials() {
  return {
    name: 'meteora-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const pagina = basename(ctx.filename, '.html');
        const ler = (nome) => readFileSync(resolve(raiz, 'partials', `${nome}.html`), 'utf8');
        const header = ler('header').replace(
          new RegExp(`data-nav="${pagina}"`),
          `data-nav="${pagina}" aria-current="page"`,
        );
        let saida = html.replace('<!-- @header -->', header).replace('<!-- @footer -->', ler('footer'));
        // A 404 pode ser servida em qualquer caminho: os links para as páginas
        // precisam ser absolutos para não quebrarem.
        if (pagina === '404') {
          saida = saida.replace(/(href|action)="(index|novidades|promocoes|Lojas)\.html/g, `$1="${base}$2.html`);
        }
        return saida;
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.includes(`${raiz}/partials/`)) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig({
  base,
  plugins: [partials()],
  build: {
    // Sem imagens em base64 no HTML: cada uma vira um arquivo com cache próprio.
    assetsInlineLimit: 0,
    rollupOptions: {
      input: Object.fromEntries(paginas.map((p) => [p, resolve(raiz, `${p}.html`)])),
    },
  },
});
