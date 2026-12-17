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

/**
 * Fundamentos de partida: qué dimensión del poema mejora una operación. Las nueve
 * categorías de la Obra (efecto estético) con sus distinciones, según la
 * depuración aprobada el 17-12-2026 (docs/CATEGORIAS.md). Cada una se elige
 * entera («ritmo») o por una distinción («pausas»). El mentor suma las suyas («Otro…»).
 */
export const CATEGORIAS = [
  { id: 'proyecto', nombre: 'proyecto poético', subs: ['idea-fuerza', 'necesidad expresiva', 'unidad', 'singularidad'] },
  { id: 'significacion', nombre: 'significación', subs: ['profundidad', 'densidad', 'polisemia', 'ambigüedad', 'subtexto', 'inferencia', 'resonancia'] },
  { id: 'imaginario', nombre: 'imaginario', subs: ['imagen', 'metáfora', 'analogía', 'asociación', 'originalidad imaginativa', 'concreción', 'extrañamiento'] },
  { id: 'lenguaje', nombre: 'lenguaje', subs: ['precisión', 'propiedad', 'economía', 'concisión', 'austeridad', 'originalidad verbal', 'registro'] },
  { id: 'sintaxis', nombre: 'sintaxis', subs: ['construcción', 'orden', 'claridad', 'complejidad', 'elipsis', 'dislocación', 'encabalgamiento'] },
  { id: 'sonoridad', nombre: 'sonoridad', subs: ['aliteración', 'asonancia', 'consonancia', 'eufonía', 'disonancia', 'timbre'] },
  { id: 'ritmo', nombre: 'ritmo', subs: ['acentuación', 'pausas', 'cadencia', 'velocidad', 'respiración', 'variación', 'tensión rítmica'] },
  { id: 'estructura', nombre: 'estructura', subs: ['arquitectura', 'secuencia', 'progresión', 'transición', 'repetición', 'contraste', 'apertura', 'cierre'] },
  { id: 'enunciacion', nombre: 'enunciación', subs: ['voz', 'perspectiva', 'focalización', 'distancia', 'tono', 'destinatario'] },
];
export const ETIQUETAS = CATEGORIAS.flatMap((c) => [c.nombre, ...c.subs]);
/** Orden alfabético del español (la á junto a la a). */
export const alfabetico = (xs) => [...xs].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
/**
 * Categoría a la que pertenece una etiqueta: la del sistema o, para una propia,
 * la que eligió el mentor al agregarla (cats: etiqueta → id de categoría). Null si no tiene.
 */
export const categoriaDe = (e, cats = {}) => CATEGORIAS.find((c) => c.nombre === e || c.subs.includes(e))
  || CATEGORIAS.find((c) => c.id === cats[e]) || null;
/**
 * Las categorías en orden alfabético, cada una con la categoría entera primero
 * («ritmo en general») y después sus distinciones, las propias incluidas, en orden alfabético.
 */
export function categoriasOrdenadas(propias = [], cats = {}) {
  const suyas = (c) => propias.filter((e) => !ETIQUETAS.includes(e) && cats[e] === c.id);
  return alfabetico(CATEGORIAS.map((c) => c.nombre)).map((n) => CATEGORIAS.find((c) => c.nombre === n))
    .map((c) => ({ id: c.id, nombre: c.nombre, items: [c.nombre, ...alfabetico([...c.subs, ...suyas(c)])] }));
}
/** Las propias que todavía no tienen categoría (las de antes de poder elegirla). */
const sinCategoria = (propias, cats) => alfabetico(propias.filter((e) => !ETIQUETAS.includes(e) && !CATEGORIAS.some((c) => c.id === cats[e])));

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

/**
 * El mismo porqué en otro verso: suma las etiquetas de «de» que «a» no tiene y, si «a»
 * no tiene texto, copia el de «de». Devuelve si cambió algo.
 */
export function copiarPorque(doc, de, a) {
  const F = doc.fundamentos || {};
  const o = F[de];
  if (!o || de === a) return false;
  const f = entrada(doc, a);
  const antes = JSON.stringify(f);
  const ets = [...(f.etiquetas || []), ...(o.etiquetas || []).filter((e) => !(f.etiquetas || []).includes(e))];
  if (ets.length) f.etiquetas = ets;
  if (!f.texto && o.texto) f.texto = o.texto;
  limpiar(doc, a);
  return JSON.stringify(doc.fundamentos?.[a] || {}) !== antes;
}

/** Los cambios que todavía no dicen por qué (ni etiqueta ni texto). */
export const sinPorque = (fs) => fs.filter((x) => !x.etiquetas.length && !x.texto);

/**
 * Lo que se tomó y lo que quedó, sin lo que no cambió: de «está la semilla» a «duerme la
 * semilla» queda { quita: 'está', pone: 'duerme' }. Se comparan las palabras de punta a punta.
 */
