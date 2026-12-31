// La trama: cómo se cruzan las líneas del poema. Módulo puro (sin DOM).
// Recibe el mismo contexto que grafo.js. Todo sale de las marcas de quien lee; nada de esto mide calidad.

import { $t } from './idioma.js';
import { paso } from './escala.js';
import { vinculos } from './grafo.js';

const palabrasDe = (c) => c.versos.flatMap((f, n) => f.ws.map((w) => ({ w: w.id, n })));

// ---------- línea de lectura ----------

/**
 * El hilo que sigue quien lee, de una isotopía a otra. Mientras la palabra siguiente comparte la isotopía, el hilo
 * no salta. Un salto está integrado si una relación marcada une una palabra de un tramo con una del otro.
 * → { tramos: [{ iso, ws }], saltos: [{ i, desde, hasta, rel: [relación] }], graf, sem }
 */
export function hilo(c) {
  const con = palabrasDe(c).map((q) => ({ ...q, isos: c.doc.iso[q.w] || [] })).filter((q) => q.isos.length), tramos = [];
  con.forEach((q, i) => {
    const t = tramos.at(-1);
    if (t && q.isos.includes(t.iso)) { t.ws.push(q.w); return; }
    tramos.push({ iso: q.isos.find((s) => con[i + 1]?.isos.includes(s)) || q.isos[0], ws: [q.w] });
  });
  const saltos = tramos.slice(1).map((b, i) => {
    const a = tramos[i], en = (t, w) => t.ws.includes(w);
    return { i, desde: a.ws.at(-1), hasta: b.ws[0], rel: (c.rel || c.doc.rel).filter((r) => (en(a, r.a) && en(b, r.b)) || (en(a, r.b) && en(b, r.a))) };
  });
  return { tramos, saltos, graf: saltos.length, sem: saltos.filter((s) => s.rel.length).length };
}

export const OPERACIONES = {
  alternancia: [$t('Alternancia'), $t('dos campos se turnan: cada uno se deja por el otro y vuelve')],
  recurrencia: [$t('Recurrencia'), $t('un campo desaparece al menos un verso y vuelve')],
  superposicion: [$t('Superposición'), $t('una palabra pertenece a dos campos a la vez')],
  contrapunto: [$t('Contrapunto'), $t('dos campos siguen su camino y en un punto se oponen')],
  reciproca: [$t('Transformación recíproca'), $t('cada campo cambia el sentido del otro')],
};

/** Qué operaciones de orquestación están presentes. → [{ tipo, isos: [id], ws: [palabras que lo muestran], cambia }] */
export function orquestacion(c) {
  const ps = palabrasDe(c), de = (w) => c.doc.iso[w] || [], out = [], hay = c.doc.isos.map((s) => s.id).filter((s) => ps.some((p) => de(p.w).includes(s)));
  const viva = new Set(ps.map((p) => p.w)), rel = (c.rel || c.doc.rel).filter((r) => viva.has(r.a) && viva.has(r.b));
  const signo = (qs) => { const v = qs.map((p) => ({ '+': 1, '-': -1, 0: 0 })[c.doc.val[p.w]]).filter((x) => x != null); return v.length ? Math.sign(v.reduce((a, b) => a + b, 0)) : null; };
  const dobles = ps.filter((p) => de(p.w).length > 1);
  if (dobles.length) out.push({ tipo: 'superposicion', isos: [...new Set(dobles.flatMap((p) => de(p.w)))], ws: dobles.map((p) => p.w) });
  for (const s of hay) {
    const q = ps.filter((p) => de(p.w).includes(s)), k = q.findIndex((p, i) => i && p.n - q[i - 1].n > 1);
    if (k < 1) continue;
    const a = signo(q.slice(0, k)), b = signo(q.slice(k));
    out.push({ tipo: 'recurrencia', isos: [s], ws: [q[k - 1].w, q[k].w], cambia: a == null || b == null ? null : a !== b });
  }
  hay.forEach((a, i) => hay.slice(i + 1).forEach((b) => {
    const solo = ps.filter((p) => de(p.w).includes(a) !== de(p.w).includes(b)).map((p) => ({ w: p.w, k: de(p.w).includes(a) ? a : b }));
    const turnos = solo.filter((q, j) => !j || solo[j - 1].k !== q.k);
    if (turnos.length > 3) out.push({ tipo: 'alternancia', isos: [a, b], ws: turnos.slice(0, 4).map((q) => q.w) });
    const va = (r, x, y) => de(r.a).includes(x) && de(r.b).includes(y), une = (r) => va(r, a, b) || va(r, b, a);
    const op = rel.find((r) => r.tipo === 'oposicion' && une(r)), propia = (x, y) => ps.some((p) => de(p.w).includes(x) && !de(p.w).includes(y));
    if (op && propia(a, b) && propia(b, a)) out.push({ tipo: 'contrapunto', isos: [a, b], ws: [op.a, op.b] });
    const tr = rel.filter((r) => r.tipo === 'transforma'), ida = tr.find((r) => va(r, a, b)), vuelta = tr.find((r) => va(r, b, a));
    if (ida && vuelta) out.push({ tipo: 'reciproca', isos: [a, b], ws: [ida.a, ida.b, vuelta.a, vuelta.b] });
  }));
  const orden = Object.keys(OPERACIONES);
  return out.sort((x, y) => orden.indexOf(x.tipo) - orden.indexOf(y.tipo));
}

