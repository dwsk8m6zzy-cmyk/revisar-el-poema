// Resaltado y subrayado (docs/DISENO.md, «Marcas y leyendas»). Módulo puro.
// Cada marca es una capa: { id, at, type: 'resaltado' | 'subrayado', color, style?, ws }.
// Varias capas pueden caer en la misma palabra: varios colores de resaltado se
// reparten la altura de la palabra; varios subrayados van uno debajo del otro.

import { text, uid } from './model.js';
import { COLORS, STYLES, colorLabel, isotopicChains } from './legend.js';

export const TIPOS = ['resaltado', 'subrayado'];

const igual = (m, { type, color, style }) =>
  m.type === type && m.color === color && (type !== 'subrayado' || (m.style || 'continuo') === (style || 'continuo'));

/**
 * Pone o quita una capa sobre unas palabras. Si todas ya la tienen, se quita
 * (tocar de nuevo deshace); si no, se agrega una capa nueva con las que faltan.
 * Devuelve 'puesto', 'quitado' o null si no había palabras.
 */
export function marcar(doc, { type, color, style, ws }) {
  if (!TIPOS.includes(type) || !COLORS.some((c) => c.id === color)) return null;
  const pedidas = [...new Set(ws || [])].filter((w) => doc.words[w]);
  if (!pedidas.length) return null;
  const k = { type, color, style: type === 'subrayado' ? (STYLES.includes(style) ? style : 'continuo') : undefined };
  const tiene = new Set();
  for (const m of doc.marks) if (igual(m, k)) m.ws.forEach((w) => tiene.add(w));
  const faltan = pedidas.filter((w) => !tiene.has(w));
  if (!faltan.length) {
    const fuera = new Set(pedidas);
    for (const m of doc.marks) if (igual(m, k)) m.ws = m.ws.filter((w) => !fuera.has(w));
    doc.marks = doc.marks.filter((m) => m.ws.length);
    return 'quitado';
  }
  // la misma capa (tipo, color y estilo) es una sola marca: se extiende, así el Registro la dice una vez
  const misma = doc.marks.findLast((m) => igual(m, k));
  if (misma) { misma.ws.push(...faltan); return 'puesto'; }
  const m = { id: uid('m'), at: Date.now(), type, color, ws: faltan };
  if (k.style) m.style = k.style;
  doc.marks.push(m);
  return 'puesto';
}

/** Quita de unas palabras todas las capas (o solo las de un tipo o un color). */
export function borrarMarcas(doc, ws, { type, color } = {}) {
  const fuera = new Set(ws);
  let n = 0;
  for (const m of doc.marks) {
    if ((type && m.type !== type) || (color && m.color !== color)) continue;
    const antes = m.ws.length;
    m.ws = m.ws.filter((w) => !fuera.has(w));
    n += antes - m.ws.length;
  }
  doc.marks = doc.marks.filter((m) => m.ws.length);
  return n;
}

/** Capas de cada palabra, en el orden en que se pusieron. */
export function capas(doc) {
  const out = new Map();
  const de = (w) => out.get(w) || (out.set(w, { res: [], sub: [] }), out.get(w));
  for (const m of doc.marks || []) {
    if (!TIPOS.includes(m.type)) continue;
    for (const w of m.ws) {
      const c = de(w);
      if (m.type === 'resaltado') { if (!c.res.includes(m.color)) c.res.push(m.color); }
      else if (!c.sub.some((s) => s.color === m.color && s.style === (m.style || 'continuo'))) c.sub.push({ color: m.color, style: m.style || 'continuo' });
    }
  }
  return out;
}

/** Colores que se usan, con cuántas palabras tiene cada uno (para la leyenda a la vista). */
export function enUso(doc) {
  const n = new Map(), res = new Map();
  for (const m of doc.marks || []) {
    if (!TIPOS.includes(m.type)) continue;
    n.set(m.color, (n.get(m.color) || 0) + m.ws.length);
    if (m.type === 'resaltado') res.set(m.color, (res.get(m.color) || new Set()));
    if (m.type === 'resaltado') m.ws.forEach((w) => res.get(m.color).add(w));
  }
  // nRes: palabras resaltadas con ese color (lo que cuenta una isotopía)
  return COLORS.filter((c) => n.has(c.id)).map((c) => ({ color: c.id, n: n.get(c.id), nRes: res.get(c.id)?.size || 0 }));
}

const HEX = Object.fromEntries(COLORS.map((c) => [c.id, c.hex]));
const alfa = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');

/**
 * Aspecto de una palabra resaltada: franjas horizontales, una por color, que se
 * reparten la altura de la letra. `solo` = color que queda a la vista; los demás
 * bajan casi a transparente y el elegido se vuelve suave.
 */
export function fondo(res, { solo } = {}) {
  if (!res?.length) return '';
  const n = res.length;
  const img = [], pos = [], size = [];
  res.forEach((c, i) => {
    const a = !solo ? 0.38 : c === solo ? 0.26 : 0.05;
    const h = alfa(HEX[c] || '#999999', a);
    img.push(`linear-gradient(${h},${h})`);
    pos.push(n === 1 ? '0 0' : `0 ${(i * 100) / (n - 1)}%`);
    size.push(`100% ${100 / n}%`);
  });
  return `background-image:${img.join(',')};background-position:${pos.join(',')};background-size:${size.join(',')};background-repeat:no-repeat`;
}

