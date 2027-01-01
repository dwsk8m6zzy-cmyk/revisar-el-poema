import test from 'node:test'; import assert from 'node:assert/strict';
import { costumbres, opesDe, paraProbar, resumen } from '../costumbres.js'; import { palabras, rimas, verso } from '../motor.js'; import { OPERACION } from '../operaciones.js';
const C = (vs, usos = [], lengua = 'es') => { let n = 0; const versos = vs.map(([t, x = {}], i) => { const ws = palabras(t).map((w) => ({ ...w, id: `w${i}_${n++}` })); return { l: `l${i}`, ws, v: verso(ws), funs: [], ten: null, ...x }; }); return { doc: { lengua }, versos, usos: usos.map(([k, i]) => ({ k, ws: versos[i].ws.map((w) => w.id) })), laz: [], rimas: rimas(versos.map((f) => f.v)) }; };
const A = resumen('a', 'Uno', C([['la lluvia cose la casa', { funs: ['abre'] }], ['y se fue', { ten: 'baja', funs: ['cierra'] }]], [['acumular', 0]])), B = resumen('b', 'Dos', C([['otra vez la lluvia'], ['me quedé', { ten: 'baja', funs: ['apaga'] }]], [['acumular', 0], ['repetir', 1]])), D = resumen('d', 'Tres', C([['nada en la mesa'], ['hay una silla', { ten: 'sube' }]]));
test('cuenta una vez cada operación por lugar, también las que dice la función', () => assert.deepEqual([...opesDe(C([['a b', { funs: ['acumula'] }]], [['acumular', 0]]))], [['acumular', 1]]));
test('es costumbre si pasa en más de la mitad', () => {
  const h = costumbres([A, B, D]); assert.equal(h.n, 3); assert.deepEqual(h.finales.tension, { v: 'baja', n: 2, de: 3 }); assert.equal(h.finales.cae.v, 'agudo'); assert.equal(h.siempre[0].k, 'acumular'); assert.equal(h.siempre.find((q) => q.k === 'repetir'), undefined); assert.equal(h.finales.funcion.v, 'cierra'); assert.deepEqual(h.largos, [2, 2]);
  assert.equal(costumbres([A, D]).finales.tension, null);
});
test('las palabras que vuelven de un poema a otro', () => assert.deepEqual(costumbres([A, B, D]).palabras, [{ t: 'lluvia', en: 2 }]));
test('dice qué familias no aparecen y propone una de ellas', () => { const h = costumbres([A, B]); assert.ok(h.nunca.length && !h.nunca.some((f) => f.k === 'ide')); assert.equal(OPERACION[paraProbar(h)].fam, h.nunca[0].k); });
test('lo que lee cuenta aparte', () => { const h = costumbres([A, B, resumen('x', 'Ajeno', C([['una rosa']], [['espejar', 0]]), false)]); assert.equal(h.n, 2); assert.deepEqual(h.ajenas, ['espejar']); });
test('sin poemas no dice nada', () => { const h = costumbres([]); assert.equal(h.n, 0); assert.deepEqual(h.siempre, []); assert.deepEqual(h.nunca, []); assert.equal(h.largos, null); });
