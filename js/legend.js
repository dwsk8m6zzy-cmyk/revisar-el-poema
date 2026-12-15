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

export const STAMPS = [
  { id: 'acierto', glyph: '✓', name: 'Acierto', color: '#3c8c5a' },
  { id: 'seguir', glyph: '@', name: 'Seguir trabajando', color: '#b07a2a', shape: 'espiral' },
  { id: 'aligerar', glyph: '⊖', name: 'Aligerar', color: '#7d7d7d', shape: 'circulo-guion' },
  { id: 'explorar', glyph: '⌕', name: 'Explorar', color: '#4a7fc1', shape: 'lupa' },
  { id: 'duda', glyph: '?', name: 'Duda', color: '#8c6bb8' },
  { id: 'hallazgo', glyph: '✦', name: 'Hallazgo', color: '#d4a017' },
  { id: 'sube', glyph: '↑', name: 'Sube', color: '#c8443a' },
  { id: 'baja', glyph: '↓', name: 'Baja', color: '#4a7fc1' },
  { id: 'positivo', glyph: '⊕', name: 'Positivo', color: '#c9a227' },
  { id: 'negativo', glyph: '⊖', name: 'Negativo', color: '#222222' },
];

// Aspecto de una línea del lápiz: combinaciones libres (como en la versión actual).
export const LINE = {
  style: ['continuo', 'punteado', 'cortado', 'gruesa', 'doble', 'ondulante'],
  head: ['sin-punta', 'barra', 'doble-barra', 'vertice', 'doble-vertice', 'media', 'dos-copetes'],
  at: ['final', 'principio', 'ambos'],
  ends: ['sin', 'vacio-vacio', 'vacio-lleno', 'lleno-vacio', 'lleno-lleno'],
  sign: ['', 'sube', 'baja', 'sube-baja', 'baja-sube', 'positivo', 'negativo', 'positivo-negativo', 'negativo-positivo'],
};

/** Diccionario de relaciones: un nombre para una combinación. No reemplaza la combinación libre. */
export function defaultRelations() {
  const r = (name, sym, look) => ({ id: uid('r'), name, sym, look: { style: 'continuo', head: 'vertice', at: 'final', ends: 'sin', sign: '', ...look } });
  return [
    r('eco', '≈', { style: 'punteado', head: 'sin-punta' }),
    r('se transforma en', '→', {}),
    r('se opone a', '⟂', { style: 'cortado', head: 'barra', at: 'ambos' }),
    r('causa', '⇒', { style: 'doble' }),
    r('resuena', '∿', { style: 'ondulante', head: 'sin-punta' }),
    r('límite', '|', { head: 'doble-barra' }),
    r('recíproca', '↔', { at: 'ambos' }),
  ];
}

/** Combina lo guardado en el navegador con lo que falta del catálogo de base. */
export function mergeLegend(saved) {
  const base = defaultLegend();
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
