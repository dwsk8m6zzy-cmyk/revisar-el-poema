// El recorrido de los carriles, nivel por nivel: qué mira cada uno, cómo se lee y qué significa cada marca. Módulo puro: todo sale de lo que ya está escrito en capas.js y glosas.js.
import { $t } from './idioma.js';
import { NIVELES, GRUPOS, NOMBRES, DICE, nombreCapa, POR_PALABRA, PAREJAS, TENSION, FASES, ROLES, FAM_REL, CLASES_PER, VOCES, INTENCIONES, LECTOR } from './capas.js';
import { SIGNOS, VALOR, TEORIA } from './glosas.js';
import { GRAMATICA, CAMPO, DE_ENTRADA } from './gramatica.js';
import { planoDe } from './planos.js';
import { FAMILIAS } from './funciones.js';
import { FAM_OPE } from './operaciones.js';
import { ACTOS } from './enunciado.js';

/** Los carriles que cada nivel suma al anterior: [clave, nombre, carriles]. Entre los cuatro están todos, una sola vez. */
export const SUMAN = NIVELES.map(([k, n, ps], i) => [k, n, ps.filter((p) => !NIVELES[i - 1]?.[2].includes(p))]);
const frase = (t) => `${t[0] === '¿' ? `¿${t[1].toUpperCase()}${t.slice(2)}` : t[0].toUpperCase() + t.slice(1)}${/[?….]$/.test(t) ? '' : '.'}`;
const con = (p, xs) => xs.map(([k, n]) => [n, VALOR[p]?.[k] || '']);
const PAREJA = Object.fromEntries(Object.values(PAREJAS).map((x) => [x.p, x]));
/** Qué significa cada marca de un carril: [nombre, qué quiere decir]. En los que tienen muchas, las familias. Vacío si el carril se dibuja solo. */
export function marcasDe(p) {
  if (GRAMATICA[p]) return GRAMATICA[p].map((f) => [f.n, VALOR[p]?.[f.k] || f.d]);
  if (p === 'estructura') return FAMILIAS.map((f) => [f.n, f.d]); if (p === 'operaciones') return FAM_OPE.map((f) => [f.n, f.d]); if (p === 'relaciones') return FAM_REL.map((f) => [f.n, f.d]);
  const de = { tension: TENSION, fases: FASES, actantes: ROLES, actos: ACTOS, personajes: CLASES_PER, enunciacion: VOCES, intencion: INTENCIONES, lector: LECTOR }[p]; if (de) return con(p, de);
  if (p === 'emocion') return con(p, POR_PALABRA.emocion.v.filter(([k]) => !k.includes('_')).slice(0, 8));
  return POR_PALABRA[p] ? con(p, POR_PALABRA[p].v) : PAREJA[p] ? con(p, PAREJA[p].como) : [];
}
/** Los pasos de un nivel, en el orden en que se leen los carriles. pregunta(p): la que corresponde a cómo se abrió el poema. */
export function pasosDe(nivel, pregunta = () => '') {
  const ps = SUMAN.find(([k]) => k === nivel)?.[2] || [];
  return GRUPOS.flatMap(([g, xs]) => xs.filter((p) => ps.includes(p)).map((p) => ({ s: `#pistas .pista[data-pista="${p}"]`, p, g: nombreCapa(g), t: NOMBRES[p], x: frase(DICE[p]), lee: SIGNOS[p], q: pregunta(p), marcas: marcasDe(p), teoria: TEORIA[p]?.[0] || '' })));
}
/** Con qué medida se ve cada uno: la gramática une palabras en bloques. */
export const medidaDe = (p) => DE_ENTRADA[p] || 'palabra';
/** En qué verso de la muestra se ve la marca de un carril, y a cuántas palabras de su final; sin dato, el comienzo. */
export const DONDE = { foricidad: [4], respuesta: [4], resolucion: [3], problema: [2], posible: [4], vacio: [1], revelacion: [4], repeticion: [1], rima: [1, 2], pausas: [0, 2], relaciones: [0], recursos: [0], nexos: [0], transiciones: [0, 2], hilo: [0], modalidad: [7, 2], indeterminacion: [2, 2], ambito: [0], sentidos: [1, 3], inercia: [3], lector: [0], subtexto: [2, 3], fluidez: [0, 2], emocion: [0, 2], escala: [0, 3], cruces: [1], cadencia: [0, 2], desvio: [2, 3] };
/** Al poema de muestra le faltan las marcas de gramática: se agregan acá, en su primer verso, solo para mostrar cómo quedan. */
export function conGramatica(d) {
  const ls = d.lineas.filter((l) => !l.corte), vs = ls.map((l) => ({ ws: l.va[0], estrofa: 0 })), ws = vs[0].ws, en = d.lengua === 'en'; // la primera oración ocupa dos versos
  const M = en ? { clase: 'd.def s.nocont v.aux v.tra d.def s.cont e d.def s.cont', funsin: [['s', 0, 1], ['p.nuc', 2, 3], ['c.cd', 4, 5], ['c.ci', 6, 8]], foco: [['t', 0, 1], ['f.inf', 6, 8]] }
    : { clase: 'd.def s.nocont v.tra d.def s.cont e d.def s.cont', funsin: [['s', 0, 1], ['p.nuc', 2, 2], ['c.cd', 3, 4], ['c.ci', 5, 7]], foco: [['t', 0, 1], ['f.inf', 5, 7]] };
  const pone = (p, k, us, m) => { const ids = us.map((w) => w.id); (d[CAMPO[p]] ||= {})[ids.length < 2 ? ids[0] : planoDe(d, m, ids, vs, ls.map((l) => l.id), true).id] = k; };
  M.clase.split(' ').forEach((k, i) => pone('clase', k, [ws[i]])); for (const p of ['funsin', 'foco']) for (const [k, i, j] of M[p]) pone(p, k, ws.slice(i, j + 1), !en && !i ? 'tramo' : 'grupo');
  pone('oracional', 'e.afi', [...ws, ...vs[1].ws], 'frase'); pone('diatesis', 'a', ws, 'clausula'); return d;
}
