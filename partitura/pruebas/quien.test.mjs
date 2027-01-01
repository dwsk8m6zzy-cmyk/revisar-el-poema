import { test } from 'node:test'; import assert from 'node:assert/strict';
import { MARGEN, cuantaQueda, cuantoPide, hilos, lector, mirar } from '../quien.js';
import { completar } from '../capas.js'; import { OPERACION } from '../operaciones.js'; import { ecos, frases, palabras, rimas, verso } from '../motor.js';

let n = 0;
/** Un poema de prueba; '' separa estrofas. laz: [clase, verso a, verso b o null, { como, que, sabe }]; imp: { verso: grado }. */
function P(ts, { laz = [], imp = {} } = {}) {
  let e = 0; const versos = []; for (const t of ts) { if (!t) { e++; continue; } const ws = palabras(t).map((w) => ({ ...w, id: `w${n++}` })); versos.push({ l: `l${versos.length}`, ws, v: verso(ws), estrofa: e, ten: null }); }
  const vs = versos.map((f) => f.v), una = (i) => versos[i].ws.at(-1).id, doc = completar({ lineas: [] }); for (const [i, g] of Object.entries(imp)) doc.imp[una(+i)] = g;
  return { doc, versos, usos: [], laz: laz.map(([c, a, b, mas], i) => ({ id: `z${i}`, c, a: una(a), b: b == null ? una(a) : una(b), ...mas })), rel: [], ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) };
}
const LLENO = 'La lluvia, la llave, el perro, la puerta, la harina, el reloj', LLANO = 'Una silla.';

test('la atención baja con versos cargados, y vuelve con los llanos y los blancos', () => {
  const da = (ts) => lector(P(ts)).map((x) => x.da), a = da([LLENO, LLENO, LLENO, LLENO]), b = da([LLANO, LLANO, LLANO, LLANO]), c = da([LLENO, LLENO, LLENO, '', LLENO]);
  for (let i = 1; i < 4; i++) { assert.ok(a[i] < a[i - 1]); assert.ok(b[i] >= b[i - 1]); } assert.ok(c[3] > a[3]); for (const x of [...a, ...b, ...c]) assert.ok(x >= 0 && x <= 1);
});
test('cada verso dice cuánto pide: por lo que trae, por lo que pesa y por lo que queda abierto', () => {
  const [x, y] = lector(P([LLANO, LLENO])); assert.ok(y.pide > x.pide); assert.ok(lector(P([LLANO, LLANO], { imp: { 1: 9 } }))[1].pide > lector(P([LLANO, LLANO]))[1].pide); assert.ok(lector(P([LLANO, LLANO, LLANO], { laz: [['pos', 0, 2]] }))[1].pide > lector(P([LLANO, LLANO, LLANO]))[1].pide);
});
test('lo que pesa llega si queda atención; si no hay nada marcado, no se opina', () => {
  assert.equal(lector(P([LLANO, LLANO], { imp: { 1: 9 } }))[1].llega, true); assert.equal(lector(P([LLANO, LLANO]))[1].llega, null); const xs = lector(P([LLENO, LLENO, LLENO, LLENO, LLENO], { imp: { 4: 10 } })); assert.equal(xs[4].llega, false); assert.equal(mirar(xs)[0].k, 'nollega'); assert.equal(mirar(xs)[0].i, 4);
});
test('la memoria: lo que vuelve después de un rato, y todo lo que se sostiene en el medio', () => {
  const c = P(['La llave, en el bolsillo.', 'Barrimos.', 'Comimos.', 'Se hizo de noche.', 'La llave.']), h = hilos(c).find((q) => /llave/.test(q.t)); assert.deepEqual([h.a, h.b], [0, 4]);
  const xs = lector(c); assert.deepEqual(xs.map((x) => x.memoria), ['', 'dura', 'dura', 'dura', 'pasa']); assert.ok(mirar(xs).some((m) => m.k === 'lejos' && /llave/.test(m.t)));
});
test('la espera: dónde se abre, dónde sigue y dónde se cierra, con quién sabe más', () => {
  const xs = lector(P([LLANO, LLANO, LLANO, LLANO], { laz: [['pos', 0, 2, { sabe: 'lee', que: 'como' }]] })); assert.deepEqual(xs.map((x) => x.espera), ['pasa', 'dura', 'pasa', '']); assert.deepEqual(xs.map((x) => x.sabe), ['lee', 'lee', 'lee', '']); assert.equal(xs[0].abren[0].que, 'como'); assert.ok(xs[0].abren[0].w);
});
test('señala una zona sin esperas, otra con lugar de sobra y una acumulación de esperas', () => {
  const k = (c) => mirar(lector(c)).map((m) => m.k), v = Array(7).fill(0).map((_, i) => ['Una silla.', 'El patio.', 'La tarde.', 'Un vaso.', 'Mi tía.', 'El pan.', 'Ya.'][i]); assert.ok(k(P(v, { laz: [['pos', 0, 1]] })).includes('nada')); assert.ok(!k(P(v)).includes('nada'), 'sin flechas no se sabe'); assert.ok(k(P(v)).includes('lugar')); assert.ok(k(P(v, { laz: [['pos', 0, 6], ['pos', 1, 6], ['pos', 2, 6]] })).includes('muchas'));
});
test('todo lo que propone existe, y una zona se mira sola', () => {
  const c = P([LLENO, LLENO, '', LLANO, LLANO, LLANO, LLANO], { imp: { 1: 10 }, laz: [['pos', 0, 1]] }); for (const m of mirar(lector(c))) { assert.ok(m.t && m.en.length); for (const o of m.ks) assert.ok(OPERACION[o], o); } assert.deepEqual(lector(c, [2, 3, 4]).map((x) => x.i), [2, 3, 4]); assert.deepEqual(mirar([]), []); assert.ok(MARGEN > 0);
  assert.notEqual(cuantoPide(0.1), cuantoPide(0.9)); assert.notEqual(cuantaQueda(0.1), cuantaQueda(0.9));
});
