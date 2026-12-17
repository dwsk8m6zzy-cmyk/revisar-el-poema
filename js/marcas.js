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
  const n = new Map();
  for (const m of doc.marks || []) if (TIPOS.includes(m.type)) n.set(m.color, (n.get(m.color) || 0) + m.ws.length);
  return COLORS.filter((c) => n.has(c.id)).map((c) => ({ color: c.id, n: n.get(c.id) }));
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

// estilo del lápiz → estilo de la línea de texto (CSS text-decoration)
const DECO = { continuo: ['solid', 0.09], punteado: ['dotted', 0.11], cortado: ['dashed', 0.1], gruesa: ['solid', 0.16], doble: ['double', 0.07], ondulante: ['wavy', 0.07] };
// una línea fina en amarillo casi no se ve sobre el papel: el subrayado usa un amarillo más oscuro
const LINEA = { amarillo: '#c9a21a' };

/** Subrayados: cada uno es un envoltorio de la palabra, más abajo que el anterior. */
// cuánto alto ocupa cada estilo: la ondulada y la doble piden más aire para no tocar la siguiente
const ALTO = { ondulante: 0.34, doble: 0.3, gruesa: 0.26 };
export function subrayados(sub, { solo } = {}) {
  let y = 0.14;
  return (sub || []).map((s) => {
    const [st, grosor] = DECO[s.style] || DECO.continuo;
    const a = !solo ? 0.95 : s.color === solo ? 0.85 : 0.12;
    const col = alfa(LINEA[s.color] || HEX[s.color] || '#999999', a);
    // propiedades una por una, y con el prefijo de Safari: Safari no dibuja la forma abreviada
    // «text-decoration: underline wavy color» sin prefijo, y el subrayado no aparecía en el iPad
    const css = [
      'text-decoration-line:underline', '-webkit-text-decoration-line:underline',
      `text-decoration-style:${st}`, `-webkit-text-decoration-style:${st}`,
      `text-decoration-color:${col}`, `-webkit-text-decoration-color:${col}`,
      `text-decoration-thickness:${grosor}em`, `text-underline-offset:${y.toFixed(2)}em`,
      'text-decoration-skip-ink:none', '-webkit-text-decoration-skip:none',
    ].join(';');
    y += ALTO[s.style] || 0.22;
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
