# Fontes

Todas auto-hospedadas, só o subconjunto latino em `woff2`.

| Fonte | Uso | Licença |
| --- | --- | --- |
| Space Grotesk (variável) | Títulos, provisória no lugar da Clash Display | SIL OFL 1.1 |
| Manrope (variável) | Texto, provisória no lugar da Satoshi | SIL OFL 1.1 |
| JetBrains Mono 400/500 | Metadados: preços, etiquetas, contadores | SIL OFL 1.1 |

O texto da licença OFL está em `OFL.txt`.

Para trocar pelas fontes finais, baixe **Clash Display** (500, 600) e **Satoshi** (400, 500)
em fontshare.com, coloque os `.woff2` nesta pasta e adicione os `@font-face` em
`src/css/fonts.css`. Os tokens `--font-display` e `--font-body` já as procuram primeiro.
