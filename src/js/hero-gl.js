// Hero em WebGL: as fotos do carrossel viram textura num plano com shader
// próprio. O mouse cria uma ondulação que se espalha e some; o scroll estica a
// imagem na direção do movimento; a troca de slide é um dissolve com ruído e
// uma borda verde-limão. Carregado sob demanda, só sem "reduzir movimento".
// Se algo falhar, o carrossel em CSS continua como estava.
import { gsap } from 'gsap';
import { lenis } from './movimento.js';

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uAspA;      // escala de "cover" da textura A
uniform vec2 uAspB;
uniform float uProgress; // 0 = A, 1 = B
uniform vec2 uMouse;     // 0..1
uniform float uForca;    // intensidade da ondulação
uniform float uScroll;   // velocidade do scroll, -1..1
uniform float uTempo;
uniform float uRazao;    // largura / altura do canvas

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * ruido(p); p *= 2.0; a *= 0.5; }
  return v;
}

vec2 cobrir(vec2 uv, vec2 escala) { return (uv - 0.5) * escala + 0.5; }

void main() {
  vec2 uv = vUv;

  // Ondulação a partir do mouse, que decai com a distância.
  vec2 d = uv - uMouse;
  d.x *= uRazao;
  float dist = length(d);
  float onda = sin(dist * 38.0 - uTempo * 6.0) * exp(-dist * 7.0) * uForca;
  uv += normalize(d + 1e-5) * onda * 0.018;

  // Scroll: a imagem estica no sentido do movimento, mais no centro.
  float curva = 1.0 - pow(abs(uv.x - 0.5) * 2.0, 2.0);
  uv.y += uScroll * 0.06 * curva;

  // Separação de cor leve, proporcional ao movimento.
  float desvio = (abs(uScroll) * 0.012 + uForca * 0.004);

  vec2 ua = cobrir(uv, uAspA);
  vec2 ub = cobrir(uv, uAspB);
  vec3 ca = vec3(
    texture2D(uTexA, ua + vec2(desvio, 0.0)).r,
    texture2D(uTexA, ua).g,
    texture2D(uTexA, ua - vec2(desvio, 0.0)).b);
  vec3 cb = vec3(
    texture2D(uTexB, ub + vec2(desvio, 0.0)).r,
    texture2D(uTexB, ub).g,
    texture2D(uTexB, ub - vec2(desvio, 0.0)).b);

  // Dissolve com ruído e uma borda acesa em verde-limão.
  float n = fbm(vUv * vec2(5.0 * uRazao, 5.0) + uTempo * 0.05) * 0.7 + (1.0 - vUv.x) * 0.3;
  float p = uProgress * 1.3 - 0.15;
  float m = smoothstep(p - 0.015, p + 0.015, n);
  float borda = smoothstep(0.012, 0.0, abs(n - p)) * step(0.001, uProgress) * step(uProgress, 0.999);
  vec3 cor = mix(cb, ca, m);
  cor = mix(cor, vec3(0.855, 1.0, 0.004), borda * 0.9);

  // Grão de filme bem sutil.
  cor += (hash(vUv * 900.0 + uTempo) - 0.5) * 0.035;

  gl_FragColor = vec4(cor, 1.0);
}`;

function compilar(gl, tipo, fonte) {
  const sh = gl.createShader(tipo);
  gl.shaderSource(sh, fonte);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}

function imagemPronta(img) {
  if (img.complete && img.naturalWidth) return img.decode().catch(() => {}).then(() => img);
  img.loading = 'eager';
  return new Promise((ok, erro) => {
    img.addEventListener('load', () => ok(img), { once: true });
    img.addEventListener('error', erro, { once: true });
  });
}

export async function iniciarHeroGL() {
  const hero = document.querySelector('[data-carrossel]');
  if (!hero) return;
  const palco = hero.querySelector('.hero__slides');
  const slides = [...hero.querySelectorAll('[data-slide]')];
  const imgs = slides.map((s) => s.querySelector('img'));

  const canvas = document.createElement('canvas');
  canvas.className = 'hero__gl';
  canvas.setAttribute('aria-hidden', 'true');
  // Sem GPU de verdade (renderização por software) o shader pesa demais: fica a foto.
  // ?gl=forcar ignora essa trava, para testar em navegador sem GPU.
  const forcar = new URLSearchParams(location.search).get('gl') === 'forcar';
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: !forcar,
  });
  if (!gl) return;

  // Programa e geometria (um retângulo que cobre a tela).
  const prog = gl.createProgram();
  gl.attachShader(prog, compilar(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compilar(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = Object.fromEntries(
    ['uTexA', 'uTexB', 'uAspA', 'uAspB', 'uProgress', 'uMouse', 'uForca', 'uScroll', 'uTempo', 'uRazao'].map((n) => [
      n,
      gl.getUniformLocation(prog, n),
    ]),
  );

  // Texturas: uma por foto, usando o arquivo que o navegador já escolheu.
  const fotos = await Promise.all(imgs.map(imagemPronta));
  const texturas = fotos.map((img) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    return { t, razao: img.naturalWidth / img.naturalHeight };
  });

  gl.uniform1i(u.uTexA, 0);
  gl.uniform1i(u.uTexB, 1);

  const estado = {
    a: slides.findIndex((s) => s.classList.contains('is-ativo')),
    b: 0,
    progresso: 0,
    mouse: { x: 0.5, y: 0.5 },
    alvoMouse: { x: 0.5, y: 0.5 },
    forca: 0,
    scroll: 0,
    tempo: 0,
  };
  if (estado.a < 0) estado.a = 0;
  estado.b = estado.a;

  let largura = 1;
  let altura = 1;
  const medir = () => {
    const r = palco.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    largura = Math.max(1, Math.round(r.width * dpr));
    altura = Math.max(1, Math.round(r.height * dpr));
    canvas.width = largura;
    canvas.height = altura;
    gl.viewport(0, 0, largura, altura);
  };

  // Escala de "object-fit: cover" para cada textura.
  const escala = (razaoTex) => {
    const razaoTela = largura / altura;
    return razaoTela > razaoTex ? [1, razaoTex / razaoTela] : [razaoTela / razaoTex, 1];
  };

  palco.append(canvas);
  medir();
  new ResizeObserver(medir).observe(palco);
  hero.classList.add('is-gl');

  // Troca de slide: o carrossel continua mandando, o WebGL só acompanha.
  const observador = new MutationObserver(() => {
    const novo = slides.findIndex((s) => s.classList.contains('is-ativo'));
    if (novo < 0 || novo === estado.b) return;
    // Se uma troca estava no meio, parte do que está na tela agora.
    estado.a = estado.progresso > 0.5 ? estado.b : estado.a;
    estado.b = novo;
    gsap.fromTo(estado, { progresso: 0 }, { progresso: 1, duration: 0.85, ease: 'power2.inOut', overwrite: true, onComplete: () => {
      estado.a = estado.b;
      estado.progresso = 0;
    } });
  });
  slides.forEach((s) => observador.observe(s, { attributes: true, attributeFilter: ['class'] }));

  // Mouse: posição suavizada e força que cresce com a velocidade e decai.
  hero.addEventListener('pointermove', (e) => {
    const r = palco.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    const v = Math.hypot(x - estado.alvoMouse.x, y - estado.alvoMouse.y);
    estado.alvoMouse.x = x;
    estado.alvoMouse.y = y;
    estado.forca = Math.min(1, estado.forca + v * 6);
  });

  // Só desenha com o hero na tela e a aba visível.
  let visivel = true;
  new IntersectionObserver(([entrada]) => (visivel = entrada.isIntersecting)).observe(hero);

  const desenhar = (_t, dt) => {
    if (!visivel || document.hidden) return;
    estado.tempo += dt / 1000;
    estado.mouse.x += (estado.alvoMouse.x - estado.mouse.x) * 0.12;
    estado.mouse.y += (estado.alvoMouse.y - estado.mouse.y) * 0.12;
    estado.forca *= 0.94;
    const vel = lenis ? lenis.velocity : 0;
    estado.scroll += (gsap.utils.clamp(-1, 1, vel / 40) - estado.scroll) * 0.1;

    const A = texturas[estado.a];
    const B = texturas[estado.b];
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.t);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, B.t);
    gl.uniform2fv(u.uAspA, escala(A.razao));
    gl.uniform2fv(u.uAspB, escala(B.razao));
    gl.uniform1f(u.uProgress, estado.progresso);
    gl.uniform2f(u.uMouse, estado.mouse.x, estado.mouse.y);
    gl.uniform1f(u.uForca, estado.forca);
    gl.uniform1f(u.uScroll, estado.scroll);
    gl.uniform1f(u.uTempo, estado.tempo);
    gl.uniform1f(u.uRazao, largura / altura);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  gsap.ticker.add(desenhar);

  canvas.addEventListener('webglcontextlost', () => {
    gsap.ticker.remove(desenhar);
    hero.classList.remove('is-gl');
    canvas.remove();
  });
}
