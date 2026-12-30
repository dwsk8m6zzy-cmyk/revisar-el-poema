// Antes y después: dos avances de un mismo poema puestos uno al lado del otro. Módulo puro (sin DOM).
import { texto } from './motor.js';
import { repeticiones } from './grafo.js';
import { medidas } from './notar.js';

const plana = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}'’-]/gu, '');
const parecido = (a, b) => { const A = a.map(plana), B = b.map(plana), falta = [...A]; let n = 0; for (const x of B) { const i = falta.indexOf(x); if (i >= 0) { falta.splice(i, 1); n++; } } return A.length + B.length ? (2 * n) / (A.length + B.length) : 1; };
/** El recorrido de más valor que respeta el orden de las dos listas. vale(i, j): lo que suma juntarlas; 0 o menos, no se juntan. → [[i|null, j|null]] */
function encarar(n, m, vale) {
  const T = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)), V = Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => vale(i, j)));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = Math.max(T[i + 1][j], T[i][j + 1], V[i][j] > 0 ? V[i][j] + T[i + 1][j + 1] : 0);
  const out = []; let i = 0, j = 0;
  while (i < n || j < m) { if (i < n && j < m && V[i][j] > 0 && T[i][j] === V[i][j] + T[i + 1][j + 1]) out.push([i++, j++]); else if (i < n && (j >= m || T[i][j] === T[i + 1][j])) out.push([i++, null]); else out.push([null, j++]); }
  return out;
}
/** Qué palabras se fueron y cuáles llegaron: [{ t, k: '=' | '-' | '+' }] */
export const palabrasDif = (a, b) => encarar(a.length, b.length, (i, j) => +(plana(a[i]) === plana(b[j]) && !!plana(a[i])) + (a[i] === b[j] ? 0.1 : 0)).map(([i, j]) => (j == null ? { t: a[i], k: '-' } : i == null ? { t: b[j], k: '+' } : { t: b[j], k: '=' }));

/** a, b: [{ id, ws }] → [{ a: índice | null, b, k: 'igual' | 'cambia' | 'nuevo' | 'quitado' | 'movido' }] en el orden de lectura. */
export function alinear(a, b) {
  const tx = (l) => texto(l.ws).trim(), pal = (l) => l.ws.map((w) => w.t);
  const filas = encarar(a.length, b.length, (i, j) => (tx(a[i]) === tx(b[j]) ? 4 : a[i].id === b[j].id ? 3 : ((p) => (p >= 0.5 ? 1 + p : 0))(parecido(pal(a[i]), pal(b[j])))));
  const solosA = new Set(filas.filter((f) => f[1] == null).map((f) => a[f[0]].id)), solosB = new Set(filas.filter((f) => f[0] == null).map((f) => b[f[1]].id));
  return filas.map(([i, j]) => ({ a: i, b: j, k: j == null ? (solosB.has(a[i].id) ? 'movido' : 'quitado') : i == null ? (solosA.has(b[j].id) ? 'movido' : 'nuevo') : tx(a[i]) === tx(b[j]) ? 'igual' : 'cambia' }));
}

const cuenta = (c) => ({ versos: c.versos.length, palabras: c.versos.reduce((s, f) => s + f.ws.length, 0) });
const campos = (c) => c.doc.isos.filter((s) => c.versos.some((f) => f.ws.some((w) => c.doc.iso[w.id]?.includes(s.id)))).map((s) => s.nombre);
/** Lo que se puede decir de cada uno para ponerlos frente a frente. */
export function retrato(c) {
  const m = medidas(c), an = m.animo.flatMap((x, i) => (x == null ? [] : [i])), hay = m.tension.filter((x) => x != null), top = hay.length ? Math.max(...hay) : null;
  return { ...cuenta(c), medidas: c.versos.map((f) => f.v.medida), ecos: [...new Set(c.ecos.map((e) => e.f))], vuelven: repeticiones(c.versos).filter((r) => r.clase !== 'anáfora').map((r) => r.nombre), rimas: c.rimas.filter((r) => r.grupo != null).length,
    tension: m.tension, cima: hay.length > 1 && Math.min(...hay) < top ? m.tension.indexOf(top) : null, animo: m.animo, de: an.length ? Math.sign(m.animo[an[0]]) : null, a: an.length ? Math.sign(m.animo[an.at(-1)]) : null,
    figuras: c.versos.flatMap((f) => f.ws.filter((w) => c.doc.pla[w.id] === 'p').map((w) => w.t.toLowerCase())), campos: campos(c) };
}
/** Lo que se va y lo que llega entre dos listas. */
export const cambio = (a, b) => ({ van: [...new Set(a.filter((x) => !b.includes(x)))], vienen: [...new Set(b.filter((x) => !a.includes(x)))] });
