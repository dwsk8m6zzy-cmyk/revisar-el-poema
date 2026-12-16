// Puntas del lápiz: cada punta de una línea (o de un corchete) acumula signos.
// Módulo puro. Ver docs/DISENO.md, «Lápiz: una paleta, dos puntas».
//
// Orden fenomenológico (Peirce: forma, existencia, valor), que es también el
// orden en que se dibujan, se toquen como se toquen:
//   forma de la cabeza → tensión → densidad → valor → relevancia → tema → lo libre.
// La intensidad no tiene glifo propio: se dice repitiendo el signo (n = 1 a 3).
// El tema no se repite. La forma de la cabeza es una sola por punta.
//
// Una punta es una lista de elementos:
//   { s: 'vertice' }                  forma de la cabeza
//   { s: 'sube', n: 2 }               signo que se puede repetir
//   { tema: 'A' } | { tema: 'auto', estilo: 'letra' | 'numero' }
//   { texto: 'tesis' } | { trazo: 'M…', nombre: 'espiga' }   lo libre

export const GROUPS = [
  { id: 'forma', items: ['barra', 'doble-barra', 'media', 'dos-copetes', 'transicion', 'dilema', 'seleccionar', 'transformacion', 'vertice', 'doble-vertice'], repeat: false },
  { id: 'tension', items: ['sube', 'baja'], repeat: true },
  { id: 'densidad', items: ['abstracto', 'saturacion', 'concreto'], repeat: true },
  { id: 'valor', items: ['positivo', 'negativo'], repeat: true },
  { id: 'relevancia', items: ['rel-alta', 'rel-baja'], repeat: true },
  // diagnóstico lingüístico, como en la lingüística: * no satisface la norma, # anomalía de sentido, % variación
  { id: 'norma', items: ['agramatical', 'anomalo', 'variacion'], repeat: false },
  // marcas del editor sobre la eficacia estética: funciona, no funciona, a revisar
  { id: 'juicio', items: ['funciona', 'no-funciona', 'a-revisar'], repeat: false },
];
export const SHAPES = GROUPS[0].items;
export const ALL = GROUPS.flatMap((g) => g.items);
export const MAXN = 3;
const groupOf = (s) => GROUPS.find((g) => g.items.includes(s));

const GLYPH = {
  // en texto, la barra y la doble barra se escriben ⊣ y ⫤: | y ‖ ya son pausa (AFI) y cesura (métrica)
  barra: '⊣', 'doble-barra': '⫤', media: '⇀', 'dos-copetes': '⇉', dilema: '<', seleccionar: '⟯', transicion: '≻', transformacion: '↦', vertice: '>', 'doble-vertice': '»',
  sube: '↑', baja: '↓', abstracto: '○', saturacion: '⊙', concreto: '●', positivo: '⊕', negativo: '⊖',
  'rel-alta': '▲', 'rel-baja': '▼', agramatical: '*', anomalo: '#', variacion: '%', funciona: '✓', 'no-funciona': '✗', 'a-revisar': '?',
};

const rank = (it) => {
  if (it.s) { const g = GROUPS.indexOf(groupOf(it.s)); return g * 10 + groupOf(it.s).items.indexOf(it.s); }
  if (it.tema) return 100;
  return 200;
};
const MAXTXT = 24;
const clean = (it) => {
  if (!it || typeof it !== 'object') return null;
  if (typeof it.s === 'string' && ALL.includes(it.s)) return groupOf(it.s).repeat ? { s: it.s, n: Math.max(1, Math.min(MAXN, it.n | 0 || 1)) } : { s: it.s };
  if (typeof it.tema === 'string' && it.tema.trim()) return it.tema === 'auto' ? { tema: 'auto', estilo: it.estilo === 'numero' ? 'numero' : 'letra' } : { tema: it.tema.trim().slice(0, MAXTXT) };
  if (typeof it.texto === 'string' && it.texto.trim()) return { texto: it.texto.trim().slice(0, MAXTXT) };
  if (typeof it.trazo === 'string' && it.trazo.trim()) return it.nombre && String(it.nombre).trim() ? { trazo: it.trazo.trim(), nombre: String(it.nombre).trim().slice(0, MAXTXT) } : { trazo: it.trazo.trim() };
  return null;
};

/** Ordena según el orden fenomenológico. */
export const sortEnd = (end) => end.slice().sort((a, b) => rank(a) - rank(b));

/**
 * Lleva cualquier forma vieja de punta a la lista: un nombre de signo
 * ('vertice'), 'ninguno', un signo libre ({ texto }) o una lista.
 */
export function normEnd(v) {
  if (v == null || v === 'ninguno' || v === '') return [];
  if (Array.isArray(v)) return sortEnd(v.map(clean).filter(Boolean));
  if (typeof v === 'string') return ALL.includes(v) ? [clean({ s: v })] : [];
  const c = clean(v);
  return c ? [c] : [];
}

const same = (a, b) => (a.s && a.s === b.s) || (a.tema && b.tema && a.tema === b.tema && (a.estilo || '') === (b.estilo || ''))
  || (a.texto && a.texto === b.texto) || (a.trazo && a.trazo === b.trazo);

