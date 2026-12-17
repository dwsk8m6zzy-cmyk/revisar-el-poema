// Gramática de gestos (docs/DISENO.md). Umbral de quietud: 0,5 s.
//
// Palabra:   un toque → seleccionarla (otro toque la suelta); doble toque → todo el verso;
//            tocar y deslizar enseguida → seleccionar como un texto: palabra a palabra en el
//            verso y, al pasar a otro verso, todo lo que queda entre medio (si se empieza sobre
//            la selección, se extiende desde su ancla);
//            quieto medio segundo y mover → se levanta (o toda la selección, si está seleccionada);
//            quieto y soltar sin mover → reescribirla (varias palabras separadas por espacios entran todas;
//            vacía, la palabra va a En espera).
// Verso vacío: un toque → escribir en él.
// Número:    un toque → seleccionar el verso; quieto y mover → se levanta el verso (o el bloque seleccionado);
//            deslizar por la columna de números → seleccionar varios versos;
//            doble toque → unir con el verso de arriba.
// Blanco del verso: doble toque entre palabras → cortar; a la derecha → verso nuevo;
//            a la izquierda de la primera palabra → unir con el de arriba.
// En espera: quieto y mover una unidad → devolverla al poema o llevarla a Elaborar.
// Elaborar:  quieto y mover una tarjeta → reintegrar en ese lugar.
// Destinos:  En espera, Elaborar, entre versos, entre palabras.

import * as M from './model.js';
import { t } from './i18n.js';

export const HOLD = 500;
const SLOP = 8;
const DOUBLE = 320;

