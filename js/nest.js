import { normEnd, themeOf, endText } from './heads.js';

// Corchetes de anidación en el margen: como las suposiciones anidadas de una
// deducción. Cada corchete abarca versos [a, b] (números de verso, a ≤ b).
// La familia tiene que ser laminar: dos corchetes son disjuntos o uno contiene
// al otro. El nivel de un corchete es cuántos lo contienen (0 = el de afuera).

export const crosses = (x, y) => (x.a < y.a && y.a <= x.b && x.b < y.b) || (y.a < x.a && x.a <= y.b && y.b < x.b);
const contains = (x, y) => x.a <= y.a && y.b <= x.b && (x.a !== y.a || x.b !== y.b);
// dos signos del mismo tramo: el que se puso después queda adentro
const holds = (list, i, j) => contains(list[i], list[j]) || (list[i].a === list[j].a && list[i].b === list[j].b && i < j);

/**
 * Nivel de cada corchete y profundidad total. Lo sistemático es una familia
 * laminar; pero si la persona deja dos corchetes cruzados, se respeta: cada uno
 * queda en su propia columna para que se vean los dos, y se marca el cruce.
 */
export function levels(list) {
  const lv = list.map((x, j) => list.filter((y, i) => i !== j && holds(list, i, j)).length);
  const pairs = [];
  list.forEach((x, i) => list.forEach((y, j) => { if (i < j && crosses(x, y)) pairs.push([i, j]); }));
  for (let guard = 0; guard < list.length * list.length + 1; guard++) {
    let changed = false;
    for (const [i, j] of pairs) {
      if (lv[i] === lv[j]) { const k = list[i].a <= list[j].a ? j : i; lv[k]++; changed = true; }
    }
    list.forEach((x, i) => list.forEach((y, j) => {
      if (i !== j && holds(list, i, j) && lv[j] <= lv[i]) { lv[j] = lv[i] + 1; changed = true; }
    }));
    if (!changed) break;
  }
  const cruce = list.map((_, i) => pairs.some((p) => p.includes(i)));
  return { levels: lv, depth: lv.length ? Math.max(...lv) + 1 : 0, cruce };
}

/**
 * Propone un ajuste para que un corchete nuevo no cruce a los existentes: mueve
 * el extremo que cruza al verso más cercano que respete el anidamiento.
 * Es una propuesta: la persona puede dejarlo cruzado. Devuelve null si no hay forma.
 */
export function fit(list, nb) {
  let c = { a: Math.min(nb.a, nb.b), b: Math.max(nb.a, nb.b) };
  for (let i = 0; i < list.length + 1; i++) {
    const bad = list.find((x) => crosses(x, c));
    if (!bad) return c;
    // opciones: quedarse fuera del otro (antes o después), encerrarlo entero o quedarse dentro
    const opts = [
      { a: c.a, b: bad.a - 1 },
      { a: bad.b + 1, b: c.b },
      { a: Math.min(c.a, bad.a), b: Math.max(c.b, bad.b) },
      { a: Math.max(c.a, bad.a), b: Math.min(c.b, bad.b) },
    ].filter((k) => k.a <= k.b);
    const cost = (k) => Math.abs(k.a - Math.min(nb.a, nb.b)) + Math.abs(k.b - Math.max(nb.a, nb.b));
    // a igual costo, gana la primera opción de la lista
    c = opts.reduce((best, k) => (cost(k) < cost(best) ? k : best));
  }
  return list.some((x) => crosses(x, c)) ? null : c;
}

// Signo de anidación: { a, b, kind: 'corchete'|'parentesis'|'llave', h0, h1, color }.
// Va siempre a la izquierda de los versos. Cada punta lleva una lista de signos
// (ver heads.js): también el tema y la relevancia.

/**
 * Disposición en el margen. Devuelve, para cada signo, la distancia de su
 * espina al texto (más hondo = más cerca) y cuánto se escalona cada punta
 * cuando otro signo termina en el mismo verso, para que no se superpongan.
 * step: separación entre niveles; gutter: espacio para el número del verso.
 */
export function layout(list, { step = 14, gutter = 34 } = {}) {
  const { levels: lv, depth, cruce } = levels(list);
  const out = list.map((x, i) => ({ ...x, level: lv[i], cruce: cruce[i], spine: gutter + (depth - lv[i]) * step, shift0: 0, shift1: 0 }));
  // puntas en el mismo verso: la del signo de afuera se corre medio renglón hacia afuera del tramo
  const byVerse = new Map();
  out.forEach((x, i) => {
    for (const [v, end] of [[x.a, 0], [x.b, 1]]) {
      if (!byVerse.has(v)) byVerse.set(v, []);
      byVerse.get(v).push({ i, end, level: x.level });
    }
  });
  for (const ends of byVerse.values()) {
    if (ends.length < 2) continue;
    ends.sort((p, q) => q.level - p.level); // el más hondo queda en el verso
    ends.forEach((e, k) => { out[e.i][e.end ? 'shift1' : 'shift0'] = k; });
  }
  return { items: out, width: gutter + depth * step + step };
}

const OPEN = { corchete: '[', parentesis: '(', llave: '{' };
const CLOSE = { corchete: ']', parentesis: ')', llave: '}' };
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Temas de la anidación. Cada signo tiene, en sus puntas, un tema escrito
 * (A, «la casa», ···) o un tema automático. El automático se calcula por la
 * posición, nunca se guarda escrito:
 *   - afuera de todo tema: la primera letra sin usar (A, B…), o 1, 2… con números;
 *   - adentro de un tema: el tema de afuera más un número: A.1, A.2; adentro de A.1, A.1.1.
 * Si se cambia la letra del de afuera, los de adentro se renombran solos.
 * list: [{ a, b, h0, h1 }]. Devuelve, para cada signo, su rótulo ('' si no tiene tema).
 */
