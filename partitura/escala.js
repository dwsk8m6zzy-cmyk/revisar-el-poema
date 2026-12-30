// Una sola escala para todo lo que se aprecia. Módulo puro (sin DOM).
// Una marca es una cualidad y un grado, de 0 a 10. El grado se guarda siempre así; lo que cambia es cómo se dice.
// 0 es una decisión: se escuchó y no hay. Sin marcar (∅) es que falta escuchar. Lo que se cuenta (sílabas, versos) no usa grados.
import { $t } from './idioma.js';

export const MODOS = [['palabras', $t('nada, bajo, medio, alto')], ['tres', '0 a 3'], ['diez', '0 a 10']];
export const PASOS = [$t('nada'), $t('bajo'), $t('medio'), $t('alto')];
/** Grado que se guarda al elegir un paso: el centro de su tramo. */
const CENTRO = [0, 2, 5, 8];

/** De grado a paso: 0 nada (en los carriles con dos lados, neutro); 1 a 3 bajo; 4 a 6 medio; 7 a 10 alto. */
export const paso = (g) => { const n = Math.round(g); return n <= 0 ? 0 : n <= 3 ? 1 : n <= 6 ? 2 : 3; };
export const celdas = (modo) => (modo === 'diez' ? Array.from({ length: 11 }, (_, i) => i) : CENTRO);
/** En qué lugar de celdas(modo) cae un grado. */
export const lugarDe = (g, modo) => (modo === 'diez' ? Math.max(0, Math.min(10, Math.round(g))) : paso(g));
export const decir = (g, modo) => (modo === 'palabras' ? PASOS[paso(g)] : String(lugarDe(g, modo)));

/** Parámetros cuyos tres valores ya son bajo, medio y alto con nombre propio. */
export const ESCALONES = { sor: ['e', 'a', 'i'], nec: ['p', 'f', 'n'], pla: ['f', 'm', 'p'], sub: ['d', 's', 'c'], des: ['n', 'd', 's'] };
/** Parámetros con dos lados que se tocan en el cero: [hacia atrás, hacia adelante]. */
export const POLOS = { val: ['-', '+'], fori: ['at', 'ad'], din: ['est', 'din'], esc: ['m', 'M'], amb: ['int', 'ext'] };

/** Grado puesto por quien marca; null si la palabra no tiene marca o tiene cualidad sin grado. */
export function gradoPuesto(d, campo, w) {
  const k = d[campo]?.[w]; if (k == null) return null;
  if (campo === 'imp') return k;
  if (campo === 'busco' || campo === 'oigo') return k / 10;
  const g = d.gra?.[campo]?.[w], e = ESCALONES[campo];
  if (e) { const i = e.indexOf(k); return g != null && Math.max(1, paso(g)) - 1 === i ? g : CENTRO[i + 1]; }
  return k === '0' ? 0 : g ?? null;
}
/** Como gradoPuesto, pero una cualidad sin grado cuenta como medio. */
export const gradoDe = (d, campo, w) => (d[campo]?.[w] == null ? null : gradoPuesto(d, campo, w) ?? 5);
/** Lugar en la recta: de -10 a 10 en los parámetros con polos; de 0 a 10 en los demás. */
export const enRecta = (d, campo, w) => { const g = gradoDe(d, campo, w), P = POLOS[campo]; return g == null ? null : P && !P.includes(d[campo][w]) ? 0 : POLOS[campo]?.[0] === d[campo][w] ? -g : g; };

/** Pone un grado. En los escalones cambia también el nombre; en los polos, 0 es neutro. false si primero falta elegir la cualidad. */
export function ponerGrado(d, campo, w, g) {
  if (campo === 'imp') { d.imp[w] = g; return true; }
  if (campo === 'busco' || campo === 'oigo') { d[campo][w] = g * 10; return true; }
  const e = ESCALONES[campo];
  if (e) d[campo][w] = e[Math.max(1, paso(g)) - 1];
  else if (d[campo][w] == null) return false;
  else if (POLOS[campo] && g === 0) d[campo][w] = '0';
  else if (d[campo][w] === '0') return false;
  ((d.gra ||= {})[campo] ||= {})[w] = g;
  return true;
}
/** Al cambiar o quitar la cualidad se olvida el grado anterior. */
export const sinGrado = (d, campo, w) => { if (d.gra?.[campo]) delete d.gra[campo][w]; };

/** Parámetros de nombres ordenados, de abajo hacia arriba, que en la mesa se recorren sin grado. */
export const ORDEN = { den: ['c', 's', 'a'], fig: ['l', 'd', 'f'], ind: ['p', 'v', 'a', 'e'] };
/** La escalera por la que un valor sube y baja, de abajo hacia arriba. null: sin marcar; letras: cualidades; números: grados, con signo si hay dos polos. */
export function escalera(campo, modo) {
  const c = [...celdas(modo)];
  if (POLOS[campo]) return [...c.filter((x) => x).reverse().map((x) => -x), ...c];
  if (ORDEN[campo]) return [null, ...ORDEN[campo]];
  return [null, ...(ESCALONES[campo] && modo !== 'diez' ? ESCALONES[campo] : c)];
}
/** Lugar de un grado (o de null) en una escalera de números. */
export const lugarEn = (e, g, modo) => (g == null ? Math.max(0, e.indexOf(e[0] == null ? null : 0)) : e.findIndex((x) => x != null && Math.sign(x) === Math.sign(g) * (lugarDe(Math.abs(g), modo) ? 1 : 0) && lugarDe(Math.abs(x), modo) === lugarDe(Math.abs(g), modo)));
/** En qué peldaño está una palabra. En los polos, sin marcar arranca desde el medio. */
export function peldaño(d, campo, w, modo) {
  const e = escalera(campo, modo), x = d[campo]?.[w];
  if (x == null) return lugarEn(e, null, modo);
  if (typeof e.at(-1) === 'string') return e.indexOf(x);
  return lugarEn(e, POLOS[campo] ? enRecta(d, campo, w) : gradoPuesto(d, campo, w), modo);
}
/** Lleva una palabra a un peldaño. Los parámetros sin orden (un recurso, un sentido) conservan su cualidad: solo cambia el grado. */
export function subirA(d, campo, w, r) {
  const era = d[campo]?.[w];
  if (r == null) { sinGrado(d, campo, w); if (ESCALONES[campo] || ORDEN[campo] || ['imp', 'busco', 'oigo'].includes(campo)) delete d[campo][w]; }
  else if (typeof r === 'string') { if (era !== r) { sinGrado(d, campo, w); d[campo][w] = r; } }
  else if (POLOS[campo]) { sinGrado(d, campo, w); d[campo][w] = r ? POLOS[campo][r > 0 ? 1 : 0] : '0'; if (r) ponerGrado(d, campo, w, Math.abs(r)); }
  else ponerGrado(d, campo, w, r);
}
