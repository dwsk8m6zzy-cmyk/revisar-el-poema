// Dibuja el poema. Cada palabra es un <span class="w" data-w="id">, cada verso
// un <div class="line" data-id="id">. El resaltado y el subrayado se dibujan en
// la palabra misma, en capas, a partir de los identificadores (js/marcas.js).

import { text, verseNumbers, unitWords } from './model.js';
import { compare, OPERATORS } from './diff.js';
import { t, getLang } from './i18n.js';
import { fondo, subrayados, hondura } from './marcas.js';
import { COLORS, colorLabel } from './legend.js';
import { nombreConcepto, numerarNotas, contornoEscalera, nivelesRecuadros } from './conceptos.js';

/** Lo que separa los bordes de recuadros que empiezan o terminan en la misma palabra, y cada nivel de anidado (px). */
const PASO = 3;
/** Cuánto más arriba y más abajo va cada nivel de anidado (px). */
const PASO_V = 5;
/** Lugar para el número de nota, dentro de la palabra (px por cifra, más el aire). */
const numAncho = (n) => String(n).length * 7 + 2;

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

/**
 * Una palabra con sus capas: el resaltado es el fondo; cada subrayado, un
 * envoltorio con su línea un poco más abajo que el anterior. El texto de la
 * palabra no cambia (textContent), así el lápiz y los gestos la leen igual.
 */
const hexDe = (c) => COLORS.find((x) => x.id === c)?.hex || '#999999';

function palabra(doc, w, cls, opts) {
  const c = opts.capas?.get(w);
  // Blanco (js/capas.js): la palabra sigue ahí y ocupa su lugar, pero sale de la vista
  // Concepto: aire para los bordes de los recuadros que empiezan o terminan acá, y para el número de nota
  const b = opts.bordes;
  const aire = b ? [b.izq.get(w)?.length && `margin-left:${b.izq.get(w).length * PASO}px`, b.der.get(w)?.length && `margin-right:${b.der.get(w).length * PASO}px`, b.notas.has(w) && `padding-right:${numAncho(b.notas.get(w))}px`].filter(Boolean).join(';') : '';
  const estilo = [c ? fondo(c.res, opts) : '', aire].filter(Boolean).join(';');
  const e = h('span', { class: cls + (c ? ' marcada' : '') + (opts.blancos?.has(w) ? ' blanco' : ''), 'data-w': w, style: estilo || null, 'data-res': c?.res.length ? c.res.map(hexDe).join(',') : null });
  let dentro = document.createTextNode(text(doc, w));
  // data-res y data-sub: lo mismo que se pinta, dicho para el PDF de los avances (js/escena.js)
  if (c?.sub.length) { const sts = subrayados(c.sub, opts); for (let i = sts.length - 1; i >= 0; i--) dentro = h('span', { class: 'sub', style: sts[i], 'data-sub': `${c.sub[i].style}|${c.sub[i].color}` }, dentro); }
  e.append(dentro);
  return e;
}

/**
 * El blanco entre dos palabras: si las dos llevan la misma capa, la capa sigue
 * por el blanco, así una frase resaltada o subrayada se lee de un trazo.
 */
function espacio(a, b, opts) {
  const ca = opts.capas?.get(a), cb = opts.capas?.get(b);
  if (!ca || !cb) return ' ';
  const res = ca.res.filter((c) => cb.res.includes(c));
  // los subrayados siguen mientras coincidan desde arriba (el mismo color y estilo en el mismo renglón)
  const sub = [];
  for (let i = 0; i < Math.min(ca.sub.length, cb.sub.length); i++) {
    if (ca.sub[i].color !== cb.sub[i].color || ca.sub[i].style !== cb.sub[i].style) break;
    sub.push(ca.sub[i]);
  }
  // las franjas del blanco tienen la altura que tienen en las palabras, si coinciden en orden
  const mismas = res.length && res.length === ca.res.length && res.length === cb.res.length && ca.res.every((c, i) => cb.res[i] === c);
  if (!mismas && !sub.length) return ' ';
  let dentro = document.createTextNode(' ');
  const sts = subrayados(sub, opts);
  for (let i = sts.length - 1; i >= 0; i--) dentro = h('span', { class: 'sub', style: sts[i], 'data-sub': `${sub[i].style}|${sub[i].color}` }, dentro);
  const e = h('span', { class: 'esp', style: mismas ? fondo(res, opts) : null, 'data-res': mismas ? res.map(hexDe).join(',') : null });
  e.append(dentro);
  return e;
}

