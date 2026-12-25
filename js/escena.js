// Toma una escena del poema tal como está dibujado (palabras, fondos, subrayados, lápiz, conceptos,
// leyenda) para el PDF de los avances (js/avancespdf.js). Lee el DOM: no es un módulo puro; se prueba
// en el navegador.

import { GROSOR, colorSub } from './marcas.js';

const NS = 'http://www.w3.org/2000/svg';

/** Matriz de un elemento SVG a píxeles del contenedor. */
function matriz(el, cr) {
  const svg = el.ownerSVGElement;
  const m = el.getCTM();
  if (!m || !svg) return null;
  const r = svg.getBoundingClientRect();
  return [m.a, m.b, m.c, m.d, m.e + r.left - cr.left, m.f + r.top - cr.top];
}

const num = (el, k) => parseFloat(el.getAttribute(k)) || 0;

/** Cualquier figura SVG como camino. */
function camino(el) {
  switch (el.tagName.toLowerCase()) {
    case 'path': return el.getAttribute('d');
    case 'line': return `M${num(el, 'x1')} ${num(el, 'y1')}L${num(el, 'x2')} ${num(el, 'y2')}`;
    case 'polyline': case 'polygon': {
      const p = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number);
      if (p.length < 4) return null;
      let d = `M${p[0]} ${p[1]}`;
      for (let i = 2; i + 1 < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
      return el.tagName.toLowerCase() === 'polygon' ? d + 'Z' : d;
    }
    case 'circle': case 'ellipse': {
      const cx = num(el, 'cx'), cy = num(el, 'cy');
      const rx = el.tagName.toLowerCase() === 'circle' ? num(el, 'r') : num(el, 'rx'), ry = el.tagName.toLowerCase() === 'circle' ? rx : num(el, 'ry');
      if (!rx || !ry) return null;
      return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
    }
    case 'rect': {
      const x = num(el, 'x'), y = num(el, 'y'), w = num(el, 'width'), h = num(el, 'height');
      const r = Math.min(num(el, 'rx') || num(el, 'ry'), w / 2, h / 2);
      if (!w || !h) return null;
      if (!r) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    }
    default: return null;
  }
}

/** Fuente del PDF para un texto, según cómo se ve. */
function fuente(cs) {
  const serif = /latin modern|georgia|serif/i.test(cs.fontFamily) && !/outfit|sans/i.test(cs.fontFamily.split(',')[0]);
  if (serif) return cs.fontStyle === 'italic' ? 'lmi' : 'lm';
  return parseInt(cs.fontWeight, 10) >= 500 ? 'o5' : 'o4';
}

const visible = (cs) => cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.01;

/** Opacidad heredada (las capas tenues de Concepto, por ejemplo). */
function opacidad(el, hasta) {
  let a = 1;
  for (let e = el; e && e !== hasta; e = e.parentElement) a *= parseFloat(getComputedStyle(e).opacity) || 0;
  return a;
}

/**
 * La escena de un contenedor ya dibujado (poema y lo que va debajo).
 * @returns {{ ancho: number, alto: number, cortes: number[], prims: object[] }}
 */
