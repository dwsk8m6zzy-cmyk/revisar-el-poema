// Comparación entre el inicio (orig) y la versión trabajada (cur).
// Como cada palabra tiene identidad, se sabe exactamente qué se quitó, qué se
// agregó, qué se movió, qué verso se cortó y cuáles se unieron.

import { text, verseNumbers, isVerse, elabWords, unitWords } from './model.js';

export const OPERATORS = {
  supresion: { sym: '−', es: 'Supresión', en: 'Deletion' },
  adicion: { sym: '+', es: 'Adición', en: 'Addition' },
  sustitucion: { sym: '↦', es: 'Sustitución', en: 'Substitution' },
  permutacion: { sym: '↔', es: 'Permutación', en: 'Permutation' },
  negacion: { sym: '¬', es: 'Negación', en: 'Negation' },
  corte: { sym: '/', es: 'Corte de verso', en: 'Line break' },
  union: { sym: '⌒', es: 'Unión de versos', en: 'Line join' },
  traslado: { sym: '⇅', es: 'Traslado de verso', en: 'Line moved' },
  // propios del Laboratorio (17-12-2026), solo se eligen del menú de fundamentos: las horquillas
  // de la notación musical (crecer, decrecer) y la reunión del álgebra relacional
  expansion: { sym: '\u{1D192}', es: 'Expansión', en: 'Expansion' },
  condensacion: { sym: '\u{1D193}', es: 'Condensación', en: 'Condensation' },
  integracion: { sym: '⋈', es: 'Integración', en: 'Integration' },
  elaboracion: { sym: '◇', es: 'En elaboración', en: 'Being reworked' },
  espera: { sym: '‖', es: 'En espera', en: 'On hold' },
};

const NEG = new Set(['no', 'ni', 'nunca', 'jamás', 'jamas', 'tampoco', 'nada', 'nadie', 'ningún', 'ninguna', 'ninguno', 'sin', 'not', 'never', 'no-']);
const bare = (t) => t.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

/**
 * Para cada verso del inicio, devuelve su fila de comparación:
 * { n, orig: [{w, t, del, moved}], final: [{w, t, ins, moved}][] (uno o más versos),
 *   changed, ops: [clave de operador] }
 */
export function compare(doc) {
  const origLines = doc.orig.filter(isVerse);
  const curLines = doc.cur.filter(isVerse);
  const inElab = elabWords(doc);
  const onHold = new Set(doc.tray.flatMap(unitWords));
  const home = new Map(); // palabra → índice de verso de origen
  origLines.forEach((l, i) => l.ws.forEach((w) => home.set(w, i)));
  const curPos = new Map();
  curLines.forEach((l, i) => l.ws.forEach((w, j) => curPos.set(w, [i, j])));

  // Cada verso final se asigna al verso de origen que más palabras le aporta.
  const owner = curLines.map((l) => {
    const c = new Map();
    l.ws.forEach((w) => { if (home.has(w)) c.set(home.get(w), (c.get(home.get(w)) || 0) + 1); });
    let best = -1, bn = 0;
    for (const [k, v] of c) if (v > bn || (v === bn && k < best)) { best = k; bn = v; }
    return best;
  });
  // Versos finales solo con palabras nuevas: van con el anterior.
  // Un verso del inicio que quedó vacío sigue siendo suyo; uno nuevo sin palabras del inicio va con el anterior.
  const origIdx = new Map(origLines.map((l, i) => [l.id, i]));
  for (let i = 0; i < owner.length; i++) if (owner[i] < 0 && origIdx.has(curLines[i].id)) owner[i] = origIdx.get(curLines[i].id);
  for (let i = 0; i < owner.length; i++) if (owner[i] < 0) owner[i] = i > 0 ? owner[i - 1] : 0;

  const rows = origLines.map((l, i) => {
    const finals = curLines.filter((_, k) => owner[k] === i);
    const finalIds = new Set(finals.flatMap((f) => f.ws));
    const orig = l.ws.map((w) => ({ w, t: text(doc, w), del: !curPos.has(w) && !inElab.has(w), elab: inElab.has(w), hold: onHold.has(w), moved: curPos.has(w) && !finalIds.has(w) }));
    const final = finals.map((f) => f.ws.map((w) => ({ w, t: text(doc, w), ins: !home.has(w), moved: home.has(w) && home.get(w) !== i })));
    const ops = [];
    if (orig.some((x) => x.elab)) ops.push('elaboracion');
    const dels = orig.filter((x) => x.del);
    const ins = final.flat().filter((x) => x.ins);
    if (dels.length && ins.length) ops.push('sustitucion');
    else if (dels.length) ops.push('supresion');
    else if (ins.length) ops.push('adicion');
    if (ins.some((x) => NEG.has(bare(x.t))) && !orig.some((x) => NEG.has(bare(x.t)))) ops.push('negacion');
    // orden relativo de las palabras que se quedaron
    const kept = l.ws.filter((w) => finalIds.has(w));
    const order = finals.flatMap((f) => f.ws).filter((w) => home.get(w) === i);
    if (kept.join() !== order.join() || final.flat().some((x) => x.moved) || orig.some((x) => x.moved)) ops.push('permutacion');
    if (finals.length > 1) ops.push('corte');
    if (finals.some((f) => f.ws.some((w) => home.has(w) && home.get(w) !== i))) ops.push('union');
    const changed = ops.length > 0 || finals.length === 0;
    if (finals.length === 0 && !dels.length && !ops.includes('elaboracion')) ops.push('supresion');
    // lo suprimido que todavía está en espera puede volver: se indica
    if (orig.some((x) => x.hold)) ops.push('espera');
    return { n: i + 1, lineId: l.id, orig, final, changed, ops: [...new Set(ops)] };
  });

  // Versos que cambiaron de lugar en el poema.
  const seen = [];
  curLines.forEach((_, k) => { if (!seen.includes(owner[k])) seen.push(owner[k]); });
  const lis = longestIncreasing(seen);
  seen.forEach((o) => { if (!lis.has(o) && rows[o] && !rows[o].ops.includes('traslado')) { rows[o].ops.push('traslado'); rows[o].changed = true; } });

  // Segmentos ya reintegrados: cuántas sesiones de elaboración tuvieron.
  for (const e of doc.elabLog || []) {
    if (e.kept === 'original') continue;
    const ws = new Set(e.words || []);
    // una variante trabaja copias: cuenta el verso del que salió
    for (const r of rows) if (r.orig.some((x) => ws.has(x.w)) || (e.variant && e.from && r.n >= e.from.a && r.n <= e.from.b)) r.elaborated = (r.elaborated || 0) + e.sessions;
  }
  return rows;
}

function longestIncreasing(a) {
  const n = a.length, len = Array(n).fill(1), prev = Array(n).fill(-1);
  let bi = -1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) if (a[j] < a[i] && len[j] + 1 > len[i]) { len[i] = len[j] + 1; prev[i] = j; }
    if (bi < 0 || len[i] > len[bi]) bi = i;
  }
  const s = new Set();
  for (let i = bi; i >= 0; i = prev[i]) s.add(a[i]);
  return s;
}

/** ¿El texto trabajado difiere del inicio? */
export function hasChanges(doc) {
  return compare(doc).some((r) => r.changed);
}

/** Números de verso (en el inicio y en el final) donde aparece una palabra. */
export function verseOf(doc, wid) {
  const res = {};
  for (const which of ['orig', 'cur']) {
    const nums = verseNumbers(doc[which]);
    const l = doc[which].find((x) => !x.gap && x.ws.includes(wid));
    if (l) res[which] = nums[l.id];
  }
  return res;
}
