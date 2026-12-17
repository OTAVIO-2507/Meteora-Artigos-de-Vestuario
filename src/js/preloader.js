// Preloader da primeira visita na sessão. Um script inline no header decide se
// ele aparece (classe "com-preloader" no <html>). O contador acompanha o
// carregamento real da imagem principal e das fontes; ao chegar a 100 a tela
// "racha" na diagonal e revela a página. Nunca passa de 2,5 s.
import { gsap } from 'gsap';

const CHAVE = 'meteora:visto';
const LIMITE = 2500;

function carregamentos() {
  const imagens = [...document.querySelectorAll('img[fetchpriority="high"]')].map((img) =>
    img.complete
      ? Promise.resolve()
      : new Promise((ok) => {
          img.addEventListener('load', ok, { once: true });
          img.addEventListener('error', ok, { once: true });
        }),
  );
  const fontes = document.fonts ? document.fonts.ready : Promise.resolve();
  return [...imagens, fontes];
}

export function iniciarPreloader() {
  const raiz = document.documentElement;
  const el = document.querySelector('[data-preloader]');
  if (!el || !raiz.classList.contains('com-preloader')) {
    el?.remove();
    return Promise.resolve();
  }
  try {
    sessionStorage.setItem(CHAVE, '1');
  } catch {
    /* sessão privada: segue sem lembrar */
  }

  const numero = el.querySelector('[data-preloader-num]');
  const tarefas = carregamentos();
  const estado = { alvo: 0, valor: 0 };
  let feitas = 0;
  tarefas.forEach((t) =>
    t.then(() => {
      feitas += 1;
      estado.alvo = Math.round((feitas / tarefas.length) * 100);
    }),
  );

  const inicio = performance.now();

  return new Promise((resolver) => {
    const tick = () => {
      const decorrido = performance.now() - inicio;
      // Um mínimo de avanço pelo tempo, para nunca parecer travado.
      const piso = Math.min(100, (decorrido / LIMITE) * 100);
      const alvo = Math.max(estado.alvo, piso);
      estado.valor += (alvo - estado.valor) * 0.12;
      if (alvo >= 100 && estado.valor > 99.4) estado.valor = 100;
      numero.textContent = String(Math.floor(estado.valor)).padStart(3, '0');
      if (estado.valor >= 100) {
        gsap.ticker.remove(tick);
        sair();
      }
    };
    gsap.ticker.add(tick);

    function sair() {
      // O rastro segue a mesma diagonal da "rachadura" dos painéis.
      const w = window.innerWidth * 1.2;
      const h = window.innerHeight * 1.2;
      const angulo = (Math.atan2(-0.24 * h, w) * 180) / Math.PI;
      gsap.set(el.querySelector('.preloader__rastro'), { rotation: angulo, scaleX: 0 });
      gsap
        .timeline({
          onComplete: () => {
            el.remove();
            raiz.classList.remove('com-preloader');
          },
        })
        .to(el.querySelector('.preloader__rastro'), { scaleX: 1, duration: 0.45, ease: 'meteor' })
        .to(el.querySelectorAll('.preloader__texto'), { yPercent: -110, duration: 0.5, ease: 'power3.in', stagger: 0.05 }, '<0.1')
        .add(() => resolver(), '+=0.05')
        .to(el.querySelector('.preloader__painel--a'), { xPercent: -16, yPercent: -100, duration: 0.9, ease: 'meteor' })
        .to(el.querySelector('.preloader__painel--b'), { xPercent: 16, yPercent: 100, duration: 0.9, ease: 'meteor' }, '<')
        .to(el.querySelector('.preloader__rastro'), { opacity: 0, duration: 0.3 }, '<');
    }
  });
}
