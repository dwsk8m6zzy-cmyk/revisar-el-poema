// Arranque y pantalla. Une el modelo, el historial, el guardado, el dibujo y los gestos.

import * as M from './model.js';
import { History } from './history.js';
import { Store, pickBackend, askPersistence, watchTabs } from './store.js';
import { t } from './i18n.js';
import { poem, tray, versoAVerso, homeLines, h } from './render.js';
import { attachGestures } from './gestures.js';

const $ = (s) => document.querySelector(s);
const main = $('#main');
const app = $('#app');

const ui = { view: 'cur', veil: false, focus: 0, size: 21, night: false, sel: new Set() };
let store, hist, tabs;

// ---------- avisos e informe de errores ----------

let toastTimer;
function toast(msg, action) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, msg);
  if (action) {
    const b = h('button', { text: action.label });
    b.onclick = action.run;
    el.append(b);
  }
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), action ? 9000 : 2600);
}

function report(err) {
  console.error(err);
  const info = { msg: String(err?.message || err), stack: String(err?.stack || '').slice(0, 1500), ua: navigator.userAgent, at: new Date().toISOString(), store: store?.kind };
  toast(info.msg, { label: t('errorCopia'), run: () => navigator.clipboard?.writeText(JSON.stringify(info, null, 2)) });
}
addEventListener('error', (e) => report(e.error || e.message));
addEventListener('unhandledrejection', (e) => report(e.reason));

// ---------- textos fijos ----------

function labels() {
  $('#toList').textContent = '‹ ' + t('poemas');
  const v = { orig: t('inicio'), both: t('losDos'), cur: t('final') };
  document.querySelectorAll('#views button').forEach((b) => { b.textContent = v[b.dataset.view]; });
  $('#save').textContent = t('guardar');
  const r = { veil: 'versoAVerso', smaller: 'letra', bigger: 'letra', night: 'noche', restore: 'restaurar', undo: 'deshacer', redo: 'rehacer' };
  for (const [id, k] of Object.entries(r)) {
    const b = $('#' + id);
    b.querySelector('span').textContent = id === 'smaller' || id === 'bigger' ? '' : t(k);
    b.setAttribute('aria-label', t(k));
    b.title = t(k);
  }
}

// ---------- pantalla de inicio ----------

async function showStart() {
  hist = null;
  tabs?.open(null);
  history.replaceState(null, '', location.pathname);
  app.classList.add('norail');
  $('#rail').hidden = true;
  $('#views').hidden = $('#save').hidden = $('#toList').hidden = true;
  $('#title').textContent = t('app');
  document.title = t('app');

  const ta = h('textarea', { 'aria-label': t('pegaPoema'), placeholder: t('pegaPoema') });
  const ti = h('input', { class: 'btn', style: 'flex:1;min-width:180px', placeholder: t('tituloOpc') });
  const au = h('input', { class: 'btn', style: 'flex:1;min-width:180px', placeholder: t('autorOpc') });
  const go = h('button', { class: 'btn primary', text: t('empezar') });
  go.onclick = async () => {
    if (!ta.value.trim()) return toast(t('poemaVacio'));
    const doc = M.createDoc(ta.value, { title: ti.value.trim(), author: au.value.trim() });
    await store.put(doc);
    askPersistence();
    open(doc);
  };

  const list = h('ul', { class: 'list' });
  const docs = await store.list();
  for (const d of docs) {
    const b = h('button', { class: 'open' }, d.title || '—', ' ', h('small', { text: (d.author ? d.author + ' · ' : '') + new Date(d.updated).toLocaleString() }));
    b.onclick = async () => open(await store.load(d.id));
    list.append(h('li', {}, b));
  }

  const dl = h('button', { class: 'btn', text: t('descargarCopia') });
  dl.onclick = async () => download(`revisar-el-poema-copia-${new Date().toISOString().slice(0, 10)}.json`, await store.backup());
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
  const up = h('button', { class: 'btn', text: t('recuperarCopia') });
  up.onclick = () => file.click();
  file.onchange = async () => {
    try {
      const n = await store.restoreBackup(JSON.parse(await file.files[0].text()));
      toast(t('copiaRecuperada', { n }));
      showStart();
    } catch { toast(t('copiaMala')); }
  };

  main.replaceChildren(h('div', { class: 'start' },
    h('h2', { text: t('nuevo') }), ta, h('div', { class: 'row' }, ti, au), h('div', { class: 'row' }, go),
    h('h2', { text: t('tusPoemas'), style: 'margin-top:32px' }),
    docs.length ? list : h('p', { style: 'color:var(--mute)', text: t('ningunPoema') }),
    h('div', { class: 'row', style: 'margin-top:20px' }, dl, up, file),
    store.durable ? null : h('p', { style: 'color:var(--del)', text: t('sinGuardarDurable') })));
}

