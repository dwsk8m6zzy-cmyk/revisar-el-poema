// Dibuja el poema. Cada palabra es un <span class="w" data-w="id">, cada verso
// un <div class="line" data-id="id">. Las marcas (próxima pieza) se dibujan
// encima, en capas, a partir de los identificadores.

import { text, verseNumbers } from './model.js';
import { compare, OPERATORS } from './diff.js';
import { t, getLang } from './i18n.js';

const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k);
  return e;
};
export { h };

/** Poema como lista de versos. `which` = 'cur' (editable) u 'orig' (inicio, solo lectura). */
export function poem(doc, which, opts = {}) {
  const lines = doc[which];
  const nums = verseNumbers(lines);
  const live = opts.live; // Set de palabras vivas, para tachar en el inicio
  const homeLine = opts.homeLine; // Map palabra → número de verso de origen
  const root = h('div', { class: 'poem' + (which === 'orig' ? ' readonly' : ''), 'data-which': which });
  for (const l of lines) {
    if (l.gap) { root.append(h('div', { class: 'gap', 'data-id': l.id })); continue; }
    const ws = h('span', { class: 'ws' });
    for (const w of l.ws) {
      let cls = 'w';
      if (which === 'orig' && live && !live.has(w)) cls += ' del';
      if (which === 'cur' && homeLine) {
        if (!homeLine.has(w)) cls += ' ins';
      }
      if (ws.childNodes.length) ws.append(' ');
      ws.append(h('span', { class: cls, 'data-w': w, text: text(doc, w) }));
    }
    const line = h('div', { class: 'line' + (l.ws.length ? '' : ' empty'), 'data-id': l.id, style: l.ind ? `margin-left:${l.ind * 1.6}em` : null },
      h('span', { class: 'num', 'aria-hidden': 'true', text: String(nums[l.id]) }), ws);
    root.append(line);
  }
  return root;
}

export function tray(doc) {
  const ws = h('span', { class: 'ws' }, joinWords(doc.tray.map((w) => h('span', { class: 'w', 'data-w': w, text: text(doc, w) }))));
  return h('section', { class: 'tray', 'data-tray': '' },
    h('h2', { text: t('enEspera') }),
    doc.tray.length ? ws : h('p', { class: 'hint', style: 'margin:0;color:var(--mute);font-size:14px', text: t('esperaVacia') }));
}

/** Tabla verso a verso: número, inicio, final, operadores. */
export function versoAVerso(doc) {
  const lang = getLang();
  const tb = h('tbody');
  for (const r of compare(doc)) {
    const orig = h('td', { class: 't' }, joinWords(r.orig.map((x) => h('span', { class: x.del ? 'w del' : 'w', text: x.t }))));
    const fin = h('td', { class: 't' }, r.changed
      ? r.final.map((f) => h('div', {}, joinWords(f.map((x) => h('span', { class: 'w' + (x.ins ? ' ins' : x.moved ? ' moved' : ''), text: x.t })))))
      : '');
    const ops = h('td', { class: 'op', text: r.ops.length ? r.ops.map((o) => `${OPERATORS[o].sym} ${OPERATORS[o][lang]}`).join(' · ') : t('sinCambios') });
    tb.append(h('tr', { class: r.changed ? '' : 'same' }, h('td', { class: 'n', text: String(r.n) }), orig, fin, ops));
  }
  return h('table', { class: 'vv' }, tb);
}

function joinWords(spans) {
  const out = [];
  spans.forEach((s, i) => { if (i) out.push(' '); out.push(s); });
  return out;
}

/** Número de verso de origen de cada palabra (para marcar las que cambiaron de verso). */
export function homeLines(doc) {
  const nums = verseNumbers(doc.orig);
  const m = new Map();
  for (const l of doc.orig) if (!l.gap) l.ws.forEach((w) => m.set(w, nums[l.id]));
  return m;
}
