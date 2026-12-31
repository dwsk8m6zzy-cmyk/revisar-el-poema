// Comparar versos: cada verso tiene una firma por carril y dos firmas se pueden medir. Módulo puro (sin DOM).
import { estados } from './grafo.js';
import { CAMPO } from './gramatica.js';
import { resumen } from './planos.js';

/** Carriles cuya firma es un conjunto; el resto es un número o una sola clase. */
const CONJUNTO = new Set(['sonido', 'isos', 'relaciones', 'siembra', 'problema', 'posible', 'presenta', 'respuesta', 'resolucion', 'vacio', 'revelacion', 'emocion', 'nucleo', 'sentidos', 'modalidad', 'implicito', 'personajes', 'actantes', 'nexos', 'recursos', 'indeterminacion', 'estructura', 'operaciones', ...Object.keys(CAMPO)]);
const RANGO = { energia: 100, relevancia: 10, cuanto: 6 };
const SIN_FIRMA = new Set(['cruces', 'perfil', 'transiciones', 'repeticion', 'posicion', 'hilo', 'fluidez']);
const lista = (x) => [...new Set(x)].sort();

/** Firma de cada verso en cada carril; null si no hay dato. Los nombres permiten comparar poemas distintos. */
export function firmas(c, carriles) {
  const ps = carriles.filter((p) => !SIN_FIRMA.has(p)), est = estados(c, ps), nombre = new Map(c.doc.isos.map((s) => [s.id, s.nombre.toLowerCase()]));
  return c.versos.map((f, i) => {
    const hay = (w) => f.ws.some((x) => x.id === w), out = {};
    for (const p of ps) {
      let v = est[p]?.[i] ?? null;
      if (p === 'metrica') v = { n: f.v.medida, ac: f.v.acentos };
      else if (p === 'isos') v = lista(f.ws.flatMap((w) => (c.doc.iso[w.id] || []).map((k) => nombre.get(k)).filter(Boolean)));
      else if (p === 'relaciones') v = lista((c.rel || c.doc.rel).filter((r) => hay(r.a) || hay(r.b)).map((r) => r.tipo));
      else if (p === 'personajes') v = lista(resumen(f, c.doc.per).flatMap((w) => c.doc.per[w.id] || []).map((k) => c.doc.pers.find((s) => s.id === k)?.nombre.toLowerCase()).filter(Boolean));
      else if (p === 'actantes') v = lista(c.doc.micro.flatMap((m) => resumen(f, m.roles).flatMap((w) => m.roles[w.id] || [])));
      else if (p === 'historia') v = f.hist?.r || null;
      else if (CONJUNTO.has(p)) v = v ? v.split(',') : [];
      out[p] = Array.isArray(v) && !v.length ? null : v;
    }
    return out;
  });
}

const jaccard = (a, b) => { const A = new Set(a), n = b.filter((x) => A.has(x)).length, u = new Set([...a, ...b]).size; return u ? n / u : 1; };

/** Parecido entre dos valores del mismo carril, de 0 a 1; null si falta uno. */
export function parecido(p, a, b) {
  if (a == null || b == null) return null;
  if (p === 'metrica') return (1 - Math.min(1, Math.abs(a.n - b.n) / Math.max(a.n, b.n, 1)) + jaccard(a.ac, b.ac)) / 2;
  if (RANGO[p]) return 1 - Math.min(1, Math.abs(a - b) / RANGO[p]);
  return CONJUNTO.has(p) ? jaccard(a, b) : +(a === b);
}

/** → { filas: [{ p, a, b, s }], total: promedio de los carriles con dato en los dos, n } */
export function comparar(fa, fb) {
  const filas = Object.keys(fa).map((p) => ({ p, a: fa[p], b: fb[p] ?? null, s: parecido(p, fa[p], fb[p] ?? null) })).filter((q) => q.a != null || q.b != null);
  const con = filas.filter((q) => q.s != null);
  return { filas, n: con.length, total: con.length ? con.reduce((x, q) => x + q.s, 0) / con.length : null };
}

/** Todos los versos contra todos. */
export const matriz = (A, B) => A.map((a) => B.map((b) => comparar(a, b).total));
