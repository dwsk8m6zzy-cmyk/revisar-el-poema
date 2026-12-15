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
//   tray:  wid[],                     palabras en espera (sacadas del poema)
//   marks, strokes, notes, stamps, schemas: anotaciones
//   items: { [annotationId]: { kind:'tarea'|'valoracion', state } }
//   legend, relations: copia de las leyendas usadas (viajan con el documento)
// }
// Line = { id, ws: wid[], ind: número de sangría } | { id, gap: true } (blanco entre estrofas)

export const FORMAT = 1;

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
  return {
    v: FORMAT,
    id: meta.id || uid('d'),
    title: meta.title || firstLine(words, lines),
    author: meta.author || '',
    created: now,
    updated: now,
    words,
    orig: lines,
    cur: clone(lines),
    tray: [],
    marks: [],
    strokes: [],
    notes: [],
    stamps: [],
    schemas: [],
    items: {},
    legend: null,
    relations: null,
  };
}

function firstLine(words, lines) {
  const l = lines.find((x) => !x.gap);
  return l ? l.ws.map((w) => words[w].t).join(' ').replace(/[,;:.]+$/, '') : '';
}

/** Comprueba y completa un documento leído de disco o de otra versión. */
export function normalize(doc) {
  if (!doc || typeof doc !== 'object') throw new Error('No es un documento de revisión');
  if (doc.v > FORMAT) throw new Error('El documento es de una versión más nueva de la aplicación');
  const d = { ...doc };
  for (const k of ['marks', 'strokes', 'notes', 'stamps', 'schemas', 'tray']) if (!Array.isArray(d[k])) d[k] = [];
  if (!d.items || typeof d.items !== 'object') d.items = {};
  if (!d.words || !Array.isArray(d.orig) || !Array.isArray(d.cur)) throw new Error('Faltan el texto o los versos');
  d.v = FORMAT;
  return d;
}

// ---------- lectura ----------

export const text = (doc, wid) => doc.words[wid]?.t ?? '';
export const lineText = (doc, line) => (line.gap ? '' : line.ws.map((w) => text(doc, w)).join(' '));
export const plain = (doc, which = 'cur') => doc[which].map((l) => (l.gap ? '' : ' '.repeat((l.ind || 0) * 4) + lineText(doc, l))).join('\n');

/** Número de verso de cada línea (los blancos no cuentan). */
export function verseNumbers(lines) {
  const n = {};
  let k = 0;
  for (const l of lines) if (!l.gap) n[l.id] = ++k;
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
  const t = doc.tray.indexOf(wid);
  if (t >= 0) { doc.tray.splice(t, 1); return { tray: t }; }
  return null;
}

/** Mueve una palabra a otro lugar del poema (o desde la espera). */
export function moveWord(doc, wid, toLineId, index) {
  const from = takeWord(doc, wid);
  if (!from) return false;
  const li = lineIndex(doc, toLineId);
  if (li < 0 || doc.cur[li].gap) { doc.tray.push(wid); return false; }
  const ws = doc.cur[li].ws;
  // `index` es el hueco entre palabras tal como se veía antes de levantar la palabra.
  let at = index;
  if (from.line && from.line.id === toLineId && from.wi < index) at -= 1;
  ws.splice(Math.max(0, Math.min(at, ws.length)), 0, wid);
  return true;
}

/** Saca una palabra del poema y la deja en espera. */
export function toTray(doc, wid, index = doc.tray.length) {
  if (!takeWord(doc, wid)) return false;
  doc.tray.splice(Math.max(0, Math.min(index, doc.tray.length)), 0, wid);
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
  if (i < 0 || doc.cur[i].gap) return null;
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
  if (!l || l.gap) return false;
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
  const ids = parts.map((t) => { const id = uid('w'); doc.words[id] = { t }; return id; });
  f.line.ws.splice(f.wi, 1, ...ids);
  return ids;
}

/** Escribe palabras nuevas en un verso, en la posición `index`. */
export function insertWords(doc, lineId, index, value) {
  const l = doc.cur[lineIndex(doc, lineId)];
  if (!l || l.gap) return [];
  const ids = String(value).normalize('NFC').trim().split(/\s+/).filter(Boolean).map((t) => { const id = uid('w'); doc.words[id] = { t }; return id; });
  l.ws.splice(Math.max(0, Math.min(index, l.ws.length)), 0, ...ids);
  return ids;
}

/** Vuelve la versión trabajada al inicio (Restaurar). */
export function restore(doc) {
  doc.cur = clone(doc.orig);
  doc.tray = [];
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
  const s = new Set(doc.tray);
  for (const l of doc.cur) if (!l.gap) l.ws.forEach((w) => s.add(w));
  return s;
}
