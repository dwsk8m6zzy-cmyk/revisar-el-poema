// Lista para el alumno (docs/DISENO.md, «Cuaderno»). Módulo puro.
// Cada tarea puede engancharse a palabras del poema (nunca a posiciones): así sabe
// en qué versos está aunque se muevan, y puede proponer «¿ya está completada?» cuando
// esos versos cambiaron desde que se escribió la tarea.
//
// doc.lista = [{ id, at, texto, ws: [palabra], foto: texto de sus versos al crearla,
//               estado: 'pendiente' | 'hecha', valoracion: 'sin' | 'acuerdo' | 'conversar' }]

import { uid, text, verseNumbers, isVerse } from './model.js';

export const ESTADOS = ['pendiente', 'hecha'];
export const VALORACIONES = ['sin', 'acuerdo', 'conversar'];

/** Versos (de la versión trabajada, con el título como 0) donde están unas palabras. */
export function versosDe(doc, ws = []) {
  const nums = verseNumbers(doc.cur);
  const quiero = new Set(ws);
  const out = [];
  if (doc.tit?.ws?.some((w) => quiero.has(w))) out.push({ n: 0, l: doc.tit });
  for (const l of doc.cur) if (isVerse(l) && l.ws.some((w) => quiero.has(w))) out.push({ n: nums[l.id], l });
  return out;
}

/**
 * Versos de una tarea: los de sus palabras; si esas palabras ya no están (se
 * reescribieron), los versos donde estaban, que conservan su identidad.
 */
export function versosTarea(doc, t) {
  const v = versosDe(doc, t.ws);
  if (v.length || !t.ls?.length) return v;
  const nums = verseNumbers(doc.cur);
  const ls = new Set(t.ls);
  const out = [];
  if (doc.tit && ls.has(doc.tit.id)) out.push({ n: 0, l: doc.tit });
  for (const l of doc.cur) if (isVerse(l) && ls.has(l.id)) out.push({ n: nums[l.id], l });
  return out;
}
const fotoDe = (doc, vs) => vs.map(({ l }) => l.ws.map((w) => text(doc, w)).join(' ')).join(' / ');
const foto = (doc, t) => fotoDe(doc, versosTarea(doc, t));
/** Palabras que se muestran en el poema para una tarea. */
export const palabrasTarea = (doc, t) => { const v = versosDe(doc, t.ws); return v.length ? t.ws : versosTarea(doc, t).flatMap(({ l }) => l.ws); };

/** Agrega una tarea; devuelve su id (o null si no hay texto). */
export function agregarTarea(doc, { texto, ws = [] }) {
  const tx = String(texto || '').replace(/\s+/g, ' ').trim().slice(0, 1000);
  if (!tx) return null;
  const pal = [...new Set(ws)].filter((w) => doc.words[w]);
  if (!Array.isArray(doc.lista)) doc.lista = [];
  const t = { id: uid('t'), at: Date.now(), texto: tx, ws: pal, ls: versosDe(doc, pal).map(({ l }) => l.id), foto: '', estado: 'pendiente', valoracion: 'sin' };
  t.foto = foto(doc, t);
  doc.lista.push(t);
  return t.id;
}

const de = (doc, id) => (doc.lista || []).find((x) => x.id === id);

/** Pendiente → hecha → pendiente. Al marcarla hecha se renueva la foto de sus versos. */
export function alternarEstado(doc, id) {
  const t = de(doc, id);
  if (!t) return false;
  t.estado = t.estado === 'hecha' ? 'pendiente' : 'hecha';
  if (t.estado === 'hecha') t.foto = foto(doc, t);
  return true;
}

/** Valoración del alumno: sin responder → de acuerdo → lo conversamos → sin responder. */
export function valorar(doc, id, v) {
  const t = de(doc, id);
  if (!t) return false;
  t.valoracion = VALORACIONES.includes(v) ? v : VALORACIONES[(VALORACIONES.indexOf(t.valoracion) + 1) % VALORACIONES.length];
  return true;
}

export function editarTarea(doc, id, texto) {
  const t = de(doc, id);
  const tx = String(texto || '').replace(/\s+/g, ' ').trim().slice(0, 1000);
  if (!t || !tx || tx === t.texto) return false;
  t.texto = tx;
  return true;
}

export function quitarTarea(doc, id) {
  const i = (doc.lista || []).findIndex((x) => x.id === id);
  if (i < 0) return false;
  doc.lista.splice(i, 1);
  return true;
}

/** «¿Ya está hecha?»: pendiente, enganchada a versos que cambiaron desde que se escribió. */
export function cambio(doc, t) {
  return t.estado === 'pendiente' && t.ws.length > 0 && foto(doc, t) !== t.foto;
}

/** «v. 3», «vv. 2, 5», «título, v. 1»; '' si no está enganchada. */
export function lugarTarea(doc, t) {
  if (!t.ws.length) return '';
  const ns = versosTarea(doc, t).map((x) => x.n);
  if (!ns.length) return 'fuera del poema';
  const vs = ns.filter((n) => n > 0);
  const partes = [];
  if (ns.includes(0)) partes.push('título');
  if (vs.length) partes.push((vs.length > 1 ? 'vv. ' : 'v. ') + vs.join(', '));
  return partes.join(', ');
}

/** La lista como texto, para la devolución o para copiar. */
export function listaTexto(doc) {
  return (doc.lista || []).map((t, i) => {
    const l = lugarTarea(doc, t);
    return `${i + 1}. [${t.estado === 'hecha' ? 'completada' : 'pendiente'}] ${t.texto}${l ? ` (${l})` : ''}${t.valoracion === 'acuerdo' ? ' · de acuerdo' : t.valoracion === 'conversar' ? ' · lo conversamos' : ''}`;
  }).join('\n');
}

export { limpiarLista } from './model.js';
