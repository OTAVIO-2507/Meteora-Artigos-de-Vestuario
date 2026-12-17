// Página Lojas. Selo "Aberta agora" / "Fechada" de cada loja, pelo horário de
// São Paulo (vem do data-horario="10:00-20:00" da própria loja), um resumo no
// topo ("2 de 3 lojas abertas agora") e, no desktop, um palco fixo à esquerda
// em que a foto da loja da vez sobe por cima da anterior conforme a rolagem.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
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

  const resumo = document.querySelector('[data-lojas-resumo]');

  const atualizar = () => {
    const relogio = formato.format(new Date());
    const agora = minutos(relogio);
    let abertas = 0;
    lojas.forEach((loja, i) => {
      const [abre, fecha] = loja.dataset.horario.split('-');
      const aberta = agora >= minutos(abre) && agora < minutos(fecha);
      if (aberta) abertas += 1;
      loja.classList.toggle('is-aberta', aberta);
      selos[i].classList.toggle('is-aberta', aberta);
      selos[i].textContent = aberta ? `Aberta agora · fecha às ${hora(fecha)}` : `Fechada · abre às ${hora(abre)}`;
    });
    if (resumo) {
      resumo.hidden = false;
      resumo.querySelector('[data-lojas-abertas]').textContent = abertas;
      resumo.querySelector('[data-lojas-hora]').textContent = `São Paulo, ${relogio}`;
    }
  };

  atualizar();
  setInterval(atualizar, 30_000);

  gsap.matchMedia().add('(min-width: 64em) and (prefers-reduced-motion: no-preference)', () => palco(lojas));
}

// Palco: uma coluna fixa com as fotos empilhadas; a da loja ativa sobe de baixo
// (clip-path) e a anterior recua um pouco. Some com a coluna e tudo volta ao
// layout normal quando a tela fica estreita.
function palco(lojas) {
  const lista = lojas[0].parentElement;
  const cena = document.createElement('div');
  cena.className = 'lojas__cena';
  const quadros = document.createElement('div');
  quadros.className = 'lojas__palco';
  quadros.setAttribute('aria-hidden', 'true');

  quadros.innerHTML = lojas
    .map((loja, i) => {
      const img = loja.querySelector('.loja__midia img');
      const nome = loja.querySelector('h2')?.textContent.trim() ?? '';
      return `<figure class="lojas__quadro" style="z-index:${i + 1}">
        <img src="${img.currentSrc || img.src}" alt="" width="1200" height="800">
        <figcaption><span class="lojas__quadro-num">${String(i + 1).padStart(2, '0')}</span><span class="lojas__quadro-nome">${nome}</span></figcaption>
      </figure>`;
    })
    .join('');
  quadros.insertAdjacentHTML(
    'beforeend',
    `<div class="lojas__marcador">${lojas.map(() => '<span></span>').join('')}</div>`,
  );

  lista.before(cena);
  cena.append(quadros, lista);
  lista.classList.add('lojas--palco');

  const fig = [...quadros.querySelectorAll('.lojas__quadro')];
  const marcas = [...quadros.querySelectorAll('.lojas__marcador span')];
  gsap.set(fig.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set(fig.map((f) => f.querySelector('img')), { scale: 1.12 });
  gsap.set(fig[0].querySelector('img'), { scale: 1 });

  let atual = 0;
  const ativar = (i) => {
    if (i === atual) return;
    fig.forEach((f, j) => {
      const img = f.querySelector('img');
      if (j === 0) {
        gsap.to(img, { scale: j === i ? 1 : 1.06, duration: 1.1, ease: 'meteor', overwrite: true });
        return;
      }
      const visivel = j <= i;
      gsap.to(f, {
        clipPath: visivel ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
        duration: 1.1,
        ease: 'meteor',
        overwrite: true,
      });
      gsap.to(img, { scale: j === i ? 1 : visivel ? 1.06 : 1.12, duration: 1.4, ease: 'meteor', overwrite: true });
    });
    lojas.forEach((l, j) => l.classList.toggle('is-ativa', j === i));
    marcas.forEach((m, j) => m.classList.toggle('is-ativo', j === i));
    atual = i;
  };
  lojas[0].classList.add('is-ativa');
  marcas[0].classList.add('is-ativo');

  const gatilhos = lojas.map((loja, i) =>
    ScrollTrigger.create({
      trigger: loja,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && ativar(i),
    }),
  );
  ScrollTrigger.refresh();

  return () => {
    gatilhos.forEach((g) => g.kill());
    lista.classList.remove('lojas--palco');
    lojas.forEach((l) => l.classList.remove('is-ativa'));
    cena.before(lista);
    cena.remove();
  };
}