export function resolveThemes(list) {
  const n = list.length;
  const own = list.map((x) => themeOf(x.h0) || themeOf(x.h1) || themeOf(x.hm));
  const order = list.map((_, i) => i).sort((i, j) => list[i].a - list[j].a || list[j].b - list[i].b || i - j);
  const parent = list.map((x, j) => {
    let best = -1;
    for (const i of order) {
      if (i === j) continue;
      const y = list[i];
      const inside = (y.a <= x.a && x.b <= y.b) && (y.a !== x.a || y.b !== x.b || i < j);
      if (inside && (best < 0 || (list[best].b - list[best].a) >= (y.b - y.a))) best = i;
    }
    return best;
  });
  const label = new Array(n).fill('');
  const used = new Set(own.filter((t) => t && t.tema !== 'auto').map((t) => t.tema));
  const kids = new Map(); // tema de afuera → cuántos subtemas automáticos lleva
  let topNum = 0;
  for (const i of order) {
    const t = own[i];
    if (!t) continue;
    if (t.tema !== 'auto') { label[i] = t.tema; continue; }
    let p = parent[i];
    while (p >= 0 && !label[p]) p = parent[p];
    if (p >= 0) {
      const k = (kids.get(p) || 0) + 1;
      kids.set(p, k);
      label[i] = label[p] + '.' + k;
    } else if (t.estilo === 'numero') {
      do topNum++; while (used.has(String(topNum)));
      label[i] = String(topNum);
      used.add(label[i]);
    } else {
      label[i] = LETTERS.find((c) => !used.has(c)) || 'A';
      used.add(label[i]);
    }
  }
  return label;
}

/** Forma del Registro: [↑ A v_i … «eje» … v_j ↓ B]^n, con todos los signos de cada punta y la leyenda del medio. */
export function formal(x, n, auto = '') {
  const k = x.kind || 'corchete';
  // el tema del tramo va en subíndice junto al corchete, como la categoría en un corchete rotulado: [_A …].
  // Se toma del inicio; si el inicio no tiene, del final o del medio. Con tema al inicio y al final, el del
  // final queda escrito en su punta: es la transición A → B.
  const from = themeOf(x.h0) ? 'h0' : themeOf(x.h1) ? 'h1' : themeOf(x.hm) ? 'hm' : null;
  const th = from && themeOf(x[from]);
  const sub = th ? (th.tema === 'auto' ? auto : th.tema) : '';
  const end = (e) => endText(normEnd(x[e]).filter((i) => !(e === from && i.tema)), auto);
  const s0 = end('h0'), s1 = end('h1'), sm = end('hm');
  return `${OPEN[k]}${sub ? '_{' + sub + '} ' : ''}${s0 ? s0 + ' ' : ''}v${x.a} … ${sm ? sm + ' … ' : ''}v${x.b}${s1 ? ' ' + s1 : ''}${CLOSE[k]}^${n}`;
}

/**
 * Forma temática del poema: los temas en orden de aparición, con los subtemas
 * entre paréntesis. Un tema que se repite es un tema que vuelve.
 * Ej.: A(A.1 A.2) B A. Un tramo que pasa de un tema a otro se escribe A→B.
 * list: [{ a, b, h0, h1 }]; labels: lo que devuelve resolveThemes.
 */
export function themeForm(list, labels = resolveThemes(list)) {
  const th = list.map((x, i) => {
    const t1 = themeOf(x.h1);
    const end = t1 && themeOf(x.h0) ? (t1.tema === 'auto' ? labels[i] : t1.tema) : '';
    return { a: Math.min(x.a, x.b), b: Math.max(x.a, x.b), t: labels[i] + (end && end !== labels[i] ? '→' + end : ''), i };
  }).filter((x) => labels[x.i]);
  th.sort((p, q) => p.a - q.a || q.b - p.b || p.i - q.i);
  const walk = (items) => {
    const out = [];
    let i = 0;
    while (i < items.length) {
      const x = items[i];
      const inner = [];
      let j = i + 1;
      while (j < items.length && items[j].a <= x.b) inner.push(items[j++]);
      out.push(x.t + (inner.length ? '(' + walk(inner) + ')' : ''));
      i = j;
    }
    return out.join(' ');
  };
  return walk(th);
}

/**
 * Conexión por la derecha entre dos palabras: una curva suave que sale del
 * final de una palabra, se abre hacia el margen derecho y vuelve a la otra.
 * p0, p1: {x, y} (puntos a la derecha de cada palabra); edge: x del margen
 * por donde pasa (a la derecha del verso más largo del tramo); level: para
 * que conexiones que se envuelven no se toquen.
 * Devuelve el camino SVG (dos curvas cúbicas).
 */
export function rightArc(p0, p1, edge, { level = 0, step = 12, bulge = 18 } = {}) {
  const x = Math.max(edge, p0.x, p1.x) + bulge + level * step;
  const my = (p0.y + p1.y) / 2;
  const r = (v) => Math.round(v * 10) / 10;
  return `M${r(p0.x)} ${r(p0.y)} C${r(x)} ${r(p0.y)} ${r(x)} ${r(my)} ${r(x)} ${r(my)} C${r(x)} ${r(my)} ${r(x)} ${r(p1.y)} ${r(p1.x)} ${r(p1.y)}`;
}
