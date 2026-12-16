// Catálogos con nombre editable: colores (leyenda), sellos, relaciones del lápiz.
// Lo que trae la aplicación es un punto de partida; el mentor lo cambia en su
// navegador y cada documento lleva una copia de lo que usó, para que el PDF y
// el alumno vean los mismos nombres.

import { clone, uid } from './model.js';

export const COLORS = [
  { id: 'amarillo', hex: '#e9c93c', name: { es: 'Amarillo', en: 'Yellow' } },
  { id: 'verde', hex: '#6fae6a', name: { es: 'Verde', en: 'Green' } },
  { id: 'azul', hex: '#4a7fc1', name: { es: 'Azul', en: 'Blue' } },
  { id: 'violeta', hex: '#8c6bb8', name: { es: 'Violeta', en: 'Violet' } },
  { id: 'rosa', hex: '#d9718f', name: { es: 'Rosa', en: 'Pink' } },
  { id: 'naranja', hex: '#e08a3c', name: { es: 'Naranja', en: 'Orange' } },
  { id: 'rojo', hex: '#c8443a', name: { es: 'Rojo', en: 'Red' } },
  { id: 'gris', hex: '#7d7d7d', name: { es: 'Gris', en: 'Gray' } },
];

/** Leyenda vacía: cada color sin etiqueta hasta que el mentor la escribe. */
export function defaultLegend() {
  return { colors: Object.fromEntries(COLORS.map((c) => [c.id, { label: '', kind: 'libre' }])) };
}
// kind: 'libre' | 'isotopia' (genera cadena isotópica) | 'hilo' (línea narrativa)

// Leyendas de partida (docs/DISENO.md, «Leyendas por análisis»). La de base es la de Revisión.
const REVISION = { rojo: 'problema de construcción', amarillo: 'observación', verde: 'acierto', azul: 'sugerencia', violeta: 'posibilidad compositiva' };
export const LEYENDAS = ['revision', 'isotopias', 'narrativa', 'energia', 'libre'];
/** Una leyenda de partida, con su nombre: revisión, isotopías, líneas narrativas, energía o libre. */
export function leyenda(id = 'revision') {
  const lg = defaultLegend();
  lg.id = LEYENDAS.includes(id) ? id : 'revision';
  if (lg.id === 'revision') for (const [c, label] of Object.entries(REVISION)) lg.colors[c].label = label;
  if (lg.id === 'isotopias') for (const c of Object.values(lg.colors)) c.kind = 'isotopia';
  if (lg.id === 'narrativa') for (const c of Object.values(lg.colors)) c.kind = 'hilo';
  if (lg.id === 'energia') Object.assign(lg.colors.rojo, { label: 'alta' }), Object.assign(lg.colors.naranja, { label: 'media' }), Object.assign(lg.colors.azul, { label: 'baja' });
  return lg;
}

// Sellos de la mentora. Los signos de tensión, valor y esferas (sube, baja,
// positivo, negativo, abstracto, saturación, concreto) también se ponen como
// sello, pero salen de la paleta de signos del lápiz: no se repiten acá.
export const STAMPS = [
  { id: 'acierto', glyph: '✓', name: 'Acierto', color: '#3c8c5a' },
  { id: 'seguir', glyph: '@', name: 'Seguir trabajando', color: '#b07a2a', shape: 'espiral' },
  { id: 'aligerar', glyph: '−', name: 'Aligerar', color: '#7d7d7d', shape: 'circulo-punteado-guion' },
  { id: 'explorar', glyph: '⌕', name: 'Explorar', color: '#4a7fc1', shape: 'lupa' },
  { id: 'duda', glyph: '?', name: 'Duda', color: '#8c6bb8' },
  { id: 'hallazgo', glyph: '✦', name: 'Hallazgo', color: '#d4a017' },
];

// Aspecto de una línea del lápiz: ℓ = (estilo, h0, h1). Cada punta es una lista
// de signos: ver heads.js y docs/DISENO.md, «una paleta, dos puntas».
export const STYLES = ['continuo', 'punteado', 'cortado', 'gruesa', 'doble', 'ondulante'];
// Signos de una sola punta, como los trae la versión de Grok (para importar).
export const SIGNS = [
  'ninguno', 'barra', 'doble-barra', 'media', 'dos-copetes', 'vertice', 'doble-vertice',
  'sube', 'baja', 'abstracto', 'saturacion', 'concreto', 'positivo', 'negativo',
];