/**
 * Un toque en un botón de la paleta, sobre una punta:
 *  - forma de cabeza: reemplaza a la que haya; la misma otra vez la quita;
 *  - signo que se repite: suma uno (intensidad) hasta 3; el cuarto toque lo quita;
 *  - tema: uno por punta; el mismo otra vez lo quita;
 *  - libre: se agrega o, si ya está, se quita.
 */
export function tap(end, item) {
  const it = clean(item);
  if (!it) return normEnd(end);
  let e = normEnd(end);
  if (it.s && SHAPES.includes(it.s)) {
    const had = e.some((x) => x.s === it.s);
    e = e.filter((x) => !SHAPES.includes(x.s));
    if (!had) e.push(it);
  } else if (it.s && !groupOf(it.s).repeat) {
    const k = e.findIndex((x) => x.s === it.s);
    if (k >= 0) e.splice(k, 1); else e.push(it);
  } else if (it.s) {
    const k = e.findIndex((x) => x.s === it.s);
    if (k < 0) e.push(it);
    else if (e[k].n >= MAXN) e.splice(k, 1);
    else e[k] = { ...e[k], n: e[k].n + 1 };
  } else if (it.tema) {
    const had = e.some((x) => x.tema && same(x, it));
    e = e.filter((x) => !x.tema);
    if (!had) e.push(it);
  } else {
    const k = e.findIndex((x) => same(x, it));
    if (k >= 0) e.splice(k, 1); else e.push(it);
  }
  return sortEnd(e);
}

/** Cuántas veces está un signo en la punta (0 si no está). */
export const count = (end, s) => { const x = normEnd(end).find((i) => i.s === s); return x ? x.n || 1 : 0; };

/**
 * Toque aplicado al lugar elegido: 'inicio' (h0), 'final' (h1), 'ambos', o
 * 'medio' (hm: la leyenda en el medio de la línea, o del lado de afuera del corchete).
 */
export function tapLook(lk, which, item) {
  const out = { ...lk, h0: normEnd(lk.h0), h1: normEnd(lk.h1), hm: normEnd(lk.hm) };
  if (which === 'medio') { out.hm = tap(out.hm, item); return out; }
  if (which !== 'final') out.h0 = tap(out.h0, item);
  if (which !== 'inicio') out.h1 = tap(out.h1, item);
  return out;
}

/** Vacía el lugar elegido (el botón «sin cabeza»). */
export function clearLook(lk, which) {
  const out = { ...lk, h0: normEnd(lk.h0), h1: normEnd(lk.h1), hm: normEnd(lk.hm) };
  if (which === 'medio') out.hm = [];
  else { if (which !== 'final') out.h0 = []; if (which !== 'inicio') out.h1 = []; }
  return out;
}

/** El tema de una punta, si lo tiene. */
export const themeOf = (end) => normEnd(end).find((x) => x.tema) || null;

/** Texto de una punta para el Registro: «> ↑↑ ⊕ ▲ A «tesis»». auto: rótulo calculado del tema automático. */
export function endText(end, auto = '') {
  return normEnd(end).map((x) => {
    if (x.s) return GLYPH[x.s].repeat(x.n || 1);
    if (x.tema) return x.tema === 'auto' ? auto : x.tema;
    if (x.texto) return '«' + x.texto + '»';
    return '✎' + (x.nombre ? '«' + x.nombre + '»' : '');
  }).filter(Boolean).join(' ');
}

/**
 * Pasa un trazo guardado con el formato anterior (tema y relevancia aparte,
 * un solo signo por punta) al de ahora. No cambia lo que ya está al día.
 */
export function migrateStroke(s) {
  const out = { ...s, look: { ...(s.look || {}), h0: normEnd(s.look?.h0), h1: normEnd(s.look?.h1), hm: normEnd(s.look?.hm) } };
  if (out.look.tm) { out.look.hm = tap(out.look.hm, { texto: out.look.tm }); delete out.look.tm; }
  const stamp = s.type === 'sello';
  if (stamp && !Array.isArray(s.items)) { out.items = normEnd(s.sign); delete out.sign; }
  // en un sello, lo que antes iba aparte se suma a sus signos; en un trazo, a su punta de inicio
  let first = stamp ? normEnd(out.items) : out.look.h0;
  let last = out.look.h1;
  if (out.look.t0) { first = tap(first, { texto: out.look.t0 }); delete out.look.t0; }
  if (out.look.t1) { last = tap(last, { texto: out.look.t1 }); delete out.look.t1; }
  if ('tema' in s) {
    if (typeof s.tema === 'string' && s.tema.trim()) first = tap(first, { tema: s.tema });
    delete out.tema;
  }
  if ('relevancia' in s) {
    const r = s.relevancia;
    if (r === 'alta' || r === 'alta-baja') first = tap(first, { s: 'rel-alta' });
    if (r === 'baja' || r === 'baja-alta') first = tap(first, { s: 'rel-baja' });
    if (r === 'alta-baja') last = tap(last, { s: 'rel-baja' });
    if (r === 'baja-alta') last = tap(last, { s: 'rel-alta' });
    if (r === 'fuera') first = tap(first, { tema: '···' });
    if (r && typeof r === 'object' && r.texto) first = tap(first, { texto: r.texto });
    delete out.relevancia;
  }
  if (stamp) out.items = first;
  else { out.look.h0 = first; out.look.h1 = last; }
  return out;
}
