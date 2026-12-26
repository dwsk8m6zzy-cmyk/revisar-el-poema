// Partitura: el tiempo va de izquierda a derecha (una columna por sílaba) y cada capa es una pista.
// Métrica, sonido y sintaxis los calcula motor.js; las demás capas las escucha y las marca el poeta.
import { verso, ecos, rimas, palabras, texto, reescribir, frases, historia } from './motor.js';
import { GRUPOS, NOMBRES, DICE, TODAS, INICIO, TIPOS, POR_PALABRA, RITMOS, VOCES, completar, renglones } from './capas.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const copia = (x) => JSON.parse(JSON.stringify(x));
const id = () => Math.random().toString(36).slice(2, 9);

const COLORES = ['#4a7fc1', '#e08a3c', '#6fae6a', '#8c6bb8', '#d9718f', '#c8443a', '#7d7d7d'];
const FON = { ll: 'll / y', rr: 'rr', r: 'r', j: 'j', ch: 'ch' };

// ---------- documento ----------

/** Un verso guarda sus variantes; la primera es siempre el original. */
const linea = (t) => ({ id: id(), va: [palabras(t)], act: 0 });
const vivosDe = (d) => d.lineas.filter((l) => !l.corte);
function muestra() {
  const d = {
    titulo: 'La costurera', metro: 11, union: {}, tonica: {}, iso: {}, busco: {}, oigo: {},
    isos: [
      { id: 'costura', nombre: 'costura', color: COLORES[0], valor: 1, fuerza: 3 },
      { id: 'casa', nombre: 'casa', color: COLORES[1], valor: 1, fuerza: 2 },
      { id: 'frio', nombre: 'intemperie', color: COLORES[3], valor: -1, fuerza: 3 },
    ],
    lineas: [],
  };
  const T = ['La lluvia cose la casa a la noche,', 'puntada a puntada, sin hacer ruido.', 'Mi madre dobla la ropa del frío', 'y guarda el invierno en un cajón.', '',
    'Nadie pregunta por la silla sola.', 'El hilo sigue, la aguja se cansa.', 'Cuando amanece, la tela del patio', 'tiene un color que no habíamos pedido.'];
  d.lineas = T.map((t) => (t ? linea(t) : { id: id(), corte: true }));
  const campo = { costura: 'cose puntada hilo aguja tela', casa: 'casa ropa cajón silla patio', frio: 'lluvia noche frío invierno sola' };
  const curva = [35, 30, 45, 60, 55, 50, 70, 88], oido = [52, 38, 42, 40, 58, 50, 55, 62];
  d.lineas.filter((l) => !l.corte).forEach((l, n) => {
    const ws = l.va[0];
    ws.forEach((w) => { for (const k in campo) if (campo[k].split(' ').includes(w.t)) d.iso[w.id] = [k]; });
    d.busco[ws[0].id] = curva[n]; d.oigo[ws[0].id] = oido[n];
    if (n === 7) { d.busco[ws.at(-1).id] = 30; d.oigo[ws.at(-1).id] = 60; }
  });
  completar(d);
  const ws = vivosDe(d).flatMap((l) => l.va[0]), w = (t) => ws.find((x) => x.t === t).id;
  const poner = (k, o) => { for (const v in o) for (const t of o[v].split(' ')) d[k][w(t)] = v; };
  poner('val', { '+': 'cose dobla amanece color', '-': 'frío invierno sola cansa', 0: 'silla' });
  poner('den', { c: 'lluvia ropa cajón silla aguja patio', s: 'hilo tela', a: 'noche invierno color' });
  poner('sen', { vista: 'color', oido: 'ruido', tacto: 'frío', mov: 'dobla' });
  d.rel = [['lluvia', 'hilo', 'semejanza'], ['frío', 'dobla', 'causa'], ['madre', 'silla', 'oposicion'], ['sigue', 'cansa', 'causa'], ['amanece', 'color', 'causa']].map(([a, b, tipo]) => ({ id: id(), a: w(a), b: w(b), tipo }));
  const H = [[2, 'par'], [2, 'lento'], [1, 'par'], [1, 'rapido'], [3, 'detenido'], [3, 'lento'], [4, 'rapido'], [4, 'detenido']], Z = 'el el el el imp el el nos'.split(' ');
  vivosDe(d).forEach((l, n) => { l.hist = { m: H[n][0], r: H[n][1] }; l.voz = Z[n]; });
  return d;
}

const CLAVE = 'pistas-del-poema-1';
let guardado = window.claude?.hot?.data;
if (!guardado?.doc) try { guardado = JSON.parse(localStorage.getItem(CLAVE)); } catch { guardado = null; }
let doc = completar(guardado?.doc || muestra());
const ui = Object.assign({ orden: [...INICIO], capas: 2, panel: true, mudas: [], solo: null, U: 44, pulso: 230, sonido: 'consonantes', rel: null, trazo: matchMedia('(pointer: coarse)').matches ? null : 'oigo', iso: null, sel: null, foco: null }, guardado?.ui);
if (guardado?.ui && !guardado.ui.capas) ui.orden = [...ui.orden, ...INICIO.filter((p) => !ui.orden.includes(p))]; // venía de las cuatro pistas
let enlace = null; // palabra desde la que se está trazando una relación
if (!lineaDe(ui.sel?.l)) ui.sel = { l: vivos()[0]?.id, w: vivos()[0]?.va[0][2]?.id };
let atras = [], adelante = [];

function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify({ doc, ui })); } catch { /* sin almacenamiento, sigue andando */ } }
window.claude?.hot?.snapshot?.(() => ({ doc, ui }));

/** Todo cambio del poema pasa por acá, para poder deshacerlo. */
function cambiar(fn, unir) {
  if (!unir || cambiar.ult !== unir) { atras.push(JSON.stringify(doc)); if (atras.length > 200) atras.shift(); }
  cambiar.ult = unir || null; adelante = [];
  fn(); dibujar();
}
function mover(de, a) { if (!de.length) return; a.push(JSON.stringify(doc)); doc = JSON.parse(de.pop()); cambiar.ult = null; if (!lineaDe(ui.sel?.l)) elegir(vivos()[0]?.id); dibujar(); }

function vivos() { return vivosDe(doc); }
function lineaDe(x) { return doc.lineas.find((l) => l.id === x && !l.corte); }
const palabrasDe = (l) => l.va[l.act];
function elegir(l, w) { ui.sel = { l, w: w || palabrasDe(lineaDe(l) || vivos()[0])?.[0]?.id }; cambiar.ult = null; }

// ---------- medir y ubicar ----------

let M; // { versos: [{l, n, v, x, g}], sil: [{x, v, s}], ancho }
function medir() {
  const U = ui.U, versos = [], sil = [];
  let x = 12, n = 0;
  for (const l of doc.lineas) {
    if (l.corte) { x += U * 1.2; continue; }
    const v = verso(palabrasDe(l), doc), f = { l, n: ++n, v, x, g: sil.length };
    v.sil.forEach((s, i) => sil.push({ x: x + i * U, s, f }));
    versos.push(f);
    x += Math.max(1, v.sil.length) * U + Math.max(58, U * 1.3);
  }
  M = { versos, sil, ancho: x };
  M.rimas = rimas(versos.map((f) => f.v)); M.ecos = ecos(versos.map((f) => f.v)); M.frases = frases(versos.map((f) => f.v));
  M.hist = historia(versos.map((f) => f.l.hist?.m ?? null));
  M.caja = new Map(); // palabra → [x inicial, x final]
  for (const c of sil) c.s.partes.forEach((p, i, a) => {
    const u = U / a.length, x0 = c.x + i * u, b = M.caja.get(p.w);
    if (b) b[1] = x0 + u; else M.caja.set(p.w, [x0, x0 + u]);
  });
}

const callada = (p) => (ui.solo ? ui.solo !== p : ui.mudas.includes(p));
const svg = (h, cuerpo) => `<svg width="${M.ancho}" height="${h}" aria-hidden="true">${cuerpo}</svg>`;

