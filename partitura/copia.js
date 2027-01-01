// Copia de resguardo: los poemas viven en el navegador; un archivo los lleva a otro aparato o a otra persona. Módulo puro (sin DOM).
// Las lecturas van con sus marcas y, si entran, con la voz grabada, escrita en texto.
// Lo que llega de un archivo es ajeno: se revisa entero antes de sumarlo.
import { huella } from './avances.js';
import { sumarNotas } from './notas.js';
import { sumarHojas } from './hojas.js';

const clon = (x) => JSON.parse(JSON.stringify(x));
/** El texto del archivo. docs: poemas; avances y lecturas: { [pid]: … }, solo los de esos poemas; voces: { [id de la lectura]: { tipo, b, env, hz } }. */
export function hacerCopia(docs, avances, fecha, lecturas = {}, voces = {}) {
  const suyos = (o) => Object.fromEntries(docs.filter((d) => o[d.pid]).map((d) => [d.pid, o[d.pid]])), ls = suyos(lecturas), con = (k, o) => (Object.keys(o).length ? { [k]: o } : {});
  return JSON.stringify({ partitura: 1, fecha, poemas: docs, avances: suyos(avances), ...con('lecturas', ls), ...con('voces', voces) });
}

const PROSA = new Set(['t', 'titulo', 'autor', 'nombre', 'pre', 'post', 'cita', 'firma', 'x', 'av']); // lo escrito por alguien: la página lo muestra como texto
/** Copia profunda sin nada que pueda leerse como otra cosa que datos: fuera de lo escrito, sin comillas ni signos de marcado. */
function limpio(x, k, hondo = 0) {
  if (hondo > 24) return null; if (typeof x === 'string') return PROSA.has(k) ? x.slice(0, 4000) : x.replace(/["'<>&`]/g, '').slice(0, 4000);
  if (Array.isArray(x)) return x.map((y) => limpio(y, k, hondo + 1)); if (!x || typeof x !== 'object') return x;
  const o = {}; for (const [q, y] of Object.entries(x)) if (/^[\w.:,-]{1,80}$/.test(q) && !['__proto__', 'constructor', 'prototype'].includes(q)) o[q] = limpio(y, k === 'tra' ? 't' : q, hondo + 1); return o;
}
const lineaBien = (l) => l && typeof l.id === 'string' && (l.corte || (Array.isArray(l.va) && l.va.length && l.va.every((v) => Array.isArray(v) && v.length && v.every((w) => typeof w?.id === 'string' && typeof w.t === 'string')) && Number.isInteger(l.act) && !!l.va[l.act]));
const poemaBien = (d) => d && typeof d === 'object' && Array.isArray(d.lineas) && d.lineas.every(lineaBien) && d.lineas.some((l) => !l.corte);
const avancesBien = (x) => x && Array.isArray(x.lista) && Number.isInteger(x.sig) && Array.isArray(x.original?.lineas) && x.original.lineas.every(lineaBien) && x.lista.every((a) => typeof a?.id === 'string' && Number.isInteger(a.n) && poemaBien(a.doc));
const numeros = (a) => (Array.isArray(a) && a.every((n) => n == null || typeof n === 'number') ? a : null), num = (n) => n == null || typeof n === 'number', de = (o, f) => Object.fromEntries(Object.entries(o || {}).flatMap(([k, x]) => { const y = f(x); return y ? [[k, y]] : []; }));
const LENTE = new Set(['tension', 'intensidad', 'relevancia', 'animo']);
const lecturaBien = (l) => l && typeof l.id === 'string' && LENTE.has(l.capa) && [l.fecha, l.dur].every(num) && Array.isArray(l.marcas) && l.marcas.every((m) => typeof m?.w === 'string' && [m.d, m.g, m.t].every(num)) && Array.isArray(l.versos) && l.versos.length > 0
  && l.versos.every((v) => v && (v.corte || (typeof v.id === 'string' && [v.sang, v.sil].every(num) && !!numeros(v.pal) && Array.isArray(v.ws) && v.ws.length && v.ws.every((w) => typeof w?.id === 'string' && typeof w.x === 'string'))));
const vozBien = (v) => (v && typeof v.b === 'string' && /^audio\/[\w.+-]+(; ?codecs=[\w.,+-]+)?$/.test(v.tipo) ? { tipo: v.tipo, b: v.b, env: numeros(v.env), hz: numeros(v.hz) } : null);
/** Lee el texto de un archivo: { poemas, avances, lecturas, voces }, o null si no es una copia de Partitura. Lo que no se entiende queda afuera. */
export function leerCopia(tx) {
  let j; try { j = JSON.parse(tx); } catch { return null; } if (j?.partitura !== 1 || !Array.isArray(j.poemas)) return null;
  const { voces, ...resto } = j, q = limpio(resto), poemas = q.poemas.filter(poemaBien), avances = Object.fromEntries(Object.entries(q.avances || {}).filter(([, x]) => avancesBien(x)));
  return poemas.length ? { poemas, avances, lecturas: de(q.lecturas, (ls) => Array.isArray(ls) && ls.filter(lecturaBien)), voces: de(voces, vozBien) } : null;
}
/**
 * Suma la copia al cuaderno sin reemplazar nada: un poema igual al que ya está no se repite; uno que cambió entra aparte, con otro nombre.
 * Las notas de un poema igual se suman al que ya está; de las hojas, solo las partes que faltaban.
 * Las lecturas que faltan se suman a las que hay.
 * → { sumados: [id del cuaderno], iguales, distintos, notas, hojas, lecturas, voces: [[id en la copia, id acá]] }
 */
export function sumarCopia(cuaderno, libro, { poemas, avances, lecturas: suyas = {} }, nuevo, rotulo, lecturas = {}) {
  const r = { sumados: [], iguales: 0, distintos: 0, notas: 0, hojas: 0, lecturas: 0, voces: [] };
  const leidas = (era, pid) => {
    if (!suyas[era]?.length) return; const ls = lecturas[pid] || [], hay = new Set(Object.values(lecturas).flat().map((l) => l.id));
    for (const l of suyas[era]) { const ya = ls.some((x) => x.id === l.id), q = clon(l); if (!ya) { if (hay.has(q.id)) q.id = nuevo(); ls.push(q); r.lecturas++; } if (l.voz) r.voces.push([l.id, q.id]); }
    lecturas[pid] = ls.sort((a, b) => a.fecha - b.fecha);
  };
  for (const p of poemas) {
    const d = clon(p), ya = cuaderno.find((q) => (d.cid && q.id === d.cid) || (d.pid && q.doc.pid === d.pid)), era = d.pid, av = avances[era];
    if (ya && huella(ya.doc) === huella(d)) { r.iguales++; r.notas += sumarNotas(ya.doc, d.notas); r.hojas += sumarHojas(ya.doc, d.hojas); if (av && !libro[ya.doc.pid]) libro[ya.doc.pid] = clon(av); leidas(era, ya.doc.pid); continue; }
    if (ya) { r.distintos++; d.titulo = rotulo(d.titulo || ''); }
    d.cid = nuevo(); if (ya || !d.pid || libro[d.pid]) d.pid = nuevo(); delete d.muestra; if (av) libro[d.pid] = clon(av); else delete d.av; leidas(era, d.pid);
    cuaderno.push({ id: d.cid, doc: d }); r.sumados.push(d.cid);
  }
  return r;
}
