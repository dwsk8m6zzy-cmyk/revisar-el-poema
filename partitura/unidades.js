// La unidad con que se mira el poema: palabra, sintagma, cláusula, oración, verso, estrofa, el poema entero o el tramo que se elija a mano. Módulo puro.
// (Los nombres de guardado son los de siempre: el sintagma es «grupo» y la oración, «frase».)
// Una unidad son palabras seguidas (sus ids). Guardada, recuerda versos enteros por su verso, y así sobrevive a que se reescriban.
import { $t } from './idioma.js';
import { plena } from './grafo.js';
import { nexo } from './forma.js';

/** [clave, para la columna, dicho de una parte, nombre, qué es]. De la más corta a la más larga. */
export const MEDIDAS = [
  ['palabra', $t('Por palabra'), $t('una palabra'), $t('Palabra'), $t('una sola')],
  ['grupo', $t('Por sintagma'), $t('su sintagma'), $t('Sintagma'), $t('palabras que van juntas: «la casa», «a la noche»')],
  ['clausula', $t('Por cláusula'), $t('su cláusula'), $t('Cláusula'), $t('una parte de la oración, entre pausas o conectores: ahí entran la subordinada y la coordinada')],
  ['frase', $t('Por oración'), $t('su oración'), $t('Oración'), $t('hasta el punto, aunque ocupe varios versos')],
  ['verso', $t('Por verso'), $t('su verso'), $t('Verso'), $t('el renglón entero')],
  ['estrofa', $t('Por estrofa'), $t('su estrofa'), $t('Estrofa'), $t('de un blanco a otro')],
  ['poema', $t('Poema entero'), $t('todo el poema'), $t('Poema'), $t('de principio a fin')],
];

/** Grupos de un verso: cada uno junta las palabras de enlace (la, de, a…) con la que tiene peso, y termina antes del enlace siguiente o en una pausa. */
function grupos(ws, lengua) {
  const out = []; let g = [], pesa = false;
  for (const w of ws) {
    const p = plena(w, lengua); if (g.length && pesa && !p) { out.push(g); g = []; pesa = false; }
    g.push(w); pesa ||= p; if (/[.,;:?!…—–)]/.test(w.post || '')) { out.push(g); g = []; pesa = false; }
  }
  if (g.length) out.push(g); return out;
}
/**
 * Las cláusulas de una oración: se corta en cada pausa interior y antes de cada conector que abre otra (que, porque, cuando, pero…). La preposición
 * o la conjunción que lo precede va con él: «para que», «y cuando». Con y, o, ni se corta solo si a los dos lados hay algo más que una lista.
 */