const lateral = {
  /** Barras altas donde hay acento. Debajo, en hueco, los acentos del original si el verso cambió. */
  metrica() {
    const h = 96, base = 62, U = ui.U;
    const c = M.versos.map((f) => {
      const fin = f.x + f.v.sil.length * U + 7, fuera = doc.metro && f.v.medida !== doc.metro;
      const barras = f.v.sil.map((s, i) => `<rect x="${f.x + i * U + 2}" y="${s.fuerte ? 14 : 44}" width="${U - 4}" height="${s.fuerte ? base - 14 : base - 44}" rx="3" fill="var(--metrica)" opacity="${s.fuerte ? 1 : 0.4}"/>`).join('');
      const antes = f.l.act ? verso(f.l.va[0], doc).acentos.map((a) => `<circle cx="${f.x + (a - 0.5) * U}" cy="75" r="4.5" fill="none" stroke="var(--metrica)" stroke-width="1.6"/>`).join('') : '';
      return `${barras}${antes}<text x="${fin}" y="58" class="${fuera ? 'fuera' : ''}" style="font-size:20px">${f.v.medida}</text>${fuera ? `<text x="${fin}" y="78" class="fuera">busco ${doc.metro}</text>` : ''}`;
    }).join('');
    return { h, html: svg(h, c), nota: doc.metro ? `busco ${doc.metro} sílabas` : 'medida libre' };
  },
  /** Cada consonante que vuelve es una nota en su renglón; o las vocales tónicas, de aguda (i) a grave (u). */
  sonido() {
    const U = ui.U, voc = ui.sonido === 'vocales', filas = voc ? ['i', 'e', 'a', 'o', 'u'] : M.ecos.map((e) => e.f);
    const h = Math.max(96, filas.length * 20 + 22), y = (i) => 12 + i * 20;
    let c = filas.map((_, i) => `<path d="M0 ${y(i) + 8}H${M.ancho}" stroke="var(--rule)"/>`).join('');
    const nota = (x, i, t, o = 1) => `<rect x="${x + 2}" y="${y(i)}" width="${U - 4}" height="16" rx="4" fill="var(--sonido)" opacity="${o}"/><text x="${x + U / 2}" y="${y(i) + 12.5}" text-anchor="middle" style="fill:var(--carril)">${t}</text>`;
    if (voc) c += M.sil.map(({ x, s }) => (filas.includes(s.v) ? (s.fuerte ? nota(x, filas.indexOf(s.v), s.v) : `<circle cx="${x + U / 2}" cy="${y(filas.indexOf(s.v)) + 8}" r="3" fill="var(--sonido)" opacity=".55"/>`) : '')).join('');
    else c += M.ecos.map((e, i) => {
      const p = e.en.map((g) => M.sil[g]);
      return p.slice(1).map((b, k) => (e.en[k + 1] - e.en[k] <= 7 ? `<path d="M${p[k].x + U - 2} ${y(i) + 8}H${b.x + 2}" stroke="var(--sonido)" stroke-width="2"/>` : '')).join('') + p.map((q) => nota(q.x, i, esc(e.f === 'll' ? 'y' : e.f))).join('');
    }).join('');
    c += M.versos.map((f, i) => `<text x="${f.x + f.v.sil.length * U + 9}" y="${h / 2 + 6}" style="font-size:19px;${M.rimas[i].letra === '–' ? '' : 'fill:var(--sonido)'}">${M.rimas[i].letra}</text>`).join('');
    return { h, html: svg(h, c), nota: voc ? 'vocales tónicas, rima' : filas.length ? 'ecos, rima' : 'sin ecos; rima' };
  },
  /** Un renglón por isotopía; tocar una casilla la marca o la quita. */
  isos() {
    const h = Math.max(1, doc.isos.length) * 30 + 48, pals = M.versos.flatMap((f) => palabrasDe(f.l));
    const html = doc.isos.map((s, i) => pals.filter((w) => M.caja.has(w.id)).map((w) => {
      const [a, b] = M.caja.get(w.id), on = doc.iso[w.id]?.includes(s.id);
      return `<button class="i ${on ? 'on' : ''} ${s.valor < 0 ? 'neg' : ''}" tabindex="-1" data-i="${s.id}" data-w="${w.id}" aria-pressed="${!!on}" aria-label="${esc(w.t)}: ${esc(s.nombre)}" style="left:${a + 1}px;width:${b - a - 2}px;top:${i * 30 + 47}px;height:24px;--c:${s.color};--o:${[0, 0.45, 0.7, 1][s.fuerza]}"></button>`;
    }).join('')).join('');
    return { h, html };
  },
  energia() {
    const h = 132, y = (v) => 118 - v * 1.04;
    const pts = (k) => M.versos.flatMap((f) => palabrasDe(f.l)).filter((w) => doc[k][w.id] != null && M.caja.has(w.id)).map((w) => { const [a, b] = M.caja.get(w.id); return [(a + b) / 2, y(doc[k][w.id]), w.id]; });
    const via = (p) => (p.length ? `M${p.map((q) => `${q[0]} ${q[1]}`).join('L')}` : '');
    const a = pts('busco'), b = pts('oigo');
    const area = a.length > 1 && b.length > 1 ? `<path d="${via(a)}L${[...b].reverse().map((q) => `${q[0]} ${q[1]}`).join('L')}Z" fill="var(--energia)" opacity=".13"/>` : '';
    const punto = (q, c) => `<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${c}"/>`;
    return { h, nota: 'busco: cortada; oigo: llena', html: svg(h, `${b.slice(1).map((q, i) => { const p = b[i], d = p[1] - q[1], n = Math.min(3, Math.floor(Math.abs(d) / 13)); return n && q[0] - p[0] > 40 ? `<text x="${(p[0] + q[0]) / 2}" y="${Math.max(13, (p[1] + q[1]) / 2 - 9)}" text-anchor="middle" style="fill:var(--energia)">${(d > 0 ? '↑' : '↓').repeat(n)}</text>` : ''; }).join('')}<path d="M0 ${y(50)}H${M.ancho}" stroke="var(--rule)"/>${area}<path d="${via(a)}" fill="none" stroke="var(--busco)" stroke-width="2" stroke-dasharray="6 5"/>${a.map((q) => punto(q, 'var(--busco)')).join('')}<path d="${via(b)}" fill="none" stroke="var(--energia)" stroke-width="2.5"/>${b.map((q) => punto(q, 'var(--energia)')).join('')}`) };
  },
  /** Una barra por frase, de pausa a pausa. La flecha avisa que la frase pasa al verso siguiente. */
  sintaxis() {
    const h = 78, U = ui.U, F = M.frases;
    let c = F.frases.map((f) => {
      const tramos = []; // una frase puede ocupar varios versos
      for (let g = f.de; g <= f.a; g++) { const q = M.sil[g], t = tramos.at(-1); if (t && t.f === q.f) t.b = q.x + U; else tramos.push({ f: q.f, a: q.x, b: q.x + U }); }
      return tramos.map((t, k) => `<rect x="${t.a + 2}" y="22" width="${t.b - t.a - 4 - (k === tramos.length - 1 && f.pausa ? 5 : 0)}" height="24" rx="4" fill="var(--sintaxis)" opacity=".3"/>${k ? '' : `<text x="${t.a + 9}" y="39" style="fill:var(--ink)">${f.a - f.de + 1}</text>`}`).join('') + (f.pausa ? `<rect x="${tramos.at(-1).b - 5}" y="${f.pausa === 'larga' ? 12 : 26}" width="${f.pausa === 'larga' ? 5 : 3}" height="${f.pausa === 'larga' ? 44 : 20}" rx="1.5" fill="var(--sintaxis)"/>` : '');
    }).join('');
    c += F.sigue.map((n) => { const f = M.versos[n], a = f.x + f.v.sil.length * U, b = M.versos[n + 1].x; return `<path d="M${a} 34H${b - 3}M${b - 9} 28l6 6-6 6" fill="none" stroke="var(--sintaxis)" stroke-width="2"/>`; }).join('');
    return { h, html: svg(h, c), nota: `${F.frases.length} frases, ${F.sigue.length} ${F.sigue.length === 1 ? 'sigue' : 'siguen'} de largo` };
  },
  /** Vértice, arista, vértice: cada relación une dos palabras en su propio renglón. */
  relaciones() {
    const rs = doc.rel.filter((r) => M.caja.has(r.a) && M.caja.has(r.b)).map((r) => { const m = (w) => { const [a, b] = M.caja.get(w); return (a + b) / 2; }; const xa = m(r.a), xb = m(r.b); return { r, xa, xb, x0: Math.min(xa, xb), x1: Math.max(xa, xb) }; });
    const fila = renglones(rs, 30), h = Math.max(82, (Math.max(-1, ...fila) + 1) * 32 + 14);
    const html = rs.map(({ r, x0, x1, xa, xb }, i) => {
      const t = TIPOS[r.tipo], an = Math.max(24, x1 - x0), al = xa > xb, corto = r.tipo === 'causa' ? 'causa' : t.n.toLowerCase();
      return `<button class="rel ${r.tipo} ${ui.rel === r.id && ui.foco === 'relaciones' ? 'sel' : ''}" data-a="rel" data-i="${r.id}" aria-label="${esc(diceRel(r))}" style="left:${x0 - 8}px;width:${an + 16}px;top:${fila[i] * 32 + 8}px"><svg width="${an + 16}" height="26"><path d="M8 13H${an + 8}" stroke-dasharray="${t.dir ? '' : r.tipo === 'oposicion' ? '9 5' : '2 5'}"/><circle cx="8" cy="13" r="5"/><circle cx="${an + 8}" cy="13" r="5"/>${t.dir ? `<path fill="none" d="${al ? 'M22 7l-7 6 7 6' : `M${an - 6} 7l7 6-7 6`}"/>` : ''}</svg><span>${an > 90 ? corto : ''}</span></button>`;
    }).join('');
    const inv = rs.filter((q) => q.r.tipo === 'causa' && q.xa > q.xb).length;
    return { h, html, nota: rs.length ? `${rs.length} entre palabras${inv ? `; ${inv} con el efecto antes` : ''}` : 'ninguna todavía' };
  },
  /** Alto = momento de la historia. Si baja, el texto retrocede; si no se mueve, la historia espera. */
  historia() {
    const U = ui.U, ms = [...new Set(M.versos.map((f) => f.l.hist?.m).filter((m) => m != null))].sort((a, b) => a - b), n = Math.max(1, ms.length), h = Math.max(100, n * 27 + 24);
    const y = (m) => h - 12 - (ms.indexOf(m) + 1) * 27;
    let via = '', ant = null;
    const html = M.versos.map((f, i) => {
      const H = f.l.hist, an = Math.max(1, f.v.sil.length) * U, sel = ui.sel.l === f.l.id ? 'sel' : '';
      if (H?.m == null) return `<button class="bloque vacio ${sel}" data-a="histverso" data-i="${f.l.id}" style="left:${f.x}px;width:${an}px;top:${h - 39}px">sin historia</button>`;
      const p = M.hist.pasos[i]; if (ant) via += `M${ant[0]} ${ant[1]}L${f.x} ${y(H.m) + 12}`; ant = [f.x + an, y(H.m) + 12];
      const r = RITMOS.find((q) => q[0] === H.r)?.[1].toLowerCase();
      return `<button class="bloque ${H.r || ''} ${p === 'retrocede' ? 'atras' : ''} ${sel}" data-a="histverso" data-i="${f.l.id}" style="left:${f.x}px;width:${an}px;top:${y(H.m)}px">${H.m}${p === 'abre' ? '' : ` ${{ sigue: 'mismo momento', avanza: 'avanza', salta: 'salta', retrocede: 'retrocede' }[p]}`}${r ? `, ${r}` : ''}</button>`;
    }).join('');
    return { h, html: svg(h, `<path d="${via}" stroke="var(--historia)" stroke-width="2"/>`) + html, nota: M.hist.orden || 'sin momentos' };
  },
  /** Un bloque por tramo con la misma voz. */
  enunciacion() {
    const h = 76, U = ui.U;
    const html = M.versos.map((f, i) => { const v = VOCES.find((q) => q[0] === f.l.voz), cambia = i && f.l.voz && M.versos[i - 1].l.voz && M.versos[i - 1].l.voz !== f.l.voz; return `<button class="bloque voz ${v ? '' : 'vacio'} ${ui.sel.l === f.l.id ? 'sel' : ''}" data-a="vozverso" data-i="${f.l.id}" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * U}px;top:24px">${v ? v[1] : 'sin marcar'}${cambia ? ', cambia' : ''}</button>`; }).join('');
    return { h, html };
  },
  valencia: () => casillas('valencia', 84, (v) => ({ '+': 8, 0: 30, '-': 52 })[v], (v) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/>${v === '0' ? '' : `<path d="M7.5 12h9${v === '+' ? 'M12 7.5v9' : ''}"/>`}${v === '0' ? '<path d="M12 8.6c-2.6 0-2.6 6.8 0 6.8s2.6-6.8 0-6.8z"/>' : ''}</svg>`),
  densidad: () => casillas('densidad', 84, (v) => ({ a: 8, s: 30, c: 52 })[v], (v) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" ${v === 'c' ? 'fill="currentColor"' : ''}/>${v === 's' ? '<circle cx="12" cy="12" r="2.6" fill="currentColor"/>' : ''}</svg>`),
  sentidos: () => casillas('sentidos', 76, () => 26, (v) => POR_PALABRA.sentidos.v.find((q) => q[0] === v)[1].toLowerCase()),
};
/** Pista de una casilla por palabra; cada toque pasa al valor siguiente y al final la deja sin marcar. */
function casillas(p, h, alto, dibujo) {
  const { campo, v } = POR_PALABRA[p];
  const html = M.versos.flatMap((f) => palabrasDe(f.l)).filter((w) => M.caja.has(w.id)).map((w) => {
    const [a, b] = M.caja.get(w.id), x = doc[campo][w.id];
    return `<button class="cas ${p} ${x != null ? 'on' : ''}" tabindex="-1" data-a="ciclo" data-p="${p}" data-w="${w.id}" data-v="${x ?? ''}" aria-label="${esc(w.t)}: ${x == null ? 'sin marcar' : v.find((q) => q[0] === x)[1]}" style="left:${a}px;width:${b - a}px">${x == null ? '' : `<span style="top:${alto(x)}px">${dibujo(x)}</span>`}</button>`;
  }).join('');
  const eje = p === 'sentidos' ? '' : svg(h, `<path d="M0 41H${M.ancho}" stroke="var(--rule)"/>`);
  return { h, html: eje + html, nota: { valencia: '⊕ arriba, ⊖ abajo', densidad: '○ arriba, ● abajo' }[p] };
}
const palabraDe = (w) => { for (const l of vivos()) for (const v of l.va) { const x = v.find((q) => q.id === w); if (x) return x.t; } return ''; };
function diceRel(r) { const t = TIPOS[r.tipo], a = `«${palabraDe(r.a)}»`, b = `«${palabraDe(r.b)}»`; return t.dir ? `${a} ${t.v} ${b}` : `${t.n} entre ${a} y ${b}`; }

