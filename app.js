/* La portada es una trituradora: entra un papel y sale, en tiras que se juntan solas, el programa que lo sustituye. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const estrecha = matchMedia('(max-width:860px),(max-aspect-ratio:1/1)');
const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const azar = n => (Math.random() * 2 - 1) * n;

/* ───────── La máquina ───────── */
const PAPELES = {
  fichajes:   { tam: [800, 585], cual: 'la hoja de fichajes', obra: 'Kooclock', ahora: 'Ahora la plantilla ficha desde el móvil, el ordenador o WhatsApp.' },
  excel:      { tam: [800, 572], cual: 'el Excel', obra: 'Koodice', ahora: 'Ahora los presupuestos, las facturas y la agenda viven en el mismo sitio.' },
  luz:        { tam: [575, 817], cual: 'la factura de la luz', obra: 'Koomparador', ahora: 'Ahora la subes y te dice qué tarifa te sale más barata.' },
  posit:      { tam: [520, 509], cual: 'el pósit', obra: 'Koolaborador', ahora: 'Ahora el comercial sabe qué tiene cada cliente y cuándo toca llamar.' },
  curriculum: { tam: [600, 869], cual: 'el currículum', obra: 'Edutalent', ahora: 'Ahora los colegios buscan docentes y los encuentran.' }
};
const ORDEN = Object.keys(PAPELES), ASOMA = .24;
const mesa = $('.mesa'), maquina = $('.trituradora'), entra = $('.entra'), boca = $('.boca'), caja = $('.caja'), mando = $('.mando');
const pie = $('.pie'), era = $('.era'), otro = $('.otro'), verObra = $('.ver-obra'), rotulo = $('.rotulo'), alPrincipio = era.innerHTML, instrucciones = rotulo.textContent;
const enCaja = k => $(`.papel[data-papel=${k}]`);
const hechos = new Set();

let estado = 'espera';     // espera, vuela, traga, junta
let en = null;             // el papel que está en la ranura
let p = 0;                 // cuánto ha entrado, de 0 a 1
let tiras = [], salida = null, viva = null, minis = [], abre = 1, cuadro = 0, mano = null;

const ventana = k => {
  const v = document.createElement('div');
  v.className = 'prog'; v.append($('#v-' + k).content.cloneNode(true));
  return v;
};

function guarda(k, fuera) {            // saca un papel de la caja o lo devuelve
  const b = enCaja(k);
  if (fuera && document.activeElement === b) mando.focus({ preventScroll: true });
  b.hidden = false; b.classList.remove('volando'); b.classList.toggle('fuera', fuera); b.tabIndex = fuera ? -1 : 0;
  b.setAttribute('aria-hidden', fuera);
}

function coloca(k) {                   // deja un papel de pie en la ranura
  const im = $('img', entra), [w, h] = PAPELES[k].tam;
  en = k; p = 0; abre = 1;
  entra.dataset.papel = k; im.width = w; im.height = h; im.src = `img/${k}.webp`;
  entra.setAttribute('aria-label', 'Triturar ' + PAPELES[k].cual);
  entra.hidden = false; guarda(k, true);
  const n = estrecha.matches ? 11 : 15, molde = ventana(k);
  salida = document.createElement('div'); salida.className = 'salida'; salida.inert = true;
  tiras = Array.from({ length: n }, (_, i) => {
    const el = document.createElement('div'), m = i - (n - 1) / 2;
    el.className = 'tira'; el.append(molde.cloneNode(true)); salida.append(el);
    el.style.cssText = `--izq:${i / n * 100}%;--der:${100 - (i + 1) / n * 100}%;transform-origin:${(i + .5) / n * 100}% 0`;
    return { el, giro: m * 4.8 / n + azar(1.4), dx: m * 22 / n, tarda: Math.random() * .06, fase: Math.random() * 6.3 };
  });
  boca.append(salida); pinta();
}

function devuelve() {                  // el papel que esperaba en la ranura vuelve a la caja
  cancelAnimationFrame(cuadro); maquina.style.translate = '';
  salida.remove(); salida = null; tiras = [];
  guarda(en, false); entra.hidden = true; en = null;
}

