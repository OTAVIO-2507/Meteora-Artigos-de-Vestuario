// Menu do celular: abre/fecha o painel, fecha com Esc e ao clicar num link.
export function iniciarHeader() {
  const header = document.querySelector('[data-header]');
  const botao = header?.querySelector('[data-menu-botao]');
  const painel = header?.querySelector('#menu-principal');
  if (!header || !botao || !painel) return;

  const desktop = window.matchMedia('(min-width: 64em)');
  const rotulo = botao.querySelector('[data-menu-rotulo]');

  const definir = (aberto) => {
    header.classList.toggle('is-aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    if (rotulo) rotulo.textContent = aberto ? 'Fechar' : 'Menu';
    // Fora do desktop, o painel fechado não deve receber foco.
    painel.inert = !aberto && !desktop.matches;
  };

  definir(false);

  botao.addEventListener('click', () => {
    const aberto = botao.getAttribute('aria-expanded') !== 'true';
    definir(aberto);
    if (aberto) painel.querySelector('a, input')?.focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-aberto')) {
      definir(false);
      botao.focus();
    }
  });

  painel.addEventListener('click', (e) => {
    if (e.target.closest('a')) definir(false);
  });

  desktop.addEventListener('change', () => definir(false));
}
