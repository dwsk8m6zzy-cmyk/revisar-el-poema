// Modelo de datos de «Revisar el poema».
// El texto y las anotaciones van separados (standoff). Cada palabra tiene un
// identificador propio: las marcas se enganchan a la palabra, no a su posición,
// y viajan con ella cuando se mueve.
//
// doc = {
//   v, id, title, author, created, updated,
//   words: { [wid]: { t } },          registro de palabras
//   orig:  Line[],                    el poema como llegó (no se toca)
//   cur:   Line[],                    la versión trabajada
//   tray:  Unit[],                    unidades en espera (sacadas del poema)
//   elab:  Elab[],                    segmentos en elaboración (unidades de trabajo)
//   elabLog: [{ id, from, sessions }] segmentos ya reintegrados
//   marks, strokes, notes, stamps, schemas: anotaciones
//   items: { [annotationId]: { kind:'tarea'|'valoracion', state } }
//   legend, relations: copia de las leyendas usadas (viajan con el documento)
// }
// Line = { id, ws: wid[], ind: número de sangría }
//      | { id, gap: true }                 blanco entre estrofas
//      | { id, slot: elabId, ws: [] }      marca «en elaboración» en el lugar del segmento
// Unit = { id, kind: 'palabra'|'fragmento'|'verso'|'bloque', lines: Line[], from: {a,b}|null }
// Elab = { id, from: {a,b}|null, variant, slot: lineId|null, source: lineId[], doc, sessions, created }

import { migrateStroke } from './heads.js';
import { tipoValido, TIPO_INICIAL } from './biblioteca.js';
import { limpiar as limpiarMateriales } from './materiales.js';

export const FORMAT = 2;

export const isVerse = (l) => !l.gap && !l.slot;

let seq = 0;
export function uid(prefix = '') {
  seq = (seq + 1) % 1679616;
  return prefix + Date.now().toString(36).slice(-5) + seq.toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 5);
}

export const clone = (x) => (typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x)));

/** Divide un texto en versos y palabras. Las palabras conservan su puntuación («mucho,»). */
export function parse(text) {
  const src = String(text ?? '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ');
  const words = {};
  const lines = [];
  let lastGap = true; // no empezar con blanco
  for (const raw of src.split('\n')) {
    if (!raw.trim()) {
      if (!lastGap) { lines.push({ id: uid('l'), gap: true }); lastGap = true; }
      continue;
    }
    const lead = raw.match(/^[ \t]*/)[0];
    const ind = Math.min(8, Math.round(lead.replace(/\t/g, '    ').length / 4));
    const ws = raw.trim().split(/\s+/).map((t) => {
      const id = uid('w');
      words[id] = { t };
      return id;
    });
    lines.push({ id: uid('l'), ws, ind });
    lastGap = false;
  }
  while (lines.length && lines[lines.length - 1].gap) lines.pop();
  return { words, lines };
}

export function createDoc(text, meta = {}) {
  const { words, lines } = parse(text);
  const now = new Date().toISOString();
  const doc = {
    v: FORMAT,
    id: meta.id || uid('d'),
    title: meta.title || firstLine(words, lines),
    author: meta.author || '',
    tipo: tipoValido(meta.tipo) || TIPO_INICIAL, // visitante, alumno, mentor o autor (js/biblioteca.js)
    origen: meta.origen || 'pegado',
    created: now,
    updated: now,
    words,
    orig: lines,
    cur: clone(lines),
    tray: [],
    elab: [],
    elabLog: [],
    marks: [],
    strokes: [],
    notes: [],
    stamps: [],
    schemas: [],
    trayectoria: [],
    items: {},
    legend: null,
    relations: null,
  };
  // lo que el alumno deja con el poema: nota de intención, micro ensayo, diario (js/materiales.js)
  const mat = limpiarMateriales(meta.materiales);
  if (mat) doc.materiales = mat;
  // la entrega del sitio de donde vino (js/biblioteca.js entregaValida): para enviar la devolución
  if (typeof meta.entregaSitio === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(meta.entregaSitio)) doc.entregaSitio = meta.entregaSitio;
  setTitle(doc, doc.title);
  return doc;
}

/**
 * El título es el verso 0: sus palabras tienen identidad propia, como las de cualquier verso,
 * para que el lápiz, las marcas y el Registro las traten igual (doc.tit = { id, ws, ind }).
 * Al reescribirlo se conservan, en orden, las palabras que no cambian, y con ellas sus marcas.
 */
