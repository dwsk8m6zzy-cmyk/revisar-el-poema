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
