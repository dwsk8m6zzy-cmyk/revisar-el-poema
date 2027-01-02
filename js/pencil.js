// Lápiz en pantalla: paleta, captura del trazo y dibujo enganchado a palabras.
// La forma la decide ink.js (puro); la anidación, nest.js; el aspecto, legend.js.
// Ver docs/DISENO.md: «Lápiz: la forma decide», «una paleta, dos puntas»,
// «Libertad ante el sistema».

import { uid, withTitle } from './model.js';
import { classify, toLocal, fromLocal, simplify, nestPath, figurePath, ovalo, wordLink, linkLevels, wave, polyPath, bbox, bandsPath } from './ink.js';
import { layout, rightArc, resolveThemes, LETTERS } from './nest.js';
import { STYLES, COLORS } from './legend.js';
import { GROUPS, SHAPES, normEnd, tapLook, clearLook, count, themeOf, migrateStroke } from './heads.js';
import { t } from './i18n.js';
import { h } from './render.js';
import { contornoEscalera } from './conceptos.js';
import { preguntar, pedir } from './dialogo.js';

const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  return e;
};

const RED = '#d0312d', BLUE = '#3b6fc6', GOLD = '#c99a06', HIGH = '#e08a3c', LOW = '#8a837a', GOOD = '#4f8a5b', SOFT = '#b5524b';
const THEMES = LETTERS;
const OFF_THEME = '···';