const flecha = (d) => `<svg viewBox="0 0 24 24"><path d="M6 ${d < 0 ? 15 : 9}l6 ${d < 0 ? -6 : 6} 6${d < 0 ? ' 6' : ' -6'}"/></svg>`;
function pista(p, i) {
  const { h, html, nota } = lateral[p](), b = (a, t, on, l) => `<button data-a="${a}" data-p="${p}" aria-pressed="${on}" aria-label="${l} ${NOMBRES[p]}" title="${l}">${t}</button>`;
  const cuerpo = p === 'isos' ? `<div style="height:4px"></div>${doc.isos.map((s) => `<button class="iso" data-a="iso" data-i="${s.id}" aria-pressed="${ui.foco === 'isos' && ui.iso === s.id}" style="--c:${s.color}"><i></i>${esc(s.nombre)}</button>`).join('')}` : '';
  const lapiz = p === 'energia' ? `<div class="mandos">${['busco', 'oigo'].map((k) => `<button data-a="trazo" data-k="${k}" aria-pressed="${ui.trazo === k}">${k === 'busco' ? 'Busco' : 'Oigo'}</button>`).join('')}</div>` : '';
  const orden = `<button class="des" data-a="sube" data-p="${p}" ${i ? '' : 'disabled'} aria-label="Subir ${NOMBRES[p]}">${flecha(-1)}</button><button class="des" data-a="baja" data-p="${p}" ${i < ui.orden.length - 1 ? '' : 'disabled'} aria-label="Bajar ${NOMBRES[p]}">${flecha(1)}</button>`;
  const mandos = `<div class="mandos">${b('solo', 'Solo', ui.solo === p, 'Solo')}${b('muda', 'Callar', ui.mudas.includes(p), 'Callar')}${orden}</div>`;
  const cab = `<button class="nombre" data-a="foco" data-p="${p}" aria-pressed="${ui.foco === p}">${NOMBRES[p]}</button>`;
  return `<div class="pista ${p} ${callada(p) ? 'muda' : ''} ${p === 'energia' && ui.trazo ? 'traza' : ''}" data-pista="${p}"><div class="cab">${p === 'isos' ? `<div class="mandos">${cab}</div>${doc.isos.length ? cuerpo : ''}${mandos}` : `${cab}${nota ? `<small>${nota}</small>` : ''}${lapiz}${mandos}`}</div><div class="carril" style="width:${M.ancho}px;min-height:${p === 'isos' ? h + 20 : h}px">${html}</div></div>`;
}