export function setTitle(doc, value) {
  const v = String(value ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const old = doc.tit?.ws || [];
  const toks = v ? v.split(' ') : [];
  // subsecuencia común más larga entre lo que había y lo nuevo
  const n = old.length, m = toks.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = doc.words[old[i]]?.t === toks[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ws = [];
  for (let i = 0, j = 0; j < m;) {
    if (i < n && doc.words[old[i]]?.t === toks[j]) { ws.push(old[i]); i++; j++; }
    else if (i < n && L[i + 1][j] >= L[i][j + 1]) i++;
    else { const id = uid('w'); doc.words[id] = { t: toks[j] }; ws.push(id); j++; }
  }
  doc.tit = { id: doc.tit?.id || uid('l'), ws, ind: 0 };
  doc.title = v;
  return doc;
}

/** Los versos con el título adelante (verso 0), si tiene palabras. */
export const withTitle = (doc) => (doc.tit?.ws?.length ? [doc.tit, ...doc.cur] : doc.cur);

function firstLine(words, lines) {
  const l = lines.find((x) => !x.gap);
  return l ? l.ws.map((w) => words[w].t).join(' ').replace(/[,;:.]+$/, '') : '';
}

/** Comprueba y completa un documento leído de disco o de otra versión. */
export function normalize(doc) {
  if (!doc || typeof doc !== 'object') throw new Error('No es un documento de revisión');
  if (doc.v > FORMAT) throw new Error('El documento es de una versión más nueva de la aplicación');
  const d = { ...doc };
  for (const k of ['marks', 'strokes', 'notes', 'stamps', 'schemas', 'tray', 'elab', 'elabLog']) if (!Array.isArray(d[k])) d[k] = [];
  // formato 1: la espera guardaba identificadores de palabra sueltos
  d.tray = d.tray.map((u) => (typeof u === 'string' ? { id: uid('u'), kind: 'palabra', lines: [{ id: uid('l'), ws: [u], ind: 0 }], from: null } : u));
  d.elab = d.elab.map((e) => ({ ...e, doc: normalize(e.doc) }));
  // trazos del lápiz con el formato anterior de puntas (un signo, tema y relevancia aparte)
  d.strokes = d.strokes.map(migrateStroke);
  // trayectoria de la revisión: instantáneas del Registro por sesión (js/trayectoria.js)
  if (!Array.isArray(d.trayectoria)) d.trayectoria = [];
  d.tipo = tipoValido(d.tipo) || TIPO_INICIAL;
  if (!d.items || typeof d.items !== 'object') d.items = {};
  if ('materiales' in d) { const mat = limpiarMateriales(d.materiales); if (mat) d.materiales = mat; else delete d.materiales; }
  // lo que el mentor corrigió en la vista previa de la devolución (js/devolucion.js)
  if ('entregaSitio' in d && !(typeof d.entregaSitio === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(d.entregaSitio))) delete d.entregaSitio;
  if ('entrega' in d) { const e = limpiarEntrega(d.entrega); if (e) d.entrega = e; else delete d.entrega; }
  // esquemas del Cuaderno (js/esquema.js)
  d.schemas = limpiarEsquemas(d.schemas);
  // Concepto: titulillos, recuadros, conexiones y notas (js/conceptos.js)
  d.notes = limpiarNotas(d.notes);
  // Blanco: palabras fuera de la vista, sin borrarlas (js/capas.js)
  if ('blancos' in d) { d.blancos = Array.isArray(d.blancos) ? [...new Set(d.blancos.filter((w) => typeof w === 'string' && d.words?.[w]))] : []; if (!d.blancos.length) delete d.blancos; }
  // Lista para el alumno (js/lista.js)
  if ('lista' in d) { const l = limpiarLista(d.lista); if (l.length) d.lista = l; else delete d.lista; }
  // operadores confirmados y fundamentos de cada verso (js/fundamentos.js)
  if ('fundamentos' in d) { const f = limpiarFundamentos(d.fundamentos); if (f) d.fundamentos = f; else delete d.fundamentos; }
  if (!d.words || !Array.isArray(d.orig) || !Array.isArray(d.cur)) throw new Error('Faltan el texto o los versos');
  // el título como verso 0, con palabras propias (documentos anteriores: se arma de su texto)
  const titText = (x) => (x.tit?.ws || []).map((w) => x.words[w]?.t ?? '').join(' ');
  if (!d.tit || !Array.isArray(d.tit.ws) || titText(d) !== String(d.title ?? '').replace(/\s+/g, ' ').trim()) {
    d.words = { ...d.words };
    setTitle(d, d.title || '');
  }
  d.v = FORMAT;
  return d;
}

/** Operadores que se eligen del menú de fundamentos (js/fundamentos.js). */
export const OPS_FUNDAMENTO = ['supresion', 'adicion', 'sustitucion', 'permutacion', 'negacion', 'corte', 'union', 'traslado', 'expansion', 'condensacion', 'integracion'];

/** Limpia doc.fundamentos al abrir un documento guardado: operadores conocidos, etiquetas y texto. */
export function limpiarFundamentos(F) {
  if (!F || typeof F !== 'object' || Array.isArray(F)) return null;
  const out = {};
  for (const [k, f] of Object.entries(F)) {
    if (!f || typeof f !== 'object') continue;
    const x = {};
    if (Array.isArray(f.ops)) x.ops = f.ops.filter((o) => OPS_FUNDAMENTO.includes(o));
    if (Array.isArray(f.etiquetas)) { const e = f.etiquetas.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.slice(0, 60)); if (e.length) x.etiquetas = e; }
    if (typeof f.texto === 'string' && f.texto.trim()) x.texto = f.texto.slice(0, 2000);
    if (Object.keys(x).length) out[k] = x;
  }
  return Object.keys(out).length ? out : null;
}

/** Clases de anotación de Concepto (js/conceptos.js). */
export const CLASES_CONCEPTO = ['titulillo', 'recuadro', 'conexion', 'nota'];
const limpioCorto = (s, max = 120) => (typeof s === 'string' ? s.trim().replace(/\s+/g, ' ').slice(0, max) : '');

/** Limpia doc.notes (Concepto) al abrir un documento guardado: quita lo que no se puede dibujar. */
export function limpiarNotas(N) {
  if (!Array.isArray(N)) return [];
  const ids = (xs) => (Array.isArray(xs) ? xs.filter((w) => typeof w === 'string') : []);
  return N.filter((n) => n && CLASES_CONCEPTO.includes(n.kind)).map((n) => {
    const o = { id: typeof n.id === 'string' ? n.id : uid('c'), at: +n.at || 0, kind: n.kind, ws: ids(n.ws) };
    if (limpioCorto(n.concepto)) o.concepto = limpioCorto(n.concepto);
    if (limpioCorto(n.texto, 1000)) o.texto = limpioCorto(n.texto, 1000);
    if (n.kind === 'conexion') o.ws2 = ids(n.ws2);
    return o;
  }).filter((n) => n.ws.length && (n.kind !== 'conexion' || n.ws2.length) && (n.kind === 'nota' ? n.texto : n.concepto));
}

/** Limpia doc.schemas al abrir un documento guardado. */
export function limpiarEsquemas(S) {
  if (!Array.isArray(S)) return [];
  return S.filter((e) => e && Array.isArray(e.nodos)).map((e) => {
    const nodos = e.nodos.filter((n) => n && typeof n.id === 'string').map((n) => ({ id: n.id, nivel: Math.max(0, Math.floor(+n.nivel || 0)), t: String(n.t ?? '').slice(0, 200), ws: Array.isArray(n.ws) ? n.ws.filter((w) => typeof w === 'string') : [] }));
    // ningún salto de más de un nivel
    nodos.forEach((n, i) => { n.nivel = i === 0 ? 0 : Math.min(n.nivel, nodos[i - 1].nivel + 1); });
    return { id: typeof e.id === 'string' ? e.id : uid('e'), nombre: String(e.nombre ?? '').slice(0, 120), vista: ['arbol', 'llaves', 'cadena'].includes(e.vista) ? e.vista : 'arbol', estricto: !!e.estricto, nodos: nodos.length ? nodos : [{ id: uid('n'), nivel: 0, t: '', ws: [] }] };
  });
}

/** Limpia doc.lista (js/lista.js) al abrir un documento guardado. */
export function limpiarLista(L) {
  if (!Array.isArray(L)) return [];
  return L.filter((t) => t && typeof t.texto === 'string' && t.texto.trim()).map((t) => ({
    id: typeof t.id === 'string' ? t.id : uid('t'),
    at: Number(t.at) || 0,
    texto: t.texto.slice(0, 1000),
    ws: Array.isArray(t.ws) ? t.ws.filter((w) => typeof w === 'string') : [],
    ls: Array.isArray(t.ls) ? t.ls.filter((w) => typeof w === 'string') : [],
    foto: typeof t.foto === 'string' ? t.foto : '',
    estado: t.estado === 'hecha' ? 'hecha' : 'pendiente',
    valoracion: ['sin', 'acuerdo', 'conversar'].includes(t.valoracion) ? t.valoracion : 'sin',
  }));
}

/** Limpia doc.entrega al abrir un documento guardado (solo textos, números y marcas de quitar). */
export function limpiarEntrega(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
  const hoja = (x) => typeof x === 'string' || typeof x === 'number' || typeof x === 'boolean';
  const rec = (o, prof) => {
    const out = {};
    for (const [k, v] of Object.entries(o)) {
      if (hoja(v) && v !== '') out[k] = typeof v === 'string' ? v.slice(0, 4000) : v;
      else if (v && typeof v === 'object' && !Array.isArray(v) && prof < 3) { const r = rec(v, prof + 1); if (Object.keys(r).length) out[k] = r; }
    }
    return out;
  };
  const r = rec(e, 0);
  return Object.keys(r).length ? r : null;
}

// ---------- lectura ----------

export const text = (doc, wid) => doc.words[wid]?.t ?? '';
export const lineText = (doc, line) => (line.gap || line.slot ? '' : line.ws.map((w) => text(doc, w)).join(' '));
export const plain = (doc, which = 'cur') => doc[which].map((l) => (l.gap ? '' : ' '.repeat((l.ind || 0) * 4) + lineText(doc, l))).join('\n');

/** Número de verso de cada línea (los blancos no cuentan). */
export function verseNumbers(lines) {
  const n = {};
  let k = 0;
  for (const l of lines) if (isVerse(l)) n[l.id] = ++k;
  return n;
}

export function findWord(lines, wid) {
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.gap) continue;
    const j = l.ws.indexOf(wid);
    if (j >= 0) return { li: i, wi: j, line: l };
  }
  return null;
}

