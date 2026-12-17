<div align="center">

# Meteora Artigos de Vestuário

Loja de moda fictícia em português, multipágina, com filtros de produtos, busca, favoritos e carrossel de campanha. HTML, CSS e JavaScript puros, empacotados com Vite.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)

[![Ver projeto](https://img.shields.io/badge/Ver_projeto-3642B5?style=for-the-badge&logo=googlechrome&logoColor=white)](https://otavio-2507.github.io/Meteora-Artigos-de-Vestuario/)
[![Código](https://img.shields.io/badge/C%C3%B3digo-000000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/OTAVIO-2507/Meteora-Artigos-de-Vestuario)

<br>

[![Prévia do projeto](assets/img/preview.jpg)](https://otavio-2507.github.io/Meteora-Artigos-de-Vestuario/)

</div>

## Visão geral

O Meteora simula a vitrine de um e-commerce de moda: header fixo com busca, carrossel da campanha "Drop 07 — Atemporal", categorias, listagem de produtos com filtros e ordenação, promoções com cupom e página de lojas físicas.

## Funcionalidades

- Layout responsivo com grid próprio de 4, 8 e 12 colunas
- Carrossel do hero com pausa, setas e teclado, sem troca automática para quem prefere menos movimento
- Filtro por categoria, busca e ordenação de produtos que se compõem
- Favoritos salvos no navegador (`localStorage`)
- Cupom com botão de copiar e newsletter com confirmação na própria página
- Página 404 própria

## Decisões de projeto

Algumas escolhas que não são óbvias pelo código:

**Filtro e ordenação se compõem em vez de competir.** A ordenação não trabalha sobre a lista inteira: ela recolhe antes só os itens visíveis (os que não têm o atributo `hidden`) e reordena esse recorte. A busca do header entra no mesmo filtro. Assim, filtrar por categoria e depois ordenar por preço produz o resultado esperado, em vez de a segunda ação desfazer a primeira.

**Categoria e preço moram no HTML, não em JavaScript.** `data-cat` e `data-preco` ficam nos próprios cards, então filtrar e ordenar é ler atributo do DOM — não existe um array paralelo de produtos que possa sair de sincronia com o que está na tela.

**O like troca o ícone, não a cor.** O botão alterna `aria-pressed`, e o CSS troca o coração vazio pelo cheio: os dois estados se distinguem pela forma, e não só pelo preenchimento — o que sobrevive a tela em preto e branco e a quem não separa bem os matizes. Leitores de tela anunciam "Favoritar [produto]" e o estado do botão.

## Tecnologias

| Tecnologia | Aplicação no projeto |
| --- | --- |
| HTML5 | Estrutura semântica das páginas |
| CSS3 | Tokens de design, grid próprio e componentes, sem framework |
| JavaScript (módulos ES) | Filtros, busca, ordenação, favoritos, carrossel |
| GSAP (ScrollTrigger, SplitText, Flip) | Revelações no scroll, títulos por letra, filtros animados |
| Lenis | Scroll suave sincronizado com o GSAP |
| View Transitions | Transição entre páginas, sem tela branca |
| WebGL (shader próprio) | Hero que reage ao mouse e ao scroll, troca de slides com dissolve |
| Vite | Servidor de desenvolvimento e build multipágina |
| sharp | Geração das imagens em AVIF e WebP (`npm run images`) |
| GitHub Actions | Build e deploy no GitHub Pages |

## Como executar

```bash
git clone https://github.com/OTAVIO-2507/Meteora-Artigos-de-Vestuario.git
cd Meteora-Artigos-de-Vestuario
npm install
npm run dev
```

`npm run build` gera o site em `dist/`. A cada push na `main`, o workflow `.github/workflows/deploy.yml` publica o `dist/` no GitHub Pages.

## Estrutura do projeto

```
Meteora-Artigos-de-Vestuario/
├── index.html, novidades.html, promocoes.html, Lojas.html, 404.html
├── partials/               Header e footer, injetados em todas as páginas no build
├── public/fonts/           Fontes auto-hospedadas (woff2)
├── scripts/                Otimização de imagens
└── src/
    ├── css/                tokens, base, grid, tipografia, componentes, páginas
    ├── js/                 um módulo por funcionalidade
    └── assets/img/         imagens em AVIF e WebP
```