function voz() {
  const U = ui.U;
  const html = M.versos.map((f) => `<button class="numv" data-l="${f.l.id}" style="left:${f.x}px">v${f.n}${f.l.va.length > 1 ? ` · ${nombreVar(f.l, f.l.act).toLowerCase()}` : ''}</button><div class="verso ${ui.sel.l === f.l.id ? 'elegido' : ''}" data-t="${esc(texto(palabrasDe(f.l)))}" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * U}px">${f.v.sil.map((s, i) => s.partes.map((p, k, a) => {
    const u = U / a.length;
    return `<button class="s ${p.k === 0 ? 'ini' : ''} ${s.datos[k].fuerte ? 't' : ''} ${ui.sel.w === p.w ? 'sel' : ''}" tabindex="${p.k ? -1 : 0}" data-l="${f.l.id}" data-w="${p.w}" style="left:${i * U + k * u}px;width:${u}px">${esc(p.t)}</button>`;
  }).join('')).join('')}</div>`).join('');
  return `<div class="pista fija"><div class="cab"><button class="nombre" data-a="borrador">Palabras</button><small>${M.versos.length} versos</small></div><div class="carril" style="width:${M.ancho}px;height:78px">${html}</div></div>`;
}

// ---------- panel ----------

const nombreVar = (l, i) => (i ? `Variante ${i}` : 'Original');
const lista = (a) => a.join(', ');

/** Qué se movió en cada pista entre el original y la variante activa: [pista, lo que pasó, cómo era]. */
function movido(l) {
  const con = (i) => {
    const ls = vivos(), k = ls.indexOf(l), vs = ls.map((x) => verso(x === l ? l.va[i] : palabrasDe(x), doc));
    const g0 = vs.slice(0, k).reduce((s, v) => s + v.sil.length, 0), g1 = g0 + vs[k].sil.length, r = rimas(vs)[k];
    return {
      n: vs[k].medida, ac: vs[k].acentos.join('.') || '–', rima: r.letra === '–' ? 'verso suelto' : `rima ${r.clase}`,
      ecos: ecos(vs).filter((x) => x.en.some((g) => g >= g0 && g < g1)).map((x) => FON[x.f] || x.f),
    };
  };
  const a = con(0), b = con(l.act), out = [];
  const menos = (x, y) => x.filter((e) => !y.includes(e));
  const igual = a.n === b.n && a.ac === b.ac;
  out.push(['Métrica', `${b.n} sílabas, acentos ${b.ac}`, igual ? '' : `antes ${a.n}, ${a.ac}`, !igual]);
  const van = menos(a.ecos, b.ecos), vienen = menos(b.ecos, a.ecos), son = [];
  if (van.length) son.push(`se pierde el eco de ${lista(van)}`);
  if (vienen.length) son.push(`aparece el eco de ${lista(vienen)}`);
  if (a.rima !== b.rima) son.push(`${a.rima} pasa a ${b.rima}`);
  out.push(['Sonido', son.join('; ') || 'igual', '', !!son.length]);
  const en = (i, s) => l.va[i].filter((w) => doc.iso[w.id]?.includes(s.id)), iso = [];
  for (const s of doc.isos) {
    const x = en(0, s), y = en(l.act, s), dif = (p, q) => p.filter((w) => !q.some((o) => o.id === w.id)).map((w) => `«${w.t}»`);
    if (dif(x, y).length) iso.push(`${s.nombre} pierde ${lista(dif(x, y))}`);
    if (dif(y, x).length) iso.push(`${s.nombre} suma ${lista(dif(y, x))}`);
  }
  out.push(['Isotopías', iso.join('; ') || 'igual', '', !!iso.length]);
  const corta = doc.rel.filter((r) => l.va[0].some((w) => w.id === r.a || w.id === r.b) && [r.a, r.b].some((x) => l.va[0].some((w) => w.id === x) && !l.va[l.act].some((w) => w.id === x)));
  const suma = doc.rel.filter((r) => [r.a, r.b].some((x) => l.va[l.act].some((w) => w.id === x) && !l.va[0].some((w) => w.id === x)));
  const rel = (q) => q.map((r) => `${TIPOS[r.tipo].n.toLowerCase()} («${palabraDe(r.a)}», «${palabraDe(r.b)}»)`);
  const tr = [corta.length ? `se corta ${lista(rel(corta))}` : '', suma.length ? `se suma ${lista(rel(suma))}` : ''].filter(Boolean).join('; ');
  out.push(['Relaciones', tr || 'igual', '', !!tr]);
  const nuevas = l.va[l.act].filter((w) => !l.va[0].some((o) => o.id === w.id)).map((w) => `«${w.t}»`);
  out.push(['Por escuchar', nuevas.length ? `${lista(nuevas)}: intensidad, valencia, densidad` : 'nada nuevo', '', !!nuevas.length]);
  return out;
}

const POR_PALABRA_VISTA = () => ui.orden.filter((p) => POR_PALABRA[p]);
function panelVerso() {
  const l = lineaDe(ui.sel.l); if (!l) return '';
  const n = vivos().indexOf(l) + 1, w = palabrasDe(l).find((x) => x.id === ui.sel.w), f = M.versos[n - 1];
  const cab = `<div class="fila"><h2>Verso ${n}</h2>${l.va.map((_, i) => `<button data-a="var" data-n="${i}" aria-pressed="${i === l.act}">${nombreVar(l, i)}</button>`).join('')}${l.va.length > 1 ? '<button data-a="otra">Otra variante</button>' : ''}</div><div class="fila"><input id="campo" aria-label="Texto del verso ${n}" autocomplete="off" spellcheck="true"></div>`;
  const mov = l.act ? `<ul class="cambios">${movido(l).map(([k, t, era, si]) => `<li class="${si ? '' : 'igual'}"><b>${k}</b><span>${esc(t)}${era ? ` <span class="tenue">(${esc(era)})</span>` : ''}</span></li>`).join('')}</ul>` : '<p class="tenue">Cambiá una palabra y mirá qué se mueve en las otras pistas. El original se conserva.</p>';
  let der = '<p class="tenue">Tocá una palabra para entrar en sus parámetros.</p>';
  if (w) {
    const ton = f.v.sil.some((s) => s.datos.some((d) => d.w === w.id && d.fuerte)), j = f.v.juntas[w.id];
    const sig = palabrasDe(l)[palabrasDe(l).indexOf(w) + 1];
    const rango = (k, t) => `<label>${t} <input type="range" id="r-${k}" data-r="${k}" min="0" max="100" value="${doc[k][w.id] ?? 50}"></label>`;
    der = `<div class="fila"><span class="pal">${esc(w.t)}</span><button data-a="tonica" aria-pressed="${ton}">Con acento</button>${j != null ? `<button data-a="union" aria-pressed="${j}">Sinalefa con «${esc(sig.t)}»</button>` : ''}</div>
      <div class="fila">${doc.isos.map((s) => `<button class="chip" data-a="marca" data-i="${s.id}" aria-pressed="${!!doc.iso[w.id]?.includes(s.id)}" style="--c:${s.color}"><i></i>${esc(s.nombre)}</button>`).join('')}<button data-a="nueva">Nueva isotopía</button></div>
      ${POR_PALABRA_VISTA().map((p) => `<div class="fila"><span class="rot">${NOMBRES[p]}</span>${POR_PALABRA[p].v.map(([v, t]) => `<button data-a="valorw" data-p="${p}" data-k="${v}" aria-pressed="${doc[POR_PALABRA[p].campo][w.id] === v}">${t}</button>`).join('')}</div>`).join('')}
      ${ui.orden.includes('relaciones') ? `<div class="fila"><span class="rot">Relaciones</span>${doc.rel.filter((r) => r.a === w.id || r.b === w.id).filter((r) => M.caja.has(r.a) && M.caja.has(r.b)).map((r) => `<button data-a="rel" data-i="${r.id}">${TIPOS[r.tipo].n}: ${esc(palabraDe(r.a === w.id ? r.b : r.a))}</button>`).join('')}<button data-a="enlazar">Relacionar con otra palabra</button></div>` : ''}
      ${ui.orden.includes('energia') ? `<div class="fila"><span class="rot">Intensidad</span>${rango('busco', 'busco')}${rango('oigo', 'oigo')}${doc.busco[w.id] != null || doc.oigo[w.id] != null ? '<button data-a="sinenergia">Quitar</button>' : ''}</div>` : ''}`;
  }
  const mas = `<div class="fila"><button data-a="agregar">Agregar verso</button><button data-a="quitar">Quitar verso</button><button data-a="antes" ${n > 1 ? '' : 'disabled'}>Mover antes</button><button data-a="despues" ${n < vivos().length ? '' : 'disabled'}>Mover después</button></div>`;
  return `<div>${cab}<div id="mov">${mov}</div></div><div>${der}${mas}</div>`;
}

