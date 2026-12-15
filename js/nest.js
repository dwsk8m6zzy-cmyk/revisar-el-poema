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

/** Forma del Registro: [v_i … v_j]^n */
export const formal = (x, n) => `[v${x.a} … v${x.b}]^${n}`;
