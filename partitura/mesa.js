// La mesa: en qué orden se apilan los carriles, y qué se ve entre dos que quedan juntos. Módulo puro (sin DOM).
import { $t } from './idioma.js';

/** Pone p antes de q; al final si q es null. */
export function colocar(lista, p, q = null) {
  if (p === q) return lista;
  const l = lista.filter((x) => x !== p), i = q == null ? -1 : l.indexOf(q);
  l.splice(i < 0 ? l.length : i, 0, p);
  return l;
}
/** Trae q justo debajo de p, esté donde esté. */
export function traerJunto(lista, p, q) {
  const l = lista.filter((x) => x !== q);
  l.splice(l.indexOf(p) + 1, 0, q);
  return l;
}
/** Sube (-1) o baja (1) un lugar. */
export function correr(lista, p, d) {
  const l = [...lista], i = l.indexOf(p), j = i + d;
  if (i < 0 || j < 0 || j >= l.length) return lista;
  [l[i], l[j]] = [l[j], l[i]];
  return l;
}

/**
 * Qué pasa entre dos carriles, verso por verso. a, b: sus cambios (1 cambia, 0 sigue igual, null no se sabe).
 * → { v: ['dos' | 'arriba' | 'abajo' | '' | null], juntos, alguno, lectura } o null si no hay nada que comparar
 */
export function encuentro(a, b) {
  if (!a || !b) return null;
  const v = a.map((x, i) => (x == null || b[i] == null ? null : x && b[i] ? 'dos' : x ? 'arriba' : b[i] ? 'abajo' : ''));
  if (v.every((x) => x == null)) return null;
  const juntos = v.filter((x) => x === 'dos').length, alguno = v.filter(Boolean).length;
  const lectura = !alguno ? $t('los dos quietos') : juntos / alguno >= 0.5 ? $t('van juntos') : juntos ? $t('a veces coinciden') : alguno > 2 ? $t('se turnan') : $t('no coinciden');
  return { v, juntos, alguno, lectura };
}