/** Isotopías que ninguna relación une con otra: riqueza local sin arquitectura. */
export function sinCruce(c) {
  const viva = new Set(palabrasDe(c).map((p) => p.w)), de = (w) => c.doc.iso[w] || [], hay = c.doc.isos.filter((s) => [...viva].some((w) => de(w).includes(s.id)));
  if (hay.length < 2) return [];
  return hay.filter((s) => !(c.rel || c.doc.rel).some((r) => viva.has(r.a) && viva.has(r.b) && [[r.a, r.b], [r.b, r.a]].some(([x, y]) => de(x).includes(s.id) && de(y).some((k) => k !== s.id)))).map((s) => s.id);
}

// ---------- forma de un carril ----------

/** En estos, 0 es ausencia de inclinación; en los demás, un valor más. */
const CON_CERO = new Set(['valencia', 'foricidad', 'dinamica', 'escala', 'ambito', 'tension']);
const POR_GRADO = { energia: 10, relevancia: 1 };
const CUENTA = new Set(['metrica', 'energia', 'relevancia', 'pausas']);
const TEN = { sube: 1, igual: 0, baja: -1 };
const valor = (p, x) => (p === 'tension' ? TEN[x] : POR_GRADO[p] ? paso(x / POR_GRADO[p]) : x);
const vacio = (p, x) => x === '' || (CON_CERO.has(p) && valor(p, x) === 0);

/** Una letra por verso: la misma si el estado es el mismo; 0 si no hay nada; · si falta la marca. */
export function letras(p, est) {
  const vistos = [];
  return est.map((x) => {
    if (x == null) return '·';
    if (vacio(p, x)) return '0';
    const v = String(valor(p, x)); let i = vistos.indexOf(v); if (i < 0) i = vistos.push(v) - 1;
    return String.fromCharCode(97 + (i % 26)) + '′'.repeat(Math.floor(i / 26));
  });
}

/** Nombre de una sucesión de letras; '' si no tiene un dibujo reconocible o faltan marcas. */
export function nombreForma(ls) {
  if (ls.length < 2 || ls.includes('·')) return '';
  const v = [...new Set(ls)], s = ls.map((x) => String.fromCharCode(97 + v.indexOf(x))).join('');
  if (v.length === 1) return v[0] === '0' ? '' : 'igual siempre';
  if (v.length === ls.length) return ls.length > 2 ? 'siempre distinta' : 'cambia';
  if (s === 'aba') return 'regreso';
  if (/^(ab)+a?$/.test(s)) return 'alternada';
  if (ls.length > 3 && s === [...s].reverse().join('')) return 'envolvente';
  if (/^a+b$/.test(s)) return 'quiebre al final';
  if (/^a+b+$/.test(s)) return s.length % 2 === 0 && s.lastIndexOf('a') === s.length / 2 - 1 ? 'pareada' : 'un solo cambio';
  if (/^(aa)(bb)(cc)?(dd)?$/.test(s)) return 'pareada';
  if (s.at(-1) === 'a') return 'vuelve al comienzo';
  return '';
}