function pinta(t = 0) {
  entra.style.setProperty('--p', p);
  if (p > 0 && viva) aparta();
  for (const s of tiras) {
    const q = tope((p - s.tarda) / .94), g = (s.giro + Math.sin(t / 170 + s.fase) * .5) * abre;
    s.el.style.transform = `translateX(${s.dx * abre}px) rotate(${g}deg) translateY(${(q - 1) * 100}%)`;
  }
}

/* Los programas ya hechos: en pantalla ancha se quedan en la mesa, en pequeño; en el móvil no caben y se van */
function hueco(n) {                    // sitio de cada uno, dos por fila, a la derecha de la ventana grande
  const m = mesa.getBoundingClientRect(), b = boca.getBoundingClientRect(), k = maquina.offsetWidth / 474;
  const w = viva ? viva.offsetWidth : salida.offsetWidth, h = w * boca.firstElementChild.offsetHeight / boca.firstElementChild.offsetWidth;
  const izq = b.left + w / 2 + 26 * k, der = m.right - 46 * k, e = Math.min(.42, (der - izq - 14 * k) / 2 / w);
  return { e, x: der - w * e * (n % 2 ? .5 : 1.5) - (n % 2 ? 0 : 14 * k) - b.left, y: 38 * k + (h * e + 14 * k) * (n >> 1) };
}
function ponMini(s, n) {
  const h = hueco(n);
  s.style.setProperty('--tx', h.x + 'px'); s.style.setProperty('--ty', h.y + 'px'); s.style.setProperty('--e', h.e);
}
function haceMini(s, n) {
  minis[n] = s; s.classList.add('mueve', 'mini'); s.firstElementChild.inert = true;
  s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', 'Volver a ver ' + PAPELES[s.dataset.papel].obra);
  ponMini(s, n);
}
function aparta() {
  const v = viva;
  if (!estrecha.matches) { const n = minis.findIndex(x => !x); haceMini(v, n < 0 ? minis.length : n); viva = null; return; }
  viva = null; v.inert = true;
  if (quieto) return v.remove();
  v.animate([{ translate: '0 0' }, { translate: '0 300px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = () => v.remove();
}
function trae(s) {                     // un programa de los pequeños vuelve al centro
  const n = minis.indexOf(s);
  if (estado !== 'espera' || n < 0 || p > 0) return;
  minis[n] = null;
  if (viva) haceMini(viva, n);
  viva = s; s.classList.remove('mini'); s.firstElementChild.inert = false;
  ['role', 'tabindex', 'aria-label'].forEach(a => s.removeAttribute(a));
  s.style.setProperty('--tx', '0px'); s.style.setProperty('--ty', '0px'); s.style.setProperty('--e', 1);
  rotula(s.dataset.papel); $('.hacer', s).focus({ preventScroll: true });
}
boca.addEventListener('click', e => { const s = e.target.closest('.mini'); if (s) trae(s); });
boca.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.mini')) { e.preventDefault(); trae(e.target); } });

const tiembla = () => { maquina.style.translate = `${azar(.7)}px ${azar(.7)}px`; };

function motor(meta, alAcabar) {
  let antes = 0, v = 0;
  cancelAnimationFrame(cuadro);
  const paso = t => {
    const dt = antes ? Math.min(.05, (t - antes) / 1000) : 0;
    antes = t; v = Math.min(.56, v + dt * 2.4); p = Math.min(meta, p + v * dt);
    tiembla(); pinta(t);
    if (p < meta) cuadro = requestAnimationFrame(paso);
    else { maquina.style.translate = ''; if (alAcabar) alAcabar(); }
  };
  cuadro = requestAnimationFrame(paso);
}

function acerca(falta) {               // en el móvil lo que sale queda más abajo: se baja hasta que se vea
  if (!estrecha.matches) return;
  const y = boca.getBoundingClientRect().top;
  falta ??= y + salida.offsetHeight + Math.max(212, 132 + maquina.offsetWidth * .39) - innerHeight;
  const baja = Math.min(falta, y - maquina.offsetHeight - 76);
  if (baja > 8) scrollBy({ top: baja, behavior: quieto ? 'instant' : 'smooth' });
}

function arranca() {
  if (estado !== 'espera') return;
  if (!en) return siguiente();
  estado = 'traga'; mano = null; pie.classList.add('cambia'); mesa.classList.add('sale'); acerca();
  if (quieto) { p = 1; pinta(); return termina(); }
  motor(1, junta);
}

function junta() {                     // las tiras se juntan y son la ventana
  estado = 'junta'; salida.classList.add('junta');
  const t0 = performance.now(), e0 = +getComputedStyle(salida).getPropertyValue('--e') || .96, x = centro();
  const paso = t => {
    const a = tope((t - t0) / 520), s = 1 - (1 - a) ** 3;
    abre = 1 - s; pinta(t);
    salida.style.setProperty('--e', e0 + (1 - e0) * s); salida.style.setProperty('--tx', x * s + 'px');
    if (a < 1) requestAnimationFrame(paso); else termina();
  };
  requestAnimationFrame(paso);
}
const centro = () => estrecha.matches ? html.clientWidth / 2 - boca.getBoundingClientRect().left : 0;

function termina() {
  const k = en, v = ventana(k);
  v.classList.add('vivo'); salida.replaceChildren(v); salida.className = 'salida';
  salida.dataset.papel = k; salida.style.setProperty('--e', 1); salida.style.setProperty('--tx', centro() + 'px');
  salida.inert = false; v.querySelector('ul').setAttribute('aria-live', 'polite');
  USOS[k](v, $('.hacer', v));
  if (document.activeElement === entra) mando.focus({ preventScroll: true });
  viva = salida; salida = null; tiras = []; entra.hidden = true; en = null; p = 0; hechos.add(k); estado = 'espera';
  rotula(k);
  const bajo = otro.getBoundingClientRect().bottom + 12 - innerHeight;   // ya con el texto puesto: lo justo para ver los botones
  if (bajo < 120) acerca(bajo);
}

function rotula(k) {                   // el texto de la izquierda
  const falta = ORDEN.find(x => !hechos.has(x)), d = PAPELES[k];
  caja.classList.toggle('vacia', !falta); pie.classList.toggle('fin', !falta);
  verObra.hidden = false; rotulo.textContent = falta ? 'Saca otro papel de la caja' : 'No queda nada que triturar';
  if (falta) {
    era.innerHTML = `<b>${d.ahora}</b> <small>Datos de ejemplo.</small>`;
    otro.textContent = 'Pasar ' + PAPELES[falta].cual;
    verObra.textContent = 'Ver ' + d.obra; verObra.href = '#o-' + d.obra.toLowerCase();
  } else {
    era.innerHTML = `<b>${d.ahora}</b> Y la caja, vacía. ¿Qué papel sobra en tu empresa?`;
    otro.textContent = 'Volver a sacar los papeles';
    verObra.textContent = 'Cuéntamelo'; verObra.href = '#contacto';
  }
  mando.setAttribute('aria-label', otro.textContent); pie.classList.remove('cambia');
}

function siguiente() {
  const k = ORDEN.find(x => !hechos.has(x));
  if (k) mete(k); else deNuevo();
}

function deNuevo() {
  hechos.clear(); caja.classList.remove('vacia'); pie.classList.remove('fin');
  [viva, ...minis].forEach(s => { if (!s) return; s.inert = true; s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: quieto ? 0 : 260, fill: 'forwards' }).onfinish = () => s.remove(); });
  viva = null; minis = []; mesa.classList.remove('sale');
  ORDEN.forEach(k => guarda(k, false));
  era.innerHTML = alPrincipio; rotulo.textContent = instrucciones; otro.textContent = 'Triturarla'; verObra.hidden = true;
  mando.setAttribute('aria-label', 'Poner en marcha la trituradora');
  cae();
}

function cae() {                       // el primer papel cae en la ranura y la máquina muerde el borde
  coloca('fichajes');
  if (quieto) { p = ASOMA; return pinta(); }
  entra.animate([{ translate: '0 -60%', rotate: '-7deg', opacity: 0 }, { opacity: 1, offset: .4 }, { translate: '0 0', rotate: '0deg' }], { duration: 460, easing: 'cubic-bezier(.4,0,.5,1)' })
    .onfinish = () => { if (estado === 'espera' && en === 'fichajes' && !p && !mano) motor(ASOMA); };
}

/* Papel que vuela de la caja a la ranura */
const ranura = () => {
  const m = maquina.getBoundingClientRect();
  return { x: m.left + m.width / 2, y: m.top + m.height * getComputedStyle(html).getPropertyValue('--r') };
};
function fantasma(k) {
  const b = enCaja(k), r = b.getBoundingClientRect(), [w, h] = PAPELES[k].tam, el = $('img', b).cloneNode();
  const antes = entra.dataset.papel, tapado = entra.hidden;
  entra.hidden = false; entra.dataset.papel = k; const ancho = entra.offsetWidth; entra.dataset.papel = antes; entra.hidden = tapado;
  const alto = ancho * h / w;
  el.className = 'vuela'; el.alt = ''; el.style.width = ancho + 'px'; el.style.height = alto + 'px';
  document.body.append(el);
  return {
    el, alto, x: r.left + r.width / 2, y: r.top + r.height / 2, s: b.offsetWidth / ancho,
    g: parseFloat(getComputedStyle(b).getPropertyValue('--g')) || 0,
    en: (x, y, g, s) => `translate(${x - ancho / 2}px,${y - alto / 2}px) rotate(${g}deg) scale(${s})`
  };
}
function mete(k) {
  if (en === k) return arranca();
  if (estado !== 'espera') return;
  if (en) devuelve();
  if (quieto || enCaja(k).hidden) { coloca(k); return arranca(); }   // escondido: aún no ha salido nunca de la caja
  const f = fantasma(k), d = ranura(), y = d.y - f.alto / 2;
  estado = 'vuela'; pie.classList.add('cambia'); enCaja(k).classList.add('volando');
  f.el.animate([
    { transform: f.en(f.x, f.y, f.g, f.s) },
    { transform: f.en(f.x + (d.x - f.x) * .5, Math.min(f.y, y) - f.alto * .3, -7, (1 + f.s) / 2), offset: .52 },
    { transform: f.en(d.x, y, 0, 1) }
  ], { duration: 480, easing: 'cubic-bezier(.45,.05,.35,1)' }).onfinish = () => { f.el.remove(); coloca(k); estado = 'espera'; arranca(); };
}
const niega = b => { if (!quieto) b.animate([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], { duration: 220 }); };

/* La mano: empujar el papel que ya está en la ranura */
function empuja(y) {
  const n = tope(mano.p + (y - mano.y) / entra.offsetHeight);
  if (n > p) tiembla(); else maquina.style.translate = '';
  p = n; pinta(performance.now()); if (p > .3) mesa.classList.add('sale');
  if (p === 1) { estado = 'traga'; mano = null; maquina.style.translate = ''; pie.classList.add('cambia'); mesa.classList.add('sale'); acerca(); junta(); }
}
const agarra = y => { cancelAnimationFrame(cuadro); mano = { y, p }; };
entra.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' || e.button || estado !== 'espera') return;
  entra.setPointerCapture(e.pointerId); agarra(e.clientY);
});
entra.addEventListener('pointermove', e => { if (mano && e.pointerType !== 'touch') empuja(e.clientY); });
['pointerup', 'pointercancel'].forEach(n => entra.addEventListener(n, e => { if (mano && e.pointerType !== 'touch') arranca(); }));
entra.addEventListener('click', arranca);
/* con el dedo: hacia abajo mete el papel; hacia arriba, la página se mueve como siempre */
let dedo = null;
entra.addEventListener('touchstart', e => { dedo = estado === 'espera' && e.touches.length === 1 ? { y: e.touches[0].clientY } : null; }, { passive: true });
entra.addEventListener('touchmove', e => {
  if (!dedo || dedo.pagina) return;
  const y = e.touches[0].clientY;
  if (!mano && !dedo.mete) {
    if (Math.abs(y - dedo.y) < 5) return;
    if (y < dedo.y) { dedo.pagina = true; return; }
    dedo.mete = true; agarra(y);
  }
  if (e.cancelable) e.preventDefault();
  if (mano) empuja(y);
}, { passive: false });
['touchend', 'touchcancel'].forEach(n => entra.addEventListener(n, () => { if (mano) arranca(); dedo = null; }));

