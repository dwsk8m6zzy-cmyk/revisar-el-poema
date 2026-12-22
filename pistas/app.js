// Pistas del poema: el tiempo va de izquierda a derecha (una columna por sílaba) y cada capa es una pista.
// «Lo que hay» lo calcula motor.js; isotopías y energía las escucha y las marca el poeta.
import { verso, ecos, rimas, palabras, texto, reescribir } from './motor.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const copia = (x) => JSON.parse(JSON.stringify(x));
const id = () => Math.random().toString(36).slice(2, 9);

const NOMBRES = { metrica: 'Métrica', sonido: 'Sonido', isos: 'Isotopías', energia: 'Energía' };
const COLORES = ['#4a7fc1', '#e08a3c', '#6fae6a', '#8c6bb8', '#d9718f', '#c8443a', '#7d7d7d'];
const FON = { ll: 'll / y', rr: 'rr', r: 'r', j: 'j', ch: 'ch' };

// ---------- documento ----------

/** Un verso guarda sus variantes; la primera es siempre el original. */
const linea = (t) => ({ id: id(), va: [palabras(t)], act: 0 });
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
  return d;
}

const CLAVE = 'pistas-del-poema-1';
let guardado = window.claude?.hot?.data;
if (!guardado?.doc) try { guardado = JSON.parse(localStorage.getItem(CLAVE)); } catch { guardado = null; }
let doc = guardado?.doc || muestra();
const ui = Object.assign({ orden: ['metrica', 'sonido', 'isos', 'energia'], mudas: [], solo: null, U: 44, pulso: 230, sonido: 'consonantes', trazo: matchMedia('(pointer: coarse)').matches ? null : 'oigo', iso: null, sel: null, foco: null }, guardado?.ui);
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