export function attachGestures(root, api) {
  // api: { doc(), apply(label, fn), sel(), setSel(sel), clearSel(), select(wid), edit(span), confirm(msg) }
  let p = null;
  let lastTap = null;

  const poemEl = () => root.querySelector('.poem[data-which=cur]');

  root.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || p) return;
    if (e.target.closest('button, input, textarea')) return;
    const inCur = !!e.target.closest('.poem[data-which=cur]');
    const unitEl = e.target.closest('[data-unit]');
    const cardEl = e.target.closest('[data-ecard]');
    if (!inCur && !unitEl && !cardEl) return;
    // el título (verso 0) se reescribe con su propio campo: sus palabras no se arrastran a los versos
    // salvo al marcar: resaltar y subrayar el título es como marcar cualquier verso
    if (api.lectura?.()) return; // en Lectura el poema solo se lee
    const marcando = !!api.marcando?.();
    const l0 = e.target.closest('.l0');
    if (l0 && !marcando) return;
    // al marcar, un toque en el título cerca de una palabra (sobre el blanco, la itálica) cuenta como esa palabra
    const w = inCur ? e.target.closest('.w') || (l0 ? cercana(l0, e.clientX) : null) : null;
    if (l0 && !w) return;
    const num = inCur ? e.target.closest('.num') : null;
    const line = inCur ? e.target.closest('.line') : null;
    p = {
      id: e.pointerId, x: e.clientX, y: e.clientY, lifted: false, moved: false,
      w: w?.dataset.w, wEl: w, num: !!num, line: line?.dataset.id,
      unit: unitEl?.dataset.unit, unitEl, card: cardEl?.dataset.ecard, cardEl,
    };
    if (w) p.anchor = selected(p.w) ? farEnd(p.w) : p.w; // sobre la selección, se extiende: queda fijo el extremo lejano
    if (num) p.rangeFrom = p.line;
    if (w || num || unitEl || cardEl) {
      try { root.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
      // al marcar no se levanta ni se reescribe: mantener el dedo es solo seleccionar más despacio
      if (!marcando) p.timer = setTimeout(() => lift(), HOLD);
    }
  });

  root.addEventListener('pointermove', (e) => {
    if (!p || e.pointerId !== p.id) return;
    const d = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (p.mode === 'flow') {
      e.preventDefault();
      if (e.clientY > innerHeight - 48) scrollBy(0, 14);
      else if (e.clientY < 48) scrollBy(0, -14);
      return flowSelect(e.clientX, e.clientY);
    }
    if (p.mode === 'range') return selectRange(e.clientY);
    if (!p.lifted) {
      if (d <= SLOP) return;
      clearTimeout(p.timer);
      p.moved = true;
      if (p.rangeFrom) { p.mode = 'range'; selectRange(e.clientY); }
      else if (p.anchor) { p.mode = 'flow'; flowSelect(e.clientX, e.clientY); }
      return;
    }
    p.moved = true;
    e.preventDefault();
    p.ghost.style.left = e.clientX + 'px';
    p.ghost.style.top = e.clientY + 'px';
    p.target = target(e.clientX, e.clientY);
  });

  const end = (e, cancelled) => {
    if (!p || e.pointerId !== p.id) return;
    clearTimeout(p.timer);
    const g = p;
    p = null;
    cleanup(g);
    if (g.mode === 'range' || g.mode === 'flow') return;
    if (g.lifted) {
      if (cancelled) return;
      if (!g.moved && g.what === 'word' && g.wEl) return api.edit(g.wEl);
      return drop(g);
    }
    if (cancelled || g.moved) return;
    tap(e, g);
  };
  root.addEventListener('pointerup', (e) => end(e, false));
  root.addEventListener('pointercancel', (e) => end(e, true));
  document.addEventListener('touchmove', (e) => { if (p?.lifted || p?.mode) e.preventDefault(); }, { passive: false });
  root.addEventListener('contextmenu', (e) => { if (e.target.closest('.w, .num, [data-unit], [data-ecard]')) e.preventDefault(); });

  // ---------- selección ----------

  /** La palabra del título más cercana a esa x (el título es más chico y en itálica: cuesta acertarle). */
  function cercana(l0, x) {
    let best = null, bd = Infinity;
    for (const el of l0.querySelectorAll('.w')) {
      const r = el.getBoundingClientRect();
      const d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (d < bd) { bd = d; best = el; }
    }
    return best;
  }

  // al marcar, el título (verso 0) es un renglón más para recorrer
  const renglones = () => poemEl().querySelectorAll(api.marcando?.() ? '.l0, .line' : '.line');

  function lineAtY(y) {
    let best = null, bd = Infinity;
    for (const l of renglones()) {
      const r = l.getBoundingClientRect();
      const d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      if (d < bd) { bd = d; best = l; }
    }
    return best;
  }

  function selectRange(y) {
    const lines = [...poemEl().querySelectorAll('.line')];
    const a = lines.findIndex((l) => l.dataset.id === p.rangeFrom);
    const b = lines.indexOf(lineAtY(y));
    if (a < 0 || b < 0) return;
    const [i, j] = a <= b ? [a, b] : [b, a];
    api.setSel({ lines: lines.slice(i, j + 1).map((l) => l.dataset.id), words: [] });
  }

  const selected = (w) => { const s = api.sel(); return s.words.has(w) || [...s.lines].some((id) => root.querySelector(`.line[data-id="${id}"] .w[data-w="${w}"]`)); };

  /** El extremo de la selección más lejano a esa palabra, en el orden del poema. */
  function farEnd(w) {
    const ws = [...poemEl().querySelectorAll('.w')].map((el) => el.dataset.w).filter(selected);
    if (ws.length < 2) return w;
    const i = ws.indexOf(w);
    return i < ws.length - 1 - i ? ws.at(-1) : ws[0];
  }

  /** Selección como en un texto: del ancla hasta donde está el dedo o el lápiz. */
  function flowSelect(x, y) {
    const lines = [...renglones()].filter((l) => l.querySelector('.w'));
    const flat = [];
    lines.forEach((l, li) => l.querySelectorAll('.w').forEach((el) => flat.push({ w: el.dataset.w, el, li })));
    const A = flat.findIndex((f) => f.w === p.anchor);
    const lineEl = lineAtY(y);
    const li = lines.indexOf(lineEl);
    if (A < 0 || li < 0) return;
    const inLine = flat.filter((f) => f.li === li);
    const ar = flat[A].el.getBoundingClientRect();
    const forward = li > flat[A].li || (li === flat[A].li && x > ar.left + ar.width / 2);
    // una palabra entra en cuanto el dedo pasa un tercio de ella
    const k = inLine.filter((f) => { const r = f.el.getBoundingClientRect(); return forward ? r.left + r.width / 3 < x : r.right - r.width / 3 < x; }).length;
    const F = flat.indexOf(inLine[0]) + k;
    const [i, j] = forward ? [A, Math.max(A, F - 1)] : [Math.min(F, A), A];
    const ws = flat.slice(i, j + 1);
    // si quedan versos enteros, se seleccionan como versos
    const touched = [...new Set(ws.map((f) => f.li))];
    const whole = touched.every((n) => !lines[n].classList.contains('l0') && flat.filter((f) => f.li === n).every((f) => ws.includes(f)));
    if (whole) api.setSel({ lines: touched.map((n) => lines[n].dataset.id), words: [] });
    else api.setSel({ lines: [], words: ws.map((f) => f.w) });
  }

  // ---------- levantar ----------

  function lift() {
    if (!p) return;
    const sel = api.sel();
    p.lifted = true;
    const ghost = document.createElement('div');
    ghost.className = 'ghost';
    const els = [];
    if (p.card) {
      p.what = 'card';
      ghost.textContent = p.cardEl.querySelector('strong').textContent;
      els.push(p.cardEl);
    } else if (p.unit) {
      p.what = 'unit';
      const k = p.unitEl.className.match(/k-(\w+)/)[1];
      p.unitKind = k;
      ghost.textContent = p.unitEl.textContent.trim().slice(0, 60);
      els.push(p.unitEl);
    } else if (p.num && sel.lines.has(p.line) && sel.lines.size > 1) {
      p.what = 'lines';
      p.ids = [...sel.lines];
      ghost.classList.add('line-ghost');
      ghost.textContent = t('seleccion', { n: p.ids.length });
      p.ids.forEach((id) => els.push(root.querySelector(`.line[data-id="${id}"]`)));
    } else if (p.num) {
      p.what = 'lines';
      p.ids = [p.line];
      const lineEl = root.querySelector(`.line[data-id="${p.line}"]`);
      ghost.classList.add('line-ghost');
      ghost.textContent = lineEl.querySelector('.ws').textContent;
      els.push(lineEl);
    } else if (p.w && sel.lines.size && selected(p.w)) {
      // la palabra está en versos seleccionados enteros: se levantan esos versos
      p.what = 'lines';
      p.ids = [...sel.lines];
      ghost.classList.add('line-ghost');
      ghost.textContent = p.ids.length > 1 ? t('seleccion', { n: p.ids.length }) : root.querySelector(`.line[data-id="${p.ids[0]}"] .ws`)?.textContent;
      p.ids.forEach((id) => els.push(root.querySelector(`.line[data-id="${id}"]`)));
    } else if (p.w && sel.words.has(p.w) && sel.words.size > 1) {
      p.what = 'words';
      p.ids = [...sel.words];
      ghost.textContent = p.ids.map((w) => root.querySelector(`.w[data-w="${w}"]`)?.textContent).join(' ');
      p.ids.forEach((w) => els.push(root.querySelector(`.w[data-w="${w}"]`)));
    } else {
      p.what = 'word';
      ghost.textContent = p.wEl.textContent;
      els.push(p.wEl);
    }
    els.forEach((x) => x?.classList.add('lifted'));
    p.els = els;
    ghost.style.left = p.x + 'px';
    ghost.style.top = p.y + 'px';
    document.body.append(ghost);
    p.ghost = ghost;
    navigator.vibrate?.(8);
  }

  function cleanup(g) {
    g.ghost?.remove();
    g.els?.forEach((x) => x?.classList.remove('lifted'));
    root.querySelectorAll('.caret, .linedrop').forEach((x) => x.remove());
    root.querySelectorAll('.over').forEach((x) => x.classList.remove('over'));
  }

  // ---------- destinos ----------

  function zoneAt(x, y) {
    for (const [sel, name] of [['[data-tray]:not(.elab)', 'tray'], ['[data-elab-zone]', 'elab']]) {
      const z = root.querySelector(sel);
      if (!z) continue;
      const r = z.getBoundingClientRect();
      if (x >= r.left - 20 && x <= r.right + 20 && y >= r.top - 10 && y <= r.bottom + 10) return [name, z];
    }
    return [null, null];
  }

  function target(x, y) {
    root.querySelectorAll('.caret, .linedrop').forEach((c) => c.remove());
    root.querySelectorAll('.over').forEach((c) => c.classList.remove('over'));
    const [zone, el] = zoneAt(x, y);
    if (zone) {
      // una tarjeta de Elaborar no vuelve a Elaborar
      if (zone === 'elab' && p.what === 'card') return null;
      if (zone === 'tray' && p.what === 'card') return null;
      el.classList.add('over');
      return { zone };
    }
    const pr = poemEl()?.getBoundingClientRect();
    if (!pr || y > pr.bottom + 40 || y < pr.top - 40) return null;
    const byLines = p.what === 'lines' || p.what === 'card' || (p.what === 'unit' && (p.unitKind === 'verso' || p.unitKind === 'bloque'));
    return byLines ? lineTarget(y) : wordTarget(x, y);
  }

  function wordTarget(x, y) {
    const best = lineAtY(y);
    if (!best) return null;
    const words = [...best.querySelectorAll('.w')];
    let index = words.length;
    for (let i = 0; i < words.length; i++) {
      const r = words[i].getBoundingClientRect();
      if (y < r.top - 4 && i > 0) continue;
      if (x < r.left + r.width / 2 && y <= r.bottom + 4) { index = i; break; }
    }
    const caret = document.createElement('div');
    caret.className = 'caret';
    const ref = words[index] || words[words.length - 1];
    const lr = best.getBoundingClientRect();
    const rr = ref ? ref.getBoundingClientRect() : best.querySelector('.ws').getBoundingClientRect();
    caret.style.left = (words[index] ? rr.left - 4 : rr.right + 3) - lr.left + 'px';
    caret.style.top = rr.top - lr.top + 4 + 'px';
    caret.style.height = Math.max(18, rr.height - 8) + 'px';
    best.append(caret);
    return { line: best.dataset.id, index };
  }

  function lineTarget(y) {
    const poem = poemEl();
    const rows = [...poem.children].filter((c) => c.tagName === 'DIV' && !c.classList.contains('linedrop')); // sin la capa del lápiz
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
    return { at: index };
  }

  async function drop(g) {
    const tg = g.target;
    if (!tg) return;
    const done = (r) => { if (r !== false) api.clearSel(); return r; };
    if (g.what === 'card') {
      return done(api.reintegrate(g.card, tg.at));
    }
    if (g.what === 'unit') {
      if (tg.zone === 'elab') return api.apply(t('op_elaborar'), (d) => M.elaborate(d, { unit: g.unit }) !== null);
      if (tg.zone) return;
      if (tg.line) {
        const res = M.placeUnit(M.clone(api.doc()), g.unit, tg);
        if (res === 'confirmar' && !(await api.confirm(t('confirmarVersoDentro')))) return;
        return api.apply(t('op_devolver'), (d) => M.placeUnit(d, g.unit, tg, true) === true);
      }
      return api.apply(t('op_devolver'), (d) => M.placeUnit(d, g.unit, tg) === true);
    }
    if (g.what === 'word') {
      if (tg.zone === 'tray') return api.apply(t('op_espera'), (d) => M.toTray(d, g.w));
      if (tg.zone === 'elab') return done(api.apply(t('op_elaborar'), (d) => M.elaborate(d, { words: [g.w] }) !== null));
      return api.apply(t('op_moverPalabra'), (d) => M.moveWord(d, g.w, tg.line, tg.index));
    }
    const sel = g.what === 'lines' ? { lines: g.ids } : { words: g.ids };
    if (tg.zone === 'tray') return done(api.apply(t('op_espera'), (d) => M.selectionToTray(d, sel) !== false));
    if (tg.zone === 'elab') return done(api.apply(t('op_elaborar'), (d) => M.elaborate(d, sel) !== null));
    if (g.what === 'lines') return done(api.apply(g.ids.length > 1 ? t('op_moverSeleccion') : t('op_moverVerso'), (d) => M.moveLines(d, g.ids, tg.at)));
    if (tg.line) return done(api.apply(t('op_moverSeleccion'), (d) => M.moveWords(d, g.ids, tg.line, tg.index)));
  }

  // ---------- toques ----------

  function tap(e, g) {
    const now = performance.now();
    const isDouble = lastTap && now - lastTap.at < DOUBLE && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24;
    lastTap = isDouble ? null : { at: now, x: e.clientX, y: e.clientY };
    if (g.w && !isDouble) {
      // un toque selecciona la palabra; otro toque sobre la única seleccionada la suelta
      const s = api.sel();
      if (s.words.size === 1 && s.words.has(g.w) && !s.lines.size) return api.clearSel();
      return api.setSel({ lines: [], words: [g.w] });
    }
    if (!isDouble) {
      // un toque en un verso vacío abre dónde escribirlo
      if (!g.num && g.line && api.escribir) {
        const el = root.querySelector(`.poem[data-which=cur] .line.empty[data-id="${g.line}"]`);
        if (el) return api.escribir(g.line);
      }
      // un toque en el número selecciona ese verso (o lo quita de la selección)
      if (g.num && g.line) api.toggleLine(g.line);
      return;
    }
    if (g.num) api.clearSel();
    if (g.unit || g.card) return;
    if (g.w && !g.line) return api.setSel({ lines: [], words: [...g.wEl.closest('.l0').querySelectorAll('.w')].map((el) => el.dataset.w) }); // doble toque en el título: todo el título
    if (g.w) return api.setSel({ lines: [g.line], words: [] }); // doble toque: todo el verso
    if (!g.line) return;
    if (g.num) return api.apply(t('op_unir'), (d) => M.joinLine(d, g.line));
    const lineEl = root.querySelector(`.line[data-id="${g.line}"]`);
    if (!lineEl || !lineEl.closest('.poem[data-which=cur]')) return;
    const words = [...lineEl.querySelectorAll('.w')];
    const x = e.clientX;
    if (!words.length || x > words[words.length - 1].getBoundingClientRect().right) {
      return api.apply(t('op_versoNuevo'), (d) => M.insertLine(d, g.line));
    }
    if (x < words[0].getBoundingClientRect().left) return api.apply(t('op_unir'), (d) => M.joinLine(d, g.line));
    const at = words.findIndex((w) => x < w.getBoundingClientRect().left);
    if (at > 0) return api.apply(t('op_cortar'), (d) => M.splitLine(d, g.line, at) !== null);
  }
}