function panelPista(p) {
  const i = ui.orden.indexOf(p);
  const cab = `<div class="fila"><h2>${NOMBRES[p]}</h2><button data-a="sube" data-p="${p}" ${i ? '' : 'disabled'}>Subir</button><button data-a="baja" data-p="${p}" ${i < ui.orden.length - 1 ? '' : 'disabled'}>Bajar</button><button data-a="sacar" data-p="${p}">Quitar pista</button><button data-a="cerrar" class="der">Volver al verso</button></div>`;
  if (p === 'metrica') return `<div>${cab}<div class="fila"><label>Medida que busco <select id="metro">${[0, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((n) => `<option value="${n}" ${n === doc.metro ? 'selected' : ''}>${n || 'Libre'}</option>`).join('')}</select></label></div></div><p class="tenue">Las barras altas son sílabas con acento. Los círculos huecos marcan dónde estaban los acentos del original. El cómputo es automático: si oís un hiato o un acento distinto, tocá la palabra y corregilo.</p>`;
  if (p === 'sonido') return `<div>${cab}<div class="fila"><button data-a="son" data-k="consonantes" aria-pressed="${ui.sonido === 'consonantes'}">Ecos de consonantes</button><button data-a="son" data-k="vocales" aria-pressed="${ui.sonido === 'vocales'}">Vocales tónicas</button></div></div><p class="tenue">Un eco es una consonante que abre sílaba con acento o palabra y vuelve antes de ocho sílabas. Se oye en pronunciación rioplatense: c, s y z suenan igual, ll e y también. Las letras del final de cada verso son el esquema de rimas; la raya es verso suelto.</p>`;
  if (p === 'energia') return `<div>${cab}<div class="fila"><button data-a="trazo" data-k="busco" aria-pressed="${ui.trazo === 'busco'}">Dibujar lo que busco</button><button data-a="trazo" data-k="oigo" aria-pressed="${ui.trazo === 'oigo'}">Dibujar lo que oigo</button></div></div><p class="tenue">Ninguna de las dos curvas es automática: la intensidad emocional se escucha. La zona entre ambas es la distancia entre tu intención y lo que el borrador produce hoy. Con un lápiz activo, arrastrá sobre la pista; para desplazarte desde ahí, tocá el lápiz otra vez.</p>`;
  if (p === 'sintaxis') return `<div>${cab}</div><p class="tenue">Cada barra es una frase, de pausa a pausa, con su cantidad de sílabas. La marca corta es una coma; la larga, un punto o una pausa equivalente. La flecha indica que el verso termina y la frase sigue: ahí puede haber un encabalgamiento. Se calcula con la puntuación, así que un poema sin puntuar se ve como una sola frase.</p>`;
  if (POR_PALABRA[p]) return `<div>${cab}</div><p class="tenue">${{
    valencia: 'Tocá una palabra en la pista: positiva, negativa, neutra, sin marcar. Neutra (0) es una decisión: la escuchaste y no se inclina. Sin marcar es el conjunto vacío: todavía no la escuchaste. La intensidad dice cuánto; la valencia, hacia dónde.',
    densidad: 'Tocá una palabra en la pista: ● concreta, lo que se puede tocar o señalar; ⊙ saturación, una cosa concreta cargada de sentido; ○ abstracta, una idea. Lo concreto pesa y queda abajo; lo abstracto sube.',
    sentidos: 'Tocá una palabra en la pista para pasar por vista, oído, tacto, olfato, gusto y movimiento. Dos sentidos distintos en palabras vecinas pueden indicar una sinestesia.',
  }[p]}</p>`;
  if (p === 'relaciones') {
    const r = doc.rel.find((x) => x.id === ui.rel && M.caja.has(x.a) && M.caja.has(x.b));
    if (!r) return `<div>${cab}<div class="fila"><button data-a="enlazar">Relacionar «${esc(palabraDe(ui.sel.w))}» con otra palabra</button></div></div><p class="tenue">Una relación tiene dos vértices, que son palabras, y una arista, que es el vínculo. Tocá una arista de la pista para cambiarla. Una palabra puede tener varias.</p>`;
    const t = TIPOS[r.tipo], al = M.caja.get(r.a)[0] > M.caja.get(r.b)[0];
    return `<div>${cab}<div class="fila"><span class="pal">${esc(palabraDe(r.a))}</span><span>${t.dir ? t.v : r.tipo === 'oposicion' ? 'se opone a' : 'se asemeja a'}</span><span class="pal">${esc(palabraDe(r.b))}</span>${t.dir ? '<button data-a="invertir">Invertir</button>' : ''}<button data-a="borrarel">Quitar relación</button></div>${t.dir ? `<p class="tenue">${al ? `En el texto aparece primero ${t.b} y después ${t.a}${r.tipo === 'causa' ? ': el lector encuentra lo que ocurrió antes de saber por qué' : ''}.` : `En el texto aparece primero ${t.a} y después ${t.b}.`}</p>` : ''}</div><div class="fila">${Object.entries(TIPOS).map(([k, q]) => `<button data-a="tipo" data-k="${k}" aria-pressed="${k === r.tipo}">${q.n}</button>`).join('')}</div>`;
  }
  if (p === 'historia' || p === 'enunciacion') {
    const l = lineaDe(ui.sel.l), n = vivos().indexOf(l) + 1, H = l.hist, tx = `<p class="pal verso-t">${esc(texto(palabrasDe(l)))}</p>`;
    if (p === 'enunciacion') return `<div>${cab}${tx}</div><div><div class="fila"><span class="rot">Habla en v${n}</span>${VOCES.map(([k, t]) => `<button data-a="voz" data-k="${k}" aria-pressed="${l.voz === k}">${t}</button>`).join('')}</div><p class="tenue">Marcá la persona gramatical que sostiene cada verso. Un cambio de voz es un cambio de distancia.</p></div>`;
    return `<div>${cab}${tx}<div class="fila"><span class="rot">Momento de v${n}</span><button data-a="momento" data-n="-1" aria-label="Momento anterior">Antes</button><b>${H?.m ?? '–'}</b><button data-a="momento" data-n="1" aria-label="Momento posterior">Después</button>${H?.m != null ? '<button data-a="sinhist">Sin historia</button>' : ''}</div><div class="fila"><span class="rot">Velocidad</span>${RITMOS.map(([k, t]) => `<button data-a="ritmo" data-k="${k}" aria-pressed="${H?.r === k}">${t}</button>`).join('')}</div></div>
      <p class="tenue">El texto va de izquierda a derecha; la historia, de abajo hacia arriba. El número dice qué lugar ocupa el verso en los hechos: si el verso siguiente baja, el texto retrocede (analepsis); si saltea un momento, hay elipsis o anticipación. Detenido es pausa: se describe o se piensa y la historia espera. A la par es escena; acelerado, resumen.</p>`;
  }
  const s = doc.isos.find((x) => x.id === ui.iso) || doc.isos[0];
  if (!s) return `<div>${cab}<button data-a="nueva">Nueva isotopía</button></div>`;
  const n = new Set(vivos().flatMap(palabrasDe).filter((w) => doc.iso[w.id]?.includes(s.id)).map((w) => w.t.toLowerCase()));
  return `<div>${cab}<div class="fila"><label>Nombre <input id="isoNombre" value="${esc(s.nombre)}" maxlength="24" size="14"></label><button data-a="nueva">Nueva isotopía</button><button data-a="borraiso">Quitar esta</button></div><p class="tenue">${n.size ? esc(lista([...n])) : 'Todavía sin palabras: tocá las casillas de su renglón.'}</p></div>
    <div><div class="fila">Valor ${[[1, 'Positivo'], [-1, 'Negativo']].map(([v, t]) => `<button data-a="valor" data-n="${v}" aria-pressed="${s.valor === v}">${t}</button>`).join('')}</div><div class="fila">Fuerza ${[[1, 'Débil'], [2, 'Media'], [3, 'Fuerte']].map(([v, t]) => `<button data-a="fuerza" data-n="${v}" aria-pressed="${s.fuerza === v}">${t}</button>`).join('')}</div></div>`;
}

