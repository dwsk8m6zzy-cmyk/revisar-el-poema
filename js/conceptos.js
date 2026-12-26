// Concepto (docs/DISENO.md, «Concepto»). Módulo puro.
// Cada anotación conceptual nombra un recurso sobre unas palabras:
//   { id, at, kind: 'titulillo' | 'recuadro' | 'conexion' | 'nota', concepto?, texto?, ws, ws2? }
// - titulillo: el nombre del concepto, chico, sobre las palabras;
// - recuadro: un marco alrededor de las palabras, con el nombre en el borde;
// - conexion: una línea entre dos grupos de palabras (ws y ws2), con el nombre en el medio;
// - nota: un número volado después de las palabras y el texto debajo del poema.
// Se enganchan a identificadores de palabra, como todas las marcas.

import { text, uid, CLASES_CONCEPTO, limpiarNotas } from './model.js';

export const CLASES = CLASES_CONCEPTO;

// menú de conceptos: el nombre de cada uno en los dos idiomas
export const CONCEPTOS = {
  anafora: { es: 'anáfora', en: 'anaphora' },
  isotopia: { es: 'isotopía', en: 'isotopy' },
  encabalgamiento: { es: 'encabalgamiento', en: 'enjambment' },
  foricidad: { es: 'foricidad', en: 'phoricity' },
  condensacion: { es: 'condensación', en: 'condensation' },
  imagen: { es: 'imagen', en: 'image' },
  sinestesia: { es: 'sinestesia', en: 'synaesthesia' },
  contraste: { es: 'contraste', en: 'contrast' },
};

/** Nombre a la vista: el del menú, o el que escribió la persona tal cual. */
export const nombreConcepto = (c, lang = 'es') => (c ? CONCEPTOS[c]?.[lang] || CONCEPTOS[c]?.es || c : '');

const limpio = (s, max = 120) => (typeof s === 'string' ? s.trim().replace(/\s+/g, ' ').slice(0, max) : '');

/**
 * Agrega una anotación conceptual. Devuelve la anotación, o null si no alcanza:
 * sin palabras, una conexión sin su segunda parte, una nota sin texto o un
 * titulillo o recuadro sin nombre.
 */
export function agregarConcepto(doc, { kind, concepto, texto, ws, ws2 }) {
  if (!CLASES.includes(kind)) return null;
  const vivas = (xs) => [...new Set(xs || [])].filter((w) => doc.words[w]);
  const a = vivas(ws);
  if (!a.length) return null;
  const c = limpio(concepto), tx = limpio(texto, 1000);
  const n = { id: uid('c'), at: Date.now(), kind, ws: a };
  if (kind === 'conexion') {
    const b = vivas(ws2).filter((w) => !a.includes(w));
    if (!b.length) return null;
    n.ws2 = b;
  }
  if (kind === 'nota') { if (!tx) return null; n.texto = tx; }
  else if (!c) return null;
  if (c) n.concepto = c;
  if (!doc.notes) doc.notes = [];
  doc.notes.push(n);
  return n;
}

/** Cambia el nombre (o el texto de una nota). Un nombre vacío no se acepta. */
export function renombrarConcepto(doc, id, valor) {
  const n = (doc.notes || []).find((x) => x.id === id);
  const v = limpio(valor, n?.kind === 'nota' ? 1000 : 120);
  if (!n || !v) return false;
  if (n.kind === 'nota') { if (n.texto === v) return false; n.texto = v; }
  else { if (n.concepto === v) return false; n.concepto = v; }
  return true;
}

export { limpiarNotas };

// verso de cada palabra (el título es el verso 0) y su orden de lectura
function lugares(doc) {
  const where = new Map();
  if (doc.tit?.ws?.length) for (const w of doc.tit.ws) where.set(w, 0);
  let n = 0;
  for (const l of doc.cur) {
    if (l.gap || l.slot) continue;
    n++;
    for (const w of l.ws) where.set(w, n);
  }
  const orden = new Map([...where.keys()].map((w, i) => [w, i]));
  return { where, orden };
}

