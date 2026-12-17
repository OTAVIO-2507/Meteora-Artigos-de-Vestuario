// Botões da marca. Nada de retângulo com seta: cada .btn vira um rótulo
// tipográfico que rola letra por letra no hover, ao lado de um disco
// verde-limão cuja seta sai e volta. Os CTAs principais (.btn--selo) viram um
// selo redondo com o texto girando em volta. O "+ Sacola" dos cards vira um
// botão redondo. O HTML continua simples: o texto do botão é a fonte de tudo.

const SETA = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16"/><path d="m14 6 6 6-6 6"/></svg>';
let contador = 0;

function textoProprio(botao) {
  const nos = [...botao.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE);
  const texto = nos.map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  nos.forEach((n) => n.remove());
  return texto;
}

function letras(texto) {
  return [...texto]
    .map((c, i) => {
      const l = c === ' ' ? '\u00a0' : c;
      return `<span class="btn__letra" style="--i:${i}" data-l="${l}">${l}</span>`;
    })
    .join('');
}

function disco() {
  return `<span class="btn__disco" aria-hidden="true"><span class="btn__setas">${SETA}${SETA}</span></span>`;
}

function montarSelo(botao, texto) {
  const id = `selo-btn-${++contador}`;
  // Cabe em torno de 44 caracteres no anel; textos longos dão menos voltas.
  const voltas = Math.max(1, Math.floor(44 / (texto.length + 3)));
  const volta = `${texto} · `.repeat(voltas).toLowerCase();
  botao.insertAdjacentHTML(
    'afterbegin',
    `<span class="sr-only">${texto}</span>
     <svg class="btn__anel" viewBox="0 0 120 120" aria-hidden="true">
       <defs><path id="${id}" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0"/></defs>
       <text textLength="292" lengthAdjust="spacing"><textPath href="#${id}">${volta}</textPath></text>
     </svg>
     ${disco()}`,
  );
}

export function iniciarBotoes(raiz = document) {
  raiz.querySelectorAll('.btn:not([data-btn])').forEach((botao) => {
    botao.dataset.btn = '';

    // "+ Sacola": fica só o "+" num círculo; o texto vira leitura de tela.
    if (botao.classList.contains('btn--add')) {
      const texto = textoProprio(botao);
      botao.insertAdjacentHTML('beforeend', `<span class="sr-only">${texto}</span>`);
      return;
    }

    botao.querySelectorAll(':scope > .icone').forEach((i) => i.remove());
    const texto = textoProprio(botao);

    if (botao.classList.contains('btn--selo')) {
      montarSelo(botao, texto);
      return;
    }

    botao.insertAdjacentHTML(
      'afterbegin',
      `<span class="sr-only">${texto}</span><span class="btn__rotulo" aria-hidden="true"><span class="btn__clip">${letras(texto)}</span></span>${disco()}`,
    );
  });
}