// ---------- dibujar ----------

function dibujarPistas() {
  medir();
  $('titulo').textContent = doc.titulo || 'Sin título';
  document.body.classList.toggle('sinpanel', !ui.panel); $('verpanel').setAttribute('aria-pressed', ui.panel); document.body.classList.toggle('enlazando', !!enlace);
  $('mesa').classList.toggle('lejos', ui.U < 32);
  $('pistas').innerHTML = voz() + ui.orden.map(pista).join('') + '<div class="pista mas"><div class="cab"><button data-a="pistas">Agregar pista</button></div></div><div id="cursor"></div>';
  $('deshacer').disabled = !atras.length; $('rehacer').disabled = !adelante.length;
}
function dibujar() {
  const act = document.activeElement, enCampo = act?.id === 'campo', a = act?.dataset?.a, sel = a && `[data-a="${a}"]${['p', 'i', 'k', 'n'].map((k) => (act.dataset[k] ? `[data-${k}="${act.dataset[k]}"]` : '')).join('')}`, zona = act?.closest?.('#panel') ? '#panel ' : '#pistas ';
  const enPalabra = act?.classList.contains('s') && act.dataset.w;
  dibujarPistas();
  const l = lineaDe(ui.sel.l);
  if (enCampo && !ui.foco && $('campo')?.dataset.l === `${l?.id}/${l?.act}`) {
    // mientras se escribe, el campo no se vuelve a crear: se perdería el cursor
    const t = document.createElement('div'); t.innerHTML = panelVerso(); $('mov').replaceWith(t.querySelector('#mov'));
    $('panel').lastElementChild.replaceWith(t.lastElementChild);
  } else {
    $('panel').innerHTML = ui.foco ? panelPista(ui.foco) : panelVerso();
    if ($('campo')) { $('campo').value = texto(palabrasDe(l)); $('campo').dataset.l = `${l.id}/${l.act}`; }
    if (enCampo) $('campo')?.focus();
    else if (enPalabra) document.querySelector(`.s[data-w="${ui.sel.w}"]`)?.focus({ preventScroll: true });
    else if (sel) document.querySelector(zona + sel)?.focus({ preventScroll: true });
  }
  guardar();
}
function traer(l) {
  const f = M.versos.find((x) => x.l.id === l); if (!f) return;
  const m = $('mesa'), cab = m.querySelector('.cab').offsetWidth, ve = m.clientWidth - cab, x1 = f.x + f.v.sil.length * ui.U;
  if (f.x < m.scrollLeft || x1 > m.scrollLeft + ve) m.scrollLeft = f.x - 12;
}
let reloj;
function avisar(t, queda) { $('aviso').textContent = t; clearTimeout(reloj); if (!queda) reloj = setTimeout(() => { $('aviso').textContent = ''; }, 2600); }

// ---------- acciones ----------

const alternar = (w, s, on) => { const a = new Set(doc.iso[w] || []); (on ?? !a.has(s)) ? a.add(s) : a.delete(s); if (a.size) doc.iso[w] = [...a]; else delete doc.iso[w]; };
const correr = (p, d) => { const i = ui.orden.indexOf(p); if (ui.orden[i + d]) [ui.orden[i], ui.orden[i + d]] = [ui.orden[i + d], ui.orden[i]]; };
function moverVerso(d) {
  const ls = vivos(), l = lineaDe(ui.sel.l), o = ls[ls.indexOf(l) + d]; if (!o) return;
  const a = doc.lineas.indexOf(l), b = doc.lineas.indexOf(o);
  cambiar(() => { doc.lineas[a] = o; doc.lineas[b] = l; }); traer(l.id);
}
const ACC = {
  foco: (d) => { ui.foco = ui.foco === d.p ? null : d.p; ui.panel = true; },
  cerrar: () => { ui.foco = null; },
  iso: (d) => { ui.foco = 'isos'; ui.iso = d.i; ui.panel = true; },
  solo: (d) => { ui.solo = ui.solo === d.p ? null : d.p; },
  muda: (d) => { ui.mudas = ui.mudas.includes(d.p) ? ui.mudas.filter((x) => x !== d.p) : [...ui.mudas, d.p]; },
  sube: (d) => correr(d.p, -1), baja: (d) => correr(d.p, 1),
  trazo: (d) => { ui.trazo = ui.trazo === d.k ? null : d.k; },
  son: (d) => { ui.sonido = d.k; },
  borrador: abrirBorrador, pistas: abrirPistas,
  sacar: (d) => { ui.orden = ui.orden.filter((x) => x !== d.p); if (ui.solo === d.p) ui.solo = null; ui.foco = null; avisar('Pista quitada de la vista. Sus marcas se conservan.'); },
  ciclo: (d) => cambiar(() => { const { campo, v } = POR_PALABRA[d.p], i = v.findIndex((q) => q[0] === doc[campo][d.w]) + 1; if (i < v.length) doc[campo][d.w] = v[i][0]; else delete doc[campo][d.w]; }),
  valorw: (d) => cambiar(() => { const c = POR_PALABRA[d.p].campo; if (doc[c][ui.sel.w] === d.k) delete doc[c][ui.sel.w]; else doc[c][ui.sel.w] = d.k; }),
  enlazar: () => { enlace = ui.sel.w; avisar(`Tocá la palabra que se relaciona con «${palabraDe(enlace)}».`, true); },
  rel: (d) => { ui.foco = 'relaciones'; ui.rel = d.i; ui.panel = true; },
  tipo: (d) => cambiar(() => { doc.rel.find((r) => r.id === ui.rel).tipo = d.k; }),
  invertir: () => cambiar(() => { const r = doc.rel.find((x) => x.id === ui.rel); [r.a, r.b] = [r.b, r.a]; }),
  borrarel: () => cambiar(() => { doc.rel = doc.rel.filter((r) => r.id !== ui.rel); ui.rel = null; }),
  histverso: (d) => { elegir(d.i); ui.foco = 'historia'; ui.panel = true; }, vozverso: (d) => { elegir(d.i); ui.foco = 'enunciacion'; ui.panel = true; },
  momento: (d) => cambiar(() => {
    const l = lineaDe(ui.sel.l), ls = vivos(), previo = ls.slice(0, ls.indexOf(l)).findLast((x) => x.hist?.m != null)?.hist.m;
    if (l.hist?.m == null) { l.hist = { r: l.hist?.r, m: previo ?? 1 }; return; }
    // antes del primer momento: los demás se corren un lugar
    if (l.hist.m + +d.n < 1) { for (const x of ls) if (x !== l && x.hist?.m != null) x.hist.m++; } else l.hist.m += +d.n;
  }),
  ritmo: (d) => cambiar(() => { const l = lineaDe(ui.sel.l); l.hist = { m: 1, ...l.hist, r: l.hist?.r === d.k ? null : d.k }; }),
  sinhist: () => cambiar(() => { delete lineaDe(ui.sel.l).hist; }),
  voz: (d) => cambiar(() => { const l = lineaDe(ui.sel.l); l.voz = l.voz === d.k ? null : d.k; }),
  var: (d) => cambiar(() => { const l = lineaDe(ui.sel.l); l.act = +d.n; ui.sel.w = palabrasDe(l).some((w) => w.id === ui.sel.w) ? ui.sel.w : palabrasDe(l)[0]?.id; }),
  otra: () => { cambiar(() => { const l = lineaDe(ui.sel.l); l.va.push(copia(palabrasDe(l))); l.act = l.va.length - 1; }); $('campo').focus(); },
  tonica: () => cambiar(() => { const f = M.versos.find((x) => x.l.id === ui.sel.l); doc.tonica[ui.sel.w] = !f.v.sil.some((s) => s.datos.some((d) => d.w === ui.sel.w && d.fuerte)); }),
  union: () => cambiar(() => { const f = M.versos.find((x) => x.l.id === ui.sel.l); doc.union[ui.sel.w] = !f.v.juntas[ui.sel.w]; }),
  marca: (d) => cambiar(() => alternar(ui.sel.w, d.i)),
  sinenergia: () => cambiar(() => { delete doc.busco[ui.sel.w]; delete doc.oigo[ui.sel.w]; }),
  nueva: () => {
    cambiar(() => {
      const s = { id: id(), nombre: 'sin nombre', color: COLORES.find((c) => !doc.isos.some((x) => x.color === c)) || COLORES[doc.isos.length % COLORES.length], valor: 1, fuerza: 2 };
      doc.isos.push(s); if (!ui.foco && ui.sel.w) alternar(ui.sel.w, s.id, true);
      ui.foco = 'isos'; ui.iso = s.id;
    });
    $('isoNombre').focus(); $('isoNombre').select();
  },
  borraiso: () => cambiar(() => { const s = ui.iso && doc.isos.some((x) => x.id === ui.iso) ? ui.iso : doc.isos[0].id; doc.isos = doc.isos.filter((x) => x.id !== s); for (const w of Object.keys(doc.iso)) alternar(w, s, false); ui.iso = null; }),
  valor: (d) => cambiar(() => { (doc.isos.find((x) => x.id === ui.iso) || doc.isos[0]).valor = +d.n; }),
  fuerza: (d) => cambiar(() => { (doc.isos.find((x) => x.id === ui.iso) || doc.isos[0]).fuerza = +d.n; }),
  agregar: () => { cambiar(() => { const n = linea('nuevo verso'); doc.lineas.splice(doc.lineas.findIndex((l) => l.id === ui.sel.l) + 1, 0, n); ui.sel = { l: n.id, w: n.va[0][0].id }; }); traer(ui.sel.l); $('campo').focus(); $('campo').select(); },
  quitar: () => {
    if (vivos().length < 2) return avisar('El poema necesita al menos un verso.');
    cambiar(() => { const ls = vivos(), i = ls.findIndex((l) => l.id === ui.sel.l); doc.lineas = doc.lineas.filter((l) => l.id !== ui.sel.l); elegir((ls[i + 1] || ls[i - 1]).id); });
    avisar('Verso quitado. Deshacer lo devuelve.');
  },
  antes: () => moverVerso(-1), despues: () => moverVerso(1),
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  ACC[b.dataset.a](b.dataset); dibujar();
});

