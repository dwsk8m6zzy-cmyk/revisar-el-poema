// El poema entero de un vistazo: cada carril, un renglón; cada marca, un trazo en su lugar. Módulo puro (sin DOM).

/** Cuántos renglones entran y de qué alto. Si no entran todos, se reúnen por capa; los de solos conservan el suyo. */
export function reparto(carriles, alto, { minimo = 2, maximo = 7, solos = [] } = {}) {
  const n = carriles.length; if (!n) return { filas: [], alto: 0 };
  if (n * minimo <= alto) return { filas: carriles.map((c) => ({ ...c, juntos: [c] })), alto: Math.min(maximo, alto / n) };
  const por = new Map(); for (const c of carriles) { if (solos.includes(c.k)) { por.set(c.k, [c]); continue; } if (!por.has(c.capa)) por.set(c.capa, []); por.get(c.capa).push(c); }
  const filas = [...por].map(([capa, juntos]) => ({ k: juntos.length > 1 ? capa : juntos[0].k, n: capa, capa: juntos[0].capa, tono: juntos[0].tono, juntos })); return { filas, alto: Math.min(2 * maximo, alto / filas.length) };
}

/**
 * Los trazos de un renglón, en proporción del ancho del poema (0 a 1). Una marca: { x0, x1, v, c }, con v de 0 a 1 (cuánto vale) y c, su color.
 * Un renglón que reúne varios carriles muestra, verso por verso, cuántos de ellos tienen algo ahí.
 */
export function trazos(fila, versos, ancho) {
  if (fila.juntos.length === 1) return fila.juntos[0].marcas.map((m) => ({ x0: m.x0 / ancho, x1: m.x1 / ancho, v: m.v ?? 1, c: m.c }));
  return versos.flatMap((f) => { const k = fila.juntos.filter((c) => c.marcas.some((m) => m.x1 > f.x0 && m.x0 < f.x1)).length; return k ? [{ x0: f.x0 / ancho, x1: f.x1 / ancho, v: k / fila.juntos.length, c: fila.tono || null }] : []; });
}

/** El verso que está en x (0 a 1), o el más cercano. */
export function versoEn(x, versos, ancho) { let m = -1, d = Infinity; versos.forEach((f, i) => { const a = f.x0 / ancho, b = f.x1 / ancho, e = x < a ? a - x : x > b ? x - b : 0; if (e < d) { d = e; m = i; } }); return m; }

/** Qué parte del poema se ve: { a, b }, de 0 a 1. */
export const ventana = (desde, ve, ancho) => ({ a: Math.max(0, Math.min(1, desde / ancho)), b: Math.max(0, Math.min(1, (desde + ve) / ancho)) });

/** Dónde se juntan las marcas y dónde no hay ninguna: por verso, cuántos carriles tienen algo. */
export const cuantosPorVerso = (carriles, versos) => versos.map((f) => carriles.filter((c) => c.marcas.some((m) => m.x1 > f.x0 && m.x0 < f.x1)).length);
