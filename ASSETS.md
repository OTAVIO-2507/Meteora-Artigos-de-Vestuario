# Imagens do site

Todas as fotos de produto, categoria, loja e o banner de Promoções foram geradas com
o Gemini (Google) a partir dos prompts abaixo, numa mesma conversa para manter a
direção de arte. Os originais em JPG ficam ao lado das versões otimizadas em
`src/assets/img/<pasta>/`. Depois de trocar um original, rode `npm run images`.

Direção comum: fundo quase preto (#0b0b0d), luz de recorte dura, um risco fino de
luz verde-limão (#daff01) cruzando a cena, grão de filme, sem texto, logos ou pessoas.

## Hero (home)

`hero/hero-1-modelo-caminhando.jpg`, `hero/hero-2-modelo-agachado.jpg`,
`hero/hero-3-tenis-impacto.jpg`: campanha em 21:9 gerada antes desta leva.

## Produtos (4:5)

O primeiro prompt definiu o estilo; os outros pedem "same catalog style, background,
lighting, lime streak and 4:5 framing" mais o produto.

| Arquivo | Prompt (resumo do produto) |
| --- | --- |
| `produtos/tenis.jpg` | Studio still-life product photo for a fictional streetwear brand catalog. A chunky white trail sneaker with a thick sculpted sole, red laces and small acid-lime accents, floating at a slight angle. Deep near-black background, hard rim light, thin acid-lime meteor streak, film grain. 4:5. No text, no logos, no people. |
| `produtos/camiseta.jpg` | A heavyweight cotton crew-neck t-shirt in vivid neon lime-yellow, on an invisible ghost mannequin, floating, crisp fabric texture. |
| `produtos/calca.jpg` | Beige natural linen wide-leg trousers with a high waist and soft pleats, on an invisible ghost mannequin, floating, fabric drape visible. |
| `produtos/oculos.jpg` | Round sunglasses with a thin graphite-grey metal frame and dark smoked lenses, floating, three-quarter view, crisp reflections. |
| `produtos/bolsa.jpg` | A structured camel-brown leather shoulder bag with a gold chain strap, floating, leather grain visible. |
| `produtos/jaqueta-vintage.jpg` | A light-wash vintage denim trucker jacket, slightly faded, on an invisible ghost mannequin, stitching and metal buttons visible. |
| `produtos/casaco-inverno.jpg` | Winter kit: a chocolate-brown wool coat with a cream sherpa collar on an invisible ghost mannequin, with a ribbed knit beanie and dark sunglasses floating beside it. |
| `produtos/regata-old.jpg` | A white ribbed cotton tank top on an invisible ghost mannequin, floating, rib texture crisp. |

## Categorias (1:1)

Base: "SQUARE 1:1, top-down flat lay on dark charcoal concrete, hard side light, a thin
acid-lime meteor streak of light crossing diagonally, film grain. No text, no logos,
no people, no hands."

| Arquivo | Assunto |
| --- | --- |
| `categorias/camisetas.jpg` | A neat stack of folded cotton t-shirts in black, bone white and lime. |
| `categorias/bolsas.jpg` | Two leather handbags, one camel and one black, side by side with straps loosely curved. |
| `categorias/calcados.jpg` | A pair of chunky sneakers, one white and one black, placed at an angle, laces loose. |
| `categorias/calcas.jpg` | Three pairs of trousers neatly folded and stacked (beige linen, black tailored, washed denim). |
| `categorias/casacos.jpg` | Two folded coats, a brown wool one with cream sherpa collar and a black puffer, partially overlapping. |
| `categorias/oculos.jpg` | Three pairs of sunglasses in a loose diagonal row (round graphite metal, black acetate square, tortoiseshell cat-eye). |

## Lojas (3:2)

Base: "LANDSCAPE 3:2, near-black, film grain, acid-lime accent light, architectural
photography. No signage, no text, no logos, no people."

| Arquivo | Assunto |
| --- | --- |
| `lojas/loja-1.jpg` | Interior of a minimalist streetwear store at night: raw dark concrete, black steel racks, a thin acid-lime neon line along the ceiling, wide angle. |
| `lojas/loja-2.jpg` | Exterior facade at night on a quiet street: glowing glass storefront, dark concrete frame, acid-lime neon above the entrance, wet pavement. |
| `lojas/loja-3.jpg` | Fitting corner: tall black-steel mirror, low concrete bench, folded garments and sneakers on a plinth, acid-lime neon strip behind. |

## Promoções (16:9)

`promocoes/promo-hero.jpg`: WIDE 16:9 sale banner, violet-dominant: a folded neon-lime
t-shirt, a white chunky sneaker and round sunglasses floating against a deep
electric-violet (#9353ff) to near-black gradient, hard rim light, thin acid-lime meteor
streak, film grain. Left half mostly empty for the headline. No text, no logos, no
people, no hands.