$('pistas').addEventListener('click', (e) => {
  const s = e.target.closest('.s, .numv');
  if (!s) return;
  if (enlace) {
    const a = enlace, b = s.dataset.w; if (!b || a === b) return;
    enlace = null; avisar('');
    cambiar(() => { const r = { id: id(), a, b, tipo: 'causa' }; doc.rel.push(r); ui.rel = r.id; ui.foco = 'relaciones'; });
    return;
  }
  if (!['historia', 'enunciacion'].includes(ui.foco)) ui.foco = null; // esas dos se marcan verso por verso
  ui.panel = true; elegir(s.dataset.l, s.dataset.w); dibujar();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && enlace) { enlace = null; avisar(''); dibujar(); }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input, textarea')) { e.preventDefault(); e.shiftKey ? mover(adelante, atras) : mover(atras, adelante); return; }
  if (e.target.classList?.contains('s') && /^Arrow(Left|Right)$/.test(e.key)) {
    e.preventDefault();
    const t = M.versos.flatMap((f) => palabrasDe(f.l).map((w) => [f.l.id, w.id])), n = t[t.findIndex((x) => x[1] === ui.sel.w) + (e.key === 'ArrowRight' ? 1 : -1)];
    if (n) { elegir(...n); dibujar(); traer(n[0]); }
  }
});

// Escribir en un verso: el original queda; el cambio vive en una variante. Se compara siempre con
// el verso como estaba al entrar al campo, así una palabra a medio escribir no pierde sus marcas.
let base = null;
$('panel').addEventListener('focusin', (e) => { if (e.target.id === 'campo') base = copia(palabrasDe(lineaDe(ui.sel.l))); });
$('panel').addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'campo') {
    const l = lineaDe(ui.sel.l); if (!palabras(t.value).length) return;
    const ori = l.va[0];
    cambiar(() => {
      if (!l.act) { l.va.push([]); l.act = l.va.length - 1; }
      l.va[l.act] = reescribir(base || ori, t.value, l.va.flat());
      t.dataset.l = `${l.id}/${l.act}`;
      if (!l.va[l.act].some((w) => w.id === ui.sel.w)) ui.sel.w = (l.va[l.act].find((w) => !(base || ori).some((o) => o.id === w.id)) || l.va[l.act][0]).id;
    }, `campo${l.id}`);
    // las pestañas de variantes aparecen al salir del campo
  } else if (t.id === 'metro') cambiar(() => { doc.metro = +t.value; });
  else if (t.id === 'isoNombre') { const s = doc.isos.find((x) => x.id === ui.iso) || doc.isos[0]; if (cambiar.ult !== 'nombre') atras.push(JSON.stringify(doc)); cambiar.ult = 'nombre'; s.nombre = t.value || 'sin nombre'; dibujarPistas(); guardar(); }
  else if (t.dataset.r) { const k = t.dataset.r; if (cambiar.ult !== k + ui.sel.w) atras.push(JSON.stringify(doc)); cambiar.ult = k + ui.sel.w; doc[k][ui.sel.w] = +t.value; dibujarPistas(); guardar(); }
});
$('panel').addEventListener('focusout', (e) => { if (e.target.id === 'campo') { base = null; cambiar.ult = null; setTimeout(() => { if (document.activeElement?.id !== 'campo') dibujar(); }, 150); } });
$('panel').addEventListener('keydown', (e) => { if (e.target.id === 'campo' && e.key === 'Enter') e.target.blur(); });

// Pintar isotopías (con mouse o lápiz se puede arrastrar) y dibujar la energía
let gesto = null;
$('pistas').addEventListener('pointerdown', (e) => {
  const c = e.target.closest('.i');
  if (c) {
    if (e.pointerType === 'touch') { gesto = { tap: c.dataset, x: e.clientX, y: e.clientY }; return; }
    const on = c.getAttribute('aria-pressed') !== 'true';
    gesto = { i: c.dataset.i, on }; e.preventDefault(); cambiar(() => alternar(c.dataset.w, c.dataset.i, on), 'pinta' + e.timeStamp); gesto.k = cambiar.ult; return;
  }
  const t = e.target.closest('.traza .carril');
  if (t && ui.trazo) { e.preventDefault(); gesto = { curva: ui.trazo, k: 'curva' + e.timeStamp, ult: null }; trazar(e); }
});
function trazar(e) {
  const r = document.querySelector('.energia .carril').getBoundingClientRect(), x = e.clientX - r.left, v = Math.round(Math.max(0, Math.min(100, (118 - (e.clientY - r.top)) / 1.04)));
  const c = [...M.caja].map(([w, [a, b]]) => [w, (a + b) / 2]);
  let toca = [c.reduce((m, q) => (Math.abs(q[1] - x) < Math.abs(m[1] - x) ? q : m))];
  // si la mano va rápido, las palabras intermedias se completan
  if (gesto.ult) { const [x0, v0] = gesto.ult, a = Math.min(x0, x), b = Math.max(x0, x); toca = toca.concat(c.filter((q) => q[1] > a && q[1] < b)); toca = toca.map((q) => [q[0], q[1], Math.abs(x - x0) < 1 ? v : Math.round(v0 + ((v - v0) * Math.max(0, Math.min(1, (q[1] - x0) / (x - x0)))))]); }
  cambiar(() => { for (const q of toca) doc[gesto.curva][q[0]] = q[2] ?? v; }, gesto.k);
  gesto.ult = [x, v];
}
window.addEventListener('pointermove', (e) => {
  if (!gesto || gesto.tap) return;
  if (gesto.curva) return trazar(e);
  const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.i');
  if (c && c.dataset.i === gesto.i && (c.getAttribute('aria-pressed') === 'true') !== gesto.on) cambiar(() => alternar(c.dataset.w, gesto.i, gesto.on), gesto.k);
});
window.addEventListener('pointerup', (e) => { if (gesto?.tap && Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) < 10) { const d = gesto.tap; cambiar(() => alternar(d.w, d.i)); } gesto = null; });
window.addEventListener('pointercancel', () => { gesto = null; });

