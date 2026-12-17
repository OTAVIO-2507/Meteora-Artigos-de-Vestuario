// Gera versões AVIF e WebP das imagens do site em src/assets/img.
// Uso: npm run images  (rode de novo sempre que trocar uma imagem de origem)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = 'src/assets/img';

// Fotos do hero (2986×1280). "foco" é a posição horizontal do assunto (0 a 1),
// usada para os recortes de tablet (4:3) e celular (9:16).
const hero = [
  { src: 'src/assets/img/hero/hero-1-modelo-caminhando.jpg', nome: 'hero-1', foco: 0.73 },
  { src: 'src/assets/img/hero/hero-2-modelo-agachado.jpg', nome: 'hero-2', foco: 0.26 },
  { src: 'src/assets/img/hero/hero-3-tenis-impacto.jpg', nome: 'hero-3', foco: 0.7 },
];

// Imagens pequenas: uma largura só, no tamanho original.
const simples = [
  ['assets/Desktop/produtos/camiseta.png', 'produtos/camiseta'],
  ['assets/Desktop/produtos/calca.png', 'produtos/calca'],
  ['assets/Desktop/produtos/tenis.png', 'produtos/tenis'],
  ['assets/Desktop/produtos/oculos.png', 'produtos/oculos'],
  ['assets/Desktop/produtos/bolsa.png', 'produtos/bolsa'],
  ['assets/Desktop/produtos/jaqueta-jeans.png', 'produtos/jaqueta-jeans'],
  ['assets/Tablet/produtos/Jaqueta.jpg', 'produtos/jaqueta-vintage'],
  ['assets/Tablet/produtos/Casaco.jpg', 'produtos/casaco-inverno'],
  ['assets/Tablet/produtos/regata_branca.jpg', 'produtos/regata-old'],
  ['assets/Desktop/categorias/categoria-camiseta.png', 'categorias/camisetas'],
  ['assets/Desktop/categorias/categoria-bolsa.png', 'categorias/bolsas'],
  ['assets/Desktop/categorias/categoria-calcados.png', 'categorias/calcados'],
  ['assets/Desktop/categorias/categoria-calcas.png', 'categorias/calcas'],
  ['assets/Desktop/categorias/categoria-casacos.png', 'categorias/casacos'],
  ['assets/Desktop/categorias/categoria-oculos.png', 'categorias/oculos'],
  ['assets/Lojas/loja1.jpg', 'lojas/loja-1'],
  ['assets/Lojas/loja2.jpg', 'lojas/loja-2'],
  ['assets/Lojas/loja3.jpg', 'lojas/loja-3'],
];

async function salvar(pipeline, destino) {
  await mkdir(path.dirname(destino), { recursive: true });
  await Promise.all([
    pipeline.clone().avif({ quality: 50, effort: 6 }).toFile(`${destino}.avif`),
    pipeline.clone().webp({ quality: 72, effort: 6 }).toFile(`${destino}.webp`),
  ]);
  console.log('ok', destino);
}

function recorte(largura, altura, proporcao, foco) {
  const w = Math.round(altura * proporcao);
  const left = Math.min(Math.max(Math.round(largura * foco - w / 2), 0), largura - w);
  return { left, top: 0, width: w, height: altura };
}

for (const h of hero) {
  const base = sharp(h.src);
  const { width, height } = await base.metadata();
  for (const w of [1280, 1920, 2560]) {
    await salvar(base.clone().resize({ width: w }), `${OUT}/hero/${h.nome}-desktop-${w}`);
  }
  const tablet = base.clone().extract(recorte(width, height, 4 / 3, h.foco));
  await salvar(tablet.clone().resize({ width: 1024 }), `${OUT}/hero/${h.nome}-tablet-1024`);
  const celular = base.clone().extract(recorte(width, height, 9 / 16, h.foco));
  await salvar(celular.clone().resize({ width: 720 }), `${OUT}/hero/${h.nome}-celular-720`);
}

for (const [src, nome] of simples) {
  await salvar(sharp(src), `${OUT}/${nome}`);
}
