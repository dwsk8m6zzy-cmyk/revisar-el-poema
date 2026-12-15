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
const SIGN = { ninguno: '', barra: '|', 'doble-barra': '‖', vertice: '>', 'doble-vertice': '»', media: '⇀', 'dos-copetes': '⇉',
  sube: '↑', baja: '↓', positivo: '⊕', negativo: '⊖', abstracto: '○', saturacion: '⊙', concreto: '●' };

// Rótulo del signo de anidación: un tema y una relevancia.
// Tema: lo sistemático es una letra (A) o un subtema (A1, A1.1), que el sistema
// propone y ordena; pero vale cualquier texto que la persona escriba.
// Relevancia: alta ▲, baja ▼, alta y después baja ▲▼, baja y después alta ▼▲,
// fuera de tema ···, o un texto libre ({ texto }).
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const THEME = /^[A-Z](\d+(\.\d+)*)?$/;
export const isSystemTheme = (t) => THEME.test(t || '');
export const RELEVANCE = { alta: '▲', baja: '▼', 'alta-baja': '▲▼', 'baja-alta': '▼▲', fuera: '···' };

/** Normaliza el rótulo. Nada se descarta por no estar en el sistema: solo se recorta. */
export function label(x = {}) {
  const txt = (v) => (typeof v === 'string' ? v.trim().slice(0, 24) : '');
  const rv = x.relevancia;
  const free = typeof rv === 'object' && rv ? txt(rv.texto) : txt(rv);
  const r = RELEVANCE[rv] ? rv : free ? { texto: free } : '';
  return { tema: txt(x.tema), relevancia: r };
}
const relText = (r) => (typeof r === 'object' ? r.texto : RELEVANCE[r] || '');

/** Texto del rótulo: «A», «A▲», «▼», «···». */
export const labelText = (x) => { const l = label(x); return l.tema + (l.tema && typeof l.relevancia === 'object' ? ' ' : '') + relText(l.relevancia); };

// Signo libre: el texto tal cual; un signo dibujado, como ✎.
export const signText = (h) => (h && typeof h === 'object' ? (h.texto ? '«' + h.texto + '»' : h.trazo ? '✎' + (h.nombre ? '«' + h.nombre + '»' : '') : '') : SIGN[h] || '');

/** Forma del Registro: A▲[v_i … v_j]^n, con el rótulo y los signos de las puntas si los hay. */
export function formal(x, n) {
  const k = x.kind || 'corchete';
  const s0 = signText(x.h0), s1 = signText(x.h1);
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
    .filter((x) => isSystemTheme(label(x).tema) && Math.min(x.a, x.b) <= Math.min(nb.a, nb.b) && Math.max(nb.a, nb.b) <= Math.max(x.a, x.b))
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