/** Poema como lista de versos. `which` = 'cur' (editable) u 'orig' (inicio, solo lectura). */
export function poem(doc, which, opts = {}) {
  const lines = doc[which];
  const nums = verseNumbers(lines);
  const live = opts.live; // Set de palabras vivas, para tachar en el inicio
  const homeLine = opts.homeLine; // Map palabra → número de verso de origen
  const sel = opts.sel || { lines: new Set(), words: new Set() };
  const root = h('div', { class: 'poem' + (which === 'orig' ? ' readonly' : ''), 'data-which': which });
  // El título es el verso 0, en itálica: se lee sin competir con el texto. Quién lo escribió va
  // en la barra de arriba (dato administrativo), no en el cuerpo del poema.
  if (opts.encabezado) {
    const editable = which === 'cur';
    // sus palabras son palabras como las de cualquier verso (data-w): el lápiz las dibuja igual
    const tw = doc.tit?.ws || [];
    const tit = h('span', { class: 'tit ws' + (tw.length ? '' : ' vacio'), 'data-campo': editable ? 'title' : null });
    if (tw.length) tw.forEach((w, i) => { if (i) tit.append(espacio(tw[i - 1], w, opts)); tit.append(palabra(doc, w, 'w' + (which === 'cur' && sel.words.has(w) ? ' sel' : ''), opts)); });
    else tit.textContent = doc.title || t('sinTitulo');
    root.append(h('div', { class: 'l0' + (opts.rotulos && tw.some((w) => opts.rotulos.has(w)) ? ' rotulada' : ''), 'data-id': tw.length && which === 'cur' ? doc.tit.id : null },
      h('span', { class: 'n0', 'aria-hidden': 'true', text: '0' }), tit));
  }
  for (const l of lines) {
    if (l.gap) { root.append(h('div', { class: 'gap', 'data-id': l.id })); continue; }
    if (l.slot) {
      const e = doc.elab.find((x) => x.id === l.slot);
      root.append(h('div', { class: 'slot', 'data-id': l.id, 'data-elab': l.slot },
        h('span', { text: t('enElaboracion', { r: e?.doc.title || '' }) })));
      continue;
    }
    const ws = h('span', { class: 'ws' });
    let prev = null;
    for (const w of l.ws) {
      let cls = 'w';
      if (which === 'orig' && live && !live.has(w)) cls += ' del';
      if (which === 'cur' && homeLine) {
        if (!homeLine.has(w)) cls += ' ins';
      }
      if (which === 'cur' && sel.words.has(w)) cls += ' sel';
      if (ws.childNodes.length) ws.append(espacio(prev, w, opts));
      ws.append(palabra(doc, w, cls, opts));
      prev = w;
    }
    const rot = opts.rotulos && l.ws.some((w) => opts.rotulos.has(w)) ? ' rotulada' : '';
    // varios subrayados apilados bajan más que la letra: el verso de abajo se corre para que no lo tapen
    const baja = Math.max(0, ...l.ws.map((w) => hondura(opts.capas?.get(w)?.sub)));
    if (baja > 0.25) ws.style.paddingBottom = (baja - 0.25).toFixed(2) + 'em'; // en .ws: el lápiz rehace el padding del verso
    const estilo = l.ind ? `margin-left:${l.ind * 1.6}em` : '';
    const line = h('div', { class: 'line' + rot + (l.ws.length ? '' : ' empty') + (which === 'cur' && sel.lines.has(l.id) ? ' sel-line' : ''), 'data-id': l.id, style: estilo || null },
      h('span', { class: 'num', 'aria-hidden': 'true', text: String(nums[l.id]) }), ws);
    root.append(line);
  }
  return root;
}

/**
 * La leyenda a la vista, debajo del poema: solo los colores que se usan, con su nombre.
 * Los colores de isotopía van aparte, bajo un solo titulillo «Isotopías»: una esfera del color y,
 * a la derecha, el nombre de la isotopía en ese color, que se escribe ahí mismo (`nombrar`).
 */
