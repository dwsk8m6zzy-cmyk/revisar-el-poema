// Operadores con menú y Registro de fundamentos (docs/DISENO.md, «Operadores»).
// La comparación entre el inicio y el final propone los operadores de cada verso;
// el mentor los confirma o los cambia desde un menú y dice por qué (fundamento):
// etiquetas de un menú más un texto libre. Módulo puro.
//
// doc.fundamentos = { [id del verso del inicio]: { ops?: [clave], etiquetas?: [texto], texto?: texto } }
// `ops` existe solo si el mentor tocó los operadores: hasta entonces valen los propuestos.

import { compare, OPERATORS } from './diff.js';
import { OPS_FUNDAMENTO } from './model.js';

/** Operadores que se eligen del menú (los de la retórica y los propios declarados). */
export const MENU_OPS = OPS_FUNDAMENTO;

/** Fundamentos de partida: por qué se hace una operación. El mentor suma los suyos («Otro…»). */
export const ETIQUETAS = [
  'economía', 'precisión', 'concreción', 'condensación',
  'ritmo', 'sonoridad', 'imagen', 'extrañamiento', 'ambigüedad productiva',
  'tensión', 'progresión', 'cierre', 'coherencia isotópica', 'registro', 'tono',
];

/** RAE: el punto de cierre va fuera de las comillas: se saca el del verso. */
export const sinPunto = (s) => s.replace(/[.,;:]+$/, '');
const sin = sinPunto;

/** Una fila por verso del inicio que cambió: lo propuesto, lo elegido y el fundamento. */
export function filas(doc) {
  const F = doc.fundamentos || {};
  return compare(doc).filter((r) => r.changed).map((r) => {
    const propuestos = r.ops.filter((o) => MENU_OPS.includes(o));
    const f = F[r.lineId] || {};
    const antes = r.orig.map((x) => x.t).join(' ');
    const despues = r.final.map((l) => l.map((x) => x.t).join(' ')).join(' / ');
    return {
      clave: r.lineId, n: r.n, antes, despues, propuestos,
      ops: Array.isArray(f.ops) ? f.ops : propuestos,
      confirmado: Array.isArray(f.ops),
      etiquetas: f.etiquetas || [],
      texto: f.texto || '',
    };
  }).filter((x) => x.propuestos.length || x.confirmado || x.etiquetas.length || x.texto);
}

const entrada = (doc, clave) => {
  if (!doc.fundamentos || typeof doc.fundamentos !== 'object') doc.fundamentos = {};
  return (doc.fundamentos[clave] ||= {});
};
const limpiar = (doc, clave) => {
  const f = doc.fundamentos?.[clave];
  if (f && !f.ops && !f.etiquetas?.length && !f.texto) delete doc.fundamentos[clave];
};

/** Confirma lo propuesto tal cual (desde ahí, los operadores del verso son los elegidos). */
export function confirmar(doc, clave) {
  const fila = filas(doc).find((x) => x.clave === clave);
  if (!fila || fila.confirmado) return false;
  entrada(doc, clave).ops = [...fila.propuestos];
  return true;
}

/** Pone o saca un operador del verso. */
export function alternarOp(doc, clave, op) {
  if (!MENU_OPS.includes(op)) return false;
  const fila = filas(doc).find((x) => x.clave === clave);
  const actuales = fila ? fila.ops : [];
  const f = entrada(doc, clave);
  f.ops = actuales.includes(op) ? actuales.filter((o) => o !== op) : MENU_OPS.filter((o) => o === op || actuales.includes(o));
  return true;
}

/** Vuelve a lo que propone la comparación. */
export function restaurarOps(doc, clave) {
  const f = doc.fundamentos?.[clave];
  if (!f?.ops) return false;
  delete f.ops;
  limpiar(doc, clave);
  return true;
}

/** Pone o saca una etiqueta de fundamento. */
export function alternarEtiqueta(doc, clave, etiqueta) {
  const e = String(etiqueta || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!e) return false;
  const f = entrada(doc, clave);
  const ya = f.etiquetas || [];
  f.etiquetas = ya.includes(e) ? ya.filter((x) => x !== e) : [...ya, e];
  if (!f.etiquetas.length) delete f.etiquetas;
  limpiar(doc, clave);
  return true;
}

/** El fundamento escrito; '' lo borra. */
export function escribir(doc, clave, texto) {
  const s = String(texto || '').trim().slice(0, 2000);
  const f = entrada(doc, clave);
  if (s) f.texto = s; else delete f.texto;
  limpiar(doc, clave);
  return true;
}

/** «ritmo, concreción. El verbo da reposo.» */
export function fundamentoDe(fila) {
  const et = fila.etiquetas.join(', ');
  const tx = fila.texto ? fila.texto.replace(/([^.!?…])$/, '$1.') : '';
  if (et && tx) return `${et}. ${tx[0].toUpperCase()}${tx.slice(1)}`;
  return et ? et + '.' : tx;
}

/**
 * Registro de fundamentos: el verso, sus operadores (signo y nombre), el cambio
 * en palabras y el porqué. Las palabras del poema van entre « ».
 */
export function registroFundamentos(doc, lang = 'es') {
  return filas(doc).map((x) => {
    const ops = x.ops.map((o) => `${OPERATORS[o].sym} ${OPERATORS[o][lang].toLowerCase()}`).join(', ') || (lang === 'es' ? 'sin operador' : 'no operator');
    const cambio = x.despues ? `«${sin(x.antes)}» pasa a «${sin(x.despues)}»` : `se suprime «${sin(x.antes)}»`;
    const f = fundamentoDe(x);
    return { v: x.n, id: 'f-' + x.clave, text: `v${x.n} ${ops}${x.confirmado ? '' : ' (propuesto)'}: ${cambio}.${f ? ' Fundamento: ' + f : ''}` };
  });
}

/** Análisis de uso: suma una vez cada operador y cada etiqueta elegidos (para ordenar los menús y exportar). */
export function contarUso(uso = {}, { ops = [], etiquetas = [] } = {}) {
  const u = { ops: { ...(uso.ops || {}) }, etiquetas: { ...(uso.etiquetas || {}) } };
  for (const o of ops) u.ops[o] = (u.ops[o] || 0) + 1;
  for (const e of etiquetas) u.etiquetas[e] = (u.etiquetas[e] || 0) + 1;
  return u;
}

/** Etiquetas para el menú: las de partida y las propias, las más usadas primero. */
export function menuEtiquetas(propias = [], uso = {}) {
  const todas = [...new Set([...ETIQUETAS, ...propias])];
  const n = (e) => uso.etiquetas?.[e] || 0;
  return todas.map((e, i) => [e, i]).sort((a, b) => n(b[0]) - n(a[0]) || a[1] - b[1]).map(([e]) => e);
}

export { limpiarFundamentos } from './model.js';
