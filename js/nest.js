// Corchetes de anidación en el margen: como las suposiciones anidadas de una
// deducción. Cada corchete abarca versos [a, b] (números de verso, a ≤ b).
// La familia tiene que ser laminar: dos corchetes son disjuntos o uno contiene
// al otro. El nivel de un corchete es cuántos lo contienen (0 = el de afuera).

export const crosses = (x, y) => (x.a < y.a && y.a <= x.b && x.b < y.b) || (y.a < x.a && x.a <= y.b && y.b < x.b);
const contains = (x, y) => x.a <= y.a && y.b <= x.b && (x.a !== y.a || x.b !== y.b);

/** Nivel de cada corchete y profundidad total. */
export function levels(list) {
  const lv = list.map((x) => list.filter((y) => y !== x && contains(y, x)).length);
  return { levels: lv, depth: lv.length ? Math.max(...lv) + 1 : 0 };
}

/**
 * Ajusta un corchete nuevo para que no cruce a los existentes: mueve el extremo
 * que cruza al verso más cercano que respete el anidamiento. Devuelve null si no hay forma.
 */
export function fit(list, nb) {
  let c = { a: Math.min(nb.a, nb.b), b: Math.max(nb.a, nb.b) };
  for (let i = 0; i < list.length + 1; i++) {
    const bad = list.find((x) => crosses(x, c));
    if (!bad) return c;
    // dos opciones: encerrar al otro entero, o quedarse fuera de él
    const grow = { a: Math.min(c.a, bad.a), b: Math.max(c.b, bad.b) };
    const shrink = c.a < bad.a ? { a: c.a, b: bad.a - 1 } : { a: bad.b + 1, b: c.b };
    const cost = (k) => Math.abs(k.a - c.a) + Math.abs(k.b - c.b);
    const ok = (k) => k.a <= k.b;
    c = ok(shrink) && cost(shrink) < cost(grow) ? shrink : grow;
  }
  return list.some((x) => crosses(x, c)) ? null : c;
}

// Signo de anidación: { a, b, kind: 'corchete'|'parentesis'|'llave', h0, h1, color, tema, relevancia }.
// Va siempre a la izquierda de los versos. El rótulo (tema y relevancia) encabeza
// la punta de arriba y no ocupa el lugar de los signos de las puntas.

/**
 * Disposición en el margen. Devuelve, para cada signo, la distancia de su
 * espina al texto (más hondo = más cerca) y cuánto se escalona cada punta
 * cuando otro signo termina en el mismo verso, para que no se superpongan.
 * step: separación entre niveles; gutter: espacio para el número del verso.
 */
export function layout(list, { step = 14, gutter = 34 } = {}) {
  const { levels: lv, depth } = levels(list);
  const out = list.map((x, i) => ({ ...x, level: lv[i], spine: gutter + (depth - lv[i]) * step, shift0: 0, shift1: 0 }));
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
const SIGN = { ninguno: '', barra: '|', 'doble-barra': '‖', vertice: '>', 'doble-vertice': '»', media: '⇀', 'dos-copetes': '⇉',
  sube: '↑', baja: '↓', positivo: '⊕', negativo: '⊖', abstracto: '○', saturacion: '⊙', concreto: '●' };

// Rótulo del signo de anidación: una letra de tema (A–Z) y una relevancia.
// «Fuera de tema» no lleva letra.
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
// Un subtema lleva la letra de su tema y un número: A1, A2; dentro de A1, A1.1.
const THEME = /^[A-Z](\d+(\.\d+)*)?$/;
export const RELEVANCE = { alta: '▲', baja: '▼', fuera: '···' };

/** Normaliza el rótulo: letra válida o nada; relevancia válida o nada; fuera de tema sin letra. */
export function label(x = {}) {
  const r = RELEVANCE[x.relevancia] ? x.relevancia : '';
  const t = r === 'fuera' ? '' : THEME.test(x.tema || '') ? x.tema : '';
  return { tema: t, relevancia: r };
}

/** Texto del rótulo: «A», «A▲», «▼», «···». */
export const labelText = (x) => { const l = label(x); return l.tema + (RELEVANCE[l.relevancia] || ''); };

/** Forma del Registro: A▲[v_i … v_j]^n, con el rótulo y los signos de las puntas si los hay. */
export function formal(x, n) {
  const k = x.kind || 'corchete';
  const s0 = SIGN[x.h0] || '', s1 = SIGN[x.h1] || '';
  return `${labelText(x)}${OPEN[k]}${s0 ? s0 + ' ' : ''}v${x.a} … v${x.b}${s1 ? ' ' + s1 : ''}${CLOSE[k]}^${n}`;
}

/**
 * Rótulo que se propone para un tema nuevo que abarca nb = {a, b}.
 * Afuera de todo tema: la primera letra sin usar (A, B…). Adentro de un tema:
 * un subtema numerado del tema más cercano que lo contiene (A1, A2; en A1, A1.1).
 */
export function nextLetter(list, nb) {
  const used = new Set(list.map((x) => label(x).tema).filter(Boolean));
  const host = nb && list
    .filter((x) => label(x).tema && Math.min(x.a, x.b) <= Math.min(nb.a, nb.b) && Math.max(nb.a, nb.b) <= Math.max(x.a, x.b))
    .sort((p, q) => (Math.abs(p.b - p.a)) - (Math.abs(q.b - q.a)))[0];
  if (host) {
    const t = label(host).tema;
    const sep = /\d/.test(t) ? '.' : '';
    for (let n = 1; ; n++) if (!used.has(t + sep + n)) return t + sep + n;
  }
  return LETTERS.find((c) => !used.has(c)) || 'A';
}

/**
 * Forma temática del poema: los temas en orden de aparición, con los subtemas
 * entre paréntesis. Una letra repetida es un tema que vuelve.
 * Ej.: A(B C) A  →  el tema A, con B y C adentro, y A que regresa.
 */
export function themeForm(list) {
  const th = list.filter((x) => label(x).tema).map((x) => ({ a: Math.min(x.a, x.b), b: Math.max(x.a, x.b), t: label(x).tema }));
  th.sort((p, q) => p.a - q.a || q.b - p.b);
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
