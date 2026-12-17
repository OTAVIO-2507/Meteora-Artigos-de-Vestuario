// Hora local de São Paulo no footer, atualizada a cada minuto.
export function iniciarRelogio() {
  const alvos = document.querySelectorAll('[data-relogio]');
  if (!alvos.length) return;
  const formato = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  });
  const atualizar = () => {
    const hora = formato.format(new Date());
    alvos.forEach((el) => {
      el.textContent = `São Paulo, ${hora}`;
    });
  };
  atualizar();
  setTimeout(() => {
    atualizar();
    setInterval(atualizar, 60_000);
  }, (60 - new Date().getSeconds()) * 1000);
}