const lineIndex = (doc, id) => doc.cur.findIndex((l) => l.id === id);

// ---------- operaciones sobre la versión trabajada ----------
// Cada operación recibe el documento y lo modifica. El historial (history.js)
// guarda una copia antes de cada operación.

function takeWord(doc, wid) {
  const f = findWord(doc.cur, wid);
  if (f) { f.line.ws.splice(f.wi, 1); return f; }
  for (let i = 0; i < doc.tray.length; i++) {
    const u = doc.tray[i];
    const g = findWord(u.lines, wid);
    if (!g) continue;
    g.line.ws.splice(g.wi, 1);
    if (!unitWords(u).length) doc.tray.splice(i, 1);
    return { tray: i };
  }
  return null;
}

export const unitWords = (u) => u.lines.flatMap((l) => (l.gap ? [] : l.ws));

/** Mueve una palabra a otro lugar del poema (o desde la espera). */
export function moveWord(doc, wid, toLineId, index) {
  const from = takeWord(doc, wid);
  if (!from) return false;
  const li = lineIndex(doc, toLineId);
  if (li < 0 || !isVerse(doc.cur[li])) { doc.tray.push(wordUnit(wid)); return false; }
  const ws = doc.cur[li].ws;
  // `index` es el hueco entre palabras tal como se veía antes de levantar la palabra.
  let at = index;
  if (from.line && from.line.id === toLineId && from.wi < index) at -= 1;
  ws.splice(Math.max(0, Math.min(at, ws.length)), 0, wid);
  if (from.line) sinVaciados(doc, [from.line.id], toLineId);
  return true;
}