// Dibujo chico de cada signo, para los botones de la paleta (cuadro 24 × 16, punta hacia la derecha).
// En los signos dobles la línea llega al primero; el segundo queda más allá, con un poco de aire.
const ICON = {
  ninguno: '<path d="M3 8h18"/>',
  barra: '<path d="M3 8h13M16 3v10"/>',
  'doble-barra': '<path d="M3 8h13M16 3v10M20 3v10"/>',
  media: '<path d="M3 8h13M11 3l5 5"/>',
  'dos-copetes': '<path d="M3 8h13M11 3l5 5M16 3l5 5"/>',
  // dilema: la uve al revés, abierta hacia adelante (bifurcación)
  dilema: '<path d="M3 8h11M14 8l6-5M14 8l6 5"/>',
  // seleccionar: un semicírculo perfecto, como el dilema al revés (la C invertida): elige, accede
  seleccionar: '<path d="M3 8h14M12 3c2.8 0 5 2.2 5 5s-2.2 5-5 5"/>',
  // transición: la uve ondulada, entre ≻ y ⊱ (como una uve manuscrita)
  transicion: '<path d="M3 8h14M10.5 1.5c0 2.6 2 4.8 6.5 6.5M10.5 14.5c0-2.6 2-4.8 6.5-6.5"/>',
  // transformación: atajo de ↦; la cola es tan alta como la cabeza, más corta que la barra
  transformacion: '<path d="M4 8h12M4 4v8M11 3l5 5-5 5"/>',
  vertice: '<path d="M3 8h13M11 3l5 5-5 5"/>',
  'doble-vertice': '<path d="M3 8h13M11 3l5 5-5 5M16 3l5 5-5 5"/>',
  sube: `<path d="M12 14V3M8 7l4-4 4 4" stroke="${RED}"/>`,
  baja: `<path d="M12 2v11M8 9l4 4 4-4" stroke="${BLUE}"/>`,
  abstracto: '<circle cx="12" cy="8" r="5"/>',
  saturacion: '<circle cx="12" cy="8" r="5"/><circle cx="12" cy="8" r="1.4" fill="currentColor"/>',
  concreto: '<circle cx="12" cy="8" r="5" fill="currentColor"/>',
  positivo: `<circle cx="12" cy="8" r="5" stroke="${GOLD}"/><path d="M12 5v6M9 8h6" stroke="${GOLD}"/>`,
  negativo: '<circle cx="12" cy="8" r="5"/><path d="M9 8h6"/>',
  'rel-alta': `<path d="M12 3l5 9H7z" fill="${HIGH}" stroke="${HIGH}"/>`,
  'rel-baja': `<path d="M12 13l5-9H7z" fill="${LOW}" stroke="${LOW}"/>`,
  agramatical: '<path d="M12 3v10M7.7 5.5l8.6 5M16.3 5.5l-8.6 5"/>',
  anomalo: '<path d="M10.5 3L9 13M15.5 3L14 13M7.5 6.3h10M6.5 9.7h10"/>',
  variacion: '<circle cx="8.5" cy="5" r="1.8"/><circle cx="15.5" cy="11" r="1.8"/><path d="M16 3.5L8 12.5"/>',
  funciona: `<path d="M7.5 8.5l3 3L17 4.5" stroke="${GOOD}" stroke-width="1.9"/>`,
  'no-funciona': `<path d="M8.5 4.5l7 7M15.5 4.5l-7 7" stroke="${SOFT}"/>`,
  'a-revisar': `<path d="M9.6 5.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4M12 12.6v.1" stroke="${LOW}"/>`,
};
const STYLE_ICON = {
  continuo: '<path d="M2 8h20"/>',
  punteado: '<path d="M2 8h20" stroke-dasharray="0.1 4" stroke-linecap="round" stroke-width="2.2"/>',
  cortado: '<path d="M2 8h20" stroke-dasharray="5 3"/>',
  gruesa: '<path d="M2 8h20" stroke-width="3.2"/>',
  doble: '<path d="M2 6h20M2 10h20"/>',
  ondulante: '<path d="M2 8q2.5-4 5 0t5 0 5 0 5 0"/>',
};
const NEST_ICON = {
  corchete: '<path d="M16 2H9v12h7"/>',
  llave: '<path d="M16 2q-4 0-4 3v1q0 2-3 2 3 0 3 2v1q0 3 4 3"/>',
  parentesis: '<path d="M15 2q-6 6 0 12"/>',
};
const icon = (inner) => {
  const s = sv('svg', { viewBox: '0 0 24 16', width: 24, height: 16, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
  s.innerHTML = inner;
  return s;
};

// Paleta personal: los signos libres (escritos o dibujados) quedan en el navegador de cada uno.
const MINE = 'revisar.signos';
const loadMine = () => { try { return JSON.parse(localStorage.getItem(MINE) || '[]').filter((x) => x && (x.texto || x.trazo)); } catch { return []; } };
const saveMine = (list) => { try { localStorage.setItem(MINE, JSON.stringify(list.slice(0, 16))); } catch { /* sin lugar */ } };
const mineKey = (x) => x.trazo || x.texto;
function remember(sign) {
  const list = loadMine().filter((x) => mineKey(x) !== mineKey(sign));
  list.unshift(sign);
  saveMine(list);
}
function forget(sign) { saveMine(loadMine().filter((x) => mineKey(x) !== mineKey(sign))); }

/** Un trazo hecho a mano, llevado a un cuadro de 24 × 24 para usarlo como signo. */
function toSign(pts) {
  const b = bbox(pts);
  const k = 18 / Math.max(b.w, b.h, 1);
  const ox = 12 - (b.w * k) / 2, oy = 12 - (b.h * k) / 2;
  return polyPath(simplify(pts, 0.8).map((p) => ({ x: ox + (p.x - b.x0) * k, y: oy + (p.y - b.y0) * k })));
}

const isShape = (x) => x.s && (SHAPES.includes(x.s) || x.s === 'cola');
// cuánto avanza cada cabeza más allá del punto donde llega la línea (ver glyph):
// la punta de la línea se aleja de la palabra eso más el aire, así ninguna cabeza toca las letras
const ADELANTE = { dilema: 6.6, 'doble-vertice': 5, 'dos-copetes': 5, 'doble-barra': 4 };
const adelante = (list) => ADELANTE[normEnd(list).find(isShape)?.s] || 0;

export function createPencil(api) {
  // api: { doc(), apply(label, fn), toast(msg, action), redraw(), poemEl() }
  const pen = {
    on: false, tool: 'lapiz', style: 'continuo', end: 'final', lk: { h0: [], h1: [], hm: [] }, chosen: false,
    nestKind: 'corchete', color: '', menu: '', lastId: null, sawPen: false,
    compact: typeof matchMedia === 'function' && matchMedia('(max-width: 700px)').matches,
  };

  // ---------- paleta ----------

  const btn = (label, pressed, onclick, kids, extra = {}) => {
    const b = h('button', { type: 'button', class: 'pb', 'aria-label': label, title: label, 'aria-pressed': pressed == null ? null : String(!!pressed), ...extra }, kids ?? label);
    b.onclick = onclick;
    return b;
  };
  const set = (patch) => { Object.assign(pen, patch); api.redraw(); };
  // la punta que muestra la paleta: con «En los dos», la del final
  const shown = () => (pen.chosen ? (pen.end === 'inicio' ? pen.lk.h0 : pen.end === 'medio' ? pen.lk.hm : pen.lk.h1) : []);
  const base = () => (pen.chosen ? pen.lk : { h0: [], h1: [], hm: [] });
  const keep = (lk) => ({ h0: lk.h0, h1: lk.h1, hm: lk.hm });

  /** Un toque en un signo: se suma a la punta elegida (repetirlo es intensidad). */
  function chooseItem(item) {
    const lk = tapLook(base(), pen.end, item);
    set({ lk: keep(lk), chosen: true, tool: pen.tool === 'goma' ? 'lapiz' : pen.tool, menu: '' });
  }
  function clearEnd() {
    const lk = clearLook(base(), pen.end);
    set({ lk: keep(lk), chosen: true, tool: pen.tool === 'goma' ? 'lapiz' : pen.tool });
  }
  function setTheme(item) {
    const strip = (e) => normEnd(e).filter((x) => !x.tema);
    const b = base();
    let lk = { h0: normEnd(b.h0), h1: normEnd(b.h1), hm: normEnd(b.hm) };
    const keys = pen.end === 'medio' ? ['hm'] : pen.end === 'inicio' ? ['h0'] : pen.end === 'final' ? ['h1'] : ['h0', 'h1'];
    for (const k of keys) lk[k] = strip(lk[k]);
    if (item) lk = tapLook(lk, pen.end, item);
    set({ lk: keep(lk), chosen: true, menu: '' });
  }

  const sameFree = (x, m) => (m.trazo ? x.trazo === m.trazo : x.texto === m.texto);

  function panel() {
    if (!pen.on) return null;
    const row = (cls, ...kids) => h('div', { class: 'prow ' + cls }, ...kids);
    const tools = row('tools',
      btn(t('lapiz'), pen.tool === 'lapiz', () => set({ tool: 'lapiz' })),
      btn(t('recorte'), pen.tool === 'recorte', () => set({ tool: pen.tool === 'recorte' ? 'lapiz' : 'recorte' })),
      btn(t('blancoHerr'), pen.tool === 'blanco', () => set({ tool: pen.tool === 'blanco' ? 'lapiz' : 'blanco' }), null, { title: t('blancoHerrAyuda') }),
      btn(t('sello'), pen.tool === 'sello', () => set({ tool: pen.tool === 'sello' ? 'lapiz' : 'sello' })),
      btn(t('goma'), pen.tool === 'goma', () => set({ tool: 'goma' })),
      btn(t('borrarTodo'), null, () => clearAll(), null, { disabled: api.doc().strokes.length ? null : true }),
      h('span', { class: 'psp' }),
      btn(t('paleta'), null, () => set({ compact: !pen.compact, menu: '' }), null, { class: 'pb wide opciones', 'aria-expanded': String(!pen.compact) }),
      btn(t('cerrarLapiz'), null, () => set({ on: false })));
    if (pen.compact) return h('div', { class: 'penpanel compact', role: 'toolbar', 'aria-label': t('lapiz') }, tools);
    const styles = row('styles', h('span', { class: 'plabel', text: t('estilo') }),
      STYLES.map((s) => btn(t('st_' + s), pen.style === s, () => set({ style: s, tool: pen.tool === 'goma' ? 'lapiz' : pen.tool }), icon(STYLE_ICON[s]))));
    const margen = row('margen', h('span', { class: 'plabel', text: t('margen') }),
      ['corchete', 'llave', 'parentesis'].map((k) => btn(t('nk_' + k), pen.nestKind === k, () => set({ nestKind: k }), icon(NEST_ICON[k]))));
    const ends = row('ends', h('span', { class: 'plabel', text: t('punta') }),
      [['inicio', 'alPrincipio'], ['final', 'alFinal'], ['ambos', 'enLosDos'], ['medio', 'enElMedio']].map(([k, l]) => btn(t(l), pen.end === k, () => set({ end: k }), t(l), { class: 'pb wide' })));
    const cur = shown();
    const signBtn = (s, repeat) => {
      const n = count(cur, s);
      return btn(t('sg_' + s), n > 0, () => chooseItem({ s }), [icon(ICON[s]), repeat && n ? h('span', { class: 'cnt', text: String(n) }) : null]);
    };
    const th = themeOf(cur);
    const temaTxt = !th ? t('tema') : th.tema === 'auto' ? (th.estilo === 'numero' ? '1, 1.1…' : 'A, A.1…') : th.tema;
    const signs = row('signs',
      btn(t('sg_ninguno'), pen.chosen && !cur.length, () => clearEnd(), icon(ICON.ninguno)),
      GROUPS.flatMap((g) => [h('span', { class: 'psep' }), ...g.items.map((s) => signBtn(s, g.repeat))]),
      h('span', { class: 'psep' }),
      btn(t('tema'), !!th, () => set({ menu: pen.menu === 'tema' ? '' : 'tema' }), temaTxt, { class: 'pb wide', 'aria-expanded': String(pen.menu === 'tema') }));
    const own = row('own',
      loadMine().map((m) => {
        const sign = m.trazo ? (m.nombre ? { trazo: m.trazo, nombre: m.nombre } : { trazo: m.trazo }) : { texto: m.texto };
        const name = m.nombre || m.texto || t('signoPropio');
        const pick = btn(name, cur.some((x) => sameFree(x, m)), () => chooseItem(sign),
          m.trazo ? (() => { const i = icon(''); i.setAttribute('viewBox', '0 0 24 24'); i.setAttribute('width', 20); i.setAttribute('height', 20); i.append(sv('path', { d: m.trazo })); return i; })() : m.texto, { class: 'pb mine' });
        const del = btn(t('quitarSigno') + ': ' + name, null, async () => {
          if (!(await preguntar(t('confirmarQuitarSigno', { n: name })))) return;
          forget(m);
          api.redraw();
        }, '−', { class: 'pb del' });
        return h('span', { class: 'mineg' }, pick, del);
      }),
      btn(t('otroSigno'), null, async () => {
        const v = await pedir(t('escribiSigno'));
        if (v && v.trim()) { remember({ texto: v.trim() }); chooseItem({ texto: v.trim() }); }
      }, t('otro'), { class: 'pb wide' }),
      btn(t('dibujarSigno'), pen.tool === 'signo', () => set({ tool: pen.tool === 'signo' ? 'lapiz' : 'signo' }), t('dibujarSigno'), { class: 'pb wide' }));
    // el color va primero, arriba de todo: es lo que más se cambia
    const colors = row('colors', h('span', { class: 'plabel', text: t('color') }),
      btn(t('tinta'), !pen.color, () => set({ color: '' }), h('span', { class: 'sw', style: 'background:var(--ink)' })),
      COLORS.map((c) => btn(c.name.es, pen.color === c.hex, () => set({ color: c.hex }), h('span', { class: 'sw', style: `background:${c.hex}` }))));
    let menu = null;
    if (pen.menu === 'tema') {
      const is = (v) => th && th.tema === v;
      menu = row('menu',
        btn(t('temaLetras'), is('auto') && th.estilo !== 'numero', () => setTheme({ tema: 'auto', estilo: 'letra' }), t('temaLetras'), { class: 'pb wide' }),
        btn(t('temaNumeros'), is('auto') && th.estilo === 'numero', () => setTheme({ tema: 'auto', estilo: 'numero' }), t('temaNumeros'), { class: 'pb wide' }),
        THEMES.map((c) => btn(t('tema') + ' ' + c, is(c), () => setTheme({ tema: c }), c)),
        btn(t('otro'), th && th.tema !== 'auto' && th.tema !== OFF_THEME && !THEMES.includes(th.tema), async () => {
          const v = await pedir(t('escribiTema'), th && th.tema !== 'auto' ? th.tema : '');
          if (v != null && v.trim()) setTheme({ tema: v.trim() });
        }, t('otro'), { class: 'pb wide' }),
        btn(t('fueraTema'), is(OFF_THEME), () => setTheme({ tema: OFF_THEME }), OFF_THEME),
        btn(t('sinTema'), !th, () => setTheme(null), t('sinTema'), { class: 'pb wide' }));
    }
    return h('div', { class: 'penpanel', role: 'toolbar', 'aria-label': t('lapiz') }, colors, tools, styles, margen, ends, signs, menu, own);
  }

  // ---------- captura ----------

  let cur = null; // trazo en curso
  let erasing = null; // ids marcados para borrar en esta pasada

  // El lápiz toma el poema y sus márgenes: a la izquierda va la anidación, a la derecha las conexiones.
  const inPoem = (e) => {
    const el = e.target.closest?.('.poem[data-which=cur]');
    if (el) return el;
    const pe = document.querySelector('.poem[data-which=cur]');
    if (!pe) return null;
    if (pen.tool === 'signo') return pe; // un signo propio se puede dibujar en cualquier lugar libre
    const r = pe.getBoundingClientRect();
    return e.clientX > r.left - 160 && e.clientX < derecha(r) && e.clientY > r.top - 20 && e.clientY < r.bottom + 20 ? pe : null;
  };

  // el borde derecho del lápiz: un poco después del poema, y nunca sobre la columna de los comentarios
  const derecha = (r) => {
    const col = document.querySelector('.fcol')?.getBoundingClientRect();
    const tope = r.right + 40;
    return col && col.width && col.left > r.left ? Math.min(tope, col.left - 6) : tope;
  };

  function attach(root) {
    root.addEventListener('pointerdown', (e) => {
      if (!pen.on || e.button > 0) return;
      if (e.pointerType === 'pen') pen.sawPen = true;
      if (e.pointerType === 'touch' && pen.sawPen) return; // con lápiz, el dedo queda para desplazarse y los gestos
      if (e.target.closest('button, input, textarea, .penpanel, .rail, .top, .selbar, .elabbar, .tray, .elab')) return;
      const poemEl = inPoem(e);
      if (!poemEl) return;
      e.preventDefault();
      e.stopPropagation();
      try { root.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
      if (pen.tool === 'goma') { erasing = { id: e.pointerId, ids: new Set() }; eraseAt(e); return; }
      const r = poemEl.getBoundingClientRect();
      const live = sv('path', { class: 'live', d: '' });
      poemEl.querySelector('svg.ink')?.append(live);
      cur = { id: e.pointerId, tool: pen.tool, poemEl, r, pts: [{ x: e.clientX - r.left, y: e.clientY - r.top }], live };
    }, true);

    root.addEventListener('pointermove', (e) => {
      if (erasing && e.pointerId === erasing.id) { e.stopPropagation(); eraseAt(e); return; }
      if (!cur || e.pointerId !== cur.id) return;
      e.stopPropagation();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      // el lápiz no baja a los recuadros ni al Registro: lo que sale por arriba o por abajo del poema no se dibuja
      const alto = cur.poemEl.getBoundingClientRect(), tope = alto.top - 20, piso = alto.bottom + 28, der = derecha(alto);
      for (const q of evs.length ? evs : [e]) if (cur.tool === 'signo' || (q.clientY >= tope && q.clientY <= piso && q.clientX <= der)) cur.pts.push({ x: q.clientX - cur.r.left, y: q.clientY - cur.r.top });
      cur.live.setAttribute('d', polyPath(cur.pts));
    }, true);

    const end = (e, cancel) => {
      if (erasing && e.pointerId === erasing.id) {
        e.stopPropagation();
        const ids = [...erasing.ids];
        erasing = null;
        if (ids.length) api.apply(t('op_goma'), (d) => { d.strokes = d.strokes.filter((s) => !ids.includes(s.id)); return true; });
        else api.redraw();
        return;
      }
      if (!cur || e.pointerId !== cur.id) return;
      e.stopPropagation();
      const c = cur;
      cur = null;
      c.live.remove();
      if (!cancel) finish(c);
    };
    root.addEventListener('pointerup', (e) => end(e, false), true);
    root.addEventListener('pointercancel', (e) => end(e, true), true);
    // el trazo no desplaza la página
    document.addEventListener('touchmove', (e) => { if (cur || erasing) e.preventDefault(); }, { passive: false });
  }

  function eraseAt(e) {
    for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
      const g = el.closest?.('[data-stroke]');
      if (g && !erasing.ids.has(g.dataset.stroke)) { erasing.ids.add(g.dataset.stroke); g.classList.add('erased'); }
    }
  }

  // ---------- de trazo a forma ----------

  function finish(c) {
    if (pen.tool === 'signo') {
      if (c.pts.length < 3) return;
      const trazo = toSign(c.pts);
      pen.tool = 'lapiz';
      pedir(t('nombreSigno')).then((v) => {
        const nombre = (v || '').trim();
        remember({ trazo, nombre });
        chooseItem(nombre ? { trazo, nombre } : { trazo });
        api.toast(t('signoGuardado'));
      });
      return;
    }
    const geo = measure(c.poemEl);
    const tiny = bbox(c.pts).w < 10 && bbox(c.pts).h < 10;
    const verse = (pen.tool === 'sello' || tiny) ? verseAt(geo, c.pts[0]) : null;
    if (pen.tool === 'sello' || (verse && shown().length)) {
      // herramienta Sello: cualquier toque o trazo sobre una palabra pone ahí los signos elegidos, sin línea;
      // un toque a la izquierda del verso (entre el número y la primera letra) los pone en todo el verso
      const w = verse ? null : nearestWord(geo, c.pts[0]);
      const items = shown();
      if (!verse && (!w || Math.hypot(Math.max(w.x0 - c.pts[0].x, 0, c.pts[0].x - w.x1), Math.max(w.y0 - c.pts[0].y, 0, c.pts[0].y - w.y1)) > geo.em)) return;
      if (!items.length) { api.toast(t('elegiSignos')); return; }
      const st = { id: uid('k'), at: Date.now(), type: 'sello', color: pen.color || null, items };
      if (verse) st.line = verse; else st.w = w.id;
      fixAuto(st, api.doc());
      api.apply(t('op_lapiz'), (d) => { d.strokes.push(st); return true; });
      api.redraw();
      return;
    }
    if (pen.tool === 'blanco') {
      // blanco: las palabras por las que pasa el dedo quedan en blanco (conservan su lugar). Si el trazo
      // empieza sobre una palabra en blanco, el trazo es para sacar el blanco: solo se lo quita a las que
      // lo tenían, sin poner en blanco las demás.
      const doc = api.doc();
      let ws = tocadas(geo, c.pts);
      if (!ws.length) { const a = nearestWord(geo, c.pts[0]); if (!a || Math.hypot(Math.max(a.x0 - c.pts[0].x, 0, c.pts[0].x - a.x1), Math.max(a.y0 - c.pts[0].y, 0, c.pts[0].y - a.y1)) > geo.em) return; ws = [a.id]; }
      const B = new Set(doc.blancos || []);
      const primera = nearestWord(geo, c.pts[0]);
      const quitar = primera ? B.has(primera.id) : ws.every((w) => B.has(w));
      const cambian = ws.filter((w) => B.has(w) === quitar);
      if (!cambian.length) return;
      api.apply(t('op_blanco'), (d) => {
        const S = new Set(d.blancos || []);
        for (const w of cambian) quitar ? S.delete(w) : S.add(w);
        d.blancos = [...S];
        return true;
      });
      api.redraw();
      return;
    }
    if (pen.tool === 'recorte') {
      // recorte: el dedo dibuja; encierra solo las palabras por las que pasó (no todo lo que queda entre medio)
      const doc = api.doc();
      const flat = withTitle(doc).filter((l) => !l.gap && !l.slot).flatMap((l) => l.ws);
      let ws = tocadas(geo, c.pts).sort((x, y) => flat.indexOf(x) - flat.indexOf(y));
      if (!ws.length) { const a = nearestWord(geo, c.pts[0]); if (!a) return; ws = [a.id]; }
      const st = { id: uid('k'), at: Date.now(), type: 'recorte', color: pen.color || null, ws, w0: ws[0], w1: ws[ws.length - 1], look: currentLook('recorte') };
      fixAuto(st, doc);
      api.apply(t('op_lapiz'), (d) => { d.strokes.push(st); return true; });
      api.redraw();
      return;
    }
    const shape = classify(c.pts, geo.ctx);
    if (!shape) return; // un toque en el blanco no deja nada
    const doc = api.doc();
    const anchor = nearestWord(geo, c.pts[0]);
    if (!anchor) return;
    const s = { id: uid('k'), at: Date.now(), type: shape.type, color: pen.color || null, look: currentLook(shape.type) };
    s.raw = { w: anchor.id, pts: toLocal(simplify(c.pts), anchor, geo.em) };
    switch (shape.type) {
      case 'toque': {
        // un toque sobre una palabra pone ahí los signos de la punta elegida; sin signos, no deja nada
        const items = shown();
        if (!items.length) return;
        s.type = 'sello';
        s.w = shape.w;
        s.items = items;
        delete s.look;
        break;
      }
      case 'nido': {
        const order = verseOrder(doc);
        let a = order.get(shape.la), b = order.get(shape.lb);
        if (a == null || b == null) return;
        if (a > b) [a, b] = [b, a];
        // los signos del margen son relaciones entre versos, no bloques (para bloques está la caja):
        // pueden anidarse, cruzarse, empezar dentro de uno y terminar fuera de todos; se respeta lo dibujado
        const ids = []; for (const [id, n] of order) ids[n] = id; // por número de verso (el título es el 0)
        // la clase de signo del margen la elige la persona en la paleta, no la mano
        s.kind = pen.nestKind;
        s.la = ids[a];
        s.lb = ids[b];
        break;
      }
      case 'conexion': case 'linea':
        s.w0 = shape.w0;
        s.w1 = shape.w1;
        if (shape.type === 'linea' && !shape.w1) s.free = true;
        break;
      case 'figura':
        s.shape = shape.shape;
        s.ws = shape.ws;
        break;
      case 'lazo':
        s.ws = shape.ws;
        s.w1 = shape.w1;
        break;
      case 'tachar': case 'subrayar':
        s.ws = shape.ws;
        break;
      case 'corte':
        s.la = shape.la;
        s.lb = shape.lb;
        break;
      default:
        // el lápiz es la versión rápida: lo que no es una forma reconocida (un triángulo, un garabato suelto) no queda
        return;
    }
    if (s.type !== 'nido') fixAuto(s, doc);
    api.apply(t('op_lapiz'), (d) => { d.strokes.push(s); return true; });
    pen.lastId = s.id;
    api.redraw();
  }

  /**
   * Fuera del margen no hay anidación de la que calcular el tema: el tema
   * automático se resuelve al dibujar, con la primera letra (o número) libre.
   */
  function fixAuto(s, doc) {
    const ends = s.type === 'sello' ? ['items'] : ['h0', 'h1', 'hm'];
    if (s.type !== 'sello') s.look = { ...s.look };
    const get = (k) => (k === 'items' ? s.items : s.look?.[k]);
    if (!ends.some((k) => normEnd(get(k)).some((x) => x.tema === 'auto'))) return;
    const used = new Set();
    const all = doc.strokes.map(migrateStroke);
    for (const x of all) for (const e of [x.look?.h0, x.look?.h1, x.look?.hm, x.items]) for (const i of normEnd(e)) if (i.tema && i.tema !== 'auto') used.add(i.tema);
    const order = verseOrder(doc);
    const nests = all.filter((x) => x.type === 'nido' && order.has(x.la) && order.has(x.lb))
      .map((x) => { const a = order.get(x.la), b = order.get(x.lb); return { a: Math.min(a, b), b: Math.max(a, b), h0: x.look?.h0, h1: x.look?.h1 }; });
    resolveThemes(nests).forEach((l) => l && used.add(l));
    const pick = (estilo) => {
      if (estilo === 'numero') { let k = 1; while (used.has(String(k))) k++; return String(k); }
      return LETTERS.find((c) => !used.has(c)) || 'A';
    };
    for (const k of ends) {
      const list = normEnd(get(k)).map((i) => (i.tema === 'auto' ? { tema: pick(i.estilo) } : i));
      if (k === 'items') s.items = list; else s.look[k] = list;
    }
  }

  function currentLook(type) {
    if (pen.chosen) return { style: pen.style, h0: pen.lk.h0, h1: pen.lk.h1, hm: pen.lk.hm };
    // lo que se propone sin elegir nada: el corchete sube y baja; la línea apunta al final
    if (type === 'nido') return { style: pen.style, h0: [{ s: 'sube', n: 1 }], h1: [{ s: 'baja', n: 1 }] };
    if (type === 'linea' || type === 'lazo') return { style: pen.style, h0: [], h1: [{ s: 'vertice' }] };
    return { style: pen.style, h0: [], h1: [] };
  }

  /** Borra todo lo dibujado con el lápiz. Se puede deshacer. */
  async function clearAll() {
    const n = api.doc().strokes.length;
    if (!n || !(await preguntar(n === 1 ? t('confirmarBorrarUno') : t('confirmarBorrarTodo', { n }), { si: t('borrarTodo') }))) return;
    api.apply(t('op_borrarTodo'), (d) => { d.strokes = []; return true; });
    api.toast(t('borradoTodo'));
  }


  // ---------- medir el poema ----------

  function verseOrder(doc) {
    const m = new Map();
    let n = 0;
    if (doc.tit?.ws?.length) m.set(doc.tit.id, 0); // el título, verso 0
    for (const l of doc.cur) if (!l.gap && !l.slot) m.set(l.id, ++n);
    return m;
  }

  // dónde empieza y termina la tinta de la palabra (iy0, iy1): la línea llega a las letras,
  // no a la caja, que deja el blanco de las ascendentes y descendentes que la palabra no tiene
  let lienzo = null;
  const bandas = new Map();
  const medidas = new Map();
  let ultimaFuente = '';
  // cuadro de una o más palabras para una figura: a lo ancho, las palabras; a lo alto, la banda de la letra
  const cuadro = (ws) => ({ x0: Math.min(...ws.map((w) => w.x0)), x1: Math.max(...ws.map((w) => w.x1)), y0: Math.min(...ws.map((w) => w.by0 ?? w.y0)), y1: Math.max(...ws.map((w) => w.by1 ?? w.y1)) });
  const fuenteDe = (el) => { const cs = getComputedStyle(el); return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; };
  // la fuente se pide una vez por verso (todas sus palabras la comparten): pedirla por palabra era lo más lento del dibujo
  function tinta(el, b, fuente) {
    try {
      lienzo = lienzo || document.createElement('canvas').getContext('2d');
      const f = fuente || fuenteDe(el);
      // asignar la fuente al lienzo cuesta (la interpreta cada vez): solo si cambió
      if (f !== ultimaFuente) { lienzo.font = f; ultimaFuente = f; }
      // la medida de la letra no cambia entre un dibujo y otro: se recuerda por fuente y palabra
      const clave = f + '|' + (el.textContent || '');
      let m = medidas.get(clave);
      if (!m) {
        const x = lienzo.measureText(el.textContent || '');
        m = { fontBoundingBoxAscent: x.fontBoundingBoxAscent, fontBoundingBoxDescent: x.fontBoundingBoxDescent, actualBoundingBoxAscent: x.actualBoundingBoxAscent, actualBoundingBoxDescent: x.actualBoundingBoxDescent };
        if (medidas.size > 4000) medidas.clear();
        medidas.set(clave, m);
      }
      const fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent;
      if (!(fa > 0) || !(m.actualBoundingBoxAscent >= 0)) return { ...b, iy0: b.y0, iy1: b.y1 };
      const base = b.y0 + (b.y1 - b.y0 - (fa + fd)) / 2 + fa;
      const iy0 = Math.max(b.y0, base - m.actualBoundingBoxAscent), iy1 = Math.min(b.y1, base + Math.max(0, m.actualBoundingBoxDescent));
      // banda de la letra: de la altura de las ascendentes (d, l, mayúsculas) a la de las descendentes
      // (p, g), igual para todas las palabras del renglón; las figuras se centran en ella, no en la caja
      if (!bandas.has(f)) {
        const as = lienzo.measureText('dlhbkH').actualBoundingBoxAscent, ds = lienzo.measureText('pgqy').actualBoundingBoxDescent;
        bandas.set(f, [as, ds, lienzo.measureText('xuvz').actualBoundingBoxAscent]);
      }
      const [as, ds, xh] = bandas.get(f);
      const by0 = Math.min(iy0, base - as), by1 = Math.max(iy1, base + ds);
      return iy1 > iy0 ? { ...b, iy0, iy1, by0, by1, base, xh } : { ...b, iy0: b.y0, iy1: b.y1 };
    } catch { return { ...b, iy0: b.y0, iy1: b.y1 }; }
  }

  function measure(poemEl) {
    const r = poemEl.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(poemEl).fontSize) || 20;
    const rel = (b) => ({ x0: b.left - r.left, x1: b.right - r.left, y0: b.top - r.top, y1: b.bottom - r.top });
    const words = [], lines = [], byWord = new Map(), byLine = new Map();
    let textLeft = Infinity, digitsLeft = Infinity;
    for (const le of poemEl.querySelectorAll('.l0[data-id], .line')) {
      const lb = rel(le.getBoundingClientRect());
      const ws = [...le.querySelectorAll('.w')];
      const fuente = ws.length ? fuenteDe(ws[0]) : '';
      const boxes = ws.map((w) => {
        const b = { id: w.dataset.w, line: le.dataset.id, ...tinta(w, rel(w.getBoundingClientRect()), fuente) };
        // hasta dónde bajan sus subrayados: los signos del verso de abajo no se les montan encima
        const subs = w.querySelectorAll('.sub');
        if (subs.length) b.sub = Math.max(...[...subs].map((x) => rel(x.getBoundingClientRect()).y1));
        return b;
      });
      for (const b of boxes) { words.push(b); byWord.set(b.id, b); }
      const wsEl = le.querySelector('.ws');
      const left = wsEl ? rel(wsEl.getBoundingClientRect()).x0 : lb.x0;
      textLeft = Math.min(textLeft, left);
      const num = le.querySelector('.num');
      if (num?.firstChild) {
        const rg = document.createRange();
        rg.selectNodeContents(num);
        const nb = rg.getBoundingClientRect();
        if (nb.width) digitsLeft = Math.min(digitsLeft, nb.left - r.left);
      }
      const mid = boxes.length ? (boxes[0].y0 + boxes[0].y1) / 2 : (lb.y0 + lb.y1) / 2;
      const right = boxes.length ? Math.max(...boxes.map((b) => b.x1)) : left;
      const L = { id: le.dataset.id, top: lb.y0, bottom: lb.y1, mid, right, x0: lb.x0 };
      lines.push(L);
      byLine.set(L.id, L);
    }
    if (!isFinite(digitsLeft)) digitsLeft = textLeft - em;
    return { em, ctx: { lines, words, textLeft, em }, byWord, byLine, digitsLeft, textLeft, width: r.width, height: r.height };
  }

  const nearestWord = (geo, p) => {
    let best = null, bd = Infinity;
    for (const w of geo.ctx.words) {
      const d = Math.hypot(Math.max(w.x0 - p.x, 0, p.x - w.x1), Math.max(w.y0 - p.y, 0, p.y - w.y1));
      if (d < bd) { bd = d; best = w; }
    }
    return best;
  };

  // ---------- dibujar ----------

  const STEP = 13, ARM = 12;
  // los signos de las puntas van a la izquierda del vértice, sobre el eje del brazo: entre el lomo
  // de su signo y el del siguiente hacia afuera; cada columna se abre lo que pidan sus signos
  const endItems = (end) => normEnd(end).filter((x) => !isShape(x));
  function columnGaps(lay, labels, depth) {
    const w = new Array(depth).fill(0);
    lay.forEach((it, i) => {
      const col = depth - 1 - it.level;
      const ancho = (e) => Math.max(0, ...partir(endItems(e), labels[i], FILA_MAX).map((t) => rowWidth(t, labels[i])));
      w[col] = Math.max(w[col], ancho(it.h0), ancho(it.h1));
    });
    return w.map((x) => Math.max(STEP, x ? x + 9 : 0));
  }
  const spineAt = (gaps, col, tipBase) => tipBase - ARM - gaps.slice(0, col).reduce((n, g) => n + g, 0);

  /** Lugar que necesita el margen izquierdo para la anidación. */
  function marginFor(doc) {
    const order = verseOrder(doc);
    const list = doc.strokes.filter((s) => s.type === 'nido' && order.has(s.la) && order.has(s.lb)).map((s) => ({ a: order.get(s.la), b: order.get(s.lb), h0: migrateStroke(s).look?.h0, h1: migrateStroke(s).look?.h1 }));
    if (!list.length) return 0;
    const items = list.map((x) => ({ a: Math.min(x.a, x.b), b: Math.max(x.a, x.b), h0: x.h0, h1: x.h1 }));
    const lay = layout(items).items;
    const depth = Math.max(...lay.map((x) => x.level)) + 1;
    const gaps = columnGaps(lay, resolveThemes(items), depth);
    return ARM + gaps.reduce((n, g) => n + g, 0) + 30;
  }

  /**
   * Líneas entre palabras de un mismo verso: escalones para que no se pisen
   * (geo.linkLevel) y la distancia entre escalones, lo justo para escribir una leyenda.
   */
  function linkPlan(doc, geo) {
    figurasDe(doc, geo);
    const labelGap = Math.max(16, Math.round(geo.em * 0.85));
    geo.linkLevel = new Map();
    geo.linkGap = new Map();
    geo.linkBase = new Map();
    geo.labelOut = new Map();
    geo.headSlots = new Map();
    const byVerse = new Map();
    // una sola cabeza por palabra y lado: todas las líneas convergen ahí;
    // si llegan cabezas de forma distinta, van una al lado de la otra
    // (ordenadas según de qué lado vienen sus líneas, para que no se crucen)
    const desde = new Map();
    const slot = (word, side, list, from) => {
      const sh = normEnd(list).find(isShape)?.s;
      if (!sh) return;
      const key = word + '|' + side;
      if (!desde.has(key)) desde.set(key, new Map());
      const m = desde.get(key);
      if (!m.has(sh)) m.set(sh, []);
      m.get(sh).push(from);
    };
    for (const s of doc.strokes) {
      if (s.type !== 'linea' || s.free || !s.w1) continue;
      const a = geo.byWord.get(s.w0), b = geo.byWord.get(s.w1);
      if (!a || !b) continue;
      const [sa, sb] = sides(a, b);
      slot(s.w0, sa, s.look?.h0, (b.x0 + b.x1) / 2); slot(s.w1, sb, s.look?.h1, (a.x0 + a.x1) / 2);
      if (Math.abs(a.y0 - b.y0) >= 4) continue;
      const ca = (a.x0 + a.x1) / 2, cb = (b.x0 + b.x1) / 2;
      // si la leyenda no entra dentro del arco, va debajo y ocupa un escalón más, a su ancho
      const lw = rowWidth(normEnd(s.look?.hm), ''), w = Math.abs(cb - ca), c = (ca + cb) / 2;
      const fuera = lw > 0 && lw + 8 > w;
      geo.labelOut.set(s.id, fuera);
      const half = Math.max(w, fuera ? lw : 0) / 2;
      if (!byVerse.has(a.line)) byVerse.set(a.line, []);
      const fa = conFigura(geo, a, ca), fb = conFigura(geo, b, cb);
      byVerse.get(a.line).push({ id: s.id, x0: c - half, x1: c + half, h: fuera ? 2 : 1, a: fa, b: fb, lw, f0: adelante(s.look?.h0), f1: adelante(s.look?.h1), aire0: aireDe(fa, s.look?.h0), aire1: aireDe(fb, s.look?.h1) });
    }
    const media = (xs) => xs.reduce((n, x) => n + x, 0) / xs.length;
    for (const [key, m] of desde) geo.headSlots.set(key, [...m].sort((p, q) => media(p[1]) - media(q[1])).map(([sh]) => sh));
    // carriles: las líneas que pasan por el mismo blanco entre dos versos hacen su tramo de costado
    // cada una a su altura (carril 0 = el más cercano al verso de abajo), para que no corran pegadas
    // ni formen figuras. El orden evita los cruces que se pueden evitar: si dos líneas van en el
    // mismo sentido, la que llega más lejos va más arriba; si se cruzan sí o sí, solo se separan.
    // líneas que saltan versos: por qué blanco entre palabras cruzan cada verso intermedio
    pasosPlan(doc, geo);
    geo.carril = new Map();
    geo.carriles = new Map();
    const blancos = new Map();
    for (const s of doc.strokes) {
      if (s.type !== 'linea' || s.free || !s.w1) continue;
      const a = geo.byWord.get(s.w0), b = geo.byWord.get(s.w1);
      if (!a || !b || Math.abs(a.y0 - b.y0) < 4) continue;
      const [sa, sb] = sides(a, b);
      const xa = headX(geo, s.w0, sa, s.look?.h0, a), xb = headX(geo, s.w1, sb, s.look?.h1, b);
      // con pasos, el tramo de costado que importa es el último: entre el último verso que cruza y b
      const ps = geo.pasos.get(s.id), ult = ps?.[ps.length - 1];
      const pa = ult ? { w: { line: ult.line, y0: ult.y0 }, x: ult.x } : { w: a, x: xa };
      const [arr, abj] = pa.w.y0 < b.y0 ? [pa, { w: b, x: xb }] : [{ w: b, x: xb }, pa];
      const key = arr.w.line + '|' + Math.round(arr.w.y0) + '|' + abj.w.line + '|' + Math.round(abj.w.y0);
      if (!blancos.has(key)) blancos.set(key, { up: arr.w.line, list: [] });
      blancos.get(key).list.push({ id: s.id, t: arr.x, u: abj.x });
    }
    const M = 6; // margen: dos tramos más cerca que esto se consideran superpuestos
    for (const { up, list } of blancos.values()) {
      const lo = (x) => Math.min(x.t, x.u) - M, hi = (x) => Math.max(x.t, x.u) + M;
      const solapan = (p, q) => lo(p) < hi(q) && lo(q) < hi(p);
      // ¿p tiene que ir por debajo de q (más cerca del verso de abajo)? Solo si no se cruzan sí o sí
      // y van en el mismo sentido: a la derecha, la de más a la izquierda va abajo; a la izquierda, al revés
      const debajo = (p, q) => {
        if (!solapan(p, q)) return false;
        const [A, B] = p.t < q.t || (p.t === q.t && p.u <= q.u) ? [p, q] : [q, p];
        if (A.u > B.u) return false; // se cruzan sí o sí: solo se separan
        const der = (x) => x.t < x.u, izq = (x) => x.t > x.u;
        if (der(A) && der(B)) return p === A;
        if (izq(A) && izq(B)) return p === B;
        return false;
      };
      const pend = list.slice(), hecho = [];
      while (pend.length) {
        let i = pend.findIndex((x) => !pend.some((y) => y !== x && debajo(y, x)));
        if (i < 0) i = 0;
        const x = pend.splice(i, 1)[0];
        const usados = hecho.filter((y) => solapan(x, y));
        let k = Math.max(-1, ...usados.filter((y) => debajo(y, x)).map((y) => y.k)) + 1;
        while (usados.some((y) => y.k === k)) k++;
        x.k = k; hecho.push(x);
        geo.carril.set(x.id, k);
      }
      const n = Math.max(0, ...hecho.map((x) => x.k));
      geo.carriles.set(up, Math.max(geo.carriles.get(up) || 0, n));
    }
    for (const list of byVerse.values()) {
      // sin leyendas, lo mínimo para no pisarse; con leyendas, lo justo para escribirlas
      const con = list.some((x) => x.lw > 0);
      const gap = con ? labelGap : 6;
      for (const [id, k] of linkLevels(list)) { geo.linkLevel.set(id, k); geo.linkGap.set(id, gap); geo.linkBase.set(id, con ? 18 : 6); }
    }
    return byVerse;
  }
  // Una línea que salta versos no pasa por encima de sus letras: cruza cada verso intermedio por el
  // blanco entre dos palabras (el más cercano a donde pasaría derecha), o por después del final del
  // verso, o antes de su comienzo si está sangrado. Si el blanco es angosto, se abre un microespacio
  // (ver airear). Varias líneas por el mismo blanco van una al lado de la otra, a CARRIL.
  const PASO = 1.5 + 2 * 4; // ancho del blanco por donde pasa una línea: el trazo y 4 px de aire a cada lado
  function pasosPlan(doc, geo) {
    geo.pasos = new Map();
    const filas = new Map();
    for (const w of geo.ctx.words) {
      const k = w.line + '|' + Math.round(w.y0);
      if (!filas.has(k)) filas.set(k, { line: w.line, y0: w.y0, ws: [] });
      filas.get(k).ws.push(w);
    }
    const lista = [...filas.values()].map((f) => {
      f.ws.sort((p, q) => p.x0 - q.x0);
      return { ...f, yc: (f.y0 + f.ws[0].y1) / 2, t: Math.min(...f.ws.map((w) => w.iy0 ?? w.y0)), u: Math.max(...f.ws.map((w) => w.iy1 ?? w.y1)) };
    });
    const uso = new Map();
    for (const s of doc.strokes) {
      if (s.type !== 'linea' || s.free || !s.w1) continue;
      const a = geo.byWord.get(s.w0), b = geo.byWord.get(s.w1);
      if (!a || !b || Math.abs(a.y0 - b.y0) < 4) continue;
      const [sa, sb] = sides(a, b);
      const xa = headX(geo, s.w0, sa, s.look?.h0, a), xb = headX(geo, s.w1, sb, s.look?.h1, b);
      const ya = (a.y0 + a.y1) / 2, yb = (b.y0 + b.y1) / 2, lo = Math.min(ya, yb) + 4, hi = Math.max(ya, yb) - 4;
      const medio = lista.filter((f) => f.yc > lo && f.yc < hi).sort((p, q) => (yb > ya ? p.yc - q.yc : q.yc - p.yc));
      if (!medio.length) continue;
      const ps = medio.map((f) => {
        const ideal = xa + (xb - xa) * ((f.yc - ya) / (yb - ya));
        const cands = [];
        // no entre dos palabras de las que una está en un globo: la línea lo cortaría
        const fig = (w) => geo.figuras?.has(w.id);
        for (let k = 0; k + 1 < f.ws.length; k++) if (!fig(f.ws[k]) && !fig(f.ws[k + 1])) cands.push({ x: (f.ws[k].x1 + f.ws[k + 1].x0) / 2, izq: f.ws[k].id, der: f.ws[k + 1].id });
        const fin = f.ws[f.ws.length - 1], ini = f.ws[0];
        const sobra = (w) => (fig(w) ? 14 : 0);
        cands.push({ x: Math.max(fin.x1 + sobra(fin) + PASO / 2, ideal), fuera: true });
        if (ini.x0 - sobra(ini) - PASO >= geo.textLeft) cands.push({ x: Math.min(ini.x0 - sobra(ini) - PASO / 2, ideal), fuera: true });
        const c = cands.reduce((m, x) => (Math.abs(x.x - ideal) < Math.abs(m.x - ideal) ? x : m));
        return { ...c, ideal, line: f.line, y0: f.y0, t: f.t, u: f.u, clave: f.line + '|' + Math.round(f.y0) + '|' + (c.izq || (c.fuera ? 'fuera' : '')) };
      });
      // economía: si por donde pasaría derecha no hay palabras en ningún verso intermedio, va derecha (sin escalones)
      if (ps.every((p) => p.fuera && Math.abs(p.x - p.ideal) < 1)) continue;
      for (const p of ps) { if (!uso.has(p.clave)) uso.set(p.clave, []); uso.get(p.clave).push(p); }
      geo.pasos.set(s.id, ps);
    }
    // varias líneas por el mismo blanco: una al lado de la otra, ordenadas por de dónde vienen
    for (const grupo of uso.values()) {
      if (grupo.length < 2) continue;
      const n = grupo.length;
      // a la izquierda, la que pasaría derecha más a la izquierda: así no se cruzan al entrar ni al salir
      grupo.sort((p, q) => p.ideal - q.ideal).forEach((p, i) => { p.x += (i - (n - 1) / 2) * CARRIL; p.n = n; });
    }
  }
  // de qué lado de cada palabra sale y llega la línea
  const sides = (a, b) => (Math.abs(a.y0 - b.y0) < 4 ? ['abajo', 'abajo'] : b.y0 > a.y0 ? ['abajo', 'arriba'] : ['arriba', 'abajo']);
  // dónde llega a la palabra: al centro, o corrida si hay cabezas de varias formas
  // Si la palabra está dentro de una figura (óvalo, caja, triángulo, lazo), la línea sale y llega al
  // contorno de la figura, no a las letras: devuelve la palabra con su borde de arriba y de abajo (iy0,
  // iy1) movido al contorno en la vertical x, y fig: true.
  function figurasDe(doc, geo) {
    geo.figuras = new Map();
    for (const s of doc.strokes) {
      if (!['figura', 'lazo'].includes(s.type) || !Array.isArray(s.ws)) continue;
      const shape = s.type === 'lazo' ? 'ovalo' : s.shape || 'ovalo';
      let box, pad = 4;
      if (shape === 'rect') { const b = geo.boxes?.get(s.id); if (b) ({ box, pad } = b); else box = boxOf(s, geo); }
      else {
        const ws = s.ws.map((id) => geo.byWord.get(id)).filter(Boolean);
        if (ws.length) box = cuadro(ws);
      }
      if (!box) continue;
      for (const id of s.ws) { if (!geo.figuras.has(id)) geo.figuras.set(id, []); geo.figuras.get(id).push({ shape, box, pad }); }
    }
  }
  function contorno(f, x) {
    const { box, pad } = f;
    const x0 = box.x0 - pad, x1 = box.x1 + pad, y0 = box.y0 - pad, y1 = box.y1 + pad;
    if (f.shape === 'ovalo') {
      const { cx, cy, rx, ry } = ovalo(box, pad);
      const u = Math.min(1, Math.abs(x - cx) / rx), dy = ry * Math.sqrt(1 - u * u);
      return [cy - dy, cy + dy];
    }
    if (f.shape === 'triangulo') {
      const cx = (x0 + x1) / 2, h = y1 - y0, top = y0 - h * 0.6, half = (x1 - x0) / 2 + h * 0.6;
      const u = Math.min(1, Math.abs(x - cx) / half);
      return [top + u * (y1 - top), y1];
    }
    return [y0, y1];
  }
  function conFigura(geo, w, x) {
    const fs = geo.figuras?.get(w.id);
    if (!fs?.length) return w;
    let t = w.iy0 ?? w.y0, b = w.iy1 ?? w.y1;
    for (const f of fs) { const [ft, fb] = contorno(f, x); t = Math.min(t, ft); b = Math.max(b, fb); }
    return { ...w, iy0: t, iy1: b, fig: true };
  }
  // aire entre la punta y su palabra: desde un globo, la línea sale justo del contorno
  // la cabeza que llega a un globo lo toca sin entrar: su vértice queda a un grosor de trazo (1,5)
  // del contorno, la mitad del grosor de cada uno, y las dos tintas apenas se juntan
  const aireDe = (w, list) => (w.fig ? (normEnd(list).some(isShape) ? 1.5 : 0) : 5);
  const headX = (geo, word, side, list, box) => {
    const c = (box.x0 + box.x1) / 2;
    const sh = normEnd(list).find(isShape)?.s, all = geo.headSlots?.get(word + '|' + side);
    if (!sh || !all || all.length < 2) return c;
    return c + slotOffsets(all)[all.indexOf(sh)];
  };


  /**
   * Si las líneas de un verso bajan hasta el verso siguiente, se le da aire a ese verso
   * (más espacio debajo), para que se lean el poema y las leyendas. Devuelve si cambió algo.
   */
  // blanco mínimo entre la tinta de dos versos unidos por una línea: aire + cabeza + un tramo de línea
  // (más lo que avancen las cabezas)
  const ARISTA = 38, CARRIL = 6; // CARRIL: distancia entre los tramos de costado de líneas que convergen
  // cabezas de formas distintas sobre una misma palabra: van una al lado de la otra (slotOffsets);
  // si no entran en el ancho de la palabra, la palabra recibe el espacio justo a cada lado, así
  // ninguna cabeza cae sobre la palabra vecina (con una sola forma no hace falta: convergen)
  // medio ancho de cada forma (ver glyph) y aire entre dos cabezas vecinas
  const MEDIO = { barra: 6, 'doble-barra': 6, media: 5.4, 'dos-copetes': 5.4, transicion: 7.8, dilema: 5.4, seleccionar: 7.5, transformacion: 4.8, vertice: 4.8, 'doble-vertice': 4.8, cola: 4.8 };
  const HEAD_AIRE = 5;
  const medio = (sh) => MEDIO[sh] || 6;
  // posición de cada cabeza respecto del centro de la palabra, y el ancho que ocupan todas
  const slotOffsets = (list) => {
    const xs = [0];
    for (let i = 1; i < list.length; i++) xs.push(xs[i - 1] + medio(list[i - 1]) + medio(list[i]) + HEAD_AIRE);
    const c = (xs[0] - medio(list[0]) + xs[xs.length - 1] + medio(list[list.length - 1])) / 2;
    return xs.map((x) => x - c);
  };
  const slotWidth = (list) => { const o = slotOffsets(list); return o[o.length - 1] + medio(list[list.length - 1]) - (o[0] - medio(list[0])) + 2; };
  function airear(poemEl, doc, geo) {
    const byVerse = linkPlan(doc, geo);
    let changed = false;
    const ancho = new Map();
    for (const [key, list] of geo.headSlots) {
      if (list.length < 2) continue;
      const id = key.slice(0, key.lastIndexOf('|'));
      ancho.set(id, Math.max(ancho.get(id) || 0, slotWidth(list)));
    }
    // lugar que pide cada palabra a su izquierda y a su derecha
    const lugar = new Map();
    const pide = (id, l, r) => { const o = lugar.get(id) || { l: 0, r: 0 }; lugar.set(id, { l: Math.max(o.l, l), r: Math.max(o.r, r) }); };
    for (const [id, need] of ancho) {
      const w = geo.byWord.get(id);
      if (!w) continue;
      const falta = Math.ceil((need - (w.x1 - w.x0)) / 2);
      if (falta > 0) pide(id, falta, falta);
    }
    // figuras alrededor de palabras (óvalo, caja, triángulo, lazo): lo que la figura sobresale de su
    // palabra no puede caer sobre la vecina; si no entra en el blanco entre palabras, se abre lo justo
    const enRenglon = (w) => geo.ctx.words.filter((o) => o.line === w.line && Math.abs(o.y0 - w.y0) < 4);
    // cuánto sobresale cada figura a los costados de su primera y su última palabra de cada renglón
    const filasFig = [], sobraIzq = new Map(), sobraDer = new Map();
    for (const s of doc.strokes) {
      if (!['figura', 'lazo'].includes(s.type) || !Array.isArray(s.ws)) continue;
      const ws = s.ws.map((id) => geo.byWord.get(id)).filter(Boolean);
      const filas = new Map();
      for (const w of ws) { const k = w.line + '|' + Math.round(w.y0); if (!filas.has(k)) filas.set(k, []); filas.get(k).push(w); }
      for (const fila of filas.values()) {
        fila.sort((p, q) => p.x0 - q.x0);
        const box = cuadro(fila), shape = s.type === 'lazo' ? 'ovalo' : s.shape || 'ovalo';
        const sobra = shape === 'ovalo' ? ovalo(box).rx - (box.x1 - box.x0) / 2 : shape === 'triangulo' ? (box.y1 - box.y0 + 8) * 0.6 + 4 : 6;
        const a = fila[0], z = fila[fila.length - 1];
        sobraIzq.set(a.id, Math.max(sobraIzq.get(a.id) || 0, sobra));
        sobraDer.set(z.id, Math.max(sobraDer.get(z.id) || 0, sobra));
        filasFig.push({ s, a, z });
      }
    }
    // entre una figura y la palabra vecina, lo que sobresale más 3 px; si la vecina también tiene
    // figura, lo que sobresalen las dos (lo pide una sola, la de la derecha, para no abrir de más)
    for (const { s, a, z } of filasFig) {
      const vecinos = enRenglon(a);
      const antes = vecinos.filter((o) => o.x1 <= a.x0 + 1 && !s.ws.includes(o.id)).sort((p, q) => q.x1 - p.x1)[0];
      const despues = vecinos.filter((o) => o.x0 >= z.x1 - 1 && !s.ws.includes(o.id)).sort((p, q) => p.x0 - q.x0)[0];
      const ml = parseFloat(poemEl.querySelector(`.w[data-w="${CSS.escape(a.id)}"]`)?.style.marginLeft) || 0;
      const mr = parseFloat(poemEl.querySelector(`.w[data-w="${CSS.escape(z.id)}"]`)?.style.marginRight) || 0;
      if (antes) pide(a.id, Math.ceil(sobraIzq.get(a.id) + (sobraDer.get(antes.id) || 0) + 3 - (a.x0 - antes.x1 - ml)), 0);
      if (despues && !sobraIzq.has(despues.id)) pide(z.id, 0, Math.ceil(sobraDer.get(z.id) + 3 - (despues.x0 - z.x1 - mr)));
    }
    // líneas que saltan versos: el blanco entre palabras por donde cruzan un verso se abre lo justo
    for (const ps of geo.pasos?.values() || []) {
      for (const p of ps) {
        if (!p.izq) continue;
        const iz = geo.byWord.get(p.izq), de = geo.byWord.get(p.der);
        if (!iz || !de) continue;
        const mr = parseFloat(poemEl.querySelector(`.w[data-w="${CSS.escape(iz.id)}"]`)?.style.marginRight) || 0;
        const ml = parseFloat(poemEl.querySelector(`.w[data-w="${CSS.escape(de.id)}"]`)?.style.marginLeft) || 0;
        const falta = PASO + ((p.n || 1) - 1) * CARRIL - (de.x0 - iz.x1 - mr - ml);
        if (falta > 0) { const m = Math.ceil(falta / 2); pide(iz.id, 0, m); pide(de.id, m, 0); }
      }
    }
    for (const [id, { l, r }] of lugar) {
      const el = poemEl.querySelector(`.w[data-w="${CSS.escape(id)}"]`);
      if (!el) continue;
      const L = Math.max(0, l), R = Math.max(0, r);
      if (!L && !R) continue;
      const clave = L + ',' + R;
      if (el.dataset.lugar === clave) continue;
      el.style.marginLeft = L + 'px'; el.style.marginRight = R + 'px';
      el.dataset.lugar = clave;
      changed = true;
    }
    if (changed) return true; // se vuelve a medir con el lugar nuevo
    const lines = geo.ctx.lines;
    for (const [lineId, list] of byVerse) {
      const le = poemEl.querySelector(`.line[data-id="${CSS.escape(lineId)}"], .l0[data-id="${CSS.escape(lineId)}"]`);
      if (!le) continue;
      const own = geo.ctx.words.filter((w) => w.line === lineId);
      // renglones del verso (si es largo, ocupa más de uno)
      const rows = [...new Set(own.map((w) => Math.round(w.y0)))].sort((p, q) => p - q);
      const bottomOf = (row) => Math.max(-Infinity, ...list.filter((x) => Math.abs(x.a.y0 - row) < 4).map((x) => wordLink(x.a, x.b, { level: geo.linkLevel.get(x.id), gap: geo.linkGap.get(x.id), base: geo.linkBase.get(x.id), f0: x.f0, f1: x.f1, aire0: x.aire0, aire1: x.aire1 }).bottom + (geo.labelOut.get(x.id) ? 16 : 0)));
      // entre renglones del mismo verso: más interlineado en ese verso
      let inner = 0;
      for (let r = 0; r < rows.length - 1; r++) inner = Math.max(inner, bottomOf(rows[r]) + 6 - rows[r + 1]);
      if (inner > 0) {
        const ws = le.querySelector('.ws');
        const pitch = rows[1] - rows[0];
        if (ws) {
          // el interlineado reparte el aire arriba y abajo de cada renglón: se compensa
          // arriba del primero y abajo del último, para que solo crezca el blanco de entre medio
          const add = (parseFloat(ws.dataset.add) || 0) + Math.ceil(inner);
          ws.dataset.add = add;
          ws.style.lineHeight = Math.ceil(pitch + inner) + 'px';
          ws.style.marginTop = ws.style.marginBottom = -add / 2 + 'px';
          le.dataset.aire = '1'; changed = true;
        }
        continue; // se vuelve a medir y se calcula el resto con el nuevo interlineado
      }
      // debajo del último renglón: espacio antes del verso siguiente
      const i = lines.findIndex((l) => l.id === lineId);
      const next = lines.slice(i + 1).map((l) => geo.ctx.words.filter((w) => w.line === l.id)).find((ws) => ws.length);
      const nextTop = next ? Math.min(...next.map((w) => w.y0)) : geo.height;
      const extra = Math.ceil(bottomOf(rows[rows.length - 1]) + 6 - nextTop);
      if (extra > 0) {
        le.style.paddingBottom = (parseFloat(le.style.paddingBottom) || 0) + extra + 'px';
        le.dataset.aire = '1';
        changed = true;
      }
    }
    // entre versos: la línea que va de un verso al siguiente necesita un tramo visible
    // antes de la cabeza, para que se lea la arista; si no entra, se abre el blanco justo
    const need = new Map();
    for (const s of doc.strokes) {
      if (s.type !== 'linea' || s.free || !s.w1) continue;
      const a = geo.byWord.get(s.w0), b = geo.byWord.get(s.w1);
      if (!a || !b || Math.abs(a.y0 - b.y0) < 4 || a.line === b.line) continue;
      const [up0, dn0] = a.y0 < b.y0 ? [a, b] : [b, a];
      const up = conFigura(geo, up0, (up0.x0 + up0.x1) / 2), dn = conFigura(geo, dn0, (dn0.x0 + dn0.x1) / 2);
      const hueco = (dn.iy0 ?? dn.y0) - (up.iy1 ?? up.y1);
      const [fu, fd] = a.y0 < b.y0 ? [adelante(s.look?.h0), adelante(s.look?.h1)] : [adelante(s.look?.h1), adelante(s.look?.h0)];
      const falta = Math.ceil(ARISTA + fu + fd + (geo.carriles?.get(up.line) || 0) * CARRIL - hueco);
      if (falta > 0) need.set(up.line, Math.max(need.get(up.line) || 0, falta));
    }
    // líneas que saltan versos: el blanco por donde cruzan cada verso intermedio se abre lo justo,
    // y el último tramo (del último verso cruzado a la palabra) necesita la arista como entre vecinos
    for (const s of doc.strokes) {
      const ps = geo.pasos?.get(s.id);
      if (!ps?.length) continue;
      const b = geo.byWord.get(s.w1), ult = ps[ps.length - 1];
      if (!b) continue;
      const fb = conFigura(geo, b, (b.x0 + b.x1) / 2);
      const abajo = b.y0 > ult.y0;
      const hueco = abajo ? (fb.iy0 ?? fb.y0) - ult.u : ult.t - (fb.iy1 ?? fb.y1);
      const arriba = abajo ? ult.line : b.line;
      const falta = Math.ceil(ARISTA + adelante(s.look?.h1) + (geo.carriles?.get(arriba) || 0) * CARRIL - hueco);
      if (falta > 0) need.set(arriba, Math.max(need.get(arriba) || 0, falta));
    }
    for (const [lineId, falta] of need) {
      const le = poemEl.querySelector(`.line[data-id="${CSS.escape(lineId)}"], .l0[data-id="${CSS.escape(lineId)}"]`);
      if (!le) continue;
      le.style.paddingBottom = (parseFloat(le.style.paddingBottom) || 0) + falta + 'px';
      le.dataset.aire = '1';
      changed = true;
    }
    return changed;
  }

  function render(poemEl, doc) {
    if (!poemEl) return;
    poemEl.querySelector('svg.ink')?.remove();
    glosas = []; filasTexto = []; cuenta = new Map();
    if (!render.dentro) { poemEl.style.paddingRight = ''; delete poemEl.dataset.glosa; glosaFija = new Set(); }
    const need = Math.max(marginFor(doc), pen.on ? 44 : 0);
    poemEl.style.paddingLeft = need ? need + 'px' : '';
    poemEl.classList.toggle('penon', pen.on);
    poemEl.classList.toggle('inked', doc.strokes.length > 0);
    poemEl.classList.toggle('pen-finger', pen.on && !pen.sawPen);
    poemEl.classList.toggle('herr-blanco', pen.on && pen.tool === 'blanco');
    // aire debajo de los versos con líneas: se recalcula en cada dibujo
    for (const w of poemEl.querySelectorAll('.w[data-lugar]')) { w.style.marginLeft = w.style.marginRight = ''; delete w.dataset.lugar; }
    for (const le of poemEl.querySelectorAll('.line[data-aire], .l0[data-aire]')) { le.style.paddingBottom = ''; const ws = le.querySelector('.ws'); if (ws) { ws.style.lineHeight = ws.style.marginTop = ws.style.marginBottom = ''; delete ws.dataset.add; } delete le.dataset.aire; }
    let geo = measure(poemEl);
    for (let k = 0; k < 4 && airear(poemEl, doc, geo); k++) geo = measure(poemEl);
    G = geo;
    linkPlan(doc, geo);
    const svg = sv('svg', { class: 'ink' + (pen.on && pen.tool === 'goma' ? ' erasing' : ''), width: Math.ceil(geo.width), height: Math.ceil(geo.height), 'aria-hidden': 'true' });
    poemEl.append(svg);
    // hasta dónde puede llegar la tinta a la derecha: el borde de la columna del poema (no pisa los comentarios)
    const fp = poemEl.closest('.fpoema');
    if (fp) svg.style.setProperty('--al-borde', Math.max(0, fp.getBoundingClientRect().right - svg.getBoundingClientRect().right) + 'px');
    const order = verseOrder(doc);
    const strokes = doc.strokes.map(migrateStroke);

    // anidación: niveles, escalonado y temas (los automáticos salen de la posición)
    const nests = strokes.filter((s) => s.type === 'nido' && geo.byLine.has(s.la) && geo.byLine.has(s.lb));
    const items = nests.map((s) => { const a = order.get(s.la), b = order.get(s.lb); return { a: Math.min(a, b), b: Math.max(a, b), h0: s.look.h0, h1: s.look.h1, hm: s.look.hm }; });
    const lay = layout(items).items;
    const labels = resolveThemes(items);
    const depth = lay.length ? Math.max(...lay.map((x) => x.level)) + 1 : 0;
    const tipBase = geo.digitsLeft - 15; // lugar para el signo antes del número
    const gaps = columnGaps(lay, labels, depth);
    const ids = []; for (const [id, n] of order) ids[n] = id; // por número de verso (el título es el 0)
    const drawnNests = [];
    nests.forEach((s, i) => {
      const it = lay[i];
      const la = geo.byLine.get(ids[it.a]), lb = geo.byLine.get(ids[it.b]);
      if (!la || !lb) return;
      const col = depth - 1 - it.level; // 0 = el más cercano al texto
      const spine = spineAt(gaps, col, tipBase);
      const tip0 = tipBase - it.shift0 * 12, tip1 = tipBase - it.shift1 * 12;
      const tip = Math.min(tip0, tip1);
      // un tramo muy corto (un verso, o versos muy juntos) se abre un poco para que se lea como signo
      let y0 = la.mid, y1 = lb.mid;
      if (y1 - y0 < 8) { const m = (y0 + y1) / 2; y0 = m - 4; y1 = m + 4; }
      const g = group(svg, s);
      stroke(g, nestPath(s.kind || 'corchete', spine, tip, y0, y1), s);
      if (tip0 !== tip1) stroke(g, `M${tip} ${tip0 < tip1 ? y1 : y0} H${Math.max(tip0, tip1)}`, s);
      // en el margen, los signos de cada punta van a la izquierda del vértice, sobre el eje del brazo
      nestEnd(g, normEnd(s.look.h0), tip0, y0, spine, -1, it.a, labels[i], color(s));
      nestEnd(g, normEnd(s.look.h1), tip1, y1, spine, 1, it.b, labels[i], color(s));
      // la leyenda del medio, del lado de afuera del lomo
      row(g, normEnd(s.look.hm), spine - 5, (y0 + y1) / 2 + 1, -1, color(s), labels[i]);
      if (it.cruce) g.classList.add('cruce');
      drawnNests.push({ s, spine, tip0, tip1, y0, y1 });
    });
    // un brazo que atraviesa el lomo de otro signo pasa por encima, con un puente: el lomo se
    // interrumpe un poco a cada lado del brazo, así se ve qué signo sigue y cuál cruza
    for (const n of drawnNests) {
      for (const [y, tip] of [[n.y0, n.tip0], [n.y1, n.tip1]]) {
        const over = drawnNests.filter((m) => m !== n && m.spine > n.spine + 1 && m.spine < tip - 1 && y > m.y0 + 1 && y < m.y1 - 1);
        if (!over.length) continue;
        const g = group(svg, n.s);
        for (const m of over) {
          g.append(sv('path', { d: `M${m.spine.toFixed(1)} ${(y - 4).toFixed(1)} V${(y + 4).toFixed(1)}`, stroke: 'var(--paper)', 'stroke-width': 5, fill: 'none' }));
          stroke(g, `M${(m.spine - 5).toFixed(1)} ${y.toFixed(1)} H${(m.spine + 5).toFixed(1)}`, n.s);
        }
      }
    }
    placeRows(drawnNests.flatMap((n) => [{ spine: n.spine, tip: n.tip0, y: n.y0 }, { spine: n.spine, tip: n.tip1, y: n.y1 }]));

    // conexiones por la derecha: las que envuelven a otras van más afuera
    const cons = strokes.filter((s) => s.type === 'conexion' && geo.byWord.has(s.w0) && geo.byWord.has(s.w1));
    const span = (s) => { const a = geo.byWord.get(s.w0), b = geo.byWord.get(s.w1); return [Math.min(a.y0, b.y0), Math.max(a.y0, b.y0)]; };
    cons.forEach((s) => {
      const [y0, y1] = span(s);
      const level = cons.filter((o) => o !== s && (([p, q]) => p >= y0 && q <= y1 && (p > y0 || q < y1))(span(o))).length;
      const a = geo.byWord.get(s.w0), b = geo.byWord.get(s.w1);
      const lines = geo.ctx.lines.filter((l) => l.mid >= Math.min(a.y0, b.y0) - 1 && l.mid <= Math.max(a.y1, b.y1) + 1);
      const edge = Math.max(...lines.map((l) => l.right), a.x1, b.x1);
      // en los signos dobles, el segundo queda más allá de la punta: se le deja lugar antes de la palabra
      const room = (e) => (normEnd(e).some((x) => ['doble-barra', 'doble-vertice', 'dos-copetes', 'dilema'].includes(x.s)) ? 7 : 0);
      const p0 = { x: a.x1 + 3 + room(s.look.h0), y: (a.y0 + a.y1) / 2 }, p1 = { x: b.x1 + 3 + room(s.look.h1), y: (b.y0 + b.y1) / 2 };
      const g = group(svg, s);
      const d = rightArc(p0, p1, edge, { level });
      stroke(g, d, s);
      ends(g, s, { ...p0, dir: [-1, 0] }, { ...p1, dir: [-1, 0] });
      const m = midOf(g, d);
      row(g, normEnd(s.look.hm), m.x + 6, m.y, 1, color(s));
    });

    geo.flat = withTitle(doc).filter((l) => !l.gap && !l.slot).flatMap((l) => l.ws);
    // cajas: cada una abarca sus versos de punta a punta; las que encierran a otras, con más aire
    geo.boxes = new Map();
    const rects = strokes.filter((s) => s.type === 'figura' && s.shape === 'rect').map((s) => ({ id: s.id, box: boxOf(s, geo) })).filter((r) => r.box);
    const inside = (p, q) => p !== q && q.box.x0 >= p.box.x0 - 1 && q.box.x1 <= p.box.x1 + 1 && q.box.y0 >= p.box.y0 - 1 && q.box.y1 <= p.box.y1 + 1;
    const within = (r, seen = 0) => (seen > rects.length ? 0 : Math.max(0, ...rects.filter((q) => inside(r, q) && !inside(q, r)).map((q) => 1 + within(q, seen + 1))));
    for (const r of rects) geo.boxes.set(r.id, { box: r.box, pad: 4 + 8 * within(r) });

    // el corte va primero, debajo: así los rótulos (con su halo) se leen encima de la raya
    const rest = strokes.filter((s) => s.type !== 'nido' && s.type !== 'conexion');
    for (const s of [...rest.filter((x) => x.type === 'corte'), ...rest.filter((x) => x.type !== 'corte')]) drawOther(svg, s, geo);
    // glosas al margen derecho; si no entran, el poema se abre a la derecha y se vuelve a dibujar
    const hasta = dibujarGlosas(svg);
    glosas = []; filasTexto = [];
    const vueltas = +(poemEl.dataset.glosa || 0);
    if (hasta > geo.width + 1 && vueltas < 3) {
      poemEl.dataset.glosa = vueltas + 1;
      const pr = parseFloat(poemEl.style.paddingRight) || 0;
      poemEl.style.paddingRight = Math.ceil(Math.max(pr + hasta - geo.width, ultimaGlosa + 42)) + 'px';
      render.dentro = true;
      try { render(poemEl, doc); } finally { render.dentro = false; }
      return;
    }
    if (hasta > geo.width + 1) svg.setAttribute('width', Math.ceil(hasta));
  }

  function drawOther(svg, s, geo) {
    const W = (id) => geo.byWord.get(id);
    if (s.type === 'sello') {
      // las marcas del editor (* # % y ✓ ✗ ?) van como en el análisis lingüístico: inmediatamente a la
      // izquierda de lo que juzgan; en una palabra, arriba a la izquierda de su primera letra;
      // en un verso, antes de su primera letra (después del número). Los demás signos, encima.
      const items = normEnd(s.items);
      const judge = items.filter((x) => JUDGE.includes(x.s)), rest = items.filter((x) => !JUDGE.includes(x.s));
      if (s.line) {
        const ws = geo.ctx.words.filter((w) => w.line === s.line);
        if (!ws.length) return false;
        const first = ws.reduce((a, b) => (b.x0 < a.x0 ? b : a)), last = ws.reduce((a, b) => (b.x1 > a.x1 ? b : a));
        const y = (first.y0 + first.y1) / 2;
        const g = group(svg, s);
        // el juicio, antes de la primera letra; los demás signos, al final del verso (primero el poema, después el análisis)
        row(g, judge.slice().reverse(), first.x0 - 4, y, -1, color(s));
        row(g, rest, last.x1 + 8, y, 1, color(s));
        return g;
      }
      const w = W(s.w);
      if (!w) return false;
      const g = group(svg, s);
      if (judge.length) row(g, judge.slice().reverse(), w.x0 + 2, w.y0 + 5, -1, color(s), '', 0.85);
      if (rest.length) {
        // encima de la palabra; si arriba baja un subrayado del verso anterior, más chicos y más cerca de la letra
        const x1 = w.x0 + rowWidth(rest);
        const piso = Math.max(-Infinity, ...geo.ctx.words.filter((o) => o.sub != null && o.line !== w.line && o.y1 < w.y0 + 2 && o.x1 > w.x0 - 4 && o.x0 < x1 + 4).map((o) => o.sub));
        let y = w.y0 - 7, k = 1;
        if (piso + 8 > y) { y = Math.min(piso + 8, w.y0 + geo.em * 0.25); k = 0.8; } // la onda del subrayado dibuja un poco más abajo que su caja
        row(g, rest, w.x0 + (k < 1 && judge.length ? 3 : 0), y, 1, color(s), '', k); // más abajo, un poco a la derecha del juicio
      }
      return g;
    }
    if (s.type === 'recorte' && s.ws) {
      // solo las palabras tocadas: una figura (en escalera si hace falta) a través de los versos
      const figs = figurasRecorte(s, geo);
      if (!figs) return false;
      const g = group(svg, s);
      for (const f of figs) stroke(g, f.d, s);
      const L = (e) => normEnd(s.look?.[e]);
      const ult = figs.at(-1).ultima;
      filaOGlosa(g, [...L('h0'), ...L('hm'), ...L('h1')], ult.r + 5, ult.b, 1, color(s));
      return g;
    }
    if (s.type === 'recorte') {
      const bands = flowBands(s, geo);
      if (!bands) return false;
      const g = group(svg, s);
      stroke(g, bandsPath(bands), s);
      const L = (e) => normEnd(s.look?.[e]);
      const first = bands[0], last = bands[bands.length - 1];
      // todo abajo a la derecha, en orden de lectura: inicio, medio, final
      filaOGlosa(g, [...L('h0'), ...L('hm'), ...L('h1')], last.x1 + 5, last.y1, 1, color(s));
      return g;
    }
    if (s.type === 'corte') {
      const a = s.la && geo.byLine.get(s.la), b = s.lb && geo.byLine.get(s.lb);
      if (!a && !b) return false;
      const y = a && b ? (a.mid + b.mid) / 2 : a ? a.mid + geo.em * 0.95 : b.mid - geo.em * 0.95;
      const x0 = geo.textLeft - 8, x1 = Math.max(...geo.ctx.lines.map((l) => l.right)) + 10;
      const g = group(svg, s);
      stroke(g, `M${x0} ${y} H${x1}`, s);
      ends(g, s, { x: x0, y, dir: [-1, 0] }, { x: x1, y, dir: [1, 0] });
      row(g, normEnd(s.look?.hm), (x0 + x1) / 2, y - 9, 1, color(s));
      return g;
    }
    if (s.type === 'linea' && !s.free) {
      const a = W(s.w0), b = W(s.w1);
      if (!a || !b) return false;
      const [sa, sb] = sides(a, b);
      const xa = headX(geo, s.w0, sa, s.look?.h0, a), xb = headX(geo, s.w1, sb, s.look?.h1, b);
      const fa = conFigura(geo, a, xa), fb = conFigura(geo, b, xb);
      const k = wordLink(fa, fb, { level: geo.linkLevel?.get(s.id) || 0, gap: geo.linkGap?.get(s.id) || 6, base: geo.linkBase?.get(s.id) || 6,
        x0: xa, x1: xb, f0: adelante(s.look?.h0), f1: adelante(s.look?.h1), carril: geo.carril?.get(s.id) ?? null, paso: CARRIL,
        aire0: aireDe(fa, s.look?.h0), aire1: aireDe(fb, s.look?.h1), pasos: geo.pasos?.get(s.id) || [] });
      const g = group(svg, s);
      stroke(g, k.d, s);
      // la cabeza que ya está en esa palabra no se repite: las líneas convergen en ella
      geo.drawnHeads = geo.drawnHeads || new Set();
      const once = (list, word, side) => {
        const h = normEnd(list), sh = h.find(isShape);
        const all = word + '|' + side + '|' + JSON.stringify(h);
        if (geo.drawnHeads.has(all)) return []; // la misma punta, completa, ya está dibujada
        geo.drawnHeads.add(all);
        if (!sh) return h;
        const key = word + '|' + side + '|' + sh.s;
        if (geo.drawnHeads.has(key)) return h.filter((x) => x !== sh);
        geo.drawnHeads.add(key);
        return h;
      };
      ends(g, { ...s, orig: s.look, look: { ...s.look, h0: once(s.look?.h0, s.w0, sa), h1: once(s.look?.h1, s.w1, sb) } }, { ...k.p0, dir: k.dir0 }, { ...k.p1, dir: k.dir1 });
      const hm = normEnd(s.look?.hm);
      if (hm.length) {
        const lw = rowWidth(hm, '');
        let x, y;
        if (Math.abs(a.y0 - b.y0) < 4) {
          // mismo renglón: la leyenda, centrada, justo encima del punto más bajo, en el aire reservado
          x = (k.p0.x + k.p1.x) / 2 - lw / 2;
          y = geo.labelOut?.get(s.id) ? k.bottom + 10 : k.bottom - 8;
        } else {
          const m = midOf(g, k.d);
          x = m.x + 6; y = m.y - 6;
        }
        // si pisa otra leyenda, baja de a un renglón (hasta cuatro)
        geo.placed = geo.placed || [];
        const hit = (yy) => geo.placed.some((o) => x < o.x1 + 4 && o.x0 < x + lw + 4 && Math.abs(o.y - yy) < 14);
        for (let n = 0; n < 4 && hit(y); n++) y += 14;
        geo.placed.push({ x0: x, x1: x + lw, y });
        row(g, hm, x, y, 1, color(s));
      }
      return g;
    }
    if (s.type === 'figura' || s.type === 'lazo' || s.type === 'tachar' || s.type === 'subrayar') {
      const ws = (s.ws || []).map(W).filter(Boolean);
      if (!ws.length) return false;
      const g = group(svg, s);
      if (s.type === 'tachar' || s.type === 'subrayar') {
        const byLine = new Map();
        for (const w of ws) { const k = w.line; if (!byLine.has(k)) byLine.set(k, []); byLine.get(k).push(w); }
        for (const list of byLine.values()) {
          // tachar: por el medio del cuerpo de las letras (la mitad de la x), como se tacha a mano;
          // subrayar: apenas debajo del pie de las letras
          const w0 = list[0];
          const y = s.type === 'subrayar'
            ? (w0.base != null ? w0.base + 3 : w0.y1 - 2)
            : w0.base != null ? w0.base - w0.xh * 0.5 : (w0.y0 + w0.y1) / 2 + 1;
          stroke(g, `M${Math.min(...list.map((w) => w.x0)) - 2} ${y} H${Math.max(...list.map((w) => w.x1)) + 2}`, s);
        }
        return g;
      }
      if (s.type === 'figura' && s.shape === 'rect' && geo.boxes?.has(s.id)) {
        // caja prolija: los signos van en las esquinas, por fuera, sin pisar el texto
        const { box, pad } = geo.boxes.get(s.id);
        stroke(g, figurePath('rect', box, pad), s);
        const L = (e) => normEnd(s.look?.[e]);
        // todo abajo a la derecha (primero se lee el poema, después el análisis), en orden de lectura: inicio, medio, final
        filaOGlosa(g, [...L('h0'), ...L('hm'), ...L('h1')], box.x1 + pad + 5, box.y1 + pad, 1, color(s));
        return g;
      }
      const box = cuadro(ws);
      stroke(g, figurePath(s.type === 'lazo' ? 'ovalo' : s.shape, box), s);
      if (s.type === 'lazo') {
        const from = { x: box.x1 + 8, y: (box.y0 + box.y1) / 2 };
        let to;
        const t1 = s.w1 && W(s.w1);
        if (t1) to = { x: (t1.x0 + t1.x1) / 2, y: t1.y0 > box.y1 ? (t1.iy0 ?? t1.y0) - 3 : (t1.iy1 ?? t1.y1) + 3 };
        else {
          const anchor = W(s.raw?.w);
          const pts = anchor ? fromLocal(s.raw.pts, anchor, geo.em) : null;
          to = pts ? pts[pts.length - 1] : { x: from.x + 40, y: from.y + 20 };
        }
        const dy = to.y - from.y;
        const tail = `M${from.x} ${from.y} C${from.x + 30} ${from.y} ${to.x} ${to.y - dy * 0.5} ${to.x} ${to.y}`;
        stroke(g, tail, s);
        const m = midOf(g, tail);
        row(g, normEnd(s.look?.hm), m.x + 6, m.y, 1, color(s));
        // lo que se eligió para el inicio va sobre la figura
        filaOGlosa(g, normEnd(s.look?.h0).filter((x) => !isShape(x)), box.x0, box.y0 - 9, 1, color(s));
        ends(g, s, null, { ...to, dir: [0, Math.sign(dy) || 1] });
      } else {
        // una figura no tiene puntas: sus signos van arriba, a la izquierda
        filaOGlosa(g, [...normEnd(s.look?.h0), ...normEnd(s.look?.h1), ...normEnd(s.look?.hm)].filter((x) => !isShape(x)), box.x0, box.y0 - 9, 1, color(s));
      }
      return g;
    }
    // libre, o línea con una punta libre: el trazo tal cual, enganchado a su palabra
    const anchor = W(s.raw?.w);
    if (!anchor || !s.raw?.pts?.length) return false;
    let pts = fromLocal(s.raw.pts, anchor, geo.em);
    if (s.type === 'linea' && s.w0 && W(s.w0)) {
      const a = W(s.w0);
      pts = [{ x: (a.x0 + a.x1) / 2, y: a.y1 + 2 }, ...pts.slice(1)];
    }
    const g = group(svg, s);
    stroke(g, null, s, pts);
    if (pts.length > 1) {
      const n = pts.length;
      const dir = (p, q) => { const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
      ends(g, s, { ...pts[0], dir: dir(pts[Math.min(2, n - 1)], pts[0]) }, { ...pts[n - 1], dir: dir(pts[Math.max(n - 3, 0)], pts[n - 1]) });
      const m = pts[Math.floor(n / 2)];
      row(g, normEnd(s.look?.hm), m.x + 6, m.y - 6, 1, color(s));
    }
    return g;
  }

  /**
   * Franjas de un recorte, una por verso. El primer verso empieza en la
   * palabra elegida y el último termina en la suya; los del medio, y los
   * extremos completos, van de punta a punta del bloque. Los bordes caen en
   * el blanco entre palabras y entre versos, sin tocar las letras, y dejan
   * un poco de aire: dos recortes vecinos nunca se pegan.
   */
  function flowBands(s, geo) {
    const i0 = geo.flat.indexOf(s.w0), i1 = geo.flat.indexOf(s.w1);
    if (i0 < 0 || i1 < 0) return null;
    const ws = geo.flat.slice(Math.min(i0, i1), Math.max(i0, i1) + 1).map((id) => geo.byWord.get(id)).filter(Boolean);
    if (!ws.length) return null;
    const lineIds = [...new Set(ws.map((w) => w.line))];
    const verses = geo.ctx.lines.filter((l) => geo.ctx.words.some((w) => w.line === l.id));
    const wordsOf = (id) => geo.ctx.words.filter((w) => w.line === id).sort((a, b) => a.x0 - b.x0);
    const PAD = 5, AIR = 3;
    const rows = lineIds.map((id) => {
      const all = wordsOf(id), sel = ws.filter((w) => w.line === id).sort((a, b) => a.x0 - b.x0);
      const a = sel[0], z = sel[sel.length - 1];
      const prev = all[all.indexOf(a) - 1], next = all[all.indexOf(z) + 1];
      return {
        id, fromStart: !prev, toEnd: !next,
        left: prev ? a.x0 - Math.min(PAD, (a.x0 - prev.x1) / 2 - AIR / 2) : a.x0 - PAD,
        right: next ? z.x1 + Math.min(PAD, (next.x0 - z.x1) / 2 - AIR / 2) : z.x1 + PAD,
        y0: Math.min(...all.map((w) => w.y0)), y1: Math.max(...all.map((w) => w.y1)),
        lineLeft: all[0].x0, lineRight: all[all.length - 1].x1,
      };
    });
    const n = rows.length;
    const blockLeft = Math.min(...rows.map((r) => r.lineLeft)) - PAD, blockRight = Math.max(...rows.map((r) => r.lineRight)) + PAD;
    const vi = (id) => verses.findIndex((l) => l.id === id);
    const yOf = (k) => { const ww = k >= 0 && k < verses.length ? wordsOf(verses[k].id) : []; return ww.length ? { y0: Math.min(...ww.map((w) => w.y0)), y1: Math.max(...ww.map((w) => w.y1)) } : null; };
    return rows.map((r, k) => {
      const x0 = k > 0 || (n > 1 && r.fromStart) ? blockLeft : r.left;
      const x1 = k < n - 1 || (n > 1 && r.toEnd) ? blockRight : r.right;
      let y0, y1;
      if (k > 0) y0 = (rows[k - 1].y1 + r.y0) / 2;
      else { const p = yOf(vi(r.id) - 1); y0 = p ? Math.max((p.y1 + r.y0) / 2 + AIR, r.y0 - PAD - 2) : r.y0 - PAD; }
      if (k < n - 1) y1 = (r.y1 + rows[k + 1].y0) / 2;
      else { const q = yOf(vi(r.id) + 1); y1 = q ? Math.min((r.y1 + q.y0) / 2 - AIR, r.y1 + PAD + 2) : r.y1 + PAD; }
      return { x0, x1, y0, y1 };
    });
  }

  /**
   * Palabras por las que pasó el trazo (o el blanco que la separa de la vecina, hasta la mitad):
   * el camino se recorre cada pocos píxeles, también entre dos puntos alejados.
   */
  function tocadas(geo, pts) {
    const out = [];
    const cajas = geo.ctx.words.map((w) => ({ id: w.id, l: w.x0 - 3, r: w.x1 + 3, t: w.y0 - 2, b: w.y1 + 2 }));
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3));
      for (let k = 1; k <= n; k++) {
        const x = a.x + ((b.x - a.x) * k) / n, y = a.y + ((b.y - a.y) * k) / n;
        for (const c of cajas) if (x >= c.l && x <= c.r && y >= c.t && y <= c.b && !out.includes(c.id)) out.push(c.id);
      }
    }
    return out;
  }

  /**
   * Figuras de un recorte por contacto: un tramo por renglón (de la primera a la última palabra tocada en él),
   * con aire hasta la mitad del blanco con la vecina, y los renglones seguidos unidos en una sola figura.
   */
  function figurasRecorte(s, geo) {
    const ws = s.ws.map((id) => geo.byWord.get(id)).filter(Boolean);
    if (!ws.length) return null;
    const PAD = 5, AIR = 3;
    const filas = [];
    for (const w of ws) {
      const f = filas.find((x) => x.line === w.line && Math.abs(x.y0 - w.y0) < 4);
      if (f) f.ws.push(w); else filas.push({ line: w.line, y0: w.y0, ws: [w] });
    }
    const rows = filas.map((f) => {
      const all = geo.ctx.words.filter((w) => w.line === f.line && Math.abs(w.y0 - f.y0) < 4).sort((a, b) => a.x0 - b.x0);
      const sel = f.ws.sort((a, b) => a.x0 - b.x0);
      const a = sel[0], z = sel[sel.length - 1];
      const prev = all[all.indexOf(a) - 1], next = all[all.indexOf(z) + 1];
      return {
        l: prev ? a.x0 - Math.min(PAD, (a.x0 - prev.x1) / 2 - AIR / 2) : a.x0 - PAD,
        r: next ? z.x1 + Math.min(PAD, (next.x0 - z.x1) / 2 - AIR / 2) : z.x1 + PAD,
        t: Math.min(...all.map((w) => w.y0)) - PAD + 1, b: Math.max(...all.map((w) => w.y1)) + PAD - 1,
      };
    });
    const alto = Math.max(...rows.map((r) => r.b - r.t));
    const figs = contornoEscalera(rows, { salto: alto * 1.3 });
    const ultima = [...rows].sort((a, b) => a.t - b.t).at(-1);
    figs.at(-1).ultima = ultima;
    return figs;
  }

  /** El verso tocado a la izquierda de su primera letra (entre el número y el texto), si lo hay. */
  function verseAt(geo, p) {
    for (const l of geo.ctx.lines) {
      const ws = geo.ctx.words.filter((w) => w.line === l.id);
      if (!ws.length) continue;
      const y0 = Math.min(...ws.map((w) => w.y0)) - 4, y1 = Math.max(...ws.map((w) => w.y1)) + 4;
      const x0 = Math.min(...ws.map((w) => w.x0));
      if (p.y >= y0 && p.y <= y1 && p.x < x0 - 1 && p.x > geo.digitsLeft - 14) return l.id;
    }
    return null;
  }

  /** Punto medio de un camino SVG. */
  function midOf(g, d) {
    const tmp = sv('path', { d });
    g.append(tmp);
    const L = tmp.getTotalLength();
    const q = tmp.getPointAtLength(L / 2);
    tmp.remove();
    return { x: q.x, y: q.y };
  }

  /**
   * Cuadro de una caja. Si encierra versos enteros (uno o varios, o estrofas),
   * va de punta a punta de esos versos; si encierra parte de un verso, solo esas palabras.
   */
  function boxOf(s, geo) {
    const ws = (s.ws || []).map((id) => geo.byWord.get(id)).filter(Boolean);
    if (!ws.length) return null;
    const lineIds = [...new Set(ws.map((w) => w.line))];
    const whole = lineIds.length > 1 || geo.ctx.words.filter((w) => w.line === lineIds[0]).every((w) => ws.includes(w));
    const pool = whole ? geo.ctx.words.filter((w) => lineIds.includes(w.line)) : ws;
    return cuadro(pool);
  }

  const color = (s) => s.color || 'var(--ink)';

  function group(svg, s) {
    const g = sv('g', { 'data-stroke': s.id, class: 'stroke t-' + s.type });
    svg.append(g);
    return g;
  }

  /** Dibuja el cuerpo del trazo con su estilo. d: camino; pts: o polilínea. */
  function stroke(g, d, s, pts) {
    const st = s.look?.style || 'continuo';
    const col = color(s);
    if (st === 'ondulante') {
      let p = pts;
      if (!p) {
        const tmp = sv('path', { d });
        g.append(tmp);
        const L = tmp.getTotalLength();
        p = [];
        for (let k = 0; k <= L; k += 2) { const q = tmp.getPointAtLength(k); p.push({ x: q.x, y: q.y }); }
        tmp.remove();
      }
      d = polyPath(wave(p));
    } else if (!d) d = polyPath(pts);
    const attrs = { d, fill: 'none', stroke: col, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (st === 'punteado') Object.assign(attrs, { 'stroke-dasharray': '0.1 4.5', 'stroke-width': 2.1 });
    if (st === 'cortado') attrs['stroke-dasharray'] = '6 4';
    if (st === 'gruesa') attrs['stroke-width'] = 3;
    if (st === 'doble') {
      g.append(sv('path', { ...attrs, 'stroke-width': 4.2 }));
      g.append(sv('path', { ...attrs, stroke: 'var(--paper)', 'stroke-width': 1.4 }));
    } else g.append(sv('path', attrs));
    g.append(sv('path', { d, class: 'hit', fill: 'none', stroke: 'transparent', 'stroke-width': 16 }));
  }

  /**
   * Las dos puntas. En cada una, la forma de la cabeza va en la punta misma;
   * los demás signos, en fila al costado, en el orden de Peirce, alejándose de
   * la punta hacia el cuerpo del trazo.
   */
  function ends(g, s, p0, p1) {
    const lk = s.look || {};
    const h0 = normEnd(lk.h0), h1 = normEnd(lk.h1);
    const o0 = normEnd((s.orig || lk).h0), o1 = normEnd((s.orig || lk).h1);
    // barra en el origen con vértice al final: es ↦, y la barra se dibuja como su cola
    const cola = (h, otra) => h.some((x) => x.s === 'barra') && otra.some((x) => x.s === 'vertice' || x.s === 'transformacion');
    if (p0) tipSigns(g, cola(h0, o1) ? h0.map((x) => (x.s === 'barra' ? { s: 'cola' } : x)) : h0, p0, color(s), '');
    if (p1) tipSigns(g, cola(h1, o0) ? h1.map((x) => (x.s === 'barra' ? { s: 'cola' } : x)) : h1, p1, color(s), '');
    // transformación (↦): la cabeza en su punta y la cola, corta, en la otra
    const trans = (h) => h.some((x) => x.s === 'transformacion');
    if (p0 && p1 && trans(o1) && !o0.some(isShape)) glyph(g, 'cola', p0, color(s));
    if (p0 && p1 && trans(o0) && !o1.some(isShape)) glyph(g, 'cola', p1, color(s));
  }

  // filas del margen pendientes: se ubican todas juntas para que no se pisen
  let rows = [];
  function nestEnd(g, list, tip, y, spine, side, verse, auto, col) {
    if (!list.length) return;
    const shape = list.find(isShape);
    if (shape) glyph(g, shape.s, { x: tip, y, dir: [1, 0] }, col);
    const items = list.filter((x) => x !== shape);
    if (items.length) { const w = rowWidth(items, auto); rows.push({ g, items, x: spine - 4 - w, y, side, spine, key: verse + (side < 0 ? 'a' : 'b'), w, auto, col }); }
  }
  /**
   * Cada fila va a la izquierda del vértice de su signo, sobre el eje del brazo: así las puntas
   * de dos signos vecinos (la que sube y la que baja) no se encuentran, y no parecen del signo de
   * adentro. Si ahí la pisa otra fila o el brazo de otro signo, se corre un renglón hacia afuera
   * del tramo (arriba la de arriba, abajo la de abajo).
   */
  function placeRows(arms = []) {
    const order = rows.slice().sort((p, q) => p.y - q.y || q.x - p.x);
    const placed = [];
    for (const r of order) {
      // muchos signos en una punta: en bloque, de a renglones cortos que crecen hacia afuera del tramo
      const trozos = partir(r.items, r.auto, FILA_MAX);
      const w = Math.max(...trozos.map((t) => rowWidth(t, r.auto)));
      const x0 = r.spine - 4 - w, x1 = x0 + w;
      for (let k = 0; k < 12; k++) {
        const ys = trozos.map((_, j) => r.y + r.side * (k + j) * 12);
        const hit = ys.some((y) => placed.some((o) => x0 < o.x + o.w + 3 && o.x < x1 + 3 && Math.abs(o.y - y) < 13)
          || arms.some((m) => m.spine !== r.spine && Math.abs(m.y - y) < 7 && x0 < m.tip && m.spine < x1));
        if (!hit || k === 11) {
          trozos.forEach((t, j) => { placed.push({ x: x0, y: ys[j], w }); row(r.g, t, x1 - rowWidth(t, r.auto), ys[j], 1, r.col, r.auto); });
          break;
        }
      }
    }
    rows = [];
  }
  // parte una fila de signos en renglones de a lo sumo max px (un signo nunca se corta)
  function partir(items, auto, max) {
    const out = [[]];
    let w = 0;
    for (const it of items) {
      const iw = itemWidth(it, auto);
      if (w + iw > max && out[out.length - 1].length) { out.push([]); w = 0; }
      out[out.length - 1].push(it); w += iw;
    }
    return out;
  }
  const FILA_MAX = 64;

  // ---------- glosas ----------
  // Los signos de análisis no tapan el texto. Si los signos de una punta (o de una figura) caerían
  // sobre letras, en la punta queda una letrita (a, b, c…) y los signos van al margen derecho, a la
  // altura de su verso: como las notas de un aparato crítico.
  let glosas = [], filasTexto = [], G = null, ultimaGlosa = 0; // G: la geometría del dibujo en curso
  const tintaTexto = () => (G?.ctx.words || []).map((w) => ({ x0: w.x0 - 2, x1: w.x1 + 2, y0: (w.iy0 ?? w.y0) - 1, y1: (w.iy1 ?? w.y1) + 1 }));
  const choca = (r, cajas) => cajas.some((b) => r.x0 < b.x1 && b.x0 < r.x1 && r.y0 < b.y1 && b.y0 < r.y1);
  /** Una fila de signos en (x, y) si no tapa letras ni otra fila; si no, una glosa. */
  // los trazos ya dibujados, como puntos, para que una fila no quede encima de una línea
  function puntosTrazos(svg) {
    const out = [];
    for (const q of svg.querySelectorAll('path')) {
      if (q.getAttribute('stroke') === 'var(--paper)') continue;
      let L = 0;
      try { L = q.getTotalLength(); } catch { continue; }
      for (let t = 0; t <= L; t += 3) { const r = q.getPointAtLength(t); out.push({ x0: r.x - 1.5, x1: r.x + 1.5, y0: r.y - 1.5, y1: r.y + 1.5 }); }
    }
    return out;
  }
  const GLOSA_DESDE = 3; // con tantos signos o más, la punta va siempre a glosa
  let glosaFija = new Set(), cuenta = new Map();
  function filaOGlosa(g, items, x, y, sx, col, auto = '') {
    if (!items.length) return;
    const id = g.getAttribute('data-stroke') || '';
    const n = (cuenta.get(id) || 0) + 1;
    cuenta.set(id, n);
    const key = id + '|' + n;
    const w = rowWidth(items, auto);
    const r = sx > 0 ? { x0: x, x1: x + w, y0: y - 7, y1: y + 7 } : { x0: x - w, x1: x, y0: y - 7, y1: y + 7 };
    const cuantos = items.reduce((k, it) => k + (it.n || 1), 0);
    const svg = g.ownerSVGElement;
    if (G && !glosaFija.has(key) && cuantos < GLOSA_DESDE && !choca(r, [...tintaTexto(), ...filasTexto, ...(svg ? puntosTrazos(svg) : [])])) {
      filasTexto.push(r); row(g, items, x, y, sx, col, auto); return;
    }
    if (!G) { row(g, items, x, y, sx, col, auto); return; }
    glosaFija.add(key);
    glosas.push({ g, items, col, auto, x: sx > 0 ? x : x - 6, y });
  }
  function dibujarGlosas(svg) {
    if (!glosas.length || !G) return 0;
    const lines = G.ctx.lines.filter((l) => G.ctx.words.some((w) => w.line === l.id));
    const borde = Math.max(...lines.map((l) => l.right)) + 22;
    glosas.sort((p, q) => p.y - q.y || p.x - q.x);
    const ocupado = [], tags = [];
    let ancho = 0;
    glosas.forEach((gl, i) => {
      const letra = 'abcdefghijklmnopqrstuvwxyz'[i % 26] + (i >= 26 ? Math.floor(i / 26) : '');
      // la letrita, junto a la punta, donde no tape letras
      const tag = sv('text', { class: 'inklabel glosa', fill: gl.col, 'text-anchor': 'middle' });
      tag.textContent = letra;
      const cands = [[gl.x + 4, gl.y + 3], [gl.x - 6, gl.y + 3], [gl.x + 4, gl.y - 8], [gl.x + 4, gl.y + 12]];
      const cands2 = [...cands, [gl.x + 10, gl.y + 3], [gl.x - 12, gl.y + 3], [gl.x + 10, gl.y - 8], [gl.x - 12, gl.y - 8], [gl.x + 10, gl.y + 12], [gl.x - 12, gl.y + 12]];
      const obst = [...tintaTexto(), ...puntosTrazos(svg), ...tags];
      const libre = cands2.find(([cx, cy]) => !choca({ x0: cx - 4, x1: cx + 4, y0: cy - 9, y1: cy + 1 }, obst)) || cands[0];
      tags.push({ x0: libre[0] - 4, x1: libre[0] + 4, y0: libre[1] - 9, y1: libre[1] + 1 });
      tag.setAttribute('x', libre[0].toFixed(1)); tag.setAttribute('y', libre[1].toFixed(1));
      gl.g.append(tag);
      // la glosa, en el margen derecho, a la altura del verso de la punta (o el renglón libre siguiente)
      // a la altura del renglón de la palabra más cercana a la punta
      const cerca = G.ctx.words.reduce((b, w) => { const d = Math.abs((w.y0 + w.y1) / 2 - gl.y) + Math.abs((w.x0 + w.x1) / 2 - gl.x) * 0.01; return d < b.d ? { w, d } : b; }, { w: null, d: Infinity }).w;
      let y = cerca ? (cerca.y0 + cerca.y1) / 2 : gl.y;
      while (ocupado.some((o) => Math.abs(o - y) < 14)) y += 14;
      ocupado.push(y);
      const lab = sv('text', { class: 'inklabel glosa', fill: gl.col, x: borde.toFixed(1), y: (y + 4).toFixed(1) });
      lab.textContent = letra;
      gl.g.append(lab);
      row(gl.g, gl.items, borde + 12, y, 1, gl.col, gl.auto);
      ancho = Math.max(ancho, 12 + rowWidth(gl.items, gl.auto));
    });
    ultimaGlosa = ancho;
    return borde + ancho + 8;
  }


  function tipSigns(g, list, p, col, auto) {
    if (!list.length) return;
    const shape = list.find(isShape);
    if (shape) glyph(g, shape.s, p, col);
    const rest = list.filter((x) => x !== shape);
    if (!rest.length) return;
    const [dx, dy] = p.dir || [1, 0];
    // punta más bien horizontal: la fila va arriba, hacia el cuerpo del trazo;
    // más bien vertical: a la derecha del trazo, un poco antes de la punta
    if (Math.abs(dx) >= Math.abs(dy)) filaOGlosa(g, rest, p.x - dx * 4, p.y - 12, dx > 0 ? -1 : 1, col, auto);
    else filaOGlosa(g, rest, p.x + 7, p.y - dy * 10, 1, col, auto);
  }

  // ancho de cada signo en una fila
  const JUDGE = ['agramatical', 'anomalo', 'variacion', 'funciona', 'no-funciona', 'a-revisar'];
  const WIDTH = { sube: 7, baja: 7, 'rel-alta': 10, 'rel-baja': 10, funciona: 11, 'no-funciona': 10, 'a-revisar': 9, agramatical: 8, anomalo: 9, variacion: 10 };

  const itemWidth = (it, auto) => {
    if (it.s) return ((isShape(it) ? 12 : WIDTH[it.s] || 10) * (it.n || 1)) + 3;
    if (it.trazo) return 18;
    const str = it.tema ? (it.tema === 'auto' ? auto : it.tema) : it.texto;
    return str ? str.length * 7 + 6 : 0;
  };
  const rowWidth = (items, auto) => items.reduce((n, it) => n + itemWidth(it, auto), 0);

  /** Una fila de signos desde (x, y), hacia la derecha (sx = 1) o la izquierda (sx = −1). */
  function row(g0, items, x, y, sx, col, auto = '', scale = 1) {
    if (!items.length) return;
    let g = g0;
    if (scale !== 1) {
      // en tamaño de exponente: se escala alrededor del punto de partida
      g = sv('g', { transform: `translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})` });
      g0.append(g);
    }
    for (const it of items) {
      if (it.s) {
        const w = isShape(it) ? 12 : WIDTH[it.s] || 10;
        for (let k = 0; k < (it.n || 1); k++) {
          const cx = x + sx * w / 2;
          if (isShape(it)) glyph(g, it.s, { x: cx + 4, y, dir: [1, 0] }, col);
          else glyph(g, it.s, { x: cx, y, dir: [1, 0] }, col, true);
          x += sx * w;
        }
        x += sx * 3;
      } else if (it.trazo) {
        const cx = x + sx * 8;
        g.append(sv('path', { d: it.trazo, transform: `translate(${(cx - 7).toFixed(1)} ${(y - 7).toFixed(1)}) scale(.58)`, fill: 'none', stroke: col, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        x += sx * 18;
      } else {
        const str = it.tema ? (it.tema === 'auto' ? auto : it.tema) : it.texto;
        if (!str) continue;
        const tx = sv('text', { x: x.toFixed(1), y: (y + 4).toFixed(1), 'text-anchor': sx < 0 ? 'end' : 'start', class: 'inklabel' + (it.tema ? ' tema' : ''), fill: col });
        tx.textContent = str;
        g.append(tx);
        x += sx * (str.length * 7 + 6);
      }
    }
  }

  /**
   * Un signo. Las formas de cabeza se dibujan con la punta en p y hacia dir;
   * en las dobles, la línea llega a la primera y la segunda queda más allá.
   * Los demás (stamp) van centrados en p.
   */
  function glyph(g, sign, p, col, stamp = false) {
    const { x, y } = p;
    const [dx, dy] = p.dir || [1, 0];
    const nx = -dy, ny = dx; // perpendicular
    const S = 6, GAP = 5;
    const at = (a, b) => `${(x + dx * a + nx * b).toFixed(1)} ${(y + dy * a + ny * b).toFixed(1)}`;
    const line = (d, c = col, w = 1.5) => g.append(sv('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    const circ = (r, attrs) => g.append(sv('circle', { cx: (x + dx * (stamp ? 0 : r)).toFixed(1), cy: (y + dy * (stamp ? 0 : r)).toFixed(1), r, ...attrs }));
    const vert = (o) => `M${at(o - S, -S * 0.8)} L${at(o, 0)} L${at(o - S, S * 0.8)}`;
    const half = (o) => `M${at(o - S, -S * 0.9)} L${at(o, 0)}`;
    const bar = (o) => `M${at(o, -S)} L${at(o, S)}`;
    // transición, la uve ondulada (entre ≻ y ⊱): cada brazo sale de la punta en diagonal y se dobla hacia afuera
    const curva = (o) => [-1, 1].map((k) => `M${at(o - S * 1.15, k * S * 1.3)} C${at(o - S * 1.1, k * S * 0.75)} ${at(o - S * 0.75, k * S * 0.35)} ${at(o, 0)}`).join(' ');
    switch (sign) {
      case 'barra': line(bar(0)); break;
      case 'doble-barra': line(bar(0) + ' ' + bar(GAP - 1)); break;
      case 'dilema': line(`M${at(0, 0)} L${at(S * 1.1, -S * 0.9)} M${at(0, 0)} L${at(S * 1.1, S * 0.9)}`); break;
      case 'seleccionar': { const r = S * 1.25, k = 0.5523 * r; line(`M${at(-r, -r)} C${at(-r + k, -r)} ${at(0, -k)} ${at(0, 0)} C${at(0, k)} ${at(-r + k, r)} ${at(-r, r)}`); break; }
      case 'transicion': line(curva(0)); break;
      case 'vertice': case 'transformacion': line(vert(0)); break;
      case 'cola': line(`M${at(0, -S * 0.8)} L${at(0, S * 0.8)}`); break;
      case 'doble-vertice': line(vert(0) + ' ' + vert(GAP)); break;
      case 'media': line(half(0)); break;
      case 'dos-copetes': line(half(0) + ' ' + half(GAP)); break;
      case 'sube': { const ox = stamp ? x : x + dx * 5, k = stamp ? 6 : 7; line(`M${ox} ${y + k} V${y - k} M${ox - 3.5} ${y - k + 3.5} L${ox} ${y - k} L${ox + 3.5} ${y - k + 3.5}`, RED, 1.7); break; }
      case 'baja': { const ox = stamp ? x : x + dx * 5, k = stamp ? 6 : 7; line(`M${ox} ${y - k} V${y + k} M${ox - 3.5} ${y + k - 3.5} L${ox} ${y + k} L${ox + 3.5} ${y + k - 3.5}`, BLUE, 1.7); break; }
      case 'positivo': { circ(4.6, { fill: 'var(--paper)', stroke: GOLD, 'stroke-width': 1.4 }); const c = stamp ? [x, y] : [x + dx * 4.6, y + dy * 4.6]; line(`M${c[0] - 2.6} ${c[1]} H${c[0] + 2.6} M${c[0]} ${c[1] - 2.6} V${c[1] + 2.6}`, GOLD, 1.3); break; }
      case 'negativo': { circ(4.6, { fill: 'var(--paper)', stroke: col, 'stroke-width': 1.4 }); const c = stamp ? [x, y] : [x + dx * 4.6, y + dy * 4.6]; line(`M${c[0] - 2.6} ${c[1]} H${c[0] + 2.6}`, col, 1.3); break; }
      case 'abstracto': circ(4, { fill: 'var(--paper)', stroke: col, 'stroke-width': 1.4 }); break;
      case 'saturacion': circ(4, { fill: 'var(--paper)', stroke: col, 'stroke-width': 1.4 }); circ(1.4, { fill: col }); break;
      case 'concreto': circ(4, { fill: col }); break;
      case 'rel-alta': g.append(sv('path', { d: `M${x} ${y - 4.5} L${x + 4.5} ${y + 3.5} L${x - 4.5} ${y + 3.5}Z`, fill: HIGH, stroke: HIGH, 'stroke-width': 1, 'stroke-linejoin': 'round' })); break;
      case 'funciona': line(`M${x - 4} ${y} L${x - 1} ${y + 3.5} L${x + 4.5} ${y - 4}`, GOOD, 1.9); break;
      case 'no-funciona': line(`M${x - 3.5} ${y - 3.5} L${x + 3.5} ${y + 3.5} M${x + 3.5} ${y - 3.5} L${x - 3.5} ${y + 3.5}`, SOFT, 1.6); break;
      case 'agramatical': case 'anomalo': case 'variacion': {
        const tx = sv('text', { x, y: y + 5, 'text-anchor': 'middle', class: 'inklabel juicio', fill: col });
        tx.textContent = { agramatical: '*', anomalo: '#', variacion: '%' }[sign];
        g.append(tx);
        break;
      }
      case 'a-revisar': { const tx = sv('text', { x, y: y + 5, 'text-anchor': 'middle', class: 'inklabel juicio', fill: LOW }); tx.textContent = '?'; g.append(tx); break; }
      case 'rel-baja': g.append(sv('path', { d: `M${x} ${y + 4.5} L${x + 4.5} ${y - 3.5} L${x - 4.5} ${y - 3.5}Z`, fill: LOW, stroke: LOW, 'stroke-width': 1, 'stroke-linejoin': 'round' })); break;
      default: break;
    }
  }

  return {
    pen,
    panel,
    attach,
    render,
    toggle: (on = !pen.on) => { pen.on = on; pen.menu = ''; api.redraw(); },
    bbox,
  };
}
