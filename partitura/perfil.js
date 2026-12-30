// Perfil: varias capas en una sola figura. Módulo puro (sin DOM).
// Eje horizontal: el texto. Lado del eje: valencia. Distancia al cero: intensidad. Trama: densidad.

/** Intensidad en x, interpolada entre las palabras marcadas; null si no hay ninguna. ms: [{ x, v }] en orden. */
export function interpolar(ms, x) {
  if (!ms.length) return null;
  if (x <= ms[0].x) return ms[0].v;
  const i = ms.findIndex((m) => m.x >= x);
  if (i < 0) return ms.at(-1).v;
  const a = ms[i - 1], b = ms[i];
  return a.v + ((b.v - a.v) * (x - a.x)) / (b.x - a.x);
}

import { $t } from './idioma.js';
import { enRecta, gradoPuesto, POLOS } from './escala.js';

const SIGNO = { '+': 1, 0: 0, '-': -1 };

/**
 * Puntos de la curva. pals: [{ w, x, n: verso }] en el orden del texto. pf: qué capas entran.
 * → [{ w, x, n, y: -100…100, trama: 'c' | 's' | 'a' | null }]
 * Con signo, hay un punto por palabra con valencia; sin signo, uno por palabra con intensidad.
 * Una parte más larga (ws) se aleja del eje según su propio grado, si lo tiene.
 * La trama es la de la palabra; si no está marcada, la que predomina en su verso.
 */
export function puntos(doc, pals, pf, curva = 'oigo') {
  const ms = pals.filter((p) => doc[curva][p.w] != null).map((p) => ({ x: p.x, v: doc[curva][p.w] }));
  const verso = new Map();
  for (const p of pals) { const d = doc.den[p.w]; if (d) { const q = verso.get(p.n) || { c: 0, s: 0, a: 0 }; q[d]++; verso.set(p.n, q); } }
  const delVerso = (n) => { const q = verso.get(n); return !q ? null : q.c > q.a + q.s ? 'c' : q.a > q.c + q.s ? 'a' : 's'; };
  return pals.filter((p) => !p.sin && (pf.signo ? doc.val[p.w] != null : doc[curva][p.w] != null)).map((p) => {
    const f = pf.distancia ? (p.ws && doc.gra?.val?.[p.w] != null ? doc.gra.val[p.w] * 10 : interpolar(ms, p.x) ?? 50) : pf.signo ? (gradoPuesto(doc, 'val', p.w) ?? 6) * 10 : 60;
    return { ...p, y: (pf.signo ? SIGNO[doc.val[p.w]] : 1) * f, trama: doc.den[p.w] || delVerso(p.n) };
  });
}

/** Tramos contiguos con la misma trama; cada punto manda hasta la mitad del camino al vecino. */
export function tramos(ps) {
  const out = [];
  ps.forEach((p, i) => {
    const a = i ? (ps[i - 1].x + p.x) / 2 : p.x, b = i < ps.length - 1 ? (p.x + ps[i + 1].x) / 2 : p.x, u = out.at(-1);
    if (u && u.trama === p.trama) u.b = b; else out.push({ a, b, trama: p.trama });
  });
  return out;
}

/** Lo que se lee de un golpe de vista: extremos y veces que la curva pasa de un lado al otro. */
export function lectura(ps) {
  if (!ps.length) return null;
  const s = ps.map((p) => Math.sign(p.y)).filter(Boolean);
  return { alto: ps.reduce((m, p) => (p.y > m.y ? p : m)), bajo: ps.reduce((m, p) => (p.y < m.y ? p : m)), cruza: s.filter((x, i) => i && x !== s[i - 1]).length };
}

const CAMPO = { valencia: 'val', sorpresa: 'sor', necesidad: 'nec', relieve: 'pla', subtexto: 'sub', desvio: 'des' };
/** Palabras en el plano: { w, n, u, v } con u y v entre 0 y 1. Entran solo las que tienen dato en los dos ejes. */
export function plano(doc, pals, ejeX, ejeY) {
  const ms = pals.filter((p) => doc.oigo[p.w] != null).map((p) => ({ x: p.x, v: doc.oigo[p.w] })), fin = Math.max(1, ...pals.map((p) => p.x)), ini = Math.min(fin, ...pals.map((p) => p.x));
  const valor = (e, p) => {
    if (e === 'lugar') return fin > ini ? (p.x - ini) / (fin - ini) : 0.5;
    if (e === 'intensidad') { const v = interpolar(ms, p.x); return v == null ? null : v / 100; }
    if (e === 'relevancia') return doc.imp[p.w] == null ? null : doc.imp[p.w] / 10;
    if (e === 'densidad') return { c: 0, s: 0.5, a: 1 }[doc.den[p.w]] ?? null;
    const campo = CAMPO[e], v = enRecta(doc, campo, p.w);
    return v == null ? null : POLOS[campo] ? (v + 10) / 20 : v / 10;
  };
  return pals.map((p) => ({ w: p.w, n: p.n, u: valor(ejeX, p), v: valor(ejeY, p) })).filter((p) => p.u != null && p.v != null);
}

/** Zonas con nombre del cruce entre intensidad y relevancia. */
export const ZONAS = { '00': $t('acompañamiento'), '10': $t('intenso, pero dice poco'), '01': $t('tenue, pero decisivo'), 11: $t('centro del poema') };

/** De una altura (-100…100) a valencia e intensidad: el camino inverso, para arrastrar un punto. */
export function deAltura(y) {
  const f = Math.min(100, Math.round(Math.abs(y)));
  return f < 6 ? { val: '0', fuerza: null } : { val: y > 0 ? '+' : '-', fuerza: f };
}