const versos = (vs) => {
  const u = [...new Set(vs)].sort((a, b) => a - b);
  if (!u.length) return '';
  return u.length === 1 ? `v${u[0]}` : u.every((v, i) => !i || v === u[i - 1] + 1) ? `v${u[0]}–v${u.at(-1)}` : u.map((v) => 'v' + v).join(', ');
};

/** Notas en el orden del poema, numeradas desde 1: el número es el que se ve volado. */
export function numerarNotas(doc) {
  const { orden } = lugares(doc);
  const pos = (n) => Math.max(...n.ws.map((w) => orden.get(w) ?? -1));
  return (doc.notes || []).filter((n) => n.kind === 'nota' && n.ws.some((w) => orden.has(w)))
    .sort((a, b) => pos(a) - pos(b)).map((n, i) => ({ n: i + 1, id: n.id, nota: n, ultima: n.ws.filter((w) => orden.has(w)).sort((a, b) => orden.get(a) - orden.get(b)).at(-1) }));
}

/**
 * Renglones del Registro para Concepto: «v1–v2 recuadro (encabalgamiento): «…»».
 * La conexión dice sus dos extremos; la nota, su número y su texto.
 */
export function conceptosRegister(doc, lang = 'es') {
  const { where, orden } = lugares(doc);
  const en = (ws) => ws.filter((w) => where.has(w)).sort((a, b) => orden.get(a) - orden.get(b));
  const cita = (ws) => ws.map((w) => '«' + text(doc, w) + '»').join(' ');
  const num = new Map(numerarNotas(doc).map((x) => [x.id, x.n]));
  const CL = { es: { titulillo: 'titulillo', recuadro: 'recuadro', conexion: 'conexión', nota: 'nota' }, en: { titulillo: 'heading', recuadro: 'box', conexion: 'connection', nota: 'note' } }[lang] || {};
  const out = [];
  for (const n of doc.notes || []) {
    const a = en(n.ws);
    if (!a.length) continue;
    const nombre = nombreConcepto(n.concepto, lang);
    const v0 = where.get(a[0]);
    let s;
    if (n.kind === 'conexion') {
      const b = en(n.ws2 || []);
      if (!b.length) continue;
      s = `${versos(a.map((w) => where.get(w)))} ${CL.conexion} (${nombre}) ${versos(b.map((w) => where.get(w)))}: ${cita(a)} — ${cita(b)}`;
    } else if (n.kind === 'nota') {
      s = `${versos(a.map((w) => where.get(w)))} ${CL.nota} ${num.get(n.id)}${nombre ? ` (${nombre})` : ''}: ${cita(a)}. ${n.texto}`;
    } else {
      s = `${versos(a.map((w) => where.get(w)))} ${CL[n.kind]} (${nombre}): ${cita(a)}`;
    }
    out.push({ v: v0, id: n.id, text: s, ws: [...a, ...en(n.ws2 || [])] });
  }
  return out.sort((x, y) => x.v - y.v);
}

/** Cuántas veces se usó cada concepto en el poema (para ordenar el menú, como las etiquetas). */
export function conceptosUsados(doc) {
  const n = {};
  for (const x of doc.notes || []) if (x.concepto) n[x.concepto] = (n[x.concepto] || 0) + 1;
  return n;
}

// ---------- el menú de conceptos: orden propio, quitar y agregar ----------

/** Busca un concepto del Kit por su nombre escrito (sin mayúsculas ni tildes). */
export function conceptoPorNombre(nombre) {
  const llano = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const n = llano(nombre);
  return Object.keys(CONCEPTOS).find((c) => c === n || llano(CONCEPTOS[c].es) === n || llano(CONCEPTOS[c].en) === n) || null;
}

/**
 * La lista del menú, en el orden de la persona: primero `orden` (lo que acomodó), después lo
 * que no acomodó, lo más usado primero. Sin los del Kit que quitó (`quitados`).
 * `m` = { orden, quitados, propios, uso }.
 */
