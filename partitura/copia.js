// Copia de resguardo: los poemas viven en el navegador; un archivo los lleva a otro aparato o a otra persona. Módulo puro (sin DOM).
// Lo que llega de un archivo es ajeno: se revisa entero antes de sumarlo.
import { huella } from './avances.js';
import { sumarNotas } from './notas.js';

const clon = (x) => JSON.parse(JSON.stringify(x));
/** El texto del archivo. docs: poemas; avances: { [pid]: … }, solo los de esos poemas. */
export function hacerCopia(docs, avances, fecha) {
  const suyos = Object.fromEntries(docs.filter((d) => avances[d.pid]).map((d) => [d.pid, avances[d.pid]]));
  return JSON.stringify({ partitura: 1, fecha, poemas: docs, avances: suyos });
}

const PROSA = new Set(['t', 'titulo', 'autor', 'nombre', 'pre', 'post', 'cita', 'firma']); // lo escrito por alguien: la página lo muestra como texto
/** Copia profunda sin nada que pueda leerse como otra cosa que datos: fuera de lo escrito, sin comillas ni signos de marcado. */
function limpio(x, k, hondo = 0) {
  if (hondo > 24) return null; if (typeof x === 'string') return PROSA.has(k) ? x.slice(0, 4000) : x.replace(/["'<>&`]/g, '').slice(0, 4000);
  if (Array.isArray(x)) return x.map((y) => limpio(y, k, hondo + 1)); if (!x || typeof x !== 'object') return x;
  const o = {}; for (const [q, y] of Object.entries(x)) if (/^[\w.:,-]{1,80}$/.test(q) && !['__proto__', 'constructor', 'prototype'].includes(q)) o[q] = limpio(y, k === 'tra' ? 't' : q, hondo + 1); return o;
}
const lineaBien = (l) => l && typeof l.id === 'string' && (l.corte || (Array.isArray(l.va) && l.va.length && l.va.every((v) => Array.isArray(v) && v.length && v.every((w) => typeof w?.id === 'string' && typeof w.t === 'string')) && Number.isInteger(l.act) && !!l.va[l.act]));
const poemaBien = (d) => d && typeof d === 'object' && Array.isArray(d.lineas) && d.lineas.every(lineaBien) && d.lineas.some((l) => !l.corte);
const avancesBien = (x) => x && Array.isArray(x.lista) && Number.isInteger(x.sig) && Array.isArray(x.original?.lineas) && x.original.lineas.every(lineaBien) && x.lista.every((a) => typeof a?.id === 'string' && Number.isInteger(a.n) && poemaBien(a.doc));
/** Lee el texto de un archivo: { poemas, avances }, o null si no es una copia de Partitura. Lo que no se entiende queda afuera. */
export function leerCopia(tx) {
  let j; try { j = JSON.parse(tx); } catch { return null; } if (j?.partitura !== 1 || !Array.isArray(j.poemas)) return null;
  const q = limpio(j), poemas = q.poemas.filter(poemaBien), avances = Object.fromEntries(Object.entries(q.avances || {}).filter(([, x]) => avancesBien(x)));
  return poemas.length ? { poemas, avances } : null;
}
/**
 * Suma la copia al cuaderno sin reemplazar nada: un poema igual al que ya está no se repite; uno que cambió entra aparte, con otro nombre.
 * Las notas de un poema igual se suman al que ya está.
 * → { sumados: [id del cuaderno], iguales, distintos, notas }
 */
export function sumarCopia(cuaderno, libro, { poemas, avances }, nuevo, rotulo) {
  const r = { sumados: [], iguales: 0, distintos: 0, notas: 0 };
  for (const p of poemas) {
    const d = clon(p), ya = cuaderno.find((q) => (d.cid && q.id === d.cid) || (d.pid && q.doc.pid === d.pid)), era = d.pid, av = avances[era];
    if (ya && huella(ya.doc) === huella(d)) { r.iguales++; r.notas += sumarNotas(ya.doc, d.notas); if (av && !libro[ya.doc.pid]) libro[ya.doc.pid] = clon(av); continue; }
    if (ya) { r.distintos++; d.titulo = rotulo(d.titulo || ''); }
    d.cid = nuevo(); if (ya || !d.pid || libro[d.pid]) d.pid = nuevo(); delete d.muestra; if (av) libro[d.pid] = clon(av); else delete d.av;
    cuaderno.push({ id: d.cid, doc: d }); r.sumados.push(d.cid);
  }
  return r;
}