export function leyendaVista(usados, legend, { solo, nombrar } = {}) {
  if (!usados.length) return null;
  const lang = getLang();
  const hexDe = (color) => COLORS.find((c) => c.id === color)?.hex || '#999999';
  const esIso = (color) => legend?.colors?.[color]?.kind === 'isotopia';
  const iso = usados.filter(({ color, nRes }) => esIso(color) && nRes !== 0);
  const resto = usados.filter(({ color, nRes }) => !esIso(color) || nRes === 0);
  const isotopias = iso.length ? h('div', { class: 'isotopias' },
    h('div', { class: 'iso-tit', text: t('isotopias') }),
    h('ul', {}, iso.map(({ color, nRes: n }) => {
      const hex = hexDe(color);
      const label = legend.colors[color]?.label || '';
      let nombre;
      if (nombrar) {
        nombre = h('input', { class: 'iso-nombre', value: label, placeholder: t('nombreIsotopia'), 'aria-label': t('nombreIsotopiaDe', { c: colorLabel(null, color, lang) }), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', style: `--c:${hex}` });
        nombre.onchange = () => nombrar(color, nombre.value.trim());
        nombre.onkeydown = (e) => { if (e.key === 'Enter') nombre.blur(); };
      } else nombre = h('span', { class: 'iso-nombre', style: `--c:${hex}`, text: label || colorLabel(null, color, lang) });
      return h('li', { class: solo && solo !== color ? 'tenue' : null },
        h('span', { class: 'esfera', style: `--c:${hex}`, 'data-color': color, role: 'button', title: t('soloEste') }), nombre, h('span', { class: 'iso-n', 'data-color': color, role: 'button', title: t('soloEste'), text: t('palabrasN', { n }) }));
    }))) : null;
  const otros = resto.length ? h('ul', { class: 'leyenda', 'aria-label': t('leyenda') }, resto.map(({ color }) =>
    h('li', { class: solo && solo !== color ? 'tenue' : null, 'data-color': color, role: 'button', title: t('soloEste') },
      h('span', { class: 'sw', style: `background:${hexDe(color)}` }), colorLabel(legend, color, lang)))) : null;
  return h('div', { class: 'leyendas' }, isotopias, otros);
}

/**
 * Hilo (docs/DISENO.md): para cada color de la leyenda marcado como hilo, una
 * línea en el margen derecho une los versos donde aparece, con un punto en cada uno.
 * Se dibuja después de ubicar las palabras (hace falta medirlas).
 */
export function hilos(poemEl, doc, legend) {
  poemEl?.querySelector('svg.hilos')?.remove();
  if (!poemEl) return;
  const cols = Object.entries(legend?.colors || {}).filter(([, c]) => c.kind === 'hilo').map(([id]) => id);
  if (!cols.length) return;
  const pr = poemEl.getBoundingClientRect();
  const derecha = Math.max(0, ...[...poemEl.querySelectorAll('.w')].map((e) => e.getBoundingClientRect().right - pr.left));
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'hilos');
  svg.setAttribute('aria-hidden', 'true');
  let i = 0;
  for (const color of cols) {
    const ws = new Set();
    for (const m of doc.marks || []) if (m.color === color) m.ws.forEach((w) => ws.add(w));
    const ys = [...new Set([...ws].map((w) => poemEl.querySelector(`.w[data-w="${w}"]`)).filter(Boolean)
      .map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.top + r.height / 2 - pr.top); }))].sort((a, b) => a - b);
    if (!ys.length) continue;
    const x = derecha + 22 + i++ * 12;
    const hex = COLORS.find((c) => c.id === color)?.hex || '#999';
    const el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); svg.append(e); };
    if (ys.length > 1) el('path', { d: `M${x} ${ys[0]}V${ys.at(-1)}`, stroke: hex, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' });
    for (const y of ys) el('circle', { cx: x, cy: y, r: 3.2, fill: hex });
  }
  svg.setAttribute('width', poemEl.clientWidth);
  svg.setAttribute('height', poemEl.clientHeight);
  poemEl.append(svg);
}

/** Para `poem` (opts.bordes): los bordes de recuadros de cada palabra y las palabras que llevan número de nota. */
export function bordes(doc) {
  const { izq, der } = nivelesRecuadros(doc);
  return { izq, der, notas: new Map(numerarNotas(doc).map((x) => [x.ultima, x.n])) };
}

/** Palabras que llevan un nombre encima (titulillo o recuadro): su verso pide un poco más de aire. */
export function rotulos(doc) {
  const s = new Set();
  for (const n of doc.notes || []) if (n.kind === 'titulillo' || n.kind === 'recuadro') n.ws.forEach((w) => s.add(w));
  return s;
}

/**
 * Concepto (js/conceptos.js): titulillos, recuadros, conexiones y números de nota,
 * dibujados sobre el poema a partir de dónde quedaron las palabras. Los nombres
 * se pueden tocar (data-concepto) para cambiarlos.
 */