/* La mano: sacar un papel de la caja */
$$('.papel').forEach(b => {
  const k = b.dataset.papel;
  let g = null, arrastrado = false;
  b.addEventListener('pointerdown', e => { arrastrado = false; if (!e.button && estado === 'espera') g = { x: e.clientX, y: e.clientY }; });
  b.addEventListener('pointermove', e => {
    if (!g) return;
    if (g.dentro) { if (mano) empuja(e.clientY); return; }
    const dx = e.clientX - g.x, dy = e.clientY - g.y, lejos = Math.hypot(dx, dy);
    if (!g.f) {
      if (lejos < 6) return;
      b.setPointerCapture(e.pointerId); arrastrado = true; g.f = fantasma(k); b.classList.add('volando');
    }
    const f = g.f, d = ranura(), a = tope(lejos / 130), x = f.x + dx, y = f.y + dy, cerca = maquina.offsetWidth * .24;
    g.va = f.en(x, y, f.g * (1 - a), f.s + (1 - f.s) * a); f.el.style.transform = g.va;
    const abajo = y + f.alto / 2 * (f.s + (1 - f.s) * a) - d.y;
    if (Math.abs(x - d.x) < cerca && abajo > -cerca && abajo < cerca * 1.2) {
      f.el.remove(); if (en) devuelve();
      coloca(k); agarra(e.clientY); g.dentro = true;
    }
  });
  const suelta = () => {
    const f = g && g.f, dentro = g && g.dentro, va = g && g.va; g = null;
    if (dentro) { if (mano) arranca(); return; }
    if (!f) return;
    f.el.animate([{ transform: va }, { transform: f.en(f.x, f.y, f.g, f.s) }], { duration: quieto ? 0 : 260, easing: 'cubic-bezier(.3,.8,.4,1)' })
      .onfinish = () => { f.el.remove(); b.classList.remove('volando'); };
  };
  b.addEventListener('pointerup', suelta); b.addEventListener('pointercancel', suelta);
  b.addEventListener('click', () => { if (arrastrado) return; if (estado === 'espera') mete(k); else niega(b); });
});
mando.addEventListener('click', arranca); otro.addEventListener('click', arranca);
addEventListener('resize', () => { if (viva) viva.style.setProperty('--tx', centro() + 'px'); if (!estrecha.matches) minis.forEach((s, n) => s && ponMini(s, n)); });