function clausulas(ws, lengua) {
  const out = [], clase = ws.map((w) => nexo(w.t, lengua)), pausa = (w) => /[,;:—–)]/.test(w?.post || ''), fuerte = (w) => /^(pero|sino|mas|but|yet|so)$/i.test(w.t); let g = [];
  ws.forEach((w, i) => {
    if (g.length && !pausa(ws[i - 1]) && clase[i] === 'sub' && clase[i - 1] && clase[i - 1] !== 'mar') { if (g.length > 1) { const c = g.pop(); out.push(g); g = [c]; } g.push(w); return; }
    let corta = g.length && (pausa(ws[i - 1]) || clase[i] === 'sub');
    if (!corta && g.length && clase[i] === 'coo') { const r = ws.slice(i + 1), f = r.findIndex((x, k) => pausa(x) || k === r.length - 1); corta = fuerte(w) || (g.length > 3 && f >= 3); }
    if (corta) { out.push(g); g = []; } g.push(w);
  });
  if (g.length) out.push(g);
  // una palabra suelta entre comas es parte de una enumeración: queda con lo que tiene al lado
  return out.reduce((o, p) => { if (o.length && (p.length < 2 || o.at(-1).length < 2)) o[o.length - 1] = [...o.at(-1), ...p]; else o.push(p); return o; }, []);
}
const oraciones = (versos) => { const us = []; let g = []; for (const w of versos.flatMap((f) => f.ws)) { g.push(w); if (/[.?!…]/.test(w.post || '')) { us.push(g); g = []; } } if (g.length) us.push(g); return us; };
/** El poema entero partido en unidades. versos: [{ ws, estrofa }]. tramo: ids elegidos a mano; ocupa su lugar y corta a las vecinas. */
export function partir(versos, medida, lengua, tramo) {
  let us;
  if (medida === 'grupo') us = versos.flatMap((f) => grupos(f.ws, lengua));
  else if (medida === 'verso') us = versos.map((f) => [...f.ws]);
  else if (medida === 'estrofa') { const e = new Map(); for (const f of versos) e.set(f.estrofa, [...(e.get(f.estrofa) || []), ...f.ws]); us = [...e.values()]; }
  else if (medida === 'frase') us = oraciones(versos);
  else if (medida === 'clausula') us = oraciones(versos).flatMap((g) => clausulas(g, lengua));
  else if (medida === 'poema') us = [versos.flatMap((f) => f.ws)];
  else us = versos.flatMap((f) => f.ws.map((w) => [w]));
  us = us.map((g) => g.map((w) => w.id)).filter((g) => g.length);
  if (!tramo?.length) return us;
  const T = new Set(tramo), out = []; let puesto = false;
  for (const g of us) {
    let r = [];
    for (const w of g) if (!T.has(w)) r.push(w); else { if (r.length) { out.push(r); r = []; } if (!puesto) { out.push([...tramo]); puesto = true; } }
    if (r.length) out.push(r);
  }
  return out;
}
/** Las palabras seguidas que van de una a otra, en cualquier orden. */
export function entre(versos, a, b) {
  const ws = versos.flatMap((f) => f.ws.map((w) => w.id)), i = ws.indexOf(a), j = ws.indexOf(b);
  return i < 0 || j < 0 ? [] : ws.slice(Math.min(i, j), Math.max(i, j) + 1);
}
/** Los versos que una unidad cubre enteros, si está hecha solo de versos enteros; si no, null. ids: el de cada verso. */
export function versosDe(ws, versos) {
  const S = new Set(ws), en = versos.flatMap((f, i) => (f.ws.some((w) => S.has(w.id)) ? [i] : []));
  return en.length && en.every((i) => versos[i].ws.every((w) => S.has(w.id))) ? en : null;
}
/** Cómo se guarda: { v: ids de verso } o { w: ids de palabra }. */
export function guardarUnidad(ws, versos, ids) { const en = versosDe(ws, versos); return en ? { v: en.map((i) => ids[i]) } : { w: [...ws] }; }
/** Las palabras que tiene hoy: vacío si ya no queda ninguna. */
export function abrirUnidad(u, versos, ids) {
  const S = new Set(u.v || u.w); return versos.flatMap((f, i) => (u.v ? (S.has(ids[i]) ? f.ws : []) : f.ws.filter((w) => S.has(w.id))).map((w) => w.id));
}
/** Las palabras con peso propio de una unidad; si no hay ninguna, todas. Una marca puesta sobre la unidad cae en ellas. */
export function conPeso(ws, versos, lengua) {
  if (ws.length < 2) return ws; const S = new Set(ws), r = versos.flatMap((f) => f.ws.filter((w) => S.has(w.id) && plena(w, lengua)).map((w) => w.id)); return r.length ? r : ws;
}
/**
 * Las flechas que hoy se pueden ver (las relaciones, o las de otra lista). Cada extremo (a, b) es una palabra; si abarca más, ua o ub guardan la unidad.
 * Devuelve copias con las palabras de cada extremo (As, Bs) y una palabra viva que lo representa (a, b).
 */
export function relVivas(d, versos, ids, lista = d.rel) {
  const vivas = new Set(versos.flatMap((f) => f.ws.map((w) => w.id)));
  const lado = (w, u) => { if (!u) return vivas.has(w) ? [w, [w]] : null; const ws = abrirUnidad(u, versos, ids); return ws.length ? [ws.includes(w) ? w : conPeso(ws, versos, d.lengua)[0], ws] : null; };
  return lista.flatMap((r) => { const A = lado(r.a, r.ua), B = lado(r.b, r.ub); return A && B ? [{ ...r, a: A[0], b: B[0], As: A[1], Bs: B[1] }] : []; });
}
/** Qué medida tiene hoy una unidad; si varias coinciden (un verso que es también una frase), la que se eligió o la más clara. */
export function medidaDe(ws, versos, lengua, elegida) {
  const u = ws.join(), es = (k) => partir(versos, k, lengua).some((g) => g.join() === u); return [elegida, 'palabra', 'verso', 'estrofa', 'grupo', 'frase', 'clausula', 'poema'].find((k) => k && es(k)) || null;
}
