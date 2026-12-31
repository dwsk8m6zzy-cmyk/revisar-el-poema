// Biblioteca: los poemas ordenados por tipo de participante, y la entrada de
// poemas desde el sitio por la dirección (docs/DISENO.md, «Biblioteca y entrada
// de poemas»). Módulo puro: recibe la lista de poemas o la dirección y devuelve datos.

import { desdeParametros, aParametros } from './materiales.js';

/** Los cuatro tipos de participante, en este orden. */
export const TIPOS = ['visitante', 'alumno', 'mentor', 'autor'];
export const TIPO_INICIAL = 'mentor';
export const ORIGENES = ['pegado', 'sitio', 'archivo'];

export const tipoValido = (x) => (TIPOS.includes(x) ? x : null);

/** El tipo siguiente (paso = 1) o anterior (paso = −1), en ronda. */
export function otroTipo(tipo, paso) {
  const i = Math.max(0, TIPOS.indexOf(tipo));
  return TIPOS[(i + paso + TIPOS.length) % TIPOS.length];
}

const tipoDe = (d) => tipoValido(d.tipo) || TIPO_INICIAL;

/**
 * Los poemas de un tipo, del más nuevo al más viejo según cuándo llegaron
 * (no según el último cambio: así el orden no salta mientras se pasa de uno a otro).
 */
export function deTipo(index, tipo) {
  const k = (d) => d.created || d.updated || '';
  return index.filter((d) => tipoDe(d) === tipo).sort((a, b) => (k(a) < k(b) ? 1 : k(a) > k(b) ? -1 : 0));
}

/** Cuántos poemas hay de cada tipo. */
export function cuenta(index) {
  const n = Object.fromEntries(TIPOS.map((x) => [x, 0]));
  for (const d of index) n[tipoDe(d)]++;
  return n;
}

/**
 * El poema anterior y el siguiente del mismo tipo, en el orden de la Biblioteca.
 * Devuelve { prev, next, pos, total } con identificadores o null.
 */
export function vecinos(index, id) {
  const yo = index.find((d) => d.id === id);
  if (!yo) return { prev: null, next: null, pos: 0, total: 0 };
  const lista = deTipo(index, tipoDe(yo));
  const i = lista.findIndex((d) => d.id === id);
  return { prev: lista[i - 1]?.id || null, next: lista[i + 1]?.id || null, pos: i + 1, total: lista.length };
}

/**
 * En qué está un poema: 'nuevo' (todavía sin tocar), 'revision' (con marcas, conceptos, lápiz,
 * cambios o algo escrito en la devolución) o 'devuelto' (se envió o se entregó la devolución).
 */
export function estadoDe(doc) {
  if (!doc) return 'nuevo';
  if (doc.devueltoAt) return 'devuelto';
  const algo = (doc.marks || []).length || (doc.strokes || []).length || (doc.notes || []).length
    || (doc.entrega && Object.keys(doc.entrega).length)
    || JSON.stringify((doc.cur || []).map((l) => l.ws || [])) !== JSON.stringify((doc.orig || []).map((l) => l.ws || []));
  return algo ? 'revision' : 'nuevo';
}

/**
 * Lo que espera devolución: los poemas de otros (visitantes, alumnos, autores) que todavía no se
 * devolvieron, del que llegó primero al último (el que más espera, arriba).
 */
export function pendientes(index) {
  const k = (d) => d.created || d.updated || '';
  return index.filter((d) => tipoDe(d) !== 'mentor' && d.estado !== 'devuelto').sort((a, b) => (k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : 0));
}

const MAXTEXTO = 20000;

/**
 * Lee un poema que llega por la dirección, después de #:
 *   #nuevo=<texto>&tipo=alumno&autor=<nombre>&titulo=<título>
 * Todo va codificado con encodeURIComponent. Lo que va después de # no se manda a ningún servidor.
 * Devuelve { texto, tipo, autor, titulo } o null si no hay poema.
 */
export function entrada(hash) {
  const h = String(hash || '').replace(/^#/, '');
  if (!/(^|&)nuevo=/.test(h)) return null;
  const q = {};
  for (const par of h.split('&')) {
    const i = par.indexOf('=');
    if (i < 0) continue;
    try { q[par.slice(0, i)] = decodeURIComponent(par.slice(i + 1).replace(/\+/g, ' ')); } catch { return null; }
  }
  const texto = String(q.nuevo || '').slice(0, MAXTEXTO);
  if (!texto.trim()) return null;
  const materiales = desdeParametros(q);
  return {
    texto,
    tipo: tipoValido(q.tipo) || 'visitante',
    autor: String(q.autor || '').trim().slice(0, 120),
    titulo: String(q.titulo || '').trim().slice(0, 160),
    // nota de intención, micro ensayo y diario de la clase (js/materiales.js, docs/CAMPUS.md)
    ...(materiales ? { materiales } : {}),
    // la entrega del sitio de donde vino: para enviarle la devolución a quien la dejó (docs/ENVIO.md)
    ...(entregaValida(q.entrega) ? { entrega: q.entrega } : {}),
  };
}

/** La dirección que abre esta aplicación con un poema (la usa el sitio). */
export function enlace(base, { texto, tipo = 'visitante', autor = '', titulo = '', materiales = null, entrega = '' }) {
  const c = encodeURIComponent;
  return `${base}#nuevo=${c(texto)}&tipo=${c(tipo)}${autor ? '&autor=' + c(autor) : ''}${titulo ? '&titulo=' + c(titulo) : ''}${aParametros(materiales)}${entregaValida(entrega) ? '&entrega=' + c(entrega) : ''}`;
}

/** El identificador de una entrega del sitio: letras, números, guiones; nada más (no es un correo ni un nombre). */
export const entregaValida = (x) => typeof x === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(x);

/** La firma de un texto: lo que se compara para no duplicar un poema. */
export const firma = (texto) => String(texto || '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n\n').trim();

/** ¿Ya hay en la lista un poema con el mismo texto y la misma autoría? (para no duplicar al recargar) */
export function repetido(docs, { texto, autor }) {
  const t0 = firma(texto);
  return docs.find((d) => d.firma && firma(d.firma) === t0 && (d.author || '') === (autor || '')) || null;
}

const DIA = 86400000;

/**
 * Si conviene recordar una copia: los poemas con cambios que solo están en este navegador (sin la
 * copia de Drive al día ni una copia descargada después) y que llevan más de 3 días así. Safari
 * puede borrar lo guardado de una página que pasa días sin abrirse.
 * @returns {null | { n: number, dias: number | null }} cuántos poemas y hace cuántos días fue la última copia
 */
export function avisoCopia(index, { files = {}, driveOn = false, ultimaCopia = null, posponer = null, ahora = Date.now() } = {}) {
  if (posponer && ahora < Date.parse(posponer)) return null;
  const solo = (index || []).filter((d) => {
    const u = Date.parse(d.updated || d.created || 0) || 0;
    if (driveOn && Date.parse(files[d.id]?.at || 0) >= u) return false;
    if (ultimaCopia && Date.parse(ultimaCopia) >= u) return false;
    return true;
  });
  if (!solo.length) return null;
  const masViejo = Math.min(...solo.map((d) => Date.parse(d.updated || d.created || 0) || ahora));
  if (ahora - masViejo < 3 * DIA) return null;
  return { n: solo.length, dias: ultimaCopia ? Math.floor((ahora - Date.parse(ultimaCopia)) / DIA) : null };
}
