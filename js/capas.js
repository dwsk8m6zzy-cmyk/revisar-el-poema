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

/** Copia para dibujar, sin las capas ocultas. El documento no cambia. */
export function vista(doc, ocultas) {
  const o = new Set(ocultas || []);
  if (!o.size) return doc;
  const v = { ...doc };
  if (o.has('resaltado') || o.has('subrayado')) v.marks = (doc.marks || []).filter((m) => !o.has(m.type));
  if (o.has('lapiz')) v.strokes = [];
  if (o.has('conceptos')) v.notes = [];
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