export function conceptosVista(poemEl, doc, { tenue, margen = 0 } = {}) {
  poemEl?.querySelector('.conceptos')?.remove();
  if (!poemEl || !doc.notes?.length) return;
  const lang = getLang();
  const pr = poemEl.getBoundingClientRect();
  const caja = (els) => {
    const rs = els.map((e) => e.getBoundingClientRect());
    return { l: Math.min(...rs.map((r) => r.left)) - pr.left, r: Math.max(...rs.map((r) => r.right)) - pr.left, t: Math.min(...rs.map((r) => r.top)) - pr.top, b: Math.max(...rs.map((r) => r.bottom)) - pr.top };
  };
  // palabras a la vista, agrupadas por verso, en orden de lectura
  const grupos = (ws) => {
    const m = new Map();
    for (const w of ws) {
      const e = poemEl.querySelector(`.w[data-w="${w}"]`);
      if (!e) continue;
      const l = e.closest('.line, .l0');
      if (!m.has(l)) m.set(l, []);
      m.get(l).push(e);
    }
    // un verso largo se parte en renglones: cada renglón, su propia caja
    const out = [];
    for (const els of m.values()) {
      const filas = [];
      for (const e of els) {
        const top = e.getBoundingClientRect().top;
        const f = filas.find((x) => Math.abs(x.top - top) < 4);
        if (f) f.els.push(e); else filas.push({ top, els: [e] });
      }
      for (const f of filas) out.push({ ...caja(f.els), els: f.els });
    }
    return out.sort((a, b) => a.t - b.t || a.l - b.l);
  };
  // el renglón entero de una palabra (con sus subrayados): por dónde pasar sin cruzar el texto
  const renglon = (e) => {
    const top = e.getBoundingClientRect().top;
    const linea = e.closest('.line, .l0');
    const ws = [...linea.querySelectorAll('.w')].filter((x) => Math.abs(x.getBoundingClientRect().top - top) < 4);
    const c = caja([...ws, ...ws.flatMap((x) => [...x.querySelectorAll('.sub')])]);
    return c;
  };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', poemEl.clientWidth);
  svg.setAttribute('height', poemEl.clientHeight);
  const el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); svg.append(e); return e; };
  const capa = h('div', { class: 'conceptos' + (tenue ? ' tenue' : ''), 'aria-hidden': 'true' });
  const rotulo = (n, x, y, cls, txt) => { const e = h('span', { class: 'crot ' + cls, 'data-concepto': n.id, title: txt, style: `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px`, text: txt }); capa.append(e); return e; };
  // recuadros que comparten palabras: niveles, como paréntesis anidados (js/conceptos.js nivelesRecuadros)
  const NV = nivelesRecuadros(doc);
  const lado = (m, id) => { for (const ids of m.values()) { const i = ids.indexOf(id); if (i >= 0) return i; } return 0; };
  const num = new Map(numerarNotas(doc).map((x) => [x.id, x]));
  const obst = signosDelLapiz(poemEl).map((r) => ({ l: r.left - pr.left, r: r.right - pr.left, t: r.top - pr.top, b: r.bottom - pr.top }));
  // el recuadro abarca los signos del lápiz que están sobre sus palabras (no los corta con su borde)
  const techoCaja = (b) => Math.min(b.t - 1, ...obst.filter((o) => o.l < b.r && o.r > b.l && o.b > b.t - 30 && o.t < b.t + 4).map((o) => o.t - 2));
  // el margen derecho: después de la palabra más lejana (y de los hilos, si hay)
  const cajasW = [...poemEl.querySelectorAll('.w')].map((e) => { const r = e.getBoundingClientRect(); return { r: r.right - pr.left, t: r.top - pr.top, b: r.bottom - pr.top }; });
  const derecha = Math.max(0, ...cajasW.map((c) => c.r));
  // el final de lo escrito entre dos alturas, tal como se ve (un verso largo que baja de renglón cuenta por renglón)
  const finEntre = (y0, y1) => Math.max(0, ...cajasW.filter((c) => c.b > y0 - 2 && c.t < y1 + 2).map((c) => c.r));
  const curvas = []; // conexiones ya puestas: { t, b, cima }, para que dos que se cruzan en altura no se pisen
  let nCon = 0;
  const carriles = new Map();
  for (const n of doc.notes) {
    const g = grupos(n.ws);
    if (!g.length) continue;
    const nombre = nombreConcepto(n.concepto, lang);
    if (n.kind === 'titulillo') g.forEach((b) => rotulo(n, (b.l + b.r) / 2, b.t, 'tit', nombre));
    else if (n.kind === 'recuadro') {
      // una sola figura a través de los versos (en escalera si hace falta), sin cruzar las palabras que quedan afuera;
      // si en un renglón quedan palabras sueltas sin las del medio, cada tramo lleva su recuadro
      const seguidas = g.every((b) => {
        const fila = [...b.els[0].closest('.line, .l0').querySelectorAll('.w')].filter((x) => Math.abs(x.getBoundingClientRect().top - b.els[0].getBoundingClientRect().top) < 4);
        const i = fila.indexOf(b.els[0]), j = fila.indexOf(b.els[b.els.length - 1]);
        return j - i + 1 === b.els.length;
      });
      // cada borde, un paso más afuera que los de adentro; cada nivel, un paso más arriba y más abajo
      const k = NV.nivel.get(n.id) || 0;
      const pl = 4 + PASO * lado(NV.izq, n.id), pr2 = 4 + PASO * lado(NV.der, n.id), pv = PASO_V * k;
      if (seguidas) {
        const alto = Math.max(...g.map((b) => b.b - b.t));
        const filas = g.map((b) => ({ l: b.l - pl, r: b.r + pr2, t: techoCaja(b) - pv, b: b.b + 1 + pv }));
        for (const f of contornoEscalera(filas, { salto: alto * 1.6 })) el('path', { class: 'crec', d: f.d });
      } else {
        g.forEach((b) => { const top = techoCaja(b) - pv; el('rect', { class: 'crec', x: b.l - pl, y: top, width: b.r - b.l + pl + pr2, height: b.b + 1 + pv - top, rx: 3 }); });
      }
      const lab = rotulo(n, g[0].l - pl, techoCaja(g[0]) - pv, 'rec', nombre);
      lab.dataset.ancho = (g[0].r - g[0].l + pl + pr2).toFixed(1); // puede correrse sobre su borde, sin salir de él
    } else if (n.kind === 'conexion') {
      const g2 = grupos(n.ws2 || []);
      if (!g2.length) continue;
      const a = g[0], b = g2[0];
      const mismo = Math.abs(a.t - b.t) < 4;
      if (mismo) {
        // en el mismo verso: un arco por debajo
        const p0 = [(a.l + a.r) / 2, a.b - 2], p1 = [(b.l + b.r) / 2, b.b - 2];
        const c = [(p0[0] + p1[0]) / 2, p0[1] + Math.min(30, 12 + Math.abs(p1[0] - p0[0]) * 0.12)];
        el('path', { class: 'ccon', d: `M${p0[0]} ${p0[1]}Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}` });
        el('circle', { class: 'cpto', cx: p0[0], cy: p0[1], r: 2.4 });
        el('circle', { class: 'cpto', cx: p1[0], cy: p1[1], r: 2.4 });
        rotulo(n, (p0[0] + p1[0]) / 2, (p0[1] + c[1]) / 2 + 6, 'con', nombre);
      } else {
        // entre versos: sale por la derecha de cada parte y se curva en el margen, sin cruzar el texto

        // si después de la palabra sigue texto en su renglón, la línea baja y pasa por debajo hasta el final
        const salida = (g0) => {
          const fila = renglon(g0.els[g0.els.length - 1]);
          const y = (g0.t + g0.b) / 2;
          if (fila.r - g0.r < 6) return { x: g0.r + 5, y, d: '', pto: [g0.r + 5, y] };
          // varias conexiones bajo el mismo renglón van en carriles distintos
          const clave = Math.round(fila.b);
          const k = carriles.get(clave) || 0;
          carriles.set(clave, k + 1);
          const cx = g0.r - 4, carril = fila.b + 3 + k * 4;
          return { x: fila.r + 5, y: carril, d: `M${cx} ${g0.b - 1}V${carril - 3}Q${cx} ${carril} ${cx + 3} ${carril}H${fila.r + 5}`, pto: [cx, g0.b - 1] };
        };
        const sa = salida(a), sb = salida(b);
        // la curva se aparta lo justo: un poco más allá de lo escrito entre sus dos puntas (no del verso más largo del poema);
        // si otra conexión ocupa esa altura, un paso más afuera; cerca del margen, también después de los hilos
        const yArr = Math.min(sa.y, sb.y), yAbj = Math.max(sa.y, sb.y);
        let cima = Math.max(sa.x, sb.x, finEntre(yArr, yAbj)) + 14;
        for (const c of curvas) if (c.t < yAbj + 6 && c.b > yArr - 6) cima = Math.max(cima, c.cima + 12);
        if (margen && cima > derecha - 10) cima = Math.max(cima, derecha + 26 + margen * 12);
        // en una pantalla angosta la curva no sale del poema (con lugar para su nombre): si no, la página se corre de costado
        cima = Math.min(cima, poemEl.clientWidth - 64 + nCon++ * 4);
        curvas.push({ t: yArr, b: yAbj, cima });
        if (sa.d) el('path', { class: 'ccon', d: sa.d });
        if (sb.d) el('path', { class: 'ccon', d: sb.d });
        // sale derecho, baja (o sube) por fuera de lo escrito y vuelve derecho: esquinas redondeadas, nunca cruza el texto
        const rr = Math.max(0, Math.min(10, Math.abs(sb.y - sa.y) / 2, cima - sa.x, cima - sb.x));
        const dy = sb.y > sa.y ? 1 : -1;
        el('path', { class: 'ccon', d: `M${sa.x} ${sa.y}H${cima - rr}Q${cima} ${sa.y} ${cima} ${sa.y + dy * rr}V${sb.y - dy * rr}Q${cima} ${sb.y} ${cima - rr} ${sb.y}H${sb.x}` });
        el('circle', { class: 'cpto', cx: sa.pto[0], cy: sa.pto[1], r: 2.4 });
        el('circle', { class: 'cpto', cx: sb.pto[0], cy: sb.pto[1], r: 2.4 });
        const ya = sa.y, yb = sb.y;
        rotulo(n, cima + 4, (ya + yb) / 2, 'con lado', nombre);
      }
    } else if (n.kind === 'nota') {
      const x = num.get(n.id);
      const e = x && poemEl.querySelector(`.w[data-w="${x.ultima}"]`);
      if (!e) continue;
      // el número va en el lugar que la palabra le dejó (bordes: padding-right), dentro de sus recuadros
      const r = e.getBoundingClientRect();
      rotulo(n, r.right - pr.left - numAncho(x.n) + 1, r.top - pr.top, 'nota', String(x.n));
    }
  }
  if (svg.childNodes.length) capa.prepend(svg);
  poemEl.append(capa);
  return despejar(poemEl, capa);
}

