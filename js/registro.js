// Registro: todo lo que se dibuja queda dicho en palabras (docs/DISENO.md,
// «Principios» y «Cuaderno»). Módulo puro: recibe el documento y devuelve
// renglones de texto, en el orden del poema.

import { text } from './model.js';
import { levels, formal, themeForm, resolveThemes } from './nest.js';
import { endText, normEnd, migrateStroke, SHAPES } from './heads.js';

const q = (doc, w) => '«' + text(doc, w) + '»';
// la cabeza del final se escribe como conector: vértice →, transición ≻, transformación ↦
const CONECTOR = { '>': '→', '≻': '≻', '↦': '↦' };
const arrow = (lk = {}) => {
  let a = endText(lk.h0), b = endText(lk.h1);
  const m = endText(lk.hm);
  const mid = m ? '— ' + m + ' ' : '';
  let c = Object.keys(CONECTOR).find((k) => b === k || b.startsWith(k + ' '));
  // barra en el origen y vértice al final es la misma figura que ↦: se lee como transformación
  if (c === '>' && (a === '⊣' || a.startsWith('⊣ '))) { a = a.slice(1).trim(); c = '↦'; b = '↦' + b.slice(1); }
  if (c) {
    const rest = b.slice(c.length).trim();
    return (c === '>' && a === '>' && !m ? '↔' : (a ? a + ' ' : '') + mid + CONECTOR[c]) + (rest ? ' ' + rest : '');
  }
  return (a ? a + ' ' : '') + mid + '—' + (b ? ' ' + b : '');
};
// el corte entre versos: lo que dice cada estilo (una propuesta; se puede usar cualquier otro)
const CUT = { continuo: 'seguro', cortado: 'podría no estar', punteado: 'a evaluar' };
const marks = (lk = {}) => {
  const s = endText([...normEnd(lk.h0), ...normEnd(lk.h1), ...normEnd(lk.hm)].filter((x) => !SHAPES.includes(x.s)));
  return s ? ' ' + s : '';
};

