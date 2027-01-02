// Dos o tres poemas, uno encima del otro: qué se compara, qué verso va con cuál y dónde cae cada uno. Módulo puro; la pantalla está en par.js.
import { $t } from './idioma.js';
import { alinear } from './antes.js';

/** Qué se compara. g: el mismo poema (1) o poemas distintos (2); une: cómo se emparejan los versos; junta: si cada verso empieza donde empieza su par; ps: los carriles para empezar; q: la pregunta. */
export const CASOS = [
  { k: 'avances', g: 1, t: $t('Dos avances míos'), une: 'origen', junta: true, ps: ['metrica', 'sonido', 'extension'], q: $t('¿Qué ganó y qué perdió el cambio?') },
  { k: 'traduccion', g: 1, t: $t('Original y traducción'), junta: true, lenguas: true, ps: ['metrica', 'sonido', 'pausas'], q: $t('¿Qué se conservó y qué tuvo que moverse?') },
  { k: 'traducciones', g: 1, t: $t('Dos traducciones'), junta: true, lenguas: true, ps: ['metrica', 'sonido', 'pausas'], q: $t('¿Qué eligió salvar cada una?') },
  { k: 'lecturas', g: 1, t: $t('Dos lecturas del mismo texto'), junta: true, ps: ['tension', 'estructura', 'energia'], q: $t('¿Dónde leyeron distinto?') },
  { k: 'referencia', g: 2, t: $t('El mío y uno de referencia'), junta: true, ps: ['metrica', 'estructura', 'tension'], q: $t('¿Qué hace su estructura que la mía todavía no?') },
  { k: 'consigna', g: 2, t: $t('Dos respuestas a una consigna'), ps: ['estructura', 'isos', 'tension'], q: $t('¿Qué camino tomó cada una?') },
  { k: 'autores', g: 2, t: $t('Dos autores'), ps: ['metrica', 'sintaxis', 'recursos'], q: $t('¿Qué hace cada uno con un problema parecido?') },
];
/** Cuántos carriles entran: cada uno se repite por poema. */
export const cuantos = (poemas, chico) => (chico ? 1 : poemas > 2 ? 2 : 3);

/**
 * Qué verso va con cuál. ls: por poema, sus versos [{ id, ws }]. Devuelve columnas: en cada una, el número de verso de cada poema, o null si ahí no tiene.
 * Por origen, cada verso va con el que le dio origen en el de arriba; lo agregado y lo quitado dejan un hueco. Si no, el primero con el primero.
 */
export function columnas(ls, origen) {
  if (!origen) return Array.from({ length: Math.max(0, ...ls.map((l) => l.length)) }, (_, i) => ls.map((l) => (i < l.length ? i : null)));
  let cols = ls[0].map((_, i) => ls.map((__, k) => (k ? null : i)));
  for (let k = 1; k < ls.length; k++) {
    const out = [], filas = alinear(ls[0], ls[k]), par = new Map(filas.filter((f) => f.a != null && f.b != null).map((f) => [f.a, f.b])); let j = 0;
    const sueltos = (hasta) => { while (j < hasta) { const c = ls.map(() => null); c[k] = j++; out.push(c); } };
    for (const c of cols) { const b = c[0] == null ? null : par.get(c[0]); if (b != null) { sueltos(b); c[k] = b; j = b + 1; } out.push(c); }
    sueltos(ls[k].length); cols = out;
  }
  return cols;
}
export const aire = (U) => Math.max(34, U * 1.32);
/**
 * Dónde empieza cada verso cuando cada par comparte la columna. Una sílaba ocupa lo mismo en todos: lo que le falta al más corto queda en blanco, nunca se estira.
 * largos: por poema, las sílabas de cada verso; cortes: por poema, si antes de ese verso hay una estrofa nueva. → { xs: por poema, [x de cada verso]; ancho }
 */
export function lugares(cols, largos, cortes, U) {
  const xs = largos.map(() => []); let x = 12;
  cols.forEach((c, n) => { if (n && c.some((i, k) => i && cortes[k][i])) x += U * 1.2; let an = 1; c.forEach((i, k) => { if (i == null) return; xs[k][i] = x; an = Math.max(an, largos[k][i]); }); x += an * U + aire(U); });
  return { xs, ancho: x };
}
/**
 * Las palabras que se van tocando para alinear. ronda: [{ k: poema, w }], en el orden en que se tocaron. Una palabra de cada poema completa la ronda;
 * volver a tocar un poema que ya está cambia esa palabra, si era la única, o empieza otra ronda.
 */
export const tocar = (ronda, k, w) => (ronda.length === 1 && ronda[0].k === k && ronda[0].w === w ? [] : ronda.some((q) => q.k === k) ? [{ k, w }] : [...ronda, { k, w }]);
/** En qué sílaba de su verso empieza la palabra (desde 1). */
export const silabaDe = (p, U) => Math.floor((p.x0 - p.verso.x) / U + 0.001) + 1;
/** La diferencia, siempre contra el de más arriba. ps: [{ letra, t, s: sílaba, v: verso }]. */
export function decirDiferencia(ps) {
  const [a, ...otros] = ps; if (!otros.length) return '';
  const cuanto = (d) => (d === 1 || d === -1 ? $t('1 sílaba') : $t`${Math.abs(d)} sílabas`);
  return otros.map((b) => { const d = b.s - a.s; return d ? (d > 0 ? $t`En ${b.letra} llega ${cuanto(d)} después que en ${a.letra}` : $t`En ${b.letra} llega ${cuanto(d)} antes que en ${a.letra}`) : $t`En ${b.letra} llega en la misma sílaba que en ${a.letra}`; }).join('. ') + '.';
}
/** Cuánto se puede mover el conjunto sin que se pierda de vista. of: lo corrido de cada poema; an: su ancho; W: lo que se ve. */
export function frenar(d, of, an, W) {
  const min = -0.8 * W - Math.max(...of), max = Math.max(...an.map((a, k) => a - 70 - of[k])); return Math.max(Math.min(min, 0), Math.min(Math.max(max, 0), d));
}