export function listaConceptos(m = {}) {
  const quitados = new Set(m.quitados || []);
  const todos = [...Object.keys(CONCEPTOS).filter((c) => !quitados.has(c)), ...(m.propios || []).filter((c) => !CONCEPTOS[c])];
  const hay = new Set(todos);
  const primero = [...new Set((m.orden || []).filter((c) => hay.has(c)))];
  const ya = new Set(primero);
  const uso = m.uso || {};
  const resto = todos.filter((c) => !ya.has(c)).sort((a, b) => (uso[b] || 0) - (uso[a] || 0));
  return [...primero, ...resto];
}

/** Mueve un concepto al lugar `a` de la lista que se ve; devuelve el orden nuevo (toda la lista). */
export function moverConcepto(lista, id, a) {
  const l = lista.filter((c) => c !== id);
  if (l.length === lista.length) return [...lista];
  l.splice(Math.max(0, Math.min(a, l.length)), 0, id);
  return l;
}

/** Quita un concepto del menú: los del Kit quedan ocultos (se recuperan escribiéndolos); los propios se borran. */
export function quitarConcepto(m, id) {
  const r = { orden: (m.orden || []).filter((c) => c !== id), quitados: [...(m.quitados || [])], propios: [...(m.propios || [])] };
  if (CONCEPTOS[id]) { if (!r.quitados.includes(id)) r.quitados.push(id); } else r.propios = r.propios.filter((c) => c !== id);
  return r;
}

/**
 * Agrega un concepto escrito: si es uno del Kit (quitado o no), vuelve con su nombre de siempre;
 * si no, queda como propio. Va primero en el menú. Devuelve { m, id } (id null si estaba vacío).
 */
export function agregarAlMenu(m, nombre, lista = listaConceptos(m)) {
  const v = String(nombre || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  if (!v) return { m, id: null };
  const kit = conceptoPorNombre(v);
  const id = kit || v;
  const r = { ...m, quitados: (m.quitados || []).filter((c) => c !== id), propios: [...(m.propios || [])] };
  if (!kit && !r.propios.includes(id)) r.propios.push(id);
  r.orden = [id, ...lista.filter((c) => c !== id)];
  return { m: r, id };
}

// ---------- geometría del recuadro ----------

/**
 * Un recuadro que abarca palabras de varios renglones como una sola figura, sin divisiones
 * adentro y sin cruzar las palabras que quedan afuera. Recibe un rectángulo por renglón
 * { l, r, t, b } (ya con su margen), de arriba hacia abajo, y devuelve una o más figuras:
 * los renglones seguidos (separados por menos de `salto`) van juntos; entre dos renglones,
 * cada borde cambia de ancho en el blanco que hay entre ellos: hacia afuera apenas termina
 * el renglón de arriba, hacia adentro justo antes del de abajo. Así una diagonal queda como
 * una escalera con un paso abierto entre los versos.
 * Devuelve [{ d, l, t, puntos }], con `d` el camino SVG (esquinas apenas redondeadas).
 */
export function contornoEscalera(filas, { salto = Infinity, radio = 3 } = {}) {
  const fs = [...filas].sort((a, b) => a.t - b.t);
  const cadenas = [];
  for (const f of fs) {
    const c = cadenas.at(-1);
    if (c && f.t - c.at(-1).b < salto) c.push(f); else cadenas.push([f]);
  }
  return cadenas.map((c) => {
    const pts = [[c[0].l, c[0].t], [c[0].r, c[0].t]];
    const pasos = (i) => {
      const a = c[i], b = c[i + 1];
      let ya = a.b, yb = b.t;
      if (yb - ya < 2) ya = yb = (a.b + b.t) / 2; // renglones que se tocan: un solo cambio
      return { ya, yb };
    };
    for (let i = 0; i < c.length - 1; i++) {
      const { ya, yb } = pasos(i);
      const y = c[i + 1].r >= c[i].r ? ya : yb;
      pts.push([c[i].r, y], [c[i + 1].r, y]);
    }
    const u = c.at(-1);
    pts.push([u.r, u.b], [u.l, u.b]);
    for (let i = c.length - 2; i >= 0; i--) {
      const { ya, yb } = pasos(i);
      const y = c[i + 1].l <= c[i].l ? ya : yb;
      pts.push([c[i + 1].l, y], [c[i].l, y]);
    }
    const puntos = limpiarPuntos(pts);
    return { d: caminoRedondeado(puntos, radio), l: c[0].l, t: c[0].t, puntos };
  });
}

/** Sin puntos repetidos ni intermedios en una misma recta. */
function limpiarPuntos(pts) {
  const igual = (p, q) => Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01;
  let ps = pts.filter((p, i) => !igual(p, pts[(i + 1) % pts.length]));
  let cambio = true;
  while (cambio && ps.length > 3) {
    cambio = false;
    for (let i = 0; i < ps.length; i++) {
      const a = ps[(i + ps.length - 1) % ps.length], b = ps[i], c = ps[(i + 1) % ps.length];
      const recta = (Math.abs(a[0] - b[0]) < 0.01 && Math.abs(b[0] - c[0]) < 0.01) || (Math.abs(a[1] - b[1]) < 0.01 && Math.abs(b[1] - c[1]) < 0.01);
      if (recta || igual(a, b)) { ps.splice(i, 1); cambio = true; break; }
    }
  }
  return ps;
}

const r1 = (n) => Math.round(n * 10) / 10;

function caminoRedondeado(ps, radio) {
  const n = ps.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ps[(i + n - 1) % n], b = ps[i], c = ps[(i + 1) % n];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(radio, la / 2, lc / 2);
    const p = [b[0] + ((a[0] - b[0]) * k) / (la || 1), b[1] + ((a[1] - b[1]) * k) / (la || 1)];
    const q = [b[0] + ((c[0] - b[0]) * k) / (lc || 1), b[1] + ((c[1] - b[1]) * k) / (lc || 1)];
    d += `${i ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}Q${r1(b[0])} ${r1(b[1])} ${r1(q[0])} ${r1(q[1])}`;
  }
  return d + 'Z';
}

