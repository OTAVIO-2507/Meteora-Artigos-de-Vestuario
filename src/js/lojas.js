// Selo "Aberta agora" / "Fechada" de cada loja, pelo horário de São Paulo.
// O horário vem do data-horario="10:00-20:00" da própria loja.
const formato = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const minutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const hora = (hhmm) => {
  const [h, m] = hhmm.split(':');
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`;
};

export function iniciarLojas() {
  const lojas = [...document.querySelectorAll('.loja[data-horario]')];
  if (!lojas.length) return;

  const selos = lojas.map((loja) => {
    const selo = document.createElement('p');
    selo.className = 'loja__status';
    loja.querySelector('h2')?.after(selo);
    return selo;
  });

  const atualizar = () => {
    const agora = minutos(formato.format(new Date()));
    lojas.forEach((loja, i) => {
      const [abre, fecha] = loja.dataset.horario.split('-');
      const aberta = agora >= minutos(abre) && agora < minutos(fecha);
      selos[i].classList.toggle('is-aberta', aberta);
      selos[i].textContent = aberta ? `Aberta agora · fecha às ${hora(fecha)}` : `Fechada · abre às ${hora(abre)}`;
    });
  };

  atualizar();
  setInterval(atualizar, 60_000);
}