export function capturar(cont) {
  const cr = cont.getBoundingClientRect();
  const prims = [];
  const R = (r) => ({ x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height });

  // 1. fondos: los resaltados van por franjas, una por color; las esferas y muestras de color, como círculos;
  //    los rótulos con fondo (para tapar el borde de su recuadro), como rectángulos
  for (const el of cont.querySelectorAll('[data-res]')) {
    const cols = el.dataset.res.split(',').filter(Boolean);
    const a = opacidad(el, cont);
    for (const r of el.getClientRects()) {
      const b = R(r);
      cols.forEach((c, i) => prims.push({ k: 'rect', x: b.x, y: b.y + (b.h * i) / cols.length, w: b.w, h: b.h / cols.length, c, a: 0.38 * a }));
    }
  }
  for (const el of cont.querySelectorAll('.esfera, .sw')) {
    const cs = getComputedStyle(el);
    const c = el.classList.contains('esfera') ? cs.getPropertyValue('--c').trim() : cs.backgroundColor;
    prims.push({ k: 'rect', ...R(el.getBoundingClientRect()), c, redondo: true, a: opacidad(el, cont) });
  }
  // reglas: los bordes de arriba de la leyenda y de las isotopías
  for (const el of cont.querySelectorAll('.leyenda, .isotopias, .notas')) {
    const cs = getComputedStyle(el);
    const w = parseFloat(cs.borderTopWidth);
    if (w > 0 && cs.borderTopStyle !== 'none') { const b = R(el.getBoundingClientRect()); prims.push({ k: 'rect', x: b.x, y: b.y, w: b.w, h: w, c: cs.borderTopColor }); }
  }

  // 2. subrayados: cada uno al pie de su envoltorio, con su estilo
  for (const el of cont.querySelectorAll('.sub[data-sub]')) {
    const [st, col] = el.dataset.sub.split('|');
    const fs = parseFloat(getComputedStyle(el).fontSize);
    const g = (GROSOR[st] || GROSOR.continuo) * fs;
    const c = colorSub(col);
    const a = opacidad(el, cont) * 0.95;
    for (const r of el.getClientRects()) {
      const b = R(r);
      const fondo = b.y + b.h;
      const raya = (y, desde, hasta) => prims.push({ k: 'rect', x: desde, y: y - g, w: hasta - desde, h: g, c, a });
      if (st === 'punteado' || st === 'cortado') {
        const [lleno, paso] = st === 'punteado' ? [0.1 * fs, 0.26 * fs] : [0.42 * fs, 0.66 * fs];
        for (let x = b.x; x < b.x + b.w; x += paso) raya(fondo, x, Math.min(x + lleno, b.x + b.w));
      } else if (st === 'doble') {
        raya(fondo, b.x, b.x + b.w);
        raya(fondo - g * 2.6, b.x, b.x + b.w);
      } else if (st === 'ondulante') {
        // la misma onda que en pantalla: medio em de largo, la altura del grosor
        const L = 0.5 * fs, y1 = fondo - g * 0.25, y0 = fondo - g * 0.85;
        let d = `M${b.x} ${y1}`;
        for (let x = b.x; x < b.x + b.w - 0.5; x += L) d += `Q${x + L / 4} ${y0 - (y1 - y0) * 0.6} ${x + L / 2} ${y1}T${x + L} ${y1}`;
        prims.push({ k: 'path', d, borde: c, grosor: Math.max(0.6, g * 0.28), ab: a, punta: 'round' });
      } else raya(fondo, b.x, b.x + b.w);
    }
  }

  // 3. dibujos: lápiz, hilos y conceptos (en ese orden, como en pantalla)
  for (const svg of cont.querySelectorAll('svg')) {
    if (!visible(getComputedStyle(svg))) continue;
    for (const el of svg.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect')) {
      const cs = getComputedStyle(el);
      if (!visible(cs) || el.closest('defs, clipPath, mask, marker')) continue;
      const d = camino(el), m = matriz(el, cr);
      if (!d || !m) continue;
      const dash = cs.strokeDasharray && cs.strokeDasharray !== 'none' ? cs.strokeDasharray.split(/[\s,]+/).map(parseFloat).filter((x) => x >= 0) : null;
      prims.push({ k: 'path', d, m, borde: cs.stroke, grosor: parseFloat(cs.strokeWidth) || 0, relleno: cs.fill, a: opacidad(el, cont), ab: parseFloat(cs.strokeOpacity), ar: parseFloat(cs.fillOpacity), guiones: dash, punta: cs.strokeLinecap });
    }
    for (const el of svg.querySelectorAll('text')) {
      const cs = getComputedStyle(el);
      if (!visible(cs) || !el.textContent.trim()) continue;
      const r = R(el.getBoundingClientRect());
      prims.push({ k: 'text', x: r.x, base: r.y + r.h * 0.8, t: el.textContent, f: fuente(cs), s: r.h * 0.8, c: cs.fill, a: opacidad(el, cont) });
    }
  }

  // 3b. el fondo de los rótulos de concepto, encima de las líneas de los recuadros (como en pantalla), debajo de su texto
  for (const el of cont.querySelectorAll('.crot')) {
    const cs = getComputedStyle(el);
    if (!visible(cs)) continue;
    const bg = cs.backgroundColor;
    if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) prims.push({ k: 'rect', ...R(el.getBoundingClientRect()), c: '#ffffff' });
  }

  // 4. texto: palabra por palabra, donde está y con su letra
  const caminante = document.createTreeWalker(cont, NodeFilter.SHOW_TEXT);
  const rango = document.createRange();
  for (let n = caminante.nextNode(); n; n = caminante.nextNode()) {
    const el = n.parentElement;
    if (!el || el.closest('svg') || !n.textContent.trim()) continue;
    const cs = getComputedStyle(el);
    if (!visible(cs)) continue;
    const f = fuente(cs);
    let s = parseFloat(cs.fontSize);
    const mayus = cs.textTransform === 'uppercase' || /small-caps/.test(cs.fontVariant + cs.fontVariantCaps);
    if (/small-caps/.test(cs.fontVariant + cs.fontVariantCaps) && cs.textTransform !== 'uppercase') s *= 0.8;
    const a = opacidad(el, cont);
    for (const m of n.textContent.matchAll(/\S+/g)) {
      rango.setStart(n, m.index);
      rango.setEnd(n, m.index + m[0].length);
      const r = rango.getClientRects()[0];
      if (!r || !r.width) continue;
      const b = R(r);
      // la línea de base: el texto ocupa la caja; la parte de abajo es el descendente (≈ 22 % en estas letras)
      prims.push({ k: 'text', x: b.x, base: b.y + b.h * 0.78, t: mayus ? m[0].toUpperCase() : m[0], f, s, c: cs.color, a });
    }
  }

  // cortes de página posibles: entre versos (arriba de cada uno) y antes de lo que va debajo del poema
  const cortes = [...cont.querySelectorAll('.line, .l0, .leyendas, .notas')].map((e) => e.getBoundingClientRect().top - cr.top - 2);
  return { ancho: Math.ceil(cr.width), alto: Math.ceil(cont.scrollHeight), cortes, prims };
}

export { NS };