function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---------- revisión ----------

function open(doc) {
  if (!doc) return showStart();
  hist = new History(doc);
  hist.on((d, label) => {
    draw();
    store.autosave(d).catch(report);
    if (label.startsWith('undo:')) toast(t('deshecho', { x: label.slice(5) }));
    if (label.startsWith('redo:')) toast(t('rehecho', { x: label.slice(5) }));
  });
  ui.sel.clear();
  ui.focus = 0;
  history.replaceState(null, '', '#p=' + encodeURIComponent(doc.id));
  tabs?.open(doc.id);
  app.classList.remove('norail');
  $('#rail').hidden = false;
  $('#views').hidden = $('#save').hidden = $('#toList').hidden = false;
  draw();
}

function draw() {
  if (!hist) return;
  const doc = hist.doc;
  $('#title').textContent = doc.title || t('app');
  document.title = (doc.title ? doc.title + ' · ' : '') + t('app');
  document.querySelectorAll('#views button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === ui.view)));
  $('#undo').disabled = !hist.canUndo;
  $('#redo').disabled = !hist.canRedo;
  $('#veil').setAttribute('aria-pressed', String(ui.veil));

  const scroll = scrollY;
  const live = M.liveWords(doc);
  const home = homeLines(doc);
  let content;
  if (ui.view === 'both') {
    content = h('div', {},
      h('div', { class: 'cols two' },
        h('section', { class: 'col' }, h('h2', { text: t('inicio') }), poem(doc, 'orig', { live })),
        h('section', { class: 'col' }, h('h2', { text: t('final') }), poem(doc, 'cur', { homeLine: home }), tray(doc))),
      h('section', { class: 'sheet', style: 'margin-top:36px' }, h('h2', { class: 'col', style: 'font:500 12px var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--mute)', text: t('versoAVerso') }), versoAVerso(doc)));
  } else if (ui.view === 'orig') {
    content = h('div', { class: 'sheet' }, poem(doc, 'orig', { live }));
  } else {
    content = h('div', { class: 'sheet' }, poem(doc, 'cur', { homeLine: home }), tray(doc));
  }
  main.replaceChildren(content);
  for (const w of ui.sel) main.querySelectorAll(`.w[data-w="${w}"]`).forEach((e) => e.classList.add('sel'));
  applyVeil();
  scrollTo(0, scroll);
}

function applyVeil() {
  main.querySelectorAll('.poem').forEach((p) => {
    p.classList.toggle('veil', ui.veil);
    const lines = [...p.querySelectorAll('.line')];
    if (!lines.length) return;
    ui.focus = Math.max(0, Math.min(ui.focus, lines.length - 1));
    lines.forEach((l, i) => l.classList.toggle('focus', i === ui.focus));
  });
}

function apply(label, fn) {
  try {
    hist.apply(label, fn);
  } catch (e) { report(e); }
}

// ---------- reescribir una palabra ----------

function edit(span) {
  const wid = span.dataset.w;
  const r = span.getBoundingClientRect();
  const input = h('input', { class: 'editor', value: span.textContent, 'aria-label': t('op_editar'), autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false' });
  input.style.left = r.left + scrollX - 5 + 'px';
  input.style.top = r.top + scrollY - 3 + 'px';
  input.style.width = Math.max(90, r.width + 40) + 'px';
  document.body.append(input);
  input.focus();
  input.select();
  let done = false;
  const finish = (ok) => {
    if (done) return;
    done = true;
    input.remove();
    if (!ok || input.value === span.textContent) return;
    apply(t('op_editar'), (d) => (input.value.trim() ? M.editWord(d, wid, input.value).length > 0 : M.toTray(d, wid)));
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

// ---------- botones, teclado, toques con varios dedos ----------

function wire() {
  $('#toList').onclick = async () => { if (hist) await store.flush(hist.doc); showStart(); };
  $('#views').onclick = (e) => { const b = e.target.closest('button'); if (b) { ui.view = b.dataset.view; draw(); } };
  $('#save').onclick = async () => {
    try { toast(t('guardadoN', { n: await store.save(hist.doc) })); } catch (e) { report(e); }
  };
  $('#undo').onclick = () => hist?.undo();
  $('#redo').onclick = () => hist?.redo();
  $('#veil').onclick = () => { ui.veil = !ui.veil; draw(); };
  $('#night').onclick = () => setNight(!ui.night);
  $('#smaller').onclick = () => setSize(ui.size - 1);
  $('#bigger').onclick = () => setSize(ui.size + 1);
  $('#restore').onclick = () => { if (confirm(t('confirmarRestaurar'))) apply(t('op_restaurar'), (d) => M.restore(d)); };

  addEventListener('keydown', (e) => {
    if (!hist || e.target.closest('input, textarea')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? hist.redo() : hist.undo(); }
    else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); hist.redo(); }
    else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); $('#save').click(); }
    else if (ui.veil && (e.key === 'ArrowDown' || e.key === 'ArrowRight')) { ui.focus++; applyVeil(); }
    else if (ui.veil && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) { ui.focus--; applyVeil(); }
  });

  // Toque con dos dedos: deshacer. Con tres: rehacer.
  let multi = null;
  main.addEventListener('touchstart', (e) => {
    if (e.touches.length >= 2) multi = { n: e.touches.length, at: performance.now(), moved: false, x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  main.addEventListener('touchmove', (e) => {
    if (multi && Math.hypot(e.touches[0].clientX - multi.x, e.touches[0].clientY - multi.y) > 12) multi.moved = true;
  }, { passive: true });
  main.addEventListener('touchend', (e) => {
    if (!multi || e.touches.length) return;
    const m = multi;
    multi = null;
    if (m.moved || performance.now() - m.at > 300 || !hist) return;
    m.n === 2 ? hist.undo() : hist.redo();
  });

  // En verso a verso, tocar un verso lo enfoca.
  main.addEventListener('click', (e) => {
    if (!ui.veil) return;
    const l = e.target.closest('.line');
    if (!l) return;
    const lines = [...l.parentElement.querySelectorAll('.line')];
    ui.focus = lines.indexOf(l);
    applyVeil();
  });

  addEventListener('visibilitychange', () => { if (document.hidden && hist) store.flush(hist.doc).catch(() => {}); });
  addEventListener('pagehide', () => { if (hist) store.flush(hist.doc).catch(() => {}); });

  attachGestures(main, {
    apply,
    select: (w) => { ui.sel.has(w) ? ui.sel.delete(w) : ui.sel.add(w); draw(); },
    edit,
  });
}

async function setSize(n) {
  ui.size = Math.max(15, Math.min(32, n));
  document.documentElement.style.setProperty('--poem-size', ui.size + 'px');
  store.setSettings({ size: ui.size });
}
async function setNight(on) {
  ui.night = on;
  document.documentElement.dataset.theme = on ? 'dark' : 'light';
  $('#night').setAttribute('aria-pressed', String(on));
  store.setSettings({ night: on });
}

// ---------- arranque ----------

async function boot() {
  labels();
  store = new Store(await pickBackend());
  const s = await store.settings();
  if (s.size) { ui.size = s.size; document.documentElement.style.setProperty('--poem-size', s.size + 'px'); }
  if (s.night) setNight(true);
  tabs = watchTabs(() => toast(t('otraPestana')));
  wire();
  const id = decodeURIComponent((location.hash.match(/p=([^&]+)/) || [])[1] || '');
  const doc = id ? await store.load(id) : null;
  doc ? open(doc) : showStart();
}

boot().catch(report);