/** Qué le pasa al valor entre un verso y el siguiente; null si falta un dato. */
export function relacion(p, a, b) {
  if (a == null || b == null) return null;
  const x = valor(p, a), y = valor(p, b);
  if (x === y) return 'repetición';
  if (vacio(p, b)) return 'neutralización';
  if (vacio(p, a)) return 'aparición';
  if (CUENTA.has(p)) return +y > +x ? 'aumentación' : 'disminución';
  if (CON_CERO.has(p)) return 'inversión';
  const A = String(x).split(','), B = String(y).split(',');
  if (A.every((k) => B.includes(k))) return 'aumentación';
  if (B.every((k) => A.includes(k))) return 'disminución';
  return 'diversión';
}

/** La forma de cada carril, verso por verso y estrofa por estrofa. est: estados(c, carriles). */
export function formas(c, est) {
  const cortes = c.versos.map((f, i) => i && f.estrofa !== c.versos[i - 1].estrofa);
  return Object.entries(est).map(([p, e]) => {
    const ls = letras(p, e), estrofas = []; ls.forEach((x, i) => { if (!i || cortes[i]) estrofas.push([]); estrofas.at(-1).push(x); });
    return { p, ls, estrofas: estrofas.map((q) => ({ ls: q, n: nombreForma(q) })), n: nombreForma(ls), pasos: e.slice(1).map((x, i) => relacion(p, e[i], x)) };
  });
}

/** Carriles que dibujan la misma sucesión. Las que nunca cambian no cuentan, ni las que tienen huecos. */
export function gemelas(fs) {
  const g = new Map();
  for (const f of fs) { if (f.ls.includes('·') || new Set(f.ls).size < 2 || new Set(f.ls).size === f.ls.length) continue; const k = nivelado(f.ls); if (!g.has(k)) g.set(k, []); g.get(k).push(f.p); }
  return [...g].filter(([, ps]) => ps.length > 1).map(([k, ps]) => ({ forma: k, ps }));
}
const nivelado = (ls) => { const v = [...new Set(ls)]; return ls.map((x) => String.fromCharCode(97 + v.indexOf(x))).join(''); };

// ---------- esperas ----------

/**
 * Cada flecha hacia adelante es una espera; el destino la cierra, y ahí se cumple (c) o se desvía (d). Una palabra que anticipa sin flecha queda abierta.
 * Dos esperas pueden ir una tras otra, solaparse o contenerse. → { lista: [{ w, z, estado, versos }], consecutivas, paralelas, anidadas, viudas }
 */
export function esperas(c) {
  const ps = palabrasDe(c), pos = new Map(ps.map((p, i) => [p.w, i])), d = c.doc;
  const lz = (c.laz || d.lazos).filter((q) => q.c === 'fori' && pos.has(q.a) && pos.has(q.b)), va = lz.filter((q) => pos.get(q.b) > pos.get(q.a)), con = (xs) => new Set(xs.map((q) => q.a)), van = con(va), vuelven = con(lz.filter((q) => !va.includes(q)));
  const una = (w, z, k, id) => ({ id, w, z, estado: !z ? 'abierta' : k === 'c' ? 'cumplida' : k === 'd' ? 'desviada' : 'llega', versos: z ? ps[pos.get(z)].n - ps[pos.get(w)].n : null, i: pos.get(w), j: z ? pos.get(z) : Infinity });
  const lista = [...va.map((q) => una(q.a, q.b, q.esp, q.id)), ...ps.filter((p) => d.fori[p.w] === 'ad' && !van.has(p.w)).map((p) => una(p.w, null))].sort((a, b) => a.i - b.i);
  const n = { consecutivas: 0, paralelas: 0, anidadas: 0 };
  lista.forEach((a, k) => lista.slice(k + 1).forEach((b) => { n[b.i >= a.j ? 'consecutivas' : b.j < a.j ? 'anidadas' : 'paralelas']++; }));
  return { lista, ...n, viudas: ps.filter((p) => d.fori[p.w] === 'at' && !vuelven.has(p.w)).map((p) => p.w) };
}