export const look = (style = 'continuo', h0 = 'ninguno', h1 = 'ninguno') => ({ style, h0, h1 });

/** Traduce el aspecto de un trazo de la versión de Grok a (estilo, h0, h1). */
export function fromGrok(t = {}) {
  const style = { solid: 'continuo', dot: 'punteado', dash: 'cortado', thick: 'gruesa', double: 'doble', wave: 'ondulante' }[t.dash] || 'continuo';
  const head = { none: 'ninguno', bar: 'barra', bars: 'doble-barra', vertex: 'vertice', double: 'doble-vertice', half: 'media', crests: 'dos-copetes',
    rise: 'sube', fall: 'baja', plus: 'positivo', minus: 'negativo', ring: 'abstracto', sat: 'saturacion', disc: 'concreto' };
  const orb = { o: 'abstracto', s: 'saturacion', f: 'concreto' };
  const end = t.end || 'none';
  if (end !== 'none') {
    const pair = end === 'open' ? 'oo' : end === 'fill' ? 'ff' : end === 'sat' ? 'ss' : end;
    if (orb[pair[0]] && orb[pair[1]]) return look(style, orb[pair[0]], orb[pair[1]]);
  }
  const h = t.head ?? (t.arrow ? 'vertex' : 'none');
  const pairs = { risefall: ['sube', 'baja'], fallrise: ['baja', 'sube'], plusminus: ['positivo', 'negativo'], minusplus: ['negativo', 'positivo'] };
  if (pairs[h]) return look(style, ...pairs[h]);
  const sign = head[h] || 'ninguno';
  const side = t.side || 'end';
  return look(style, side === 'end' ? 'ninguno' : sign, side === 'start' ? 'ninguno' : sign);
}

/** Diccionario de relaciones: un nombre para un aspecto. No reemplaza la combinación libre. */
export function defaultRelations() {
  const r = (name, sym, style, h0, h1) => ({ id: uid('r'), name, sym, look: look(style, h0, h1) });
  return [
    r('eco', '≈', 'punteado', 'ninguno', 'ninguno'),
    r('se transforma en', '→', 'continuo', 'ninguno', 'vertice'),
    r('se opone a', '⟂', 'cortado', 'barra', 'barra'),
    r('causa', '⇒', 'doble', 'ninguno', 'vertice'),
    r('resuena', '∿', 'ondulante', 'ninguno', 'ninguno'),
    r('límite', '|', 'continuo', 'ninguno', 'doble-barra'),
    r('recíproca', '↔', 'continuo', 'vertice', 'vertice'),
  ];
}

/** Combina lo guardado en el navegador con lo que falta del catálogo de base. */
export function mergeLegend(saved) {
  const base = defaultLegend();
  if (saved?.id) base.id = saved.id;
  if (!saved?.colors) return base;
  for (const [k, v] of Object.entries(saved.colors)) base.colors[k] = { ...base.colors[k], ...v };
  return base;
}

/** Nombre visible de un color en una leyenda. */
export function colorLabel(legend, id, lang = 'es') {
  const l = legend?.colors?.[id]?.label;
  return l || COLORS.find((c) => c.id === id)?.name[lang] || id;
}

/**
 * Cadena isotópica: para cada color marcado como isotopía, las palabras
 * resaltadas con él en orden de lectura, con el número de verso.
 */
export function isotopicChains(doc, legend, which = 'cur') {
  const order = [];
  let v = 0;
  for (const l of doc[which]) {
    if (l.gap) continue;
    v++;
    l.ws.forEach((w) => order.push([w, v]));
  }
  const pos = new Map(order.map(([w, n], i) => [w, { i, n }]));
  const out = [];
  for (const [color, c] of Object.entries(legend?.colors || {})) {
    if (c.kind !== 'isotopia') continue;
    const ws = new Set();
    for (const m of doc.marks) if (m.color === color && m.type === 'resaltado') m.ws.forEach((w) => ws.add(w));
    const items = [...ws].filter((w) => pos.has(w)).sort((a, b) => pos.get(a).i - pos.get(b).i)
      .map((w) => ({ w, t: doc.words[w].t, n: pos.get(w).n }));
    if (items.length) out.push({ color, label: c.label, items });
  }
  return out;
}

export const snapshotCatalog = (legend, relations) => ({ legend: clone(legend), relations: clone(relations) });