/** Los versos que un movimiento dejó sin palabras se van: no queda un hueco blanco donde estaban. */
function sinVaciados(doc, ids, destino) {
  const antes = doc.cur.length;
  doc.cur = doc.cur.filter((l) => !(ids.includes(l.id) && l.id !== destino && isVerse(l) && !l.ws.length));
  if (doc.cur.length !== antes) tidy(doc);
}

const wordUnit = (wid) => ({ id: uid('u'), kind: 'palabra', lines: [{ id: uid('l'), ws: [wid], ind: 0 }], from: null });

/** Saca una palabra del poema y la deja en espera. */
export function toTray(doc, wid, index = doc.tray.length) {
  if (!takeWord(doc, wid)) return false;
  doc.tray.splice(Math.max(0, Math.min(index, doc.tray.length)), 0, wordUnit(wid));
  return true;
}

/** Mueve un verso a otra posición. La numeración es del poema: no viaja con el verso. */
export function moveLine(doc, lineId, toIndex) {
  const i = lineIndex(doc, lineId);
  if (i < 0) return false;
  const [l] = doc.cur.splice(i, 1);
  doc.cur.splice(Math.max(0, Math.min(toIndex, doc.cur.length)), 0, l);
  return true;
}

/** Corta el verso antes de la palabra número `at`. */
export function splitLine(doc, lineId, at) {
  const i = lineIndex(doc, lineId);
  if (i < 0 || !isVerse(doc.cur[i])) return null;
  const l = doc.cur[i];
  if (at <= 0 || at >= l.ws.length) return null;
  const nl = { id: uid('l'), ws: l.ws.splice(at), ind: l.ind || 0 };
  doc.cur.splice(i + 1, 0, nl);
  return nl.id;
}

