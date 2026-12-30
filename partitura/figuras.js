// Las figuras del margen derecho: qué dibujan los largos de los versos. Módulo puro (sin DOM).
// Una figura es la sucesión de pasos entre un verso y el siguiente: + más largo, = parejo, - más breve.
// Con n versos hay 3^(n-1): 3 de dos versos, 9 de tres, 27 de cuatro. Las de más versos son combinaciones.
import { $t } from './idioma.js';

export const FIGURAS = {
  '-': [$t('Techo'), $t('el de arriba sobresale')], '+': [$t('Piso'), $t('el de abajo sobresale')], '=': [$t('Bloque'), $t('parejos')],
  '++': [$t('Escalera que sube'), $t('cada verso más largo que el anterior')], '--': [$t('Escalera que baja'), $t('cada verso más breve que el anterior')], '==': [$t('Bloque'), $t('parejos')],
  '+-': [$t('Nariz'), $t('el del medio sobresale')], '-+': [$t('Boca'), $t('el del medio se retira')],
  '-=': [$t('Bandera'), $t('uno largo arriba y, debajo, el mástil')], '=+': [$t('Bota'), $t('la caña y, abajo, el pie')], '=-': [$t('Alero'), $t('dos largos que cubren a uno breve')], '+=': [$t('Escalón'), $t('uno breve y después dos largos')],
  '+++': [$t('Escalera que sube'), $t('cada verso más largo que el anterior')], '---': [$t('Escalera que baja'), $t('cada verso más breve que el anterior')], '===': [$t('Bloque'), $t('parejos')],
  '+-+': [$t('Cara'), $t('frente, nariz, boca y mentón')], '-+-': [$t('Peine'), $t('dos dientes con un hueco en el medio')],
  '++-': [$t('Ola'), $t('crece de a poco y cae de golpe')], '+--': [$t('Aleta'), $t('crece de golpe y baja de a poco')], '--+': [$t('Copa'), $t('se afina de a poco y se apoya en una base')], '-++': [$t('Cintura'), $t('se angosta de golpe y se abre de a poco')],
  '+=-': [$t('Panza'), $t('dos largos entre dos breves')], '-=+': [$t('Boca abierta'), $t('dos breves entre dos largos')],
  '+-=': [$t('Nariz alta'), $t('sobresale el segundo')], '=+-': [$t('Nariz baja'), $t('sobresale el tercero')], '-+=': [$t('Boca alta'), $t('se retira el segundo')], '=-+': [$t('Boca baja'), $t('se retira el tercero')],
  '-==': [$t('Bandera alta'), $t('uno largo arriba y un mástil de tres')], '==+': [$t('Bota alta'), $t('una caña de tres y, abajo, el pie')], '==-': [$t('Alero grueso'), $t('tres largos que cubren a uno breve')], '+==': [$t('Escalón largo'), $t('uno breve y después tres largos')],
  '=-=': [$t('Balcón'), $t('dos largos arriba, dos breves abajo')], '=+=': [$t('Tarima'), $t('dos breves arriba, dos largos abajo')],
  '++=': [$t('Escalera que sube, con descanso al final'), $t('sube dos veces y se queda')], '+=+': [$t('Escalera que sube, con descanso en el medio'), $t('sube, se queda y vuelve a subir')], '=++': [$t('Escalera que sube, con descanso al comienzo'), $t('espera y después sube dos veces')],
  '--=': [$t('Escalera que baja, con descanso al final'), $t('baja dos veces y se queda')], '-=-': [$t('Escalera que baja, con descanso en el medio'), $t('baja, se queda y vuelve a bajar')], '=--': [$t('Escalera que baja, con descanso al comienzo'), $t('espera y después baja dos veces')],
};
/** Un verso solo no dibuja un paso: se nombra por su largo dentro del poema. */
export const SOLOS = { breve: [$t('Punto'), $t('un verso breve')], mediano: [$t('Trazo'), $t('un verso de largo medio')], largo: [$t('Línea'), $t('un verso largo')] };
/** Cuánta diferencia hace falta para que dos versos dejen de ser parejos: parte del verso más largo del poema. */
export const PAREJOS = { fino: [$t('casi exactos'), 0.03], medio: [$t('parecidos'), 0.1], grueso: [$t('a grandes rasgos'), 0.2] };

