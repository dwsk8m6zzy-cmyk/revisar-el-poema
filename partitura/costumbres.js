// Tus costumbres como poeta: todos los poemas guardados, leídos juntos. Qué hacés casi siempre, qué no probaste y cómo terminás. Módulo puro (sin DOM).
// Una costumbre no es un defecto: se dice para poder elegirla.
import { $t } from './idioma.js';
import { final } from './forma.js';
import { conPeso } from './unidades.js';
import { DE_FLECHA, DE_FUNCION, FAM_OPE, OPERACION } from './operaciones.js';
import { FUNCION } from './funciones.js';

/** Las operaciones de un poema, contadas una vez por lugar: las marcadas y las que dicen Función y las flechas. → Map k → cuántas */
export function opesDe(c) {
  const n = new Map(), ya = new Set(), pon = (k, ws) => { const u = `${k}/${ws.join()}`; if (!OPERACION[k] || !ws.length || ya.has(u)) return; ya.add(u); n.set(k, (n.get(k) || 0) + 1); };
  for (const q of c.usos || []) pon(q.k, q.ws); for (const f of c.versos) for (const z of f.funs || []) pon(DE_FUNCION[z], f.ws.map((w) => w.id)); for (const r of c.laz || []) if (DE_FLECHA[r.c]) { pon(DE_FLECHA[r.c][0], r.As || []); pon(DE_FLECHA[r.c][1], r.Bs || []); }
  return n;
}
/** Formas de ser, estar y haber: vuelven siempre y no dicen nada de quien escribe. */
const SUELTAS = /^(hab[ií]\p{L}*|haya\p{L}*|hub\p{L}+|est[aáeéuo]\p{L}{0,7}|er[ao]\p{L}*|éramos|fue\p{L}*|fuimos|sido|sean?|siendo|somos|were|been|have|having|does)$/u;
const llana = (t) => t.toLowerCase().replace(/[^\p{L}]/gu, '');
/** Lo que hace falta de un poema para compararlo con los demás. */
export function resumen(id, nombre, c, mio = true) {
  const n = c.versos.length, punta = (i) => { const f = c.versos[i]; return f && { ten: f.ten ?? null, funs: f.funs || [], cae: final(f.v) === (c.doc.lengua === 'en' ? 'agudo' : 'llano') ? '' : final(f.v) }; }, palabras = new Map();
  for (const f of c.versos) { const pesan = new Set(conPeso(f.ws.map((w) => w.id), [f], c.doc.lengua)); for (const w of f.ws) { const t = llana(w.t); if (t.length > 3 && !SUELTAS.test(t) && pesan.has(w.id)) palabras.set(t, w.t.toLowerCase()); } }
  return { id, nombre, mio, n, medidas: c.versos.map((f) => f.v.medida), rima: c.rimas.filter((r) => r.grupo != null).length / Math.max(1, n), opes: opesDe(c), ini: punta(0), fin: punta(n - 1), marcas: c.versos.filter((f) => f.ten).length, palabras };
}
/** El valor que más se repite: { v, n, de }, o null si no hay al menos dos datos. */
const moda = (xs) => { const con = xs.filter((x) => x != null && x !== ''), m = new Map(); for (const x of con) m.set(x, (m.get(x) || 0) + 1); const [v, n] = [...m].sort((a, b) => b[1] - a[1])[0] || []; return con.length < 2 ? null : { v, n, de: con.length }; };
/** Es costumbre si pasa al menos dos veces, y en más de la mitad. */
const firme = (q) => !!q && q.n >= 2 && q.n / q.de > 0.5;

/**
 * Lo que aparece al mirarlos juntos. rs: resúmenes. Devuelve { n, fams, siempre, nunca, ajenas, finales, principios, medida, largos, rima, palabras }.
 * fams: [{ f, en, veces }] en cuántos poemas está cada familia; siempre: operaciones que están en más de la mitad; nunca: familias que no están en ninguno;
 * ajenas: operaciones que aparecen en lo que lee y nunca en lo suyo.
 */
export function costumbres(rs) {
  const mios = rs.filter((r) => r.mio && r.n), leidos = rs.filter((r) => !r.mio && r.n), marcados = mios.filter((r) => r.opes.size), todas = new Map(); for (const r of marcados) for (const [k, n] of r.opes) { const q = todas.get(k) || { k, en: 0, veces: 0 }; q.en++; q.veces += n; todas.set(k, q); }
  const fams = FAM_OPE.map((f) => ({ f, en: marcados.filter((r) => [...r.opes.keys()].some((k) => OPERACION[k].fam === f.k)).length, veces: [...todas.values()].filter((q) => OPERACION[q.k].fam === f.k).reduce((s, q) => s + q.veces, 0) }));
  const punta = (cual) => { const tension = moda(mios.map((r) => r[cual].ten)), funcion = moda(mios.map((r) => FUNCION[r[cual].funs[0]]?.es)), cae = moda(mios.map((r) => r[cual].cae || '·')); return { tension: firme(tension) ? tension : null, funcion: firme(funcion) ? funcion : null, cae: firme(cae) && cae.v !== '·' ? cae : null, // la caída corriente de cada lengua no es una costumbre
       hay: !!(tension || funcion) }; };
  const ms = mios.flatMap((r) => r.medidas), medida = moda(ms), ps = new Map(); for (const r of mios) for (const [t, w] of r.palabras) { const k = ps.has(`${t}s`) ? `${t}s` : ps.has(t.replace(/s$/, '')) ? t.replace(/s$/, '') : t, q = ps.get(k) || { t: w, en: 0 }; q.en++; if (w.length < q.t.length) q.t = w; ps.set(k, q); }
  const suyas = new Map(); for (const r of leidos) for (const k of r.opes.keys()) if (!todas.has(k)) suyas.set(k, (suyas.get(k) || 0) + 1);
  return {
    n: mios.length, marcados: marcados.length, leidos: leidos.length, fams, siempre: marcados.length < 2 ? [] : [...todas.values()].filter((q) => q.en >= 2 && q.en / marcados.length > 0.5).sort((a, b) => b.en - a.en || b.veces - a.veces).slice(0, 6),
    nunca: marcados.length ? fams.filter((q) => !q.en).map((q) => q.f) : [], ajenas: [...suyas].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k), finales: punta('fin'), principios: punta('ini'),
    medida: medida && medida.n / medida.de >= 0.2 ? medida : null, largos: mios.length ? [Math.min(...mios.map((r) => r.n)), Math.max(...mios.map((r) => r.n))] : null, rima: mios.filter((r) => r.rima >= 0.5).length, palabras: [...ps.values()].filter((q) => q.en >= 2).sort((a, b) => b.en - a.en || b.t.length - a.t.length).slice(0, 8),
  };
}
/** Una operación para probar: de una familia que nunca usó o, si las usó todas, de la que menos. */
export function paraProbar(h) { const f = h.nunca[0] || [...h.fams].sort((a, b) => a.veces - b.veces)[0]?.f; return f ? f.gs[0].ks[0] : null; }
export const COMO_TERMINA = { sube: $t('con la tensión subiendo: quedan abiertos'), igual: $t('con la tensión sostenida: no se resuelven del todo'), baja: $t('con la tensión que baja: se cierran') };
export const COMO_CAE = { agudo: $t('en golpe, con el acento en la última sílaba'), llano: $t('con una sílaba suave después del acento'), 'esdrújulo': $t('en palabra esdrújula, con dos sílabas suaves después del acento') };
