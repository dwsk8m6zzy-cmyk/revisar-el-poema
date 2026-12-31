// Planos: la misma cualidad, marcada en distintas escalas, sin que una toque a la otra. Módulo puro (sin DOM).
// Una palabra puede ser figura dentro de un verso que, frente a los demás, es fondo. Lo que se marca en una palabra se guarda con el
// nombre de la palabra; lo que se marca en una parte más larga, con el de su plano: { id, m: escala, u: palabras o versos que abarca }.
// Un resumen sube desde las partes; una marca nunca baja a ellas.
import { abrirUnidad, conPeso, guardarUnidad } from './unidades.js';
import { espera } from './busca.js';

/** Las escalas, de la más corta a la más larga. Un tramo elegido a mano va según cuántos versos toca. */
export const ESCALAS = ['palabra', 'grupo', 'clausula', 'frase', 'verso', 'estrofa', 'poema'], VERSO = ESCALAS.indexOf('verso');
export const rango = (m, versos = 1) => (m === 'tramo' ? (versos > 1 ? VERSO + 0.5 : 1.5) : ESCALAS.indexOf(m));
/** Lo que un plano guarda en sí mismo; lo demás está en el mapa de cada parámetro, bajo su id. */
const PROPIAS = ['ten', 'acto', 'mot', 'voz', 'fas'];
export const tiene = (o, k) => (k === 'lec' ? !!(o?.lec?.e || o?.lec?.t) : o?.[k] != null);

/** El plano de esas palabras en esa escala; con crear, lo agrega si falta. Una estrofa que ganó o perdió un verso sigue siendo la misma. */
export function planoDe(d, m, ws, versos, ids, crear) {
  const S = new Set(ws); let mejor = null, max = 0;
  for (const q of (d.planos ||= [])) if (q.m === m) {
    const suyas = abrirUnidad(q.u, versos, ids), n = suyas.filter((w) => S.has(w)).length, r = n / Math.max(suyas.length, ws.length, 1);
    if (r > max && (m === 'tramo' ? r === 1 : r > 0.5)) { max = r; mejor = q; }
  }
  if (crear && mejor) mejor.u = guardarUnidad(ws, versos, ids);
  if (crear && !mejor) d.planos.push(mejor = { id: `p${Math.random().toString(36).slice(2, 9)}`, m, u: guardarUnidad(ws, versos, ids) });
  return mejor;
}
/** Los planos que hoy abarcan alguna palabra: { p, ws }. */
export const abiertos = (d, versos, ids) => (d.planos || []).map((p) => ({ p, ws: abrirUnidad(p.u, versos, ids) })).filter((q) => q.ws.length);
/** Saca los planos que quedaron sin ninguna marca. */
export function vaciar(d, campos) {
  d.planos = (d.planos || []).filter((q) => PROPIAS.some((k) => q[k] != null) || tiene(q, 'lec') || campos.some((c) => d[c]?.[q.id] != null) || espera(d, q.id) || (d.micro || []).some((m) => m.roles?.[q.id]));
}
/** Lo que hace falta para leer un poema por planos: los abiertos, cuáles abarcan cada palabra y, en cada verso, el suyo y los de adentro. */
export function enPlanos(d, versos, ids) {
  const ab = abiertos(d, versos, ids), en = new Map();
  for (const q of ab) for (const w of q.ws) en.set(w, [...(en.get(w) || []), q.p]);
  versos.forEach((f, i) => {
    const S = new Set(f.ws.map((w) => w.id)); f.pl = ab.find((q) => q.p.m === 'verso' && q.p.u.v?.[0] === ids[i])?.p.id;
    f.dentro = ab.filter((q) => q.p.id !== f.pl && rango(q.p.m) < VERSO && q.ws.every((w) => S.has(w))).map((q) => ({ id: q.p.id }));
  });
  // un campo de sentido marcado en una parte entera cuenta, para las redes y la línea de lectura, en sus palabras con peso
  const iso = { ...d.iso }; for (const q of ab) for (const s of d.iso[q.p.id] || []) for (const w of conPeso(q.ws, versos, d.lengua)) if (!iso[w]?.includes(s)) iso[w] = [...(iso[w] || []), s];
  return { abiertos: ab, en, iso };
}
/** Con qué se resume un verso: con su propia marca, si la tiene; si no, con las de sus palabras y sus grupos. */
export const resumen = (f, o) => (f.pl && o[f.pl] != null ? [{ id: f.pl }] : [...f.ws, ...(f.dentro || [])]);

/**
 * Los puntos de una curva cuando hay marcas en varias escalas: en cada zona del poema, las de la escala que se mira; donde ahí no hay, las de otra.
 * pals: [{ w, x, n }] en orden. → lo mismo más un punto por plano; los que no se dibujan llevan sin: true.
 */
export function conPartes(c, campo, pals, medida) {
  const o = c.doc[campo], de = new Map(pals.map((p) => [p.w, p])), R = rango(medida), hechas = new Set();
  const cand = [...pals.filter((p) => o[p.w] != null).map((p) => ({ k: p.w, r: 0, ws: [p.w] })), ...c.abiertos.filter((q) => o[q.p.id] != null).map((q) => ({ k: q.p.id, r: rango(q.p.m, new Set(q.ws.map((w) => de.get(w)?.n)).size), ws: q.ws }))];
  const van = new Set(); for (const q of cand.sort((a, b) => Math.abs(a.r - R) - Math.abs(b.r - R) || a.r - b.r)) { if (q.ws.some((w) => hechas.has(w))) continue; van.add(q.k); q.ws.forEach((w) => hechas.add(w)); }
  const partes = c.abiertos.flatMap((q) => { const ps = q.ws.map((w) => de.get(w)).filter(Boolean); return ps.length ? [{ w: q.p.id, ws: q.ws, x: (ps[0].x + ps.at(-1).x) / 2, n: ps[Math.floor((ps.length - 1) / 2)].n }] : []; });
  return [...pals, ...partes].map((p) => (van.has(p.w) ? p : { ...p, sin: true })).sort((a, b) => a.x - b.x);
}
