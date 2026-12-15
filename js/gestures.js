// Gramática de gestos (docs/DISENO.md). Umbral de quietud: 0,35 s.
//
// Sobre una palabra:  quieto y mover → se levanta la palabra; soltar sin mover → reescribirla.
//                     doble toque → seleccionar.
// Sobre el número:    quieto y mover → se levanta el verso (la numeración no viaja).
//                     doble toque → unir con el verso de arriba.
// En el blanco del verso: doble toque entre palabras → cortar; a la derecha → verso nuevo;
//                     a la izquierda de la primera palabra → unir con el de arriba.
// Palabra soltada en «En espera» o debajo del poema → queda en espera.

import * as M from './model.js';
import { t } from './i18n.js';

export const HOLD = 350;
const SLOP = 8;
const DOUBLE = 320;

export function attachGestures(root, api) {
  // api: { doc(), apply(label, fn), select(wid), edit(span) }
  let p = null; // gesto en curso
  let lastTap = null;

  const poemEl = () => root.querySelector('.poem[data-which=cur]');

  root.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || p) return;
    const w = e.target.closest('.w');
    const num = e.target.closest('.num');
    const line = e.target.closest('.line');
    const inCur = !!e.target.closest('.poem[data-which=cur]');
    const inTray = !!e.target.closest('[data-tray]');
    if (!inCur && !inTray) return;
    p = { id: e.pointerId, x: e.clientX, y: e.clientY, w: w?.dataset.w, wEl: w, num: !!num, line: line?.dataset.id, lifted: false, moved: false };
    if (w || num) {
      try { root.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
      p.timer = setTimeout(() => lift(e), HOLD);
    }
  });

  root.addEventListener('pointermove', (e) => {
    if (!p || e.pointerId !== p.id) return;
    const d = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (!p.lifted) {
      if (d > SLOP) { clearTimeout(p.timer); p.moved = true; }
      return;
    }
    if (d > SLOP) p.moved = true;
    e.preventDefault();
    p.ghost.style.left = e.clientX + 'px';
    p.ghost.style.top = e.clientY + 'px';
    p.target = p.w ? wordTarget(e.clientX, e.clientY) : lineTarget(e.clientY);
  });

  const end = (e, cancelled) => {
    if (!p || e.pointerId !== p.id) return;
    clearTimeout(p.timer);
    const g = p;
    p = null;
    cleanup(g);
    if (g.lifted) {
      if (cancelled) return;
      if (!g.moved && g.w && g.wEl.closest('.poem')) return api.edit(g.wEl);
      return drop(g);
    }
    if (cancelled || g.moved) return;
    tap(e, g);
  };
  root.addEventListener('pointerup', (e) => end(e, false));
  root.addEventListener('pointercancel', (e) => end(e, true));
  // Mientras se arrastra, la página no se desplaza.
  document.addEventListener('touchmove', (e) => { if (p?.lifted) e.preventDefault(); }, { passive: false });
  root.addEventListener('contextmenu', (e) => { if (e.target.closest('.w, .num')) e.preventDefault(); });

  function lift(e) {
    if (!p) return;
    p.lifted = true;
    const ghost = document.createElement('div');
    ghost.className = 'ghost' + (p.w ? '' : ' line-ghost');
    if (p.w) {
      ghost.textContent = p.wEl.textContent;
      p.wEl.classList.add('lifted');
    } else {
      const lineEl = root.querySelector(`.line[data-id="${p.line}"]`);
      ghost.textContent = lineEl.querySelector('.ws').textContent;
      lineEl.classList.add('lifted');
      p.lineEl = lineEl;
    }
    ghost.style.left = p.x + 'px';
    ghost.style.top = p.y + 'px';
    document.body.append(ghost);
    p.ghost = ghost;
    navigator.vibrate?.(8);
  }

  function cleanup(g) {
    g.ghost?.remove();
    g.wEl?.classList.remove('lifted');
    g.lineEl?.classList.remove('lifted');
    root.querySelectorAll('.caret, .linedrop').forEach((x) => x.remove());
    root.querySelector('[data-tray]')?.classList.remove('over');
  }

  // ---- destino de una palabra: hueco entre palabras, o la espera ----
  function wordTarget(x, y) {
    root.querySelectorAll('.caret').forEach((c) => c.remove());
    const tray = root.querySelector('[data-tray]');
    const poem = poemEl();
    tray?.classList.remove('over');
    const tr = tray?.getBoundingClientRect();
    const pr = poem.getBoundingClientRect();
    if ((tr && y >= tr.top - 6 && y <= tr.bottom + 40) || y > pr.bottom + 12) {
      tray?.classList.add('over');
      return { tray: true };
    }
    const lines = [...poem.querySelectorAll('.line')];
    let best = null, bd = Infinity;
    for (const l of lines) {
      const r = l.getBoundingClientRect();
      const d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      if (d < bd) { bd = d; best = l; }
    }
    if (!best || bd > 60) return null;
    const words = [...best.querySelectorAll('.w')];
    let index = words.length;
    for (let i = 0; i < words.length; i++) {
      const r = words[i].getBoundingClientRect();
      if (y < r.top - 4 && i > 0) continue; // renglones de un verso largo
      if (x < r.left + r.width / 2 && y <= r.bottom + 4) { index = i; break; }
    }
    // marca del hueco
    const caret = document.createElement('div');
    caret.className = 'caret';
    const ref = words[index] || words[words.length - 1];
    const lr = best.getBoundingClientRect();
    const rr = ref ? ref.getBoundingClientRect() : best.querySelector('.ws').getBoundingClientRect();
    const left = words[index] ? rr.left - 4 : rr.right + 3;
    caret.style.left = left - lr.left + 'px';
    caret.style.top = rr.top - lr.top + 4 + 'px';
    caret.style.height = Math.max(18, rr.height - 8) + 'px';
    best.append(caret);
    return { line: best.dataset.id, index };
  }

  // ---- destino de un verso: entre versos ----
  function lineTarget(y) {
    root.querySelectorAll('.linedrop').forEach((c) => c.remove());
    const poem = poemEl();
    const rows = [...poem.children];
    let index = rows.length;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i].getBoundingClientRect();
      if (y < r.top + r.height / 2) { index = i; break; }
    }
    const mark = document.createElement('div');
    mark.className = 'linedrop';
    const pr = poem.getBoundingClientRect();
    const at = rows[index] ? rows[index].getBoundingClientRect().top : rows[rows.length - 1].getBoundingClientRect().bottom;
    mark.style.top = at - pr.top - 1 + 'px';
    poem.append(mark);
    return { index };
  }

  function drop(g) {
    const tg = g.target;
    if (!tg) return;
    if (g.w) {
      if (tg.tray) return api.apply(t('op_espera'), (d) => M.toTray(d, g.w));
      return api.apply(t('op_moverPalabra'), (d) => {
        const ok = M.moveWord(d, g.w, tg.line, tg.index);
        return ok;
      });
    }
    // verso: el índice es el del documento antes de sacar el verso
    return api.apply(t('op_moverVerso'), (d) => {
      const from = d.cur.findIndex((l) => l.id === g.line);
      const to = tg.index > from ? tg.index - 1 : tg.index;
      if (to === from) return false;
      return M.moveLine(d, g.line, to);
    });
  }

  // ---- toques ----
  function tap(e, g) {
    const now = performance.now();
    const isDouble = lastTap && now - lastTap.at < DOUBLE && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24;
    lastTap = isDouble ? null : { at: now, x: e.clientX, y: e.clientY };
    if (!isDouble) return;
    if (g.w) return api.select(g.w);
    if (!g.line) return;
    if (g.num) return api.apply(t('op_unir'), (d) => M.joinLine(d, g.line));
    const lineEl = root.querySelector(`.line[data-id="${g.line}"]`);
    if (!lineEl || !lineEl.closest('.poem[data-which=cur]')) return;
    const words = [...lineEl.querySelectorAll('.w')];
    const x = e.clientX;
    if (!words.length || x > words[words.length - 1].getBoundingClientRect().right) {
      return api.apply(t('op_versoNuevo'), (d) => M.insertLine(d, g.line), { focusAfter: true });
    }
    if (x < words[0].getBoundingClientRect().left) return api.apply(t('op_unir'), (d) => M.joinLine(d, g.line));
    const at = words.findIndex((w) => x < w.getBoundingClientRect().left);
    if (at > 0) return api.apply(t('op_cortar'), (d) => M.splitLine(d, g.line, at) !== null);
  }
}