/** Une el verso con el anterior (saltando blancos entre estrofas no: un blanco se quita primero). */
export function joinLine(doc, lineId) {
  const i = lineIndex(doc, lineId);
  if (i <= 0) return false;
  const prev = doc.cur[i - 1];
  if (prev.gap) { doc.cur.splice(i - 1, 1); return true; }
  if (prev.slot || doc.cur[i].slot) return false;
  prev.ws.push(...doc.cur[i].ws);
  doc.cur.splice(i, 1);
  return true;
}

/** Verso nuevo vacío después de `afterLineId`. */
export function insertLine(doc, afterLineId) {
  const i = lineIndex(doc, afterLineId);
  const nl = { id: uid('l'), ws: [], ind: 0 };
  doc.cur.splice(i + 1, 0, nl);
  return nl.id;
}

/** Blanco entre estrofas después de un verso (o lo quita si ya está). */
export function toggleGap(doc, afterLineId) {
  const i = lineIndex(doc, afterLineId);
  if (i < 0) return false;
  if (doc.cur[i + 1]?.gap) doc.cur.splice(i + 1, 1);
  else doc.cur.splice(i + 1, 0, { id: uid('l'), gap: true });
  return true;
}

export function indent(doc, lineId, delta) {
  const l = doc.cur[lineIndex(doc, lineId)];
  if (!l || !isVerse(l)) return false;
  l.ind = Math.max(0, Math.min(8, (l.ind || 0) + delta));
  return true;
}

/** Quita los versos vacíos que quedaron (después de mover todas sus palabras). */
export function tidy(doc) {
  doc.cur = doc.cur.filter((l, i, a) => (l.gap ? i > 0 && !a[i - 1].gap && i < a.length - 1 : true));
  return doc;
}

/**
 * Reescribe una palabra. Si el texto cambia, la palabra nueva tiene otra
 * identidad: la original sigue en el inicio con sus marcas. Un texto con
 * espacios produce varias palabras; un texto vacío la deja en espera.
 */
export function editWord(doc, wid, value) {
  const f = findWord(doc.cur, wid);
  if (!f) return [];
  const parts = String(value).normalize('NFC').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1 && parts[0] === text(doc, wid)) return [wid];
  // si la palabra original sigue entre lo escrito, conserva su identidad (y sus marcas)
  const keep = parts.indexOf(text(doc, wid));
  const ids = parts.map((t, i) => { if (i === keep) return wid; const id = uid('w'); doc.words[id] = { t }; return id; });
  f.line.ws.splice(f.wi, 1, ...ids);
  return ids;
}

/** Escribe palabras nuevas en un verso, en la posición `index`. */
export function insertWords(doc, lineId, index, value) {
  const l = doc.cur[lineIndex(doc, lineId)];
  if (!l || !isVerse(l)) return [];
  const ids = String(value).normalize('NFC').trim().split(/\s+/).filter(Boolean).map((t) => { const id = uid('w'); doc.words[id] = { t }; return id; });
  l.ws.splice(Math.max(0, Math.min(index, l.ws.length)), 0, ...ids);
  return ids;
}

/**
 * Aplica una tachadura del lápiz: sus palabras salen de la versión trabajada (no van a la espera:
 * es una supresión decidida). No se pierden: siguen en el inicio, que las muestra tachadas, y la
 * marca queda con `aplicado` ({ en, v, ws }) para que el Registro diga qué se suprimió y dónde.
 * Las palabras del título no se suprimen así (el título se reescribe con su campo).
 */
export function aplicarTachado(doc, strokeId) {
  const s = (doc.strokes || []).find((x) => x.id === strokeId);
  if (!s || s.type !== 'tachar' || s.aplicado) return false;
  const nums = verseNumbers(doc.cur);
  const ws = [];
  let v = null;
  for (const w of s.ws || []) {
    const f = findWord(doc.cur, w);
    if (!f || !isVerse(f.line)) continue;
    if (v == null) v = nums[f.line.id] ?? null;
    f.line.ws.splice(f.wi, 1);
    ws.push(w);
  }
  if (!ws.length) return false;
  s.aplicado = { en: new Date().toISOString(), v, ws };
  return true;
}