/** Renglones del Registro para los trazos del lápiz. */
export function strokeRegister(doc) {
  const order = new Map();
  const where = new Map();
  let n = 0;
  // el título es el verso 0: sus palabras se anotan como las de cualquier verso
  if (doc.tit?.ws?.length) { order.set(doc.tit.id, 0); for (const w of doc.tit.ws) where.set(w, 0); }
  for (const l of doc.cur) {
    if (l.gap || l.slot) continue;
    order.set(l.id, ++n);
    for (const w of l.ws) where.set(w, n);
  }
  const out = [];
  const strokes = doc.strokes.map(migrateStroke);
  const nests = strokes.filter((s) => s.type === 'nido' && order.has(s.la) && order.has(s.lb));
  const spans = nests.map((s) => { const a = order.get(s.la), b = order.get(s.lb); return { ...s, a: Math.min(a, b), b: Math.max(a, b), h0: s.look?.h0, h1: s.look?.h1, hm: s.look?.hm }; });
  const { levels: lv, cruce } = levels(spans);
  const labels = resolveThemes(spans);
  spans.forEach((x, i) => out.push({ v: x.a, id: x.id, text: formal(x, lv[i], labels[i]) + (cruce[i] ? ' (cruzado)' : '') }));
  const tf = themeForm(spans, labels);
  for (const s of strokes) {
    const v = (w) => where.get(w), has = (w) => where.has(w);
    let line = null, at = null, aplicable = false;
    // tachadura aplicada: sus palabras ya no están en el texto, pero se dicen igual, con el verso
    // que tenían; queda la memoria de lo suprimido
    if (s.type === 'tachar' && s.aplicado) {
      const rest = (s.ws || []).filter(has);
      at = s.aplicado.v ?? (rest.length ? v(rest[0]) : 0);
      line = `v${at} tachado: ${s.aplicado.ws.map((w) => q(doc, w)).join(' ')} — aplicado`;
      if (rest.length) line += `; sin aplicar: ${rest.map((w) => q(doc, w)).join(' ')}`;
      out.push({ v: at, id: s.id, text: line, aplicado: true });
      continue;
    }
    if (s.type === 'conexion' && has(s.w0) && has(s.w1)) { line = `v${v(s.w0)} ${q(doc, s.w0)} ⌒ v${v(s.w1)} ${q(doc, s.w1)}` + (endText(s.look?.h0) || endText(s.look?.h1) ? '  ' + arrow(s.look) : ''); at = Math.min(v(s.w0), v(s.w1)); }
    else if (s.type === 'linea' && has(s.w0) && (s.w1 ? has(s.w1) : true)) { line = `v${v(s.w0)} ${q(doc, s.w0)} ${arrow(s.look)} ${s.w1 ? `v${v(s.w1)} ${q(doc, s.w1)}` : '(punta libre)'}`; at = v(s.w0); }
    else if ((s.type === 'figura' || s.type === 'lazo' || s.type === 'tachar' || s.type === 'subrayar') && (s.ws || []).some(has)) {
      const ws = s.ws.filter(has);
      // versos enteros se dicen por sus números; parte de un verso, por sus palabras
      const vs = [...new Set(ws.map(v))].sort((x, y) => x - y);
      const whole = vs.length > 1 || [doc.tit, ...doc.cur].find((l) => l && !l.gap && !l.slot && l.ws.includes(ws[0]))?.ws.every((w) => ws.includes(w));
      const names = s.type === 'figura' && whole ? (vs.length > 1 ? `v${vs[0]} … v${vs[vs.length - 1]}` : `v${vs[0]}`) : ws.map((w) => q(doc, w)).join(' ');
      const shape = { ovalo: '◯', rect: '▭', triangulo: '△' }[s.shape] || '◯';
      at = v(ws[0]);
      if (s.type === 'tachar') line = `v${at} tachado: ${names}`, aplicable = true;
      else if (s.type === 'subrayar') line = `v${at} subrayado: ${names}`;
      else if (s.type === 'figura') line = `v${at} ${shape}(${names})` + marks(s.look);
      else line = `v${at} ◯(${names}) ${arrow(s.look)} ${s.w1 && has(s.w1) ? `v${v(s.w1)} ${q(doc, s.w1)}` : '(punta libre)'}`;
    } else if (s.type === 'sello' && s.line && order.has(s.line)) { at = order.get(s.line); line = `v${at} ${endText(s.items)} (todo el verso)`; }
    else if (s.type === 'sello' && has(s.w)) { at = v(s.w); line = `v${at} ${endText(s.items)} ${q(doc, s.w)}`.replace(/\s+/g, ' '); }
    else if (s.type === 'recorte' && Array.isArray(s.ws) && s.ws.some(has)) {
      // por contacto: las palabras tocadas, verso por verso
      const ws = s.ws.filter(has);
      at = v(ws[0]);
      const porVerso = [];
      for (const w of ws) { const n = v(w); const g = porVerso.find((x) => x.n === n); if (g) g.ws.push(w); else porVerso.push({ n, ws: [w] }); }
      line = `v${at} ▭(${porVerso.map((g, i) => (i ? `v${g.n} ` : '') + g.ws.map((w) => q(doc, w)).join(' ')).join(', ')})` + marks(s.look);
    } else if (s.type === 'recorte' && has(s.w0) && has(s.w1)) {
      at = v(s.w0);
      const one = s.w0 === s.w1;
      line = `v${at} ▭(${q(doc, s.w0)}${one ? '' : ` … v${v(s.w1)} ${q(doc, s.w1)}`})` + marks(s.look);
    } else if (s.type === 'corte' && (order.has(s.la) || order.has(s.lb))) {
      const a = order.get(s.la), b = order.get(s.lb);
      at = a ?? b;
      const st = s.look?.style || 'continuo';
      const ends = [endText(s.look?.h0), endText(s.look?.hm), endText(s.look?.h1)].filter(Boolean).join(' ');
      line = (a != null && b != null ? `corte entre v${a} y v${b}` : a != null ? `corte después de v${a}` : `corte antes de v${b}`) + ` (${CUT[st] || st})` + (ends ? ' ' + ends : '');
    } else if (s.type === 'libre' && has(s.raw?.w)) { at = v(s.raw.w); line = `v${at} trazo libre junto a ${q(doc, s.raw.w)}`; }
    if (line) out.push({ v: at, id: s.id, text: line, ...(aplicable && (s.ws || []).some((w) => has(w) && v(w) > 0) ? { aplicable: true } : {}) });
  }
  out.sort((a, b) => a.v - b.v);
  return { lines: out, themes: tf };
}
