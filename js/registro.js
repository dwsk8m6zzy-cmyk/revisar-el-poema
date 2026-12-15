// Registro: todo lo que se dibuja queda dicho en palabras (docs/DISENO.md,
// «Principios» y «Cuaderno»). Módulo puro: recibe el documento y devuelve
// renglones de texto, en el orden del poema.

import { text } from './model.js';
import { levels, formal, themeForm, resolveThemes } from './nest.js';
import { endText, normEnd, migrateStroke, SHAPES } from './heads.js';

const q = (doc, w) => '«' + text(doc, w) + '»';
// el vértice al final se escribe como flecha
const arrow = (lk = {}) => {
  const a = endText(lk.h0), b = endText(lk.h1);
  if (b === '>' || b.startsWith('> ')) {
    const rest = b.slice(1).trim();
    return (a === '>' ? '↔' : (a ? a + ' ' : '') + '→') + (rest ? ' ' + rest : '');
  }
  return (a ? a + ' ' : '') + '—' + (b ? ' ' + b : '');
};
const marks = (lk = {}) => {
  const s = endText([...normEnd(lk.h0), ...normEnd(lk.h1)].filter((x) => !SHAPES.includes(x.s)));
  return s ? ' ' + s : '';
};

/** Renglones del Registro para los trazos del lápiz. */
export function strokeRegister(doc) {
  const order = new Map();
  const where = new Map();
  let n = 0;
  for (const l of doc.cur) {
    if (l.gap || l.slot) continue;
    order.set(l.id, ++n);
    for (const w of l.ws) where.set(w, n);
  }
  const out = [];
  const strokes = doc.strokes.map(migrateStroke);
  const nests = strokes.filter((s) => s.type === 'nido' && order.has(s.la) && order.has(s.lb));
  const spans = nests.map((s) => { const a = order.get(s.la), b = order.get(s.lb); return { ...s, a: Math.min(a, b), b: Math.max(a, b), h0: s.look?.h0, h1: s.look?.h1 }; });
  const { levels: lv, cruce } = levels(spans);
  const labels = resolveThemes(spans);
  spans.forEach((x, i) => out.push({ v: x.a, id: x.id, text: formal(x, lv[i], labels[i]) + (cruce[i] ? ' (cruzado)' : '') }));
  const tf = themeForm(spans, labels);
  for (const s of strokes) {
    const v = (w) => where.get(w);
    let line = null, at = null;
    if (s.type === 'conexion' && v(s.w0) && v(s.w1)) { line = `v${v(s.w0)} ${q(doc, s.w0)} ⌒ v${v(s.w1)} ${q(doc, s.w1)}` + (endText(s.look?.h0) || endText(s.look?.h1) ? '  ' + arrow(s.look) : ''); at = Math.min(v(s.w0), v(s.w1)); }
    else if (s.type === 'linea' && v(s.w0) && (s.w1 ? v(s.w1) : true)) { line = `v${v(s.w0)} ${q(doc, s.w0)} ${arrow(s.look)} ${s.w1 ? `v${v(s.w1)} ${q(doc, s.w1)}` : '(punta libre)'}`; at = v(s.w0); }
    else if ((s.type === 'figura' || s.type === 'lazo' || s.type === 'tachar') && (s.ws || []).some(v)) {
      const ws = s.ws.filter(v);
      const names = ws.map((w) => q(doc, w)).join(' ');
      const shape = { ovalo: '◯', rect: '▭', triangulo: '△' }[s.shape] || '◯';
      at = v(ws[0]);
      if (s.type === 'tachar') line = `v${at} tachado: ${names}`;
      else if (s.type === 'figura') line = `v${at} ${shape}(${names})` + marks(s.look);
      else line = `v${at} ◯(${names}) ${arrow(s.look)} ${s.w1 && v(s.w1) ? `v${v(s.w1)} ${q(doc, s.w1)}` : '(punta libre)'}`;
    } else if (s.type === 'sello' && v(s.w)) { at = v(s.w); line = `v${at} ${endText(s.items)} ${q(doc, s.w)}`.replace(/\s+/g, ' '); }
    else if (s.type === 'libre' && v(s.raw?.w)) { at = v(s.raw.w); line = `v${at} trazo libre junto a ${q(doc, s.raw.w)}`; }
    if (line) out.push({ v: at, id: s.id, text: line });
  }
  out.sort((a, b) => a.v - b.v);
  return { lines: out, themes: tf };
}
