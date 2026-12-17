// Gera versões AVIF e WebP das imagens do site em src/assets/img.
// Uso: npm run images  (rode de novo sempre que trocar uma imagem de origem)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = 'src/assets/img';

// Fotos do hero (2986×1280). "foco" é a posição horizontal do assunto (0 a 1),
// usada para os recortes de tablet (4:3) e celular (9:16). "espelhar" inverte a
// foto na horizontal para o assunto ficar à direita, longe do título.
const hero = [
  { src: 'src/assets/img/hero/hero-1-modelo-caminhando.jpg', nome: 'hero-1', foco: 0.73 },
  { src: 'src/assets/img/hero/hero-2-modelo-agachado.jpg', nome: 'hero-2', foco: 0.74, espelhar: true },
  { src: 'src/assets/img/hero/hero-3-tenis-impacto.jpg', nome: 'hero-3', foco: 0.7 },
];

// Fotos de catálogo geradas para a marca (originais em JPG, ao lado das saídas).
// [pasta, nomes, largura final, larguras menores para o srcset]. A largura final
// fica com o nome simples (tenis.webp); as menores ganham sufixo (tenis-360.webp).
const catalogo = [
  ['produtos', ['tenis', 'camiseta', 'calca', 'oculos', 'bolsa', 'jaqueta-vintage', 'casaco-inverno', 'regata-old'], 720, [360]],
  ['categorias', ['camisetas', 'bolsas', 'calcados', 'calcas', 'casacos', 'oculos'], 480, []],
  ['lojas', ['loja-1', 'loja-2', 'loja-3'], 1200, [720]],
];

// Banner da página de Promoções (16:9), em duas larguras para o srcset.
const promo = { src: 'src/assets/img/promocoes/promo-hero.jpg', larguras: [1280, 2560] };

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

const so = process.argv[2]; // opcional: "hero-2" gera só essa foto

for (const h of hero) {
  if (so && h.nome !== so) continue;
  const original = sharp(h.src);
  const { width, height } = await original.metadata();
  // O flop precisa virar um buffer antes: o sharp aplicaria o recorte antes de espelhar.
  const base = h.espelhar ? sharp(await original.clone().flop().toBuffer()) : original;
  for (const w of [1280, 1920, 2560]) {
    await salvar(base.clone().resize({ width: w }), `${OUT}/hero/${h.nome}-desktop-${w}`);
  }
  const tablet = base.clone().extract(recorte(width, height, 4 / 3, h.foco));
  await salvar(tablet.clone().resize({ width: 1024 }), `${OUT}/hero/${h.nome}-tablet-1024`);
  const celular = base.clone().extract(recorte(width, height, 9 / 16, h.foco));
  await salvar(celular.clone().resize({ width: 720 }), `${OUT}/hero/${h.nome}-celular-720`);
}

if (so) process.exit(0);

for (const [pasta, nomes, largura, menores] of catalogo) {
  for (const nome of nomes) {
    const original = `${OUT}/${pasta}/${nome}.jpg`;
    await salvar(sharp(original).resize({ width: largura }), `${OUT}/${pasta}/${nome}`);
    for (const w of menores) {
      await salvar(sharp(original).resize({ width: w }), `${OUT}/${pasta}/${nome}-${w}`);
    }
  }
}

for (const w of promo.larguras) {
  await salvar(sharp(promo.src).resize({ width: w }), `${OUT}/promocoes/promo-hero-${w}`);
}

// Imagem de compartilhamento (Open Graph), 1200×630, a partir da primeira foto do hero.
await sharp(hero[0].src)
  .resize({ width: 1200, height: 630, fit: 'cover', position: 'right' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og.jpg');
console.log('ok public/og.jpg');
