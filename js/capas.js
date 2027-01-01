// Capas de anotación sobre el poema: ver u ocultar cada una, borrarla entera, o dejar solo el
// original. Ocultar no toca el documento (es una vista); borrar sí, y se deshace.

import { restore } from './model.js';

/** Las capas, en el orden del panel. El lápiz incluye corchetes, llaves, flechas y glosas del margen. */
export const CAPAS = ['resaltado', 'subrayado', 'lapiz', 'conceptos'];

const esMarca = (capa) => (m) => m.type === capa;

/** Cuántas anotaciones tiene cada capa. */
export function cuantas(doc) {
  return {
    resaltado: (doc.marks || []).filter(esMarca('resaltado')).length,
    subrayado: (doc.marks || []).filter(esMarca('subrayado')).length,
    lapiz: (doc.strokes || []).length,
    conceptos: (doc.notes || []).length,
  };
}

/**
 * Copia para dibujar, sin las capas ocultas. El documento no cambia.
 * Con { blancos: true } (solo en pantalla), lo que se apoya en una palabra en blanco tampoco se dibuja:
 * las marcas pierden esas palabras, y el lápiz, los conceptos y los sellos que tocan alguna se ocultan.
 */
export function vista(doc, ocultas, { blancos = false } = {}) {
  const o = new Set(ocultas || []);
  const B = blancos ? new Set(blancosVigentes(doc)) : new Set();
  if (!o.size && !B.size) return doc;
  const v = { ...doc };
  if (o.has('resaltado') || o.has('subrayado')) v.marks = (doc.marks || []).filter((m) => !o.has(m.type));
  if (o.has('lapiz')) v.strokes = [];
  if (o.has('conceptos')) v.notes = [];
  if (B.size) {
    const toca = (x) => [...palabrasDe(x, doc.words || {})].some((w) => B.has(w));
    v.marks = (v.marks || []).map((m) => (m.ws?.some((w) => B.has(w)) ? { ...m, ws: m.ws.filter((w) => !B.has(w)) } : m)).filter((m) => !m.ws || m.ws.length);
    v.strokes = (v.strokes || []).filter((s) => !toca(s));
    v.notes = (v.notes || []).filter((n) => !toca(n));
    v.stamps = (doc.stamps || []).filter((s) => !toca(s));
  }
  return v;
}

/** Borra una capa entera. Devuelve si había algo que borrar. */
export function borrarCapa(doc, capa) {
  if (!CAPAS.includes(capa) || !cuantas(doc)[capa]) return false;
  if (capa === 'lapiz') doc.strokes = [];
  else if (capa === 'conceptos') doc.notes = [];
  else doc.marks = doc.marks.filter((m) => m.type !== capa);
  return true;
}

/**
 * Solo el original: el texto vuelve al inicio y se borran todas las capas (marcas de toda clase,
 * lápiz, conceptos y sellos). El Cuaderno (fundamentos, esquemas, lista) y la devolución quedan.
 */
export function soloOriginal(doc) {
  restore(doc);
  doc.marks = [];
  doc.strokes = [];
  doc.notes = [];
  doc.stamps = [];
  return doc;
}

/** Sin marcas: se borran todas las capas (marcas, lápiz, conceptos y sellos); el texto queda como está. */
export function sinMarcas(doc) {
  const habia = (doc.marks || []).length + (doc.strokes || []).length + (doc.notes || []).length + (doc.stamps || []).length;
  doc.marks = [];
  doc.strokes = [];
  doc.notes = [];
  doc.stamps = [];
  return habia > 0;
}

/** Las palabras del poema que nombra una anotación, esté donde esté el dato (ws, raw.w, a, b…). */
function palabrasDe(x, words, out = new Set()) {
  if (typeof x === 'string') { if (words[x]) out.add(x); }
  else if (Array.isArray(x)) x.forEach((y) => palabrasDe(y, words, out));
  else if (x && typeof x === 'object') Object.values(x).forEach((y) => palabrasDe(y, words, out));
  return out;
}

/**
 * Densidad de la revisión: qué capas tocan cada verso del poema final (lineId → Set de capas).
 * El título cuenta como un verso más. Sirve para ver de un vistazo dónde se concentró la revisión.
 */
export function densidad(doc) {
  const words = doc.words || {};
  const linea = new Map();
  for (const l of [doc.tit, ...(doc.cur || [])]) if (l?.ws) l.ws.forEach((w) => linea.set(w, l.id));
  const out = new Map();
  const sumar = (capa, x) => { for (const w of palabrasDe(x, words)) { const id = linea.get(w); if (!id) continue; if (!out.has(id)) out.set(id, new Set()); out.get(id).add(capa); } };
  for (const m of doc.marks || []) sumar(m.type === 'subrayado' ? 'subrayado' : 'resaltado', m.ws);
  for (const s of doc.strokes || []) sumar('lapiz', s);
  for (const n of doc.notes || []) sumar('conceptos', n);
  return out;
}

// ---------- Blanco ----------
// Saca palabras del campo perceptivo sin borrarlas del poema: conservan su lugar, siguen en la
// versión, en el Registro y en los PDF; solo dejan de verse en pantalla, para releer el poema por
// fragmentos sin que distraigan. Vive en doc.blancos (identificadores de palabra) y se deshace.

/** Palabras que se ven en el poema final: las del título y las de los versos. */
const visibles = (doc) => [...(doc.tit?.ws || []), ...(doc.cur || []).flatMap((l) => (l.gap || l.slot ? [] : l.ws))];

/** Pone en blanco unas palabras; si ya estaban todas en blanco, las vuelve a mostrar. Devuelve 'puesto', 'quitado' o null. */
export function blanco(doc, ws) {
  const pedidas = [...new Set(ws || [])].filter((w) => doc.words?.[w]);
  if (!pedidas.length) return null;
  const B = new Set(doc.blancos || []);
  if (pedidas.every((w) => B.has(w))) { pedidas.forEach((w) => B.delete(w)); doc.blancos = [...B]; return 'quitado'; }
  pedidas.forEach((w) => B.add(w));
  doc.blancos = [...B];
  return 'puesto';
}

/** Deja a la vista solo estas palabras: todo lo demás del poema queda en blanco. */
export function blancoAlResto(doc, ws) {
  const quedan = new Set(ws || []);
  if (!quedan.size) return false;
  doc.blancos = visibles(doc).filter((w) => !quedan.has(w));
  return true;
}

/** Vuelve a mostrar todo. */
export function quitarBlancos(doc) {
  const habia = (doc.blancos || []).length > 0;
  doc.blancos = [];
  return habia;
}

/** Las palabras en blanco que siguen en el poema (las que se movieron a otra parte no cuentan). */
export function blancosVigentes(doc) {
  const v = new Set(visibles(doc));
  return (doc.blancos || []).filter((w) => v.has(w));
}