/** Vuelve la versión trabajada al inicio (Restaurar). */
export function restore(doc) {
  doc.cur = clone(doc.orig);
  doc.tray = [];
  doc.elab = [];
  return doc;
}

// ---------- anotaciones ----------

/** Agrega una marca (resaltado, subrayado, tachado, caja, blanco). Cada marca nueva es una capa más. */
export function addMark(doc, mark) {
  const m = { id: uid('m'), at: Date.now(), ...mark };
  doc.marks.push(m);
  return m.id;
}

export function removeAnnotation(doc, id) {
  for (const k of ['marks', 'strokes', 'notes', 'stamps']) {
    const i = doc[k].findIndex((x) => x.id === id);
    if (i >= 0) { doc[k].splice(i, 1); delete doc.items[id]; return true; }
  }
  return false;
}

export function findAnnotation(doc, id) {
  for (const k of ['marks', 'strokes', 'notes', 'stamps']) {
    const a = doc[k].find((x) => x.id === id);
    if (a) return { kind: k, a };
  }
  return null;
}

/** Palabras de un documento que viven en la versión trabajada o en la espera. */
export function liveWords(doc) {
  const s = new Set();
  for (const l of doc.cur) if (isVerse(l)) l.ws.forEach((w) => s.add(w));
  for (const u of doc.tray) unitWords(u).forEach((w) => s.add(w));
  for (const e of doc.elab || []) liveWords(e.doc).forEach((w) => s.add(w));
  return s;
}

/** Palabras que están ahora en elaboración (para la comparación). */
export function elabWords(doc) {
  const s = new Set();
  for (const e of doc.elab || []) liveWords(e.doc).forEach((w) => s.add(w));
  return s;
}

// ---------- selección, unidades, elaboración ----------
// Una selección es { lines: [lineId, …] } (versos) o { words: [wid, …] } (palabras de un mismo verso).

/** Tramo contiguo de la versión trabajada que va del primer al último verso elegido. */
function lineRange(doc, ids) {
  const idx = ids.map((id) => lineIndex(doc, id)).filter((i) => i >= 0);
  if (!idx.length) return null;
  let a = Math.min(...idx), b = Math.max(...idx);
  while (a < b && doc.cur[a].gap) a++;
  while (b > a && doc.cur[b].gap) b--;
  if (doc.cur.slice(a, b + 1).some((l) => l.slot)) return null; // no se toma una marca de elaboración
  return { a, b };
}

/** Índices de los versos de doc.cur que tienen alguna de esas palabras. */
function spanLines(doc, wids) {
  const set = new Set(wids);
  const out = [];
  doc.cur.forEach((l, i) => { if (isVerse(l) && l.ws.some((w) => set.has(w))) out.push(i); });
  return out;
}

/** Saca del poema lo seleccionado y lo devuelve como unidad (con su tipo). */
export function takeSelection(doc, sel) {
  const nums = verseNumbers(doc.cur);
  if (sel.lines?.length) {
    const r = lineRange(doc, sel.lines);
    if (!r) return null;
    const lines = doc.cur.splice(r.a, r.b - r.a + 1);
    const verses = lines.filter(isVerse);
    if (!verses.length) { doc.cur.splice(r.a, 0, ...lines); return null; }
    tidy(doc);
    return { id: uid('u'), kind: verses.length > 1 ? 'bloque' : 'verso', lines, from: { a: nums[verses[0].id], b: nums[verses.at(-1).id] }, at: r.a };
  }
  if (sel.words?.length && spanLines(doc, sel.words).length > 1) {
    // un tramo que cruza versos (como al seleccionar texto): el final de un verso,
    // los versos enteros del medio y el comienzo de otro. Los versos parciales
    // quedan en el poema con lo que no se tomó; el tramo conserva sus cortes de verso.
    const set = new Set(sel.words);
    const idx = spanLines(doc, sel.words);
    const a = idx[0], b = idx.at(-1);
    if (doc.cur.slice(a, b + 1).some((l) => l.slot)) return null;
    const from = { a: nums[doc.cur[a].id], b: nums[doc.cur[b].id] };
    const lines = [], drop = new Set();
    for (let li = a; li <= b; li++) {
      const l = doc.cur[li];
      if (l.gap) { lines.push({ id: uid('l'), gap: true }); continue; }
      if (l.ws.every((w) => set.has(w))) { lines.push(l); drop.add(li); continue; }
      const ws = l.ws.filter((w) => set.has(w));
      if (!ws.length) continue;
      l.ws = l.ws.filter((w) => !set.has(w));
      lines.push({ id: uid('l'), ws, ind: l.ind || 0 });
    }
    const at = drop.has(a) ? a : a + 1;
    doc.cur = doc.cur.filter((_, i) => !drop.has(i));
    tidy(doc);
    return { id: uid('u'), kind: 'bloque', lines, from, at };
  }
  if (sel.words?.length) {
    const f = findWord(doc.cur, sel.words[0]);
    if (!f) return null;
    const ws = f.line.ws.filter((w) => sel.words.includes(w));
    f.line.ws = f.line.ws.filter((w) => !sel.words.includes(w));
    return { id: uid('u'), kind: ws.length > 1 ? 'fragmento' : 'palabra', lines: [{ id: uid('l'), ws, ind: 0 }], from: { a: nums[f.line.id], b: nums[f.line.id] }, at: f.li };
  }
  return null;
}