/**
 * Los nombres de titulillos y recuadros no se pisan con los signos del lápiz que están arriba de
 * las palabras: se suben por encima. Devuelve, por verso, cuánto aire le falta arriba para que el
 * nombre subido no toque el verso anterior (main.js lo agrega y vuelve a dibujar).
 */
function signosDelLapiz(poemEl) {
  const ink = poemEl.querySelector('svg.ink');
  return ink ? [...ink.querySelectorAll('circle, ellipse, polygon, rect, text, path, use, line')].map((e) => e.getBoundingClientRect())
    .filter((r) => r.width && r.height && r.width < 80 && r.height < 34) : [];
}

function despejar(poemEl, capa) {
  const falta = new Map();
  const obst = signosDelLapiz(poemEl);
  // el borde de arriba de cada recuadro también es un obstáculo para los nombres de encima
  const bordes = [...capa.querySelectorAll('rect.crec')].map((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top - 2, bottom: r.top + 2 }; });
  const puestos = [];
  const pr = poemEl.getBoundingClientRect();
  const lineas = [...poemEl.querySelectorAll('.line, .l0')];
  // primero los nombres de los recuadros (van sobre su borde), después los titulillos
  for (const lab of [...capa.querySelectorAll('.crot.rec'), ...capa.querySelectorAll('.crot.tit')]) {
    let r = lab.getBoundingClientRect();
    let sube = 0;
    const tit = lab.classList.contains('tit');
    // el nombre de un recuadro primero se corre a la derecha sobre su propio borde: así queda con su recuadro
    if (!tit && lab.dataset.ancho) {
      const fin = r.left + parseFloat(lab.dataset.ancho);
      let corre = 0;
      for (let k = 0; k < 8; k++) {
        const choca = [...obst, ...puestos].filter((o) => o.left < r.right - 1 && o.right > r.left + 1 && o.top < r.bottom - 1 && o.bottom > r.top + 1);
        if (!choca.length) break;
        const d = Math.max(...choca.map((o) => o.right)) + 4 - r.left;
        if (r.right + d > fin) { r = { ...r, left: r.left - corre, right: r.right - corre }; corre = 0; break; }
        corre += d;
        r = { left: r.left + d, right: r.right + d, top: r.top, bottom: r.bottom };
      }
      if (corre) lab.style.left = (parseFloat(lab.style.left) + corre).toFixed(1) + 'px';
    }
    for (let k = 0; k < 8; k++) {
      const choca = [...obst, ...puestos, ...(tit ? bordes : [])].filter((o) => o.left < r.right - 1 && o.right > r.left + 1 && o.top < r.bottom - 1 && o.bottom > r.top + 1);
      if (!choca.length) break;
      const d = r.bottom - Math.min(...choca.map((o) => o.top)) + 1;
      sube += d;
      r = { left: r.left, right: r.right, top: r.top - d, bottom: r.bottom - d };
    }
    if (sube) lab.style.top = (parseFloat(lab.style.top) - sube).toFixed(1) + 'px';
    puestos.push(r);
    // lo que necesita arriba: que el nombre no quede encima del renglón anterior
    const base = r.bottom + sube; // la palabra está debajo del lugar original
    const le = lineas.find((l) => { const b = l.getBoundingClientRect(); return base >= b.top - 2 && base <= b.bottom + 2; });
    if (!le || !sube) continue;
    const i = lineas.indexOf(le);
    const prev = lineas.slice(0, i).reverse().find((l) => l.querySelector('.w'));
    // el verso anterior termina donde terminan sus palabras y sus subrayados; debajo puede pasar una conexión
    const techo = prev ? Math.max(...[...prev.querySelectorAll('.w, .sub')].map((w) => w.getBoundingClientRect().bottom)) + 7 : pr.top;
    const f = Math.ceil(techo + 2 - r.top);
    if (f > 0) falta.set(le, Math.max(falta.get(le) || 0, f));
  }
  return falta;
}

