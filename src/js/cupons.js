// Copia o código do cupom e dá um retorno curto ("Copiado!").
export function iniciarCupons() {
  document.querySelectorAll('[data-cupom]').forEach((botao) => {
    const rotulo = botao.querySelector('[data-cupom-rotulo]');
    const status = botao.parentElement?.querySelector('[data-cupom-status]');
    const original = rotulo?.textContent;

    botao.addEventListener('click', async () => {
      const codigo = botao.dataset.cupom;
      let ok = false;
      try {
        await navigator.clipboard.writeText(codigo);
        ok = true;
      } catch {
        ok = false;
      }
      const mensagem = ok ? 'Copiado!' : `Código: ${codigo}`;
      if (rotulo) rotulo.textContent = mensagem;
      if (status) status.textContent = ok ? `Cupom ${codigo} copiado.` : `Não deu para copiar. O código é ${codigo}.`;
      setTimeout(() => {
        if (rotulo) rotulo.textContent = original;
      }, 1800);
    });
  });
}