function vivos() { return doc.lineas.filter((l) => !l.corte); }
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
  M.rimas = rimas(versos.map((f) => f.v)); M.ecos = ecos(versos.map((f) => f.v));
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
    return { h, nota: 'busco: cortada; oigo: llena', html: svg(h, `<path d="M0 ${y(50)}H${M.ancho}" stroke="var(--rule)"/>${area}<path d="${via(a)}" fill="none" stroke="var(--busco)" stroke-width="2" stroke-dasharray="6 5"/>${a.map((q) => punto(q, 'var(--busco)')).join('')}<path d="${via(b)}" fill="none" stroke="var(--energia)" stroke-width="2.5"/>${b.map((q) => punto(q, 'var(--energia)')).join('')}`) };
  },
};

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
  const nuevas = l.va[l.act].filter((w) => !l.va[0].some((o) => o.id === w.id)).map((w) => `«${w.t}»`);
  out.push(['Energía', nuevas.length ? `volvé a escuchar ${lista(nuevas)}` : 'igual', '', !!nuevas.length]);
  return out;
}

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
      <div class="fila">Energía ${rango('busco', 'busco')}${rango('oigo', 'oigo')}${doc.busco[w.id] != null || doc.oigo[w.id] != null ? '<button data-a="sinenergia">Quitar</button>' : ''}</div>`;
  }
  const mas = `<div class="fila"><button data-a="agregar">Agregar verso</button><button data-a="quitar">Quitar verso</button><button data-a="antes" ${n > 1 ? '' : 'disabled'}>Mover antes</button><button data-a="despues" ${n < vivos().length ? '' : 'disabled'}>Mover después</button></div>`;
  return `<div>${cab}<div id="mov">${mov}</div></div><div>${der}${mas}</div>`;
}

function panelPista(p) {
  const i = ui.orden.indexOf(p);
  const cab = `<div class="fila"><h2>${NOMBRES[p]}</h2><button data-a="sube" data-p="${p}" ${i ? '' : 'disabled'}>Subir</button><button data-a="baja" data-p="${p}" ${i < ui.orden.length - 1 ? '' : 'disabled'}>Bajar</button><button data-a="cerrar" class="der">Volver al verso</button></div>`;
  if (p === 'metrica') return `<div>${cab}<div class="fila"><label>Medida que busco <select id="metro">${[0, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((n) => `<option value="${n}" ${n === doc.metro ? 'selected' : ''}>${n || 'Libre'}</option>`).join('')}</select></label></div></div><p class="tenue">Las barras altas son sílabas con acento. Los círculos huecos marcan dónde estaban los acentos del original. El cómputo es automático: si oís un hiato o un acento distinto, tocá la palabra y corregilo.</p>`;
  if (p === 'sonido') return `<div>${cab}<div class="fila"><button data-a="son" data-k="consonantes" aria-pressed="${ui.sonido === 'consonantes'}">Ecos de consonantes</button><button data-a="son" data-k="vocales" aria-pressed="${ui.sonido === 'vocales'}">Vocales tónicas</button></div></div><p class="tenue">Un eco es una consonante que abre sílaba con acento o palabra y vuelve antes de ocho sílabas. Se oye en pronunciación rioplatense: c, s y z suenan igual, ll e y también. Las letras del final de cada verso son el esquema de rimas; la raya es verso suelto.</p>`;
  if (p === 'energia') return `<div>${cab}<div class="fila"><button data-a="trazo" data-k="busco" aria-pressed="${ui.trazo === 'busco'}">Dibujar lo que busco</button><button data-a="trazo" data-k="oigo" aria-pressed="${ui.trazo === 'oigo'}">Dibujar lo que oigo</button></div></div><p class="tenue">Ninguna de las dos curvas es automática: la energía se escucha. La zona entre ambas es la distancia entre tu intención y lo que el borrador produce hoy. Con un lápiz activo, arrastrá sobre la pista; para desplazarte desde ahí, tocá el lápiz otra vez.</p>`;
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
  $('mesa').classList.toggle('lejos', ui.U < 32);
  $('pistas').innerHTML = voz() + ui.orden.map(pista).join('') + '<div id="cursor"></div>';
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
function avisar(t) { $('aviso').textContent = t; clearTimeout(reloj); reloj = setTimeout(() => { $('aviso').textContent = ''; }, 2600); }

// ---------- acciones ----------

const alternar = (w, s, on) => { const a = new Set(doc.iso[w] || []); (on ?? !a.has(s)) ? a.add(s) : a.delete(s); if (a.size) doc.iso[w] = [...a]; else delete doc.iso[w]; };
const correr = (p, d) => { const i = ui.orden.indexOf(p); if (ui.orden[i + d]) [ui.orden[i], ui.orden[i + d]] = [ui.orden[i + d], ui.orden[i]]; };
function moverVerso(d) {
  const ls = vivos(), l = lineaDe(ui.sel.l), o = ls[ls.indexOf(l) + d]; if (!o) return;
  const a = doc.lineas.indexOf(l), b = doc.lineas.indexOf(o);
  cambiar(() => { doc.lineas[a] = o; doc.lineas[b] = l; }); traer(l.id);
}
const ACC = {
  foco: (d) => { ui.foco = ui.foco === d.p ? null : d.p; },
  cerrar: () => { ui.foco = null; },
  iso: (d) => { ui.foco = 'isos'; ui.iso = d.i; },
  solo: (d) => { ui.solo = ui.solo === d.p ? null : d.p; },
  muda: (d) => { ui.mudas = ui.mudas.includes(d.p) ? ui.mudas.filter((x) => x !== d.p) : [...ui.mudas, d.p]; },
  sube: (d) => correr(d.p, -1), baja: (d) => correr(d.p, 1),
  trazo: (d) => { ui.trazo = ui.trazo === d.k ? null : d.k; },
  son: (d) => { ui.sonido = d.k; },
  borrador: abrirBorrador,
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
  if (s) { ui.foco = null; elegir(s.dataset.l, s.dataset.w); dibujar(); }
});
document.addEventListener('keydown', (e) => {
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
  try { await navigator.clipboard.writeText(t.join('\n')); avisar('Copiado: poema, medidas, variantes e isotopías.'); } catch { avisar('El navegador no permitió copiar.'); }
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
