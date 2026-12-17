// Newsletter: sem backend, então confirma na própria página (sem alert),
// com a mensagem anunciada por leitores de tela via aria-live.
export function iniciarFormularios() {
  document.querySelectorAll('[data-newsletter]').forEach((form) => {
    const feedback = form.querySelector('[data-feedback]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const campo = form.querySelector('input[type="email"]');
      if (!campo?.checkValidity()) {
        campo?.reportValidity();
        return;
      }
      if (feedback) feedback.textContent = form.dataset.mensagem ?? 'Cadastro feito! Confira seu e-mail.';
      form.reset();
    });
  });
}