/* Lo que sale funciona */
const fila = (v, dentro, primera) => {
  const li = document.createElement('li'); li.className = 'nuevo'; li.innerHTML = dentro;
  $('ul', v)[primera ? 'prepend' : 'append'](li);
};
const hecho = (b, texto) => { b.textContent = texto; b.setAttribute('aria-disabled', true); b.onclick = null; };
const USOS = {
  fichajes(v, b) {
    b.onclick = () => {
      fila(v, `<i style="--i:#c5b6fb">T</i><b>Tú</b><span>desde esta web</span><em>${new Date().toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' })}</em>`, true);
      hecho(b, 'Fichado');
    };
  },
  excel(v, b) {
    b.onclick = () => {
      $('.prog-cab b', v).textContent = 'Factura 118, Toldos Ruiz';
      fila(v, '<b class="ok">✓</b><span>Registrada en Verifactu</span>'); hecho(b, 'Facturado');
    };
  },
  luz(v, b) {
    b.onclick = () => {
      const ul = $('ul', v), filas = $$('li', ul), donde = new Map(filas.map(l => [l, l.offsetTop]));
      const euros = l => parseFloat($('em', l).textContent.replace(',', '.'));
      filas.sort((x, y) => euros(x) - euros(y)).forEach(l => ul.append(l));
      $('.gana', ul).classList.add('elegida');
      if (!quieto) filas.forEach(l => l.animate([{ transform: `translateY(${donde.get(l) - l.offsetTop}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' }));
      hecho(b, '33,70 € menos al mes');
    };
  },
  posit(v, b) {
    b.onclick = () => {
      const [, fibra, , llamar] = $$('li', v);
      $('span', fibra).textContent = 'firmada hoy'; $('em', fibra).textContent = '✓'; $('em', fibra).className = 'ok';
      $('span', llamar).textContent = 'jueves, por la alarma'; $('em', llamar).textContent = '12:30';
      hecho(b, 'Apuntada');
    };
  },
  curriculum(v, b) {
    b.setAttribute('aria-pressed', false);
    b.onclick = () => {
      const si = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', si); b.textContent = si ? 'Ver a todos' : 'Con inglés';
      $$('[data-sin]', v).forEach(l => { l.classList.toggle('fuera', si); l.setAttribute('aria-hidden', si); });
    };
  }
};

/* Al abrir la página */
const escena = $('.escena'), listas = $$('img', escena).filter(i => i.getClientRects().length).map(i => i.decode().catch(() => {}));
entra.hidden = true;
Promise.race([Promise.all([document.fonts.ready, ...listas]), new Promise(r => setTimeout(r, 1800))]).then(() => {
  escena.classList.add('lista'); if (!en && estado === 'espera' && !hechos.size) cae();
});

/* ───────── La luz ───────── */
const llave = $('.llave');
const dice = () => {
  const claro = html.dataset.theme === 'light';
  llave.setAttribute('aria-pressed', claro); llave.setAttribute('aria-label', claro ? 'Apagar la luz' : 'Encender la luz');
  $('meta[name=theme-color]').content = claro ? '#c5b6fb' : '#2d2159';
};
dice();
llave.addEventListener('click', () => {
  const nuevo = html.dataset.theme === 'light' ? 'dark' : 'light', cambia = () => { html.dataset.theme = nuevo; dice(); };
  if (document.startViewTransition && !quieto) document.startViewTransition(cambia); else cambia();
  try { localStorage.setItem('jagc-theme', nuevo); } catch { /* sin almacenamiento, dura lo que la visita */ }
});

/* ───────── Barra y botón de WhatsApp ───────── */
const barra = $('.barra'), flota = $('.flota'), contacto = $('#contacto');
const mira = () => {
  const c = contacto.getBoundingClientRect();
  barra.classList.toggle('lejos', scrollY > 8);
  flota.classList.toggle('sale', $('.mesa').getBoundingClientRect().bottom < innerHeight * .35 && !(c.top < innerHeight * .7 && c.bottom > 0));
};
addEventListener('scroll', mira, { passive: true }); addEventListener('resize', mira); mira();

/* ───────── Archivadores ───────── */
const lomos = $$('.lomo'), enPila = matchMedia('(max-width:860px)');
function abreLomo(l, si = true) {
  lomos.forEach(x => {
    const queda = x === l ? si : enPila.matches && x.classList.contains('abierto');
    x.classList.toggle('abierto', queda); $('button', x).setAttribute('aria-expanded', queda);
  });
}
lomos.forEach(l => $('button', l).addEventListener('click', () => abreLomo(l, enPila.matches ? !l.classList.contains('abierto') : true)));
verObra.addEventListener('click', e => {
  const l = lomos.find(x => '#' + $('.hoja', x).id === verObra.getAttribute('href'));
  if (!l) return;
  e.preventDefault(); abreLomo(l);
  (enPila.matches ? l : $('#trabajos')).scrollIntoView(); $('button', l).focus({ preventScroll: true });
});

/* ───────── Sellos ───────── */
const vista = new IntersectionObserver(es => {
  es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--d', i); e.target.classList.add('visto'); vista.unobserve(e.target); });
}, { threshold: .7 });
$$('.ficha li').forEach(l => vista.observe(l));

/* ───────── Me pasa ───────── */
const mepasa = $$('.mepasa'), llevas = $('.llevas'), apuntes = $('.apuntes');
const marcadas = () => mepasa.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.frase);
mepasa.forEach(b => b.addEventListener('click', () => {
  const si = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', si); b.textContent = si ? 'Apuntado' : 'Me pasa';
  const f = marcadas();
  llevas.innerHTML = f.length ? `${f.length === 1 ? 'Apuntada una.' : `Apuntadas ${['', '', 'dos', 'tres', 'cuatro', 'las cinco'][f.length]}.`} <a href="#contacto">Seguir con el mensaje</a>` : '';
  apuntes.hidden = !f.length;
  $('ul', apuntes).replaceChildren(...f.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
}));

/* ───────── El mensaje pasa por la máquina ───────── */
const puesto = $('.puesto'), nota = $('.nota'), listo = $('.listo'), fallo = $('.fallo'), cita = $('blockquote', listo);
const bien = () => { fallo.hidden = true; $$('[aria-invalid]', nota).forEach(c => c.removeAttribute('aria-invalid')); };
const falla = (campo, texto) => {
  const l = campo.closest('label'); bien(); l.append(fallo); fallo.hidden = false; fallo.textContent = texto; campo.setAttribute('aria-invalid', true); campo.focus({ preventScroll: true });
  // lo coloco yo: Safari, al dar el foco, deja el campo debajo de la barra
  const r = l.getBoundingClientRect(), tapa = $('.barra').getBoundingClientRect().bottom;
  if (r.top < tapa + 8 || r.bottom > innerHeight - 8) scrollBy({ top: r.top - tapa - 20, behavior: quieto ? 'instant' : 'smooth' });
};
nota.addEventListener('input', bien);
let pasando = false;
function cabe() {                      // el mensaje sale entero si cabe en la hoja; si es larguísimo, se desplaza y se nota que sigue
  cita.classList.remove('sigue'); cita.style.maxHeight = '0'; const hoja = nota.offsetHeight; cita.style.maxHeight = '';
  cita.style.maxHeight = Math.max(130, cita.offsetHeight - (nota.offsetHeight - hoja)) + 'px';
  const sigue = cita.scrollHeight > cita.clientHeight + 2;
  cita.classList.toggle('sigue', sigue); if (sigue) cita.tabIndex = 0; else cita.removeAttribute('tabindex');
}
const sube = (alto, s) => { puesto.style.setProperty('--alto', alto + 'px'); puesto.style.setProperty('--sube', alto * s + 'px'); };
function pasa(ida) {                   // la máquina sube por la hoja y va dejando debajo el mensaje; para corregir, baja
  const alto = nota.offsetHeight, dura = quieto ? 1 : Math.min(1700, 700 + alto);
  let t0 = 0;
  pasando = true; nota.inert = true; listo.inert = true; puesto.classList.remove('pasado');
  if (puesto.getBoundingClientRect().top < 72) puesto.scrollIntoView({ block: 'start' });
  const paso = t => {
    t0 = t0 || t;
    const a = tope((t - t0) / dura), s = a < .5 ? 2 * a * a : 1 - 2 * (1 - a) ** 2;
    sube(alto, ida ? s : 1 - s);
    if (a < 1) return requestAnimationFrame(paso);
    pasando = false; nota.inert = ida; listo.inert = !ida; puesto.classList.toggle('pasado', ida);
    if (ida) listo.focus({ preventScroll: true }); else { listo.hidden = true; $('[name=mensaje]', nota).focus({ preventScroll: true }); }
  };
  requestAnimationFrame(paso);
}
addEventListener('resize', () => { if (puesto.classList.contains('pasado')) { cabe(); sube(nota.offsetHeight, 1); } });
nota.addEventListener('submit', e => {
  e.preventDefault(); if (pasando) return;
  const d = Object.fromEntries([...new FormData(nota)].map(([k, v]) => [k, v.trim()])), f = marcadas();
  if (!d.nombre) return falla(nota.nombre, 'Falta tu nombre.');
  if (!d.mensaje && !f.length) return falla(nota.mensaje, 'Falta contarme qué te quita tiempo. Con una frase vale.');
  bien();
  const texto = [
    `Hola, José Antonio. Soy ${d.nombre}${d.empresa ? `, de ${d.empresa}` : ''}.`, d.mensaje,
    f.length && (f.length === 1 ? `${d.mensaje ? 'Además, ' : 'Me pasa esto: '}${f[0]}.` : `${d.mensaje ? 'Además me pasa esto:' : 'Me pasa esto:'}\n${f.map(x => '- ' + x).join('\n')}`), d.modo
  ].filter(Boolean).join('\n\n');
  cita.textContent = texto; cita.scrollTop = 0;
  $('.por-wa', listo).href = 'https://wa.me/34666225457?text=' + encodeURIComponent(texto);
  $('.por-mail', listo).href = `mailto:hola@jagcweb.es?subject=${encodeURIComponent('Proyecto de ' + (d.empresa || d.nombre))}&body=${encodeURIComponent(texto.replace(/\n/g, '\r\n'))}`;
  listo.hidden = false; cabe(); pasa(true);
});
$('.corregir').addEventListener('click', () => { if (!pasando) pasa(false); });
})();