// ---------- fluidez ----------

export const HEBRAS = [['frase', $t('la frase')], ['sentido', $t('el sentido')], ['sonido', $t('el sonido')], ['pagina', $t('la página')], ['relato', $t('el relato')]];

/**
 * Qué continúa y qué se corta entre un verso y el siguiente. true continúa, false se corta, null falta el dato.
 * No hay un número único: un verso puede fluir en el sonido y cortarse en el sentido, y ese desfase construye.
 */
export function fluidez(c) {
  const vs = vinculos(c), une = (tipos, a, b) => vs.some((v) => tipos.includes(v.tipo) && a.some((w) => v.ws.includes(w.id)) && b.some((w) => v.ws.includes(w.id)));
  const marcado = (ws) => ws.some((w) => c.doc.iso[w.id]?.length || (c.rel || c.doc.rel).some((r) => r.a === w.id || r.b === w.id));
  return c.versos.slice(0, -1).map((f, i) => {
    const g = c.versos[i + 1], a = f.hist?.m, b = g.hist?.m, s = une(['isos', 'relaciones', 'repeticion'], f.ws, g.ws);
    return {
      frase: c.frases.sigue.includes(i),
      sentido: s || (marcado(f.ws) && marcado(g.ws) ? false : null),
      sonido: une(['eco', 'rima'], f.ws, g.ws),
      pagina: f.estrofa === g.estrofa && f.ext === g.ext,
      relato: a == null || b == null ? null : b - a === 0 || b - a === 1,
    };
  });
}

// ---------- refuerzo y contraste ----------

/** Tres variables que aprietan (+) o aflojan (−): breve y largo, tensa y distiende, cortado y continuo. */
export function refuerzo(c) {
  return c.versos.map((f) => {
    const dentro = f.ws.slice(0, -1).filter((w) => /[.,;:?!…—–)]/.test(w.post || '')).length;
    const v = [['extension', { breve: 1, largo: -1 }[f.ext], f.ext], ['tension', { sube: 1, baja: -1 }[f.ten], { sube: 'tensa', baja: 'distiende' }[f.ten]], ['pausas', dentro ? 1 : -1, dentro ? 'cortado' : 'continuo']].filter((q) => q[1]);
    const t = f.ten === 'sube' || f.ten === 'baja' ? v.find((q) => q[0] === 'tension')[1] : null;
    return { vars: v.map(([p, s, n]) => ({ p, s, n })), refuerzan: t ? v.filter((q) => q[0] !== 'tension' && q[1] === t).map((q) => q[2]) : [], contrastan: t ? v.filter((q) => q[0] !== 'tension' && q[1] !== t).map((q) => q[2]) : [], ten: t };
  });
}

// ---------- recorrido emocional ----------

/** Cómo pasa la emoción de un verso al siguiente. ps: puntos del perfil, con y de -100 a 100. */
export function recorrido(ps, umbral = 15) {
  const m = new Map(); for (const p of ps) { if (!m.has(p.n)) m.set(p.n, []); m.get(p.n).push(p.y); }
  const v = [...m].map(([n, ys]) => ({ n, y: ys.reduce((a, b) => a + b, 0) / ys.length }));
  return v.slice(1).map((b, i) => { const a = v[i], d = Math.abs(b.y) - Math.abs(a.y); return { de: a.n, a: b.n, tipo: a.y * b.y < 0 ? 'contrastivo' : Math.abs(d) < umbral ? 'fluyente' : d > 0 ? 'ascendente' : 'descendente' }; });
}
