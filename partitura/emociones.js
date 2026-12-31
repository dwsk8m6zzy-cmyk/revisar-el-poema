// Emociones, según la rueda de Robert Plutchik: ocho primarias, cada una frente a su opuesta, con tres grados. Módulo puro (sin DOM).
// Dos primarias juntas dan una compuesta. Se guarda una clave («ale») o dos («ale_con»), siempre en el orden de la rueda; el grado va aparte, de 0 a 10.
import { $t } from './idioma.js';
import { paso } from './escala.js';

/** En el orden de la rueda: la opuesta está cuatro lugares más allá. grados: de menos a más. */
export const PRIMARIAS = [
  { k: 'ale', n: $t('Alegría'), grados: [$t('Serenidad'), $t('Alegría'), $t('Éxtasis')], d: $t('algo bueno está ocurriendo'), c: '#d9a400' },
  { k: 'con', n: $t('Confianza'), grados: [$t('Aceptación'), $t('Confianza'), $t('Admiración')], d: $t('se puede contar con alguien o con algo'), c: '#6f9e2b' },
  { k: 'mie', n: $t('Miedo'), grados: [$t('Aprensión'), $t('Miedo'), $t('Terror')], d: $t('algo amenaza'), c: '#2f7f57' },
  { k: 'sor', n: $t('Sorpresa'), grados: [$t('Distracción'), $t('Sorpresa'), $t('Asombro')], d: $t('llega lo que no se esperaba'), c: '#2f97b5' },
  { k: 'tri', n: $t('Tristeza'), grados: [$t('Aislamiento'), $t('Tristeza'), $t('Pesar')], d: $t('algo falta o se perdió'), c: '#3f66b8' },
  { k: 'asc', n: $t('Disgusto'), grados: [$t('Aburrimiento'), $t('Rechazo'), $t('Aborrecimiento')], d: $t('algo se quiere lejos'), c: '#8650a8' },
  { k: 'ira', n: $t('Enojo'), grados: [$t('Molestia'), $t('Enojo'), $t('Ira')], d: $t('algo se interpone o es injusto'), c: '#c8443a' },
  { k: 'exp', n: $t('Anticipación'), grados: [$t('Interés'), $t('Expectativa'), $t('Alerta')], d: $t('se aguarda lo que viene'), c: '#dc7a26' },
];
const LUGAR = Object.fromEntries(PRIMARIAS.map((e, i) => [e.k, i]));
const COMPUESTAS = {
  // vecinas
  ale_con: $t('Amor'), con_mie: $t('Sumisión'), mie_sor: $t('Sobrecogimiento'), sor_tri: $t('Desaprobación'), tri_asc: $t('Remordimiento'), asc_ira: $t('Desprecio'), ira_exp: $t('Agresividad'), ale_exp: $t('Optimismo'),
  // con una en el medio
  ale_mie: $t('Culpa'), con_sor: $t('Curiosidad'), mie_tri: $t('Desesperación'), sor_asc: $t('Extrañamiento'), tri_ira: $t('Envidia'), asc_exp: $t('Cinismo'), ale_ira: $t('Orgullo'), con_exp: $t('Fatalismo'),
  // con dos en el medio
  ale_sor: $t('Deleite'), con_tri: $t('Sentimentalismo'), mie_asc: $t('Vergüenza'), sor_ira: $t('Indignación'), tri_exp: $t('Pesimismo'), ale_asc: $t('Morbosidad'), con_ira: $t('Dominación'), mie_exp: $t('Ansiedad'),
  // opuestas
  ale_tri: $t('Agridulce'), con_asc: $t('Ambivalencia'), mie_ira: $t('Parálisis'), sor_exp: $t('Desconcierto'),
};
export const partesEmo = (k) => (k ? k.split('_') : []);
export const primaria = (k) => PRIMARIAS[LUGAR[k]];
export const compuesta = (k) => partesEmo(k).length > 1;
/** Dos primarias, en el orden de la rueda. La misma dos veces es una sola. */
export const juntar = (a, b) => (!b || a === b ? a : [a, b].sort((x, y) => LUGAR[x] - LUGAR[y]).join('_'));
export const opuesta = (k) => PRIMARIAS[(LUGAR[k] + 4) % 8].k;
/** A cuántos pasos están en la rueda: de 1 (vecinas) a 4 (opuestas). */
export const distanciaEmo = (k) => { const [a, b] = partesEmo(k).map((x) => LUGAR[x]); if (b == null) return 0; const d = Math.abs(a - b); return Math.min(d, 8 - d); };
/** El nombre según el grado: en las primarias cambia (serenidad, alegría, éxtasis); en las compuestas, no. */
export function nombreEmo(k, g = null) {
  if (compuesta(k)) return COMPUESTAS[k] || '';
  const e = primaria(k); return e ? (g == null ? e.n : e.grados[Math.max(1, paso(g)) - 1]) : '';
}
/** Todos los valores que puede tener una marca, primarias primero. */
export const EMOCIONES = [...PRIMARIAS.map((e) => [e.k, e.n]), ...Object.entries(COMPUESTAS)];
/** Lo que da una primaria con cada una de las otras siete. */
export const conOtra = (k) => PRIMARIAS.filter((e) => e.k !== k).map((e) => ({ k: juntar(k, e.k), otra: e.k, n: COMPUESTAS[juntar(k, e.k)] }));
/** Sumar o sacar una primaria de una marca; con dos puestas, la nueva reemplaza a la última. '' si no queda nada. */
export function alternarEmo(era, k, ultima = null) {
  const ps = partesEmo(era); if (ps.includes(k)) return ps.filter((x) => x !== k).join('_');
  return ps.length < 2 ? juntar(k, ps[0]) : juntar(ps.find((x) => x !== (ps.includes(ultima) ? ultima : ps[1])), k);
}