/** Las notas de Concepto, debajo del poema, con su número. */
export function notasVista(doc) {
  const ns = numerarNotas(doc);
  if (!ns.length) return null;
  const lang = getLang();
  const orden = new Map([...(doc.tit?.ws || []), ...(doc.cur || []).flatMap((l) => l.ws || [])].map((w, i) => [w, i]));
  return h('ol', { class: 'notas', 'aria-label': t('notas') }, ns.map((x) => h('li', { 'data-concepto': x.id },
    h('span', { class: 'nn', text: String(x.n) }),
    h('span', { class: 'nq', text: '«' + x.nota.ws.filter((w) => doc.words[w]).sort((a, b) => (orden.get(a) ?? 0) - (orden.get(b) ?? 0)).map((w) => text(doc, w)).join(' ').replace(/^[\s¡¿«"'“‘(—–-]+|[\s.,;:!?»"'”’)…—–-]+$/gu, '') + '»' }), // la cita de corrido, sin la puntuación del poema
    x.nota.concepto ? h('span', { class: 'nc', text: ' (' + nombreConcepto(x.nota.concepto, lang) + ')' }) : null,
    h('span', { class: 'nt', text: x.nota.texto }))));
}

const range = (f) => (!f ? '' : f.a === f.b ? `v. ${f.a}` : `vv. ${f.a}–${f.b}`);

/** Una unidad de En espera: se ve según su tipo. */
function unit(doc, u) {
  const words = (ws) => joinWords(ws.map((w) => h('span', { class: 'tw', text: text(doc, w) })));
  let body;
  if (u.kind === 'verso' || u.kind === 'bloque') {
    body = h('div', { class: 'ulines' }, u.lines.map((l) => (l.gap ? h('div', { class: 'ugap' }) : h('div', { class: 'uline', style: l.ind ? `margin-left:${l.ind * 1.2}em` : null }, words(l.ws)))));
  } else {
    body = h('span', { class: 'uwords' }, words(unitWords(u)));
  }
  return h('div', { class: 'unit k-' + u.kind, 'data-unit': u.id, title: t('k_' + u.kind) },
    u.from && (u.kind === 'verso' || u.kind === 'bloque') ? h('span', { class: 'ufrom', text: range(u.from) }) : null, body);
}

export function tray(doc) {
  return h('section', { class: 'tray', 'data-tray': '' },
    h('h2', { text: t('enEspera') }),
    doc.tray.length ? h('div', { class: 'units' }, doc.tray.map((u) => unit(doc, u)))
      : h('p', { class: 'hint', text: t('esperaVacia') }));
}

/** Zona Elaborar: una tarjeta por segmento en elaboración. */
export function elabZone(doc) {
  const cards = doc.elab.map((e) => {
    const first = e.doc.cur.find((l) => !l.gap && !l.slot);
    return h('div', { class: 'ecard', 'data-ecard': e.id },
      h('div', { class: 'etitle' }, h('strong', { text: e.doc.title || t('elaborar') }), e.variant ? h('span', { class: 'tag', text: t('variante') }) : null,
        e.sessions > 1 ? h('span', { class: 'tag', text: t('sesiones', { n: e.sessions }) }) : null),
      h('div', { class: 'epreview', text: first ? first.ws.map((w) => text(e.doc, w)).join(' ') + (e.doc.cur.filter((l) => !l.gap).length > 1 ? ' …' : '') : '' }),
      h('div', { class: 'row' },
        h('button', { class: 'btn', 'data-act': 'abrir', 'data-id': e.id, text: t('abrir') }),
        h('button', { class: 'btn', 'data-act': 'reintegrar', 'data-id': e.id, text: t('reintegrar') })));
  });
  return h('section', { class: 'tray elab', 'data-elab-zone': '' },
    h('h2', { text: t('elaborar') }),
    cards.length ? h('div', { class: 'ecards' }, cards) : h('p', { class: 'hint', text: t('elaborarVacia') }));
}

/** Tabla verso a verso: número, inicio, final, operadores. */
export function versoAVerso(doc) {
  const lang = getLang();
  const tb = h('tbody');
  for (const r of compare(doc)) {
    const orig = h('td', { class: 't' }, joinWords(r.orig.map((x) => h('span', { class: x.del ? 'w del' : x.elab ? 'w inelab' : 'w', text: x.t }))));
    const fin = h('td', { class: 't' }, r.changed
      ? r.final.map((f) => h('div', {}, joinWords(f.map((x) => h('span', { class: 'w' + (x.ins ? ' ins' : x.moved ? ' moved' : ''), text: x.t })))))
      : '');
    const ops = h('td', { class: 'op', text: r.ops.length ? r.ops.map((o) => `${OPERATORS[o].sym} ${OPERATORS[o][lang]}`).join(' · ') : t('sinCambios') });
    if (r.elaborated) ops.append(h('div', { text: t(r.elaborated === 1 ? 'elaboradoEn1' : 'elaboradoEn', { n: r.elaborated }) }));
    tb.append(h('tr', { class: r.changed || r.elaborated ? '' : 'same' }, h('td', { class: 'n', text: String(r.n) }), orig, fin, ops));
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

/** Registro del lápiz: cada trazo dicho en palabras, en el orden del poema. */
export function registro(doc, strokeRegister) {
  const r = strokeRegister(doc);
  if (!r.lines.length) return null;
  return h('details', { class: 'registro plegable', 'data-pliegue': 'registro', 'aria-label': t('registro') },
    h('summary', {}, h('h3', { text: t('registro') }), h('span', { class: 'tsum', text: r.lines.length === 1 ? t('regResumen1') : t('regResumen', { n: r.lines.length }) })),
    r.themes ? h('p', { class: 'rtemas' }, h('span', { text: t('formaTematica') + ': ' }), h('b', { text: r.themes })) : null,
    h('ol', {}, r.lines.map((x) => h('li', { 'data-stroke-ref': x.id, class: x.aplicado ? 'aplicado' : null }, x.color ? h('span', { class: 'sw', style: `background:${COLORS.find((c) => c.id === x.color)?.hex}` }) : null, sups(x.text),
      x.aplicable ? [' ', h('button', { class: 'aplicar', 'data-aplicar': x.id, title: t('aplicarTachadoAyuda'), text: t('aplicar') })] : null))));
}

// ^n → exponente (nivel); _{A} → subíndice (tema)
export const sups = (s) => s.split(/(\^\d+|_\{[^}]*\})/).map((part) => (part.startsWith('^') && /^\^\d+$/.test(part) ? h('sup', { text: part.slice(1) }) : /^_\{.*\}$/.test(part) ? h('sub', { text: part.slice(2, -1) }) : part));
const day = (iso) => { const d = new Date(iso); return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((n) => String(n).padStart(2, '0')).join('-'); };

/** Trayectoria de la revisión: cómo nacieron y cambiaron las marcas, sesión por sesión. */
export function trayectoria(doc, { trajectory, summary, THEMES }) {
  const tr = doc.trayectoria || [];
  if (tr.length < 2) return null;
  const sm = summary(tr);
  const all = trajectory(tr);
  const moved = all.filter((x) => x.steps.length > 1 || x.steps[0].s > 1);
  const still = all.length - moved.length;
  const step = (x) => h('li', { class: 'tr-' + x.kind.replace(' ', '') },
    h('span', { class: 'tses', text: t('sesionN', { n: x.s }) + ' (' + day(x.at) + ')' }), ' ',
    h('span', { class: 'tkind', text: t('tr_' + x.kind.replace(' ', '')) }),
    x.text ? [' ', h('span', { class: 'ttext' }, sups(x.text))] : null);
  return h('details', { class: 'registro plegable trayectoria', 'data-pliegue': 'trayectoria' },
    h('summary', {}, h('h3', { text: t('trayectoria') }), h('span', { class: 'tsum', text: t('trayResumen', { s: sm.sessions, m: moved.length }) })),
    h('ol', {}, moved.map((m) => h('li', { 'data-stroke-ref': m.id === THEMES ? null : m.id },
      m.id === THEMES ? h('span', { class: 'tname', text: t('formaTematica') }) : null,
      h('ol', { class: 'tsteps' }, m.steps.map(step))))),
    still ? h('p', { class: 'tstill', text: still === 1 ? t('trayQuieta1') : t('trayQuietas', { n: still }) }) : null);
}