/** Lleva lo seleccionado a En espera. */
export function selectionToTray(doc, sel, index = doc.tray.length) {
  const u = takeSelection(doc, sel);
  if (!u) return false;
  delete u.at;
  doc.tray.splice(Math.max(0, Math.min(index, doc.tray.length)), 0, u);
  return u.id;
}

/**
 * Devuelve una unidad de En espera al poema.
 * target = { at } entre versos (índice de doc.cur) o { line, index } dentro de un verso.
 * Un verso o bloque soltado dentro de un verso deja de ser verso: solo con force.
 */
export function placeUnit(doc, unitId, target, force = false) {
  const i = doc.tray.findIndex((u) => u.id === unitId);
  if (i < 0) return false;
  const u = doc.tray[i];
  const isLines = u.kind === 'verso' || u.kind === 'bloque';
  if (target.line) {
    if (isLines && !force) return 'confirmar';
    const li = lineIndex(doc, target.line);
    if (li < 0 || !isVerse(doc.cur[li])) return false;
    doc.cur[li].ws.splice(Math.max(0, Math.min(target.index, doc.cur[li].ws.length)), 0, ...unitWords(u));
  } else {
    const lines = isLines ? u.lines : [{ id: uid('l'), ws: unitWords(u), ind: 0 }];
    doc.cur.splice(Math.max(0, Math.min(target.at, doc.cur.length)), 0, ...lines);
  }
  doc.tray.splice(i, 1);
  tidy(doc);
  return true;
}

/** Documento hijo con un tramo de versos: un poema propio que comparte las identidades de palabra. */
function subDoc(doc, lines, title) {
  const words = {};
  for (const l of lines) if (isVerse(l)) for (const w of l.ws) words[w] = clone(doc.words[w]);
  const now = new Date().toISOString();
  return setTitle({
    v: FORMAT, id: uid('d'), title, author: doc.author, created: now, updated: now,
    words, orig: clone(lines), cur: clone(lines), tray: [], elab: [], elabLog: [],
    marks: [], strokes: [], notes: [], stamps: [], schemas: [], items: {}, legend: null, relations: null,
  }, title);
}

/**
 * Abre una unidad de trabajo. Por omisión saca el original y deja una marca;
 * con variant: true el original queda en el poema y se trabaja una copia.
 * También acepta una unidad de En espera: { unit: unitId }.
 */
export function elaborate(doc, sel, { variant = false } = {}) {
  const id = uid('e');
  const nums = verseNumbers(doc.cur);
  let lines, from, slot = null, source = [];
  if (sel.unit) {
    const i = doc.tray.findIndex((u) => u.id === sel.unit);
    if (i < 0) return null;
    const [u] = doc.tray.splice(i, 1);
    lines = u.lines; from = u.from;
  } else if (variant) {
    const r = lineRange(doc, sel.lines || []);
    if (!r) return null;
    lines = clone(doc.cur.slice(r.a, r.b + 1));
    source = lines.filter(isVerse).map((l) => l.id);
    if (!source.length) return null;
    from = { a: nums[source[0]], b: nums[source.at(-1)] };
    // la copia lleva palabras nuevas con el mismo texto: el original no se toca
    for (const l of lines) {
      l.id = uid('l');
      if (isVerse(l)) l.ws = l.ws.map((w) => { const n = uid('w'); doc.words[n] = clone(doc.words[w]); return n; });
    }
  } else {
    const u = takeSelection(doc, sel);
    if (!u) return null;
    lines = u.lines; from = u.from;
    slot = uid('l');
    doc.cur.splice(Math.min(u.at, doc.cur.length), 0, { id: slot, slot: id, ws: [] });
  }
  if (lines.length === 1 && lines[0].ind === undefined) lines[0].ind = 0;
  const title = from ? (from.a === from.b ? `v. ${from.a}` : `vv. ${from.a}–${from.b}`) : '';
  doc.elab.push({ id, from, variant, slot, source, doc: subDoc(doc, lines, title), sessions: 1, created: new Date().toISOString() });
  return id;
}