/** De largos a pasos. ref: el verso más largo del poema. */
export function pasosDe(largos, tol = 0.1, ref = Math.max(1, ...largos)) {
  return largos.slice(1).map((x, i) => { const d = x - largos[i]; return Math.abs(d) <= tol * ref ? '=' : d > 0 ? '+' : '-'; }).join('');
}
const OTRO = { '+': '-', '-': '+', '=': '=' };
/** La contraria: donde una sale, la otra entra. */
export const contraria = (k) => [...k].map((c) => OTRO[c]).join('');
/** En espejo: la misma, leída desde el último verso hacia el primero. */
export const espejo = (k) => [...k].reverse().map((c) => OTRO[c]).join('');
/** Todas las de n versos, en el orden de la tabla. */
export const deTantos = (n) => Object.keys(FIGURAS).filter((k) => k.length === n - 1);

/** El menor número de figuras de hasta cuatro versos que cubre la sucesión. El verso de la juntura pertenece a las dos. */
export function partir(k) {
  const mejor = [[]];
  for (let i = 1; i <= k.length; i++) for (let n = Math.min(3, i); n; n--) { const q = mejor[i - n]; if (!mejor[i] || q.length + 1 < mejor[i].length) mejor[i] = [...q, { de: i - n, a: i, k: k.slice(i - n, i) }]; }
  return mejor[k.length];
}
/** Nombre, descripción y partes de cualquier sucesión de pasos. */
export function nombrar(k) {
  if (FIGURAS[k]) return { n: FIGURAS[k][0], d: FIGURAS[k][1], partes: [] };
  if (!k) return null;
  const sin = k.replaceAll('=', ''), partes = partir(k), con = k !== sin ? $t(', con descansos') : '';
  if (!sin) return { n: $t('Bloque'), d: $t('parejos'), partes: [] };
  if (/^\++$/.test(sin)) return { n: $t`Escalera que sube${con}`, d: $t('nunca retrocede'), partes: [] };
  if (/^-+$/.test(sin)) return { n: $t`Escalera que baja${con}`, d: $t('nunca vuelve a crecer'), partes: [] };
  if (/^\++-+$/.test(sin)) return { n: $t('Colina'), d: $t('crece hasta un verso y después decrece'), partes };
  if (/^-+\++$/.test(sin)) return { n: $t('Valle'), d: $t('decrece hasta un verso y después crece'), partes };
  if (k === sin && !/\+\+|--/.test(k)) return { n: $t('Serrucho'), d: $t('largo y breve se turnan'), partes };
  return { n: partes.map((p, i) => (i ? FIGURAS[p.k][0].toLowerCase() : FIGURAS[p.k][0])).join(' + '), d: $t('una combinación'), partes };
}
/** Cómo termina respecto del comienzo; solo dice algo si la figura va y vuelve. */
export function vuelta(largos, tol = 0.1, ref = Math.max(1, ...largos)) {
  const k = pasosDe(largos, tol, ref); if (!/\+/.test(k) || !/-/.test(k)) return '';
  const p = pasosDe([largos[0], largos.at(-1)], tol, ref);
  return { '=': 'termina con el mismo largo con que empezó', '+': 'termina más largo que como empezó', '-': 'termina más breve que como empezó' }[p];
}
/** Todos los lugares donde aparece una figura en versos seguidos. → [[índice]] */
export function lugares(largos, k, tol = 0.1) {
  const ref = Math.max(1, ...largos), n = k.length + 1, out = [];
  for (let i = 0; i + n <= largos.length; i++) if (pasosDe(largos.slice(i, i + n), tol, ref) === k) out.push(largos.slice(i, i + n).map((_, j) => i + j));
  return out;
}
/** Largos de muestra (0 a 1) para dibujar una figura a partir de sus pasos. */
export function muestraDe(k) {
  let x = 0; const v = [0, ...[...k].map((c) => (x += c === '+' ? 1 : c === '-' ? -1 : 0))], a = Math.min(...v), b = Math.max(...v);
  return v.map((q) => (a === b ? 0.75 : 0.38 + (0.62 * (q - a)) / (b - a)));
}
/** El contorno de unos versos apilados. filas: [[izquierda, derecha]]; alto: de cada fila. → trazo cerrado */
export function contorno(filas, alto, y0 = 0) {
  const der = filas.map(([, b], i) => $t`${i ? 'L' : 'M'}${b.toFixed(1)} ${y0 + i * alto}V${y0 + (i + 1) * alto}`), izq = filas.map(([a], i) => [a, i]).reverse().map(([a, i]) => `L${a.toFixed(1)} ${y0 + (i + 1) * alto}V${y0 + i * alto}`);
  return $t`${der.join('')}${izq.join('')}Z`;
}
/** Solo el margen derecho: una línea abierta, de arriba hacia abajo. */
export const margen = (filas, alto, y0 = 0) => filas.map(([, b], i) => $t`${i ? 'L' : 'M'}${b.toFixed(1)} ${y0 + i * alto}V${y0 + (i + 1) * alto}`).join('');