// Subrayados dibujados como fondo de la palabra, igual que el resaltado. No se usa el
// subrayado de texto del navegador (text-decoration): Safari en el iPad no lo dibujaba.
// Cada subrayado es un envoltorio de la palabra con un poco de relleno abajo; la línea
// va en el borde de ese relleno, así cada uno queda más abajo que el anterior.
// grosor de cada estilo, en em
export const GROSOR = { continuo: 0.075, punteado: 0.09, cortado: 0.08, gruesa: 0.14, doble: 0.055, ondulante: 0.22 };
// alto que ocupa cada estilo (la doble son dos líneas con aire entre ellas)
const alto = (st) => (st === 'doble' ? GROSOR.doble * 3.6 : GROSOR[st]);
// una línea fina en amarillo casi no se ve sobre el papel: el subrayado usa un amarillo más oscuro
const LINEA = { amarillo: '#c9a21a' };

const onda = (col) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 4' preserveAspectRatio='none'><path d='M0 3Q2 0.6 4 3T8 3' fill='none' stroke='${col}' stroke-width='1.1'/></svg>`)}")`;

/** Color de la línea de un subrayado (el amarillo, más oscuro, para que se vea). */
export const colorSub = (c) => LINEA[c] || HEX[c] || '#999999';

/** Cuánto bajan, en em, los subrayados apilados de una palabra (lo que el verso tiene que dejar libre abajo). */
export function hondura(sub) {
  let y = 0;
  (sub || []).forEach((s, i) => { y += alto(GROSOR[s.style] ? s.style : 'continuo') + (i ? 0.16 : 0.04); });
  return y;
}

/** Estilo de cada subrayado (el primero, el más cercano a la letra). */
export function subrayados(sub, { solo } = {}) {
  let y = 0;
  return (sub || []).map((s, i) => {
    const st = GROSOR[s.style] ? s.style : 'continuo';
    y += alto(st) + (i ? 0.16 : 0.04); // cada uno, debajo del anterior y sin tocarlo
    const g = GROSOR[st];
    const a = !solo ? 0.95 : s.color === solo ? 0.85 : 0.12;
    const col = alfa(LINEA[s.color] || HEX[s.color] || '#999999', a);
    const liso = `linear-gradient(${col},${col})`;
    let img, size, pos = ['left 0 bottom 0'], rep = 'no-repeat';
    if (st === 'punteado') { img = [`repeating-linear-gradient(90deg,${col} 0 .1em,transparent .1em .26em)`]; size = [`100% ${g}em`]; }
    else if (st === 'cortado') { img = [`repeating-linear-gradient(90deg,${col} 0 .42em,transparent .42em .66em)`]; size = [`100% ${g}em`]; }
    else if (st === 'doble') { img = [liso, liso]; size = [`100% ${g}em`, `100% ${g}em`]; pos = ['left 0 bottom 0', `left 0 bottom ${(g * 2.6).toFixed(3)}em`]; }
    else if (st === 'ondulante') { img = [onda(col)]; size = [`.5em ${g}em`]; rep = 'repeat-x'; }
    else { img = [liso]; size = [`100% ${g}em`]; }
    const css = `padding-bottom:${y.toFixed(2)}em;background-image:${img.join(',')};background-size:${size.join(',')};background-position:${pos.join(',')};background-repeat:${rep}`;
    return css;
  });
}

/**
 * Renglones del Registro para las marcas: una por capa y por verso, con el
 * nombre del color en la leyenda. Las palabras van entre « », como cita.
 */
export function marcasRegister(doc, legend, lang = 'es') {
  const where = new Map();
  if (doc.tit?.ws?.length) for (const w of doc.tit.ws) where.set(w, 0);
  let n = 0;
  for (const l of doc.cur) {
    if (l.gap || l.slot) continue;
    n++;
    for (const w of l.ws) where.set(w, n);
  }
  const orden = new Map([...where.keys()].map((w, i) => [w, i]));
  const out = [];
  for (const m of doc.marks || []) {
    if (!TIPOS.includes(m.type)) continue;
    const porVerso = new Map();
    for (const w of m.ws.filter((x) => where.has(x)).sort((a, b) => orden.get(a) - orden.get(b))) {
      const v = where.get(w);
      porVerso.set(v, [...(porVerso.get(v) || []), w]);
    }
    const nombre = COLORS.find((c) => c.id === m.color)?.name[lang] || m.color;
    const etiqueta = legend?.colors?.[m.color]?.label;
    const que = m.type === 'subrayado'
      ? `subrayado ${nombre.toLowerCase()}${m.style && m.style !== 'continuo' ? ', ' + m.style : ''}`
      : `resaltado ${nombre.toLowerCase()}`;
    for (const [v, ws] of porVerso) {
      out.push({ v, id: m.id, color: m.color, text: `v${v} ${que}${etiqueta ? ` (${etiqueta})` : ''}: ${ws.map((w) => '«' + text(doc, w) + '»').join(' ')}` });
    }
  }
  out.sort((a, b) => a.v - b.v);
  // cadena isotópica: lo resaltado con un color de isotopía, en orden de lectura (va al final)
  for (const c of isotopicChains(doc, legend)) {
    const nombre = c.label || COLORS.find((x) => x.id === c.color)?.name[lang].toLowerCase();
    out.push({ v: Infinity, id: 'iso-' + c.color, color: c.color, text: `cadena isotópica (${nombre}): ${c.items.map((x) => `«${x.t}» v${x.n}`).join(', ')}` });
  }
  return out;
}

export { colorLabel };