/**
 * Reintegra un segmento elaborado.
 * keep: 'nuevo' (por omisión) o 'original' (solo para variantes: descarta la copia).
 * at: índice de doc.cur, para soltarlo en otro lugar.
 */
export function reintegrate(doc, elabId, { keep = 'nuevo', at } = {}) {
  const k = doc.elab.findIndex((e) => e.id === elabId);
  if (k < 0) return false;
  const e = doc.elab[k];
  if (e.doc.elab.length) return 'pendientes'; // primero se reintegran sus propios segmentos
  const log = { id: e.id, from: e.from, sessions: e.sessions, kept: keep, variant: e.variant, words: e.doc.orig.flatMap((l) => (isVerse(l) ? l.ws : [])) };
  if (e.variant && keep === 'original') {
    doc.elab.splice(k, 1);
    doc.elabLog.push(log);
    return true;
  }
  Object.assign(doc.words, e.doc.words);
  const lines = e.doc.cur.filter((l) => !l.slot);
  let pos;
  const si = e.slot ? lineIndex(doc, e.slot) : -1;
  if (si >= 0) { doc.cur.splice(si, 1); pos = si; }
  if (e.variant) {
    const idx = e.source.map((id) => lineIndex(doc, id)).filter((i) => i >= 0);
    if (idx.length) pos = Math.min(...idx);
    doc.cur = doc.cur.filter((l) => !e.source.includes(l.id));
  }
  if (at !== undefined) pos = at;
  if (pos === undefined) pos = doc.cur.length;
  doc.cur.splice(Math.max(0, Math.min(pos, doc.cur.length)), 0, ...lines);
  doc.tray.push(...e.doc.tray);
  doc.elab.splice(k, 1);
  doc.elabLog.push(log);
  tidy(doc);
  return true;
}

/** Mueve un bloque de versos seleccionados. `at` es el hueco entre líneas antes de sacarlos. */
export function moveLines(doc, ids, at) {
  const r = lineRange(doc, ids);
  if (!r) return false;
  if (at >= r.a && at <= r.b + 1) return false; // queda donde estaba
  const block = doc.cur.splice(r.a, r.b - r.a + 1);
  const to = at > r.b ? at - block.length : at;
  doc.cur.splice(Math.max(0, Math.min(to, doc.cur.length)), 0, ...block);
  tidy(doc);
  return true;
}

/**
 * Mete versos enteros dentro de otro verso, en el hueco `index` (contado antes de sacarlos):
 * sus palabras entran en orden y los versos de origen, ya vacíos, desaparecen.
 */
export function linesIntoLine(doc, ids, toLineId, index) {
  if (ids.includes(toLineId)) return false;
  const src = doc.cur.filter((l) => ids.includes(l.id) && isVerse(l));
  const wids = src.flatMap((l) => l.ws);
  if (!wids.length) return false;
  if (!moveWords(doc, wids, toLineId, index)) return false;
  doc.cur = doc.cur.filter((l) => !(ids.includes(l.id) && isVerse(l) && !l.ws.length));
  tidy(doc);
  return true;
}

/** Mueve varias palabras juntas, en su orden, al hueco `index` de un verso (contado antes de sacarlas). */
export function moveWords(doc, wids, toLineId, index) {
  const li = lineIndex(doc, toLineId);
  if (li < 0 || !isVerse(doc.cur[li])) return false;
  const target = doc.cur[li];
  const before = target.ws.slice(0, index).filter((w) => wids.includes(w)).length;
  const order = [];
  for (const l of doc.cur) if (isVerse(l)) for (const w of l.ws) if (wids.includes(w)) order.push(w);
  if (!order.length) return false;
  const origen = new Set();
  for (const w of order) { const f = takeWord(doc, w); if (f?.line) origen.add(f.line.id); }
  target.ws.splice(Math.max(0, Math.min(index - before, target.ws.length)), 0, ...order);
  sinVaciados(doc, [...origen], toLineId);
  return true;
}