$('deshacer').onclick = () => mover(atras, adelante);
$('rehacer').onclick = () => mover(adelante, atras);
const acercar = (k) => { const m = $('mesa'), r = m.scrollLeft / M.ancho; ui.U = Math.max(14, Math.min(72, Math.round(ui.U * k))); dibujar(); m.scrollLeft = r * M.ancho; };
$('cerca').onclick = () => acercar(1.25); $('lejos').onclick = () => acercar(0.8);
$('pulso').value = ui.pulso; $('pulso').oninput = (e) => { ui.pulso = +e.target.value; guardar(); };

$('verpanel').onclick = () => { ui.panel = !ui.panel; dibujar(); };

// ---------- elegir pistas ----------

function abrirPistas() {
  $('listaP').innerHTML = GRUPOS.map(([g, ps]) => `<fieldset><legend>${g}</legend>${ps.map((p) => `<label><input type="checkbox" value="${p}" ${ui.orden.includes(p) ? 'checked' : ''}><span><b>${NOMBRES[p]}</b> ${DICE[p]}</span></label>`).join('')}</fieldset>`).join('');
  if (!$('dlgP').open) $('dlgP').showModal();
}
$('verpistas').onclick = abrirPistas;
$('listaP').onchange = (e) => { const p = e.target.value; ui.orden = ui.orden.filter((x) => x !== p); if (e.target.checked) ui.orden.push(p); else { if (ui.foco === p) ui.foco = null; if (ui.solo === p) ui.solo = null; } dibujar(); };

// ---------- borrador ----------

function abrirBorrador() { $('dTitulo').value = doc.titulo; $('dTexto').value = doc.lineas.map((l) => (l.corte ? '' : texto(palabrasDe(l)))).join('\n'); $('dlg').showModal(); }
$('borrador').onclick = abrirBorrador;
$('dlg').addEventListener('close', () => {
  if ($('dlg').returnValue !== 'ok') return;
  const ts = $('dTexto').value.replace(/\r/g, '').trim().split('\n').map((t) => t.trim());
  if (!ts.some((t) => palabras(t).length)) return avisar('El borrador está vacío: no cambió nada.');
  cambiar(() => {
    const libres = vivos();
    doc.titulo = $('dTitulo').value.trim();
    doc.lineas = ts.filter((t, i) => t || ts[i - 1]).filter((t) => !t || palabras(t).length).map((t) => {
      if (!t) return { id: id(), corte: true };
      const i = libres.findIndex((l) => texto(palabrasDe(l)) === t);
      return i >= 0 ? libres.splice(i, 1)[0] : linea(t);
    });
    elegir(vivos()[0].id); ui.foco = null;
  });
  $('mesa').scrollLeft = 0; avisar('Borrador en las pistas. Deshacer trae el anterior.');
});

$('copiar').onclick = async () => {
  const t = [doc.titulo, ''];
  for (const l of doc.lineas) {
    if (l.corte) { t.push(''); continue; }
    const i = M.versos.findIndex((f) => f.l === l), v = M.versos[i].v;
    t.push(`${texto(palabrasDe(l))}   [${v.medida}; ${v.acentos.join('.')}; ${M.rimas[i].letra}]`);
    l.va.forEach((ws, k) => { if (k !== l.act) t.push(`    ${nombreVar(l, k)}: ${texto(ws)}`); });
  }
  t.push('', ...doc.isos.map((s) => `Isotopía ${s.nombre}: ${lista(vivos().flatMap(palabrasDe).filter((w) => doc.iso[w.id]?.includes(s.id)).map((w) => w.t)) || '–'}`));
  for (const p of TODAS.filter((x) => POR_PALABRA[x])) for (const [v, n] of POR_PALABRA[p].v) { const q = vivos().flatMap(palabrasDe).filter((w) => doc[POR_PALABRA[p].campo][w.id] === v).map((w) => w.t); if (q.length) t.push(`${NOMBRES[p]}, ${n.toLowerCase()}: ${lista(q)}`); }
  for (const r of doc.rel) if (M.caja.has(r.a) && M.caja.has(r.b)) t.push(`${TIPOS[r.tipo].n}: ${diceRel(r)}`);
  if (M.hist.orden) t.push(`Historia, ${M.hist.orden}: ${M.versos.map((f) => `v${f.n} momento ${f.l.hist?.m ?? '–'}${f.l.hist?.r ? ` (${RITMOS.find((q) => q[0] === f.l.hist.r)[1].toLowerCase()})` : ''}`).join('; ')}`);
  if (vivos().some((l) => l.voz)) t.push(`Voz: ${M.versos.map((f) => `v${f.n} ${VOCES.find((q) => q[0] === f.l.voz)?.[1] || '–'}`).join('; ')}`);
  try { await navigator.clipboard.writeText(t.join('\n')); avisar('Copiado: el poema con todas sus capas.'); } catch { avisar('El navegador no permitió copiar.'); }
};

// ---------- leer: la prosodia del poema, tocada ----------

let audio, son = null;
const TONO = { i: 523, e: 440, a: 349, o: 294, u: 233 };
function golpe(f, dur, gan, tipo) {
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.001, gan), t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
}
/** Energía que se oye en x, entre los puntos marcados. */
function energiaEn(x) {
  const p = [...M.caja].filter(([w]) => doc.oigo[w] != null).map(([w, [a, b]]) => [(a + b) / 2, doc.oigo[w]]);
  if (!p.length || callada('energia')) return 60;
  if (x <= p[0][0]) return p[0][1]; const i = p.findIndex((q) => q[0] >= x); if (i < 0) return p.at(-1)[1];
  const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}
function parar() { clearTimeout(son?.t); son = null; $('leer').textContent = 'Escuchar'; const c = $('cursor'); if (c) c.style.visibility = 'hidden'; }
function paso() {
  const c = M.sil[son.g]; if (!c) return parar();
  const { x, s, f } = c, ms = 60000 / ui.pulso, vol = 0.05 + (energiaEn(x + ui.U / 2) / 100) * 0.3, dur = (ms * (s.fuerte ? 1.3 : 1)) / 1000;
  if (audio) {
    if (!callada('sonido')) golpe(TONO[s.v] || 330, dur * 1.1, vol * (s.fuerte ? 0.9 : 0.4), 'triangle');
    // valencia: una tercera mayor si es positiva, menor si es negativa
    const val = s.partes.map((p) => doc.val[p.w]).find((x) => x === '+' || x === '-');
    if (val && s.fuerte && ui.orden.includes('valencia') && !callada('valencia')) golpe((TONO[s.v] || 330) * (val === '+' ? 1.26 : 1.189), dur * 1.5, vol * 0.6, 'triangle');
    if (!callada('metrica') && s.fuerte) golpe(98, 0.16, vol * 1.2, 'sine');
  }
  const cur = $('cursor'), m = $('mesa'), cab = m.querySelector('.cab').offsetWidth;
  cur.style.visibility = 'visible'; cur.style.transform = `translateX(${cab + x}px)`;
  if (x - m.scrollLeft > (m.clientWidth - cab) * 0.8 || x < m.scrollLeft) m.scrollLeft = f.x - 12;
  const fin = s.partes.at(-1).t, sig = M.sil[son.g + 1];
  let pausa = /[.;:?!…]/.test(fin) ? 1.4 : /[,—)]/.test(fin) ? 0.7 : 0;
  if (sig && sig.f !== f) { pausa = Math.max(pausa, 0.8); if (doc.lineas[doc.lineas.indexOf(f.l) + 1]?.corte) pausa += 1.2; }
  son.g++; son.t = setTimeout(paso, dur * 1000 + pausa * ms);
}
$('leer').onclick = () => {
  if (son) return parar();
  try { audio ||= new AudioContext(); audio.resume(); } catch { audio = null; }
  son = { g: M.versos.find((f) => f.l.id === ui.sel.l)?.g || 0 }; $('leer').textContent = 'Detener'; paso();
};
$('leer').textContent = 'Escuchar';

dibujar();
document.fonts?.ready.then(() => { if (window.innerWidth > 0) dibujar(); });