/** Hasta cuántos niveles se anidan los recuadros que comparten palabras (más se leen mal). */
export const NIVELES = 3;

/**
 * Recuadros que comparten palabras, como paréntesis anidados: el que está adentro, nivel 0; el que
 * lo contiene o lo cruza, uno más (hasta NIVELES − 1). Y, en cada palabra, los bordes que empiezan
 * (izq) o terminan (der) en ella, del más de adentro al más de afuera: cada uno, un poco más afuera,
 * para que no se pisen. Solo con las palabras, sin medir la pantalla.
 * @returns {{ nivel: Map<string, number>, izq: Map<string, string[]>, der: Map<string, string[]> }}
 */
export function nivelesRecuadros(doc) {
  const { orden } = lugares(doc);
  const recs = (doc.notes || []).map((n) => ({ n, ws: n.kind === 'recuadro' ? n.ws.filter((w) => orden.has(w)) : [] }))
    .filter((x) => x.ws.length)
    .sort((a, b) => a.ws.length - b.ws.length || (a.n.at || 0) - (b.n.at || 0));
  const nivel = new Map(), puestos = [];
  for (const x of recs) {
    const s = new Set(x.ws);
    const k = Math.min(NIVELES - 1, Math.max(-1, ...puestos.filter((p) => p.ws.some((w) => s.has(w))).map((p) => nivel.get(p.n.id))) + 1);
    nivel.set(x.n.id, k);
    puestos.push(x);
  }
  const izq = new Map(), der = new Map();
  const poner = (m, w, id) => { if (!m.has(w)) m.set(w, []); m.get(w).push(id); };
  for (const x of recs) {
    const ord = [...x.ws].sort((a, b) => orden.get(a) - orden.get(b));
    poner(izq, ord[0], x.n.id);
    poner(der, ord.at(-1), x.n.id);
  }
  for (const m of [izq, der]) for (const ids of m.values()) ids.sort((a, b) => nivel.get(a) - nivel.get(b));
  return { nivel, izq, der };
}