export function tramo(antes, despues) {
  const a = String(antes || '').split(/\s+/).filter(Boolean);
  const b = String(despues || '').split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const quita = a.slice(i, a.length - j).join(' '), pone = b.slice(i, b.length - j).join(' ');
  // un agregado se ancla en la palabra vecina, que no cambió (antes, si la hay; si no, después)
  if (!quita && pone) return i > 0 ? { quita, pone, ctx: a[i - 1], lado: 'antes' } : { quita, pone, ctx: a[i] || '', lado: 'despues' };
  return { quita, pone };
}

/**
 * El cambio como en un aparato crítico (ecdótica): lema ] variante. «está» ] «duerme»;
 * lo suprimido, «testigos» ] om.; lo agregado, con su palabra vecina: «riega» ] «riega despacio».
 */
export function lemaVariante(antes, despues) {
  const q = (x) => `«${sin(x)}»`;
  if (!despues) return `${q(antes)} ] om.`;
  const t = tramo(sin(antes), sin(despues));
  if (!t.quita && !t.pone) return `${q(antes)} ] ${q(despues)}`;
  if (!t.pone) return `${q(t.quita)} ] om.`;
  if (!t.quita) return t.ctx ? (t.lado === 'antes' ? `${q(t.ctx)} ] ${q(t.ctx + ' ' + t.pone)}` : `${q(t.ctx)} ] ${q(t.pone + ' ' + t.ctx)}`) : `] add. ${q(t.pone)}`;
  return `${q(t.quita)} ] ${q(t.pone)}`;
}

/** «ritmo, concreción. El verbo da reposo.» */
export function fundamentoDe(fila) {
  // una distinción se dice con su categoría: «pausas (ritmo)»
  const et = fila.etiquetas.map((e) => { const c = categoriaDe(e); return c && c.nombre !== e ? `${e} (${c.nombre})` : e; }).join(', ');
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
    const cambio = lemaVariante(x.antes, x.despues);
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

/**
 * Menú de etiquetas: primero las más usadas (hasta 6), después las nueve
 * categorías en orden alfabético, con sus distinciones (las propias en su
 * lugar). Aparte, solo las propias que no tienen categoría. Sin las ya elegidas.
 */
export function menuEtiquetas(propias = [], uso = {}, ya = [], ocultas = [], cats = {}) {
  const fuera = new Set([...ya, ...ocultas]);
  const n = (e) => uso.etiquetas?.[e] || 0;
  const todas = [...ETIQUETAS, ...propias.filter((e) => !ETIQUETAS.includes(e))];
  const usadas = todas.filter((e) => n(e) > 0 && !fuera.has(e)).sort((a, b) => n(b) - n(a)).slice(0, 6);
  return {
    usadas,
    grupos: categoriasOrdenadas(propias, cats).map((g) => ({ ...g, items: g.items.filter((e) => !fuera.has(e)) })),
    propias: sinCategoria(propias, cats).filter((e) => !fuera.has(e)),
  };
}

/**
 * Lista de uso (para decidir qué etiquetas quedan): cada categoría con sus
 * distinciones, cuántas veces se eligió cada una y si está en el menú. Las
 * propias van en su categoría; aparte, solo las que no tienen. También los operadores.
 */
export function tablaUso(propias = [], uso = {}, ocultas = [], cats = {}) {
  const fila = (e) => ({ e, n: uso.etiquetas?.[e] || 0, visible: !ocultas.includes(e), propia: !ETIQUETAS.includes(e) });
  return {
    grupos: categoriasOrdenadas(propias, cats).map((g) => ({ ...g, items: g.items.map(fila) })),
    propias: sinCategoria(propias, cats).map(fila),
    ops: MENU_OPS.map((o) => ({ o, n: uso.ops?.[o] || 0 })),
  };
}

/** La lista de uso como texto, de lo más usado a lo menos (para copiar o guardar). */
export function usoTexto(t, lang = 'es') {
  const todas = [...t.grupos.flatMap((g) => g.items.map((x) => ({ ...x, g: g.nombre }))), ...t.propias.map((x) => ({ ...x, g: 'propia' }))];
  const lineas = todas.sort((a, b) => b.n - a.n || a.e.localeCompare(b.e, 'es')).map((x) => `${x.n}\t${x.e}${x.e === x.g ? '' : ` (${x.g})`}${x.visible ? '' : ' [fuera del menú]'}`);
  const ops = [...t.ops].sort((a, b) => b.n - a.n).map((x) => `${x.n}\t${OPERATORS[x.o].sym} ${OPERATORS[x.o][lang].toLowerCase()}`);
  return ['Fundamentos', ...lineas, '', 'Operadores', ...ops].join('\n');
}

export { limpiarFundamentos } from './model.js';
