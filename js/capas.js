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
