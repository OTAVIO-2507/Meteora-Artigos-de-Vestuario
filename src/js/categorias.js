// Categorias no desktop: viram uma lista tipográfica grande e a foto da
// categoria flutua junto ao cursor, inclinando conforme a velocidade. Com o
// teclado, a foto aparece ao lado do item em foco. No celular e com "reduzir
// movimento", fica a grade de fotos de sempre.
import { gsap } from 'gsap';

const CONDICAO = '(min-width: 64em) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function iniciarCategorias() {
  const lista = document.querySelector('.categorias');
  if (!lista) return;
  const mm = gsap.matchMedia();

  mm.add(CONDICAO, () => {
    const itens = [...lista.querySelectorAll('.categoria')];
    lista.classList.add('categorias--lista');
    itens.forEach((a, i) => {
      // A foto flutuante já faz o papel do rótulo "Ver" do cursor.
      a.dataset.cursorGuardado = a.dataset.cursor ?? '';
      delete a.dataset.cursor;
      const n = document.createElement('span');
      n.className = 'categoria__indice';
      n.setAttribute('aria-hidden', 'true');
      n.textContent = `(${String(i + 1).padStart(2, '0')})`;
      a.prepend(n);
    });

    const flutuante = document.createElement('div');
    flutuante.className = 'categorias__flutuante';
    flutuante.setAttribute('aria-hidden', 'true');
    flutuante.innerHTML = itens
      .map((a) => {
        const img = a.querySelector('img');
        return `<img src="${img.currentSrc || img.src}" alt="" width="480" height="480">`;
      })
      .join('');
    document.body.append(flutuante);
    const fotos = [...flutuante.children];

    gsap.set(flutuante, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
    const x = gsap.quickTo(flutuante, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(flutuante, 'y', { duration: 0.6, ease: 'power3.out' });
    const giro = gsap.quickTo(flutuante, 'rotation', { duration: 0.5, ease: 'power3.out' });
    let ultimoX = 0;
    let atual = -1;

    const mostrar = (i) => {
      if (i === atual) return;
      fotos.forEach((f, j) => {
        gsap.to(f, { clipPath: j === i ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)', duration: 0.6, ease: 'meteor' });
      });
      atual = i;
      gsap.to(flutuante, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'meteor' });
      itens.forEach((a, j) => a.classList.toggle('is-ativo', j === i));
      lista.classList.add('is-focado');
    };
    const esconder = () => {
      atual = -1;
      gsap.to(flutuante, { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: 'power2.in' });
      itens.forEach((a) => a.classList.remove('is-ativo'));
      lista.classList.remove('is-focado');
    };
    gsap.set(fotos, { clipPath: 'inset(100% 0% 0% 0%)' });

    const mover = (e) => {
      x(e.clientX);
      y(e.clientY);
      giro(gsap.utils.clamp(-14, 14, (e.clientX - ultimoX) * 0.6));
      ultimoX = e.clientX;
    };
    const aoEntrar = (i) => () => mostrar(i);
    const aoFocar = (a, i) => () => {
      const r = a.getBoundingClientRect();
      x(r.right - r.width * 0.25);
      y(r.top + r.height / 2);
      mostrar(i);
    };

    const limpezas = itens.map((a, i) => {
      const entrar = aoEntrar(i);
      const focar = aoFocar(a, i);
      a.addEventListener('pointerenter', entrar);
      a.addEventListener('focus', focar);
      a.addEventListener('blur', esconder);
      return () => {
        a.removeEventListener('pointerenter', entrar);
        a.removeEventListener('focus', focar);
        a.removeEventListener('blur', esconder);
        a.querySelector('.categoria__indice')?.remove();
        if (a.dataset.cursorGuardado) a.dataset.cursor = a.dataset.cursorGuardado;
        delete a.dataset.cursorGuardado;
      };
    });
    lista.addEventListener('pointermove', mover);
    lista.addEventListener('pointerleave', esconder);

    return () => {
      limpezas.forEach((f) => f());
      lista.removeEventListener('pointermove', mover);
      lista.removeEventListener('pointerleave', esconder);
      lista.classList.remove('categorias--lista', 'is-focado');
      flutuante.remove();
    };
  });
}
