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

// Signo de anidación: { a, b, kind: 'corchete'|'parentesis'|'llave', side: 'izq'|'der', h0, h1, color }
// A la derecha la espina se mide desde el final del verso más largo del tramo.

/**
 * Disposición en el margen. Devuelve, para cada signo, la distancia de su
 * espina al texto (más hondo = más cerca) y cuánto se escalona cada punta
 * cuando otro signo termina en el mismo verso, para que no se superpongan.
 * step: separación entre niveles; gutter: espacio para el número del verso.
 */
export function layout(list, opts = {}) {
  // cada margen se ordena por separado: izquierda y derecha no se mezclan
  const sides = { izq: [], der: [] };
  list.forEach((x, i) => sides[x.side === 'der' ? 'der' : 'izq'].push(i));
  if (!sides.der.length) return layoutSide(list, opts);
  const L = layoutSide(sides.izq.map((i) => list[i]), opts);
  const R = layoutSide(sides.der.map((i) => list[i]), { ...opts, gutter: opts.gutterRight ?? 12 });
  const items = [];
  sides.izq.forEach((i, k) => { items[i] = L.items[k]; });
  sides.der.forEach((i, k) => { items[i] = R.items[k]; });
  return { items, width: L.width, widthRight: R.width };
}

function layoutSide(list, { step = 14, gutter = 34 } = {}) {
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

/** Forma del Registro: [v_i … v_j]^n, con los signos de las puntas si los hay. */
export function formal(x, n) {
  const k = x.kind || 'corchete';
  const s0 = SIGN[x.h0] || '', s1 = SIGN[x.h1] || '';
  const body = `${s0 ? s0 + ' ' : ''}v${x.a} … v${x.b}${s1 ? ' ' + s1 : ''}`;
  // a la izquierda abre «[», a la derecha cierra «]»
  return x.side === 'der' ? `${body}${CLOSE[k]}^${n}` : `${OPEN[k]}${body}${CLOSE[k]}^${n}`;
}
