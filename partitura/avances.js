// Avances: fotos del poema a medida que se compone, para poder volver a cualquiera. Módulo puro (sin DOM).
// Se guardan aparte del poema, así deshacer nunca borra uno: { [pid]: { original: {titulo, lineas}, sig, lista: [{id, n, nombre, fecha, doc}] } }
import { texto } from './motor.js';

import { derecho } from './busca.js';
const copia = (x) => JSON.parse(JSON.stringify(x)), AJENO = new Set(['pid', 'cid', 'av', 'muestra', 'notas', 'hojas']); // no son parte del poema
const vacio = (x) => x == null || x === '' || (typeof x === 'object' && !Object.keys(x).length);
const orden = (x) => (Array.isArray(x) ? x.map(orden) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().filter((k) => !vacio(x[k])).map((k) => [k, orden(x[k])])) : x);
/** El poema en una forma comparable: dos iguales dan lo mismo aunque sus datos estén en otro orden. */
const lleno = (x) => (x && typeof x === 'object' ? Object.keys(x).some((k) => lleno(x[k])) : x != null), sinVacio = (b) => Object.fromEntries(Object.entries(b || {}).filter(([, x]) => lleno(x))); // sin nada que se busque, el poema es el mismo de antes
export const huella = (d0) => derecho(d0, (d) => JSON.stringify(orden(Object.fromEntries(Object.entries(d).filter(([k, x]) => !AJENO.has(k) && k !== 'cara' && (k !== 'bus' || lleno(x))).map(([k, x]) => [k, k === 'bus' ? sinVacio(x) : k === 'lazos' ? [...x].sort((a, b) => (a.id < b.id ? -1 : 1)) : x])))));
export const versosDe = (d) => d.lineas.map((l) => (l.corte ? '' : ' '.repeat(l.sang || 0) + texto(l.va[l.act])));
const mismoTexto = (a, b) => versosDe(a).join('\n') === versosDe(b).join('\n');

/** El texto del comienzo: cada verso en su primera redacción. Se toma una sola vez, antes del primer cambio. */
export function tomarOriginal(libro, d) {
  if (libro[d.pid]) return false;
  libro[d.pid] = { original: copia({ titulo: d.titulo, lineas: d.lineas.map((l) => (l.corte ? { id: l.id, corte: true } : { id: l.id, va: [l.va[0]], act: 0, ...(l.sang ? { sang: l.sang } : {}) })) }), sig: 1, lista: [] };
  return true;
}
export function guardarAvance(libro, d, fecha) {
  tomarOriginal(libro, d); const x = libro[d.pid], q = copia(d); for (const k of AJENO) delete q[k];
  const a = { id: `a${x.sig}`, n: x.sig++, nombre: '', fecha, doc: q }; x.lista.push(a); return a;
}
export const buscar = (libro, pid, id) => libro[pid]?.lista.find((a) => a.id === id);
export function quitarAvance(libro, pid, id) { const x = libro[pid]; x.lista = x.lista.filter((a) => a.id !== id); }

/**
 * El poema tal como queda al volver. Un avance trae todo lo suyo: texto, título y marcas. El original trae solo el texto
 * del comienzo: las marcas de ahora se conservan, y lo escrito después sigue como variante de cada verso.
 */
export function volverA(libro, d, id) {
  const propio = { pid: d.pid, av: id, ...(d.cid ? { cid: d.cid } : {}), notas: copia(d.notas || []), ...(d.hojas ? { hojas: copia(d.hojas) } : {}) }; // las notas al margen y las hojas siguen: no son del poema
  if (id !== 'o') { const a = buscar(libro, d.pid, id); return a && { ...copia(a.doc), ...propio }; }
  const o = libro[d.pid]?.original; if (!o) return null; const q = copia(d);
  q.lineas = copia(o.lineas).map((l) => { const y = !l.corte && q.lineas.find((x) => x.id === l.id && !x.corte); if (!y) return l; const n = { ...y, va: [l.va[0], ...y.va.slice(1)], act: 0 }; if (l.sang) n.sang = l.sang; else delete n.sang; return n; });
  return { ...q, titulo: o.titulo, ...propio };
}
/** ¿Dónde está parado el poema? { id, n, nombre, cambio }: el avance del que viene y si ya se apartó de él. */
export function estado(libro, d) {
  const a = buscar(libro, d.pid, d.av); if (a) return { id: a.id, n: a.n, nombre: a.nombre, cambio: huella(a.doc) !== huella(d) };
  const o = libro[d.pid]?.original; return { id: 'o', n: 0, nombre: '', cambio: !!o && !mismoTexto(o, d) };
}
/** Un avance idéntico al poema de ahora, si lo hay. */
export const igualA = (libro, d) => { const h = huella(d); return libro[d.pid]?.lista.findLast((a) => huella(a.doc) === h); };
/** Qué cambió de a a b: versos de b que no estaban en a y cuántos de a ya no están. */
export function diferencia(a, b) {
  const x = versosDe(a).filter(Boolean), y = versosDe(b).filter(Boolean), falta = [...x], nuevos = y.filter((t) => { const i = falta.indexOf(t); if (i >= 0) falta.splice(i, 1); return i < 0; });
  return { nuevos, menos: Math.max(0, x.length - y.length), igual: mismoTexto(a, b) };
}
/** Lo guardado de un poema que ya no está en ningún lado y no tiene avances no hace falta. */
export function podar(libro, vivos) { for (const k of Object.keys(libro)) if (!libro[k].lista.length && !vivos.has(k)) delete libro[k]; }
