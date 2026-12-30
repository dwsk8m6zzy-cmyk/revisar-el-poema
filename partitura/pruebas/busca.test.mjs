import test from 'node:test';
import assert from 'node:assert/strict';
import { adoptar, dejar, derecho, distancias, girar, hayBusca, lecturas, mostrar } from '../busca.js';
import { vaciar } from '../planos.js';

const poema = () => ({
  lineas: [{ id: 'l1', va: [[{ id: 'a', t: 'cose' }, { id: 'b', t: 'casa' }]], act: 0, ten: 'sube', gra: { ten: 8 }, fun: 'abre' }, { id: 'c', corte: true }, { id: 'l2', va: [[{ id: 'e', t: 'sola' }]], act: 0 }],
  planos: [{ id: 'p1', m: 'grupo', u: { w: ['a', 'b'] }, ten: 'baja' }], val: { a: '-', b: '+' }, imp: { a: 8 }, sub: {}, gra: { val: { a: 8 } }, busco: { a: 60 }, oigo: { a: 20, b: 30 },
  funs: [{ id: 'f1', u: { v: ['l1'] }, f: 'prepara' }], lazos: [{ id: 'z', c: 'fun', a: 'a', b: 'e' }, { id: 'y', c: 'fori', a: 'a', b: 'b' }],
});
const foto = (d) => JSON.parse(JSON.stringify({ ...d, bus: undefined, lineas: d.lineas.map((l) => ({ ...l, ten: l.ten ?? null, fun: l.fun ?? null, gra: l.gra || {} })), lazos: d.lazos.map((q) => q.id).sort() }));

test('girar dos veces deja todo como estaba, en cada capa', () => {
  for (const p of ['valencia', 'relevancia', 'subtexto', 'tension', 'estructura']) { const d = poema(), era = foto(d); girar(d, p); girar(d, p); assert.deepEqual(foto(d), era, p); }
});
test('lo que se marca con la capa girada no toca lo que se oye', () => {
  const d = poema(); mostrar(d, 'valencia'); assert.deepEqual(d.val, {}); d.val.a = '+'; assert.equal(d.cara, 'valencia');
  assert.equal(derecho(d, (x) => x.val.a), '-'); assert.equal(d.val.a, '+');
  mostrar(d, null); assert.equal(d.val.a, '-'); assert.equal(d.gra.val.a, 8); assert.equal(d.cara, undefined); assert.ok(hayBusca(d, 'valencia')); assert.ok(!hayBusca(d, 'tension'));
});
test('la distancia aparece donde las dos dicen algo y no lo mismo', () => {
  const d = poema(); mostrar(d, 'valencia'); d.val.a = '+'; d.val.b = '+'; d.val.e = '-';
  assert.deepEqual(distancias(d, 'valencia').map((q) => q.k), ['a']); mostrar(d, null); assert.deepEqual(distancias(d, 'valencia').map((q) => [q.k, q.busco.v, q.oigo.v]), [['a', '+', '-']]);
  assert.deepEqual(distancias(d, 'energia').map((q) => q.k), ['a']);
});
test('un punto de diferencia no es distancia; dos, sí', () => {
  const d = poema(); d.bus = { imp: { a: 9 } }; assert.equal(distancias(d, 'relevancia').length, 0); d.bus.imp.a = 6; assert.equal(distancias(d, 'relevancia').length, 1);
});
test('dejar las dos vale hasta que una cambia; adoptar cierra la distancia', () => {
  const d = poema(); d.bus = { val: { a: '+' } }; dejar(d, 'valencia', 'a'); assert.equal(distancias(d, 'valencia')[0].dejada, true);
  d.val.a = '0'; assert.equal(distancias(d, 'valencia')[0].dejada, false); adoptar(d, 'valencia', 'a'); assert.equal(distancias(d, 'valencia').length, 0);
});
test('función y tensión: también en las partes', () => {
  const d = poema(); mostrar(d, 'estructura'); assert.equal(d.lineas[0].fun ?? null, null); assert.deepEqual(d.lazos.map((q) => q.id), ['y']); d.lineas[0].fun = 'cierra'; mostrar(d, null);
  assert.equal(d.lineas[0].fun, 'abre'); assert.equal(lecturas(d, 'estructura').oigo.get('l1').v, 'abre,prepara'); assert.equal(distancias(d, 'estructura').length, 1); adoptar(d, 'estructura', 'l1'); assert.equal(distancias(d, 'estructura').length, 0);
  mostrar(d, 'tension'); d.planos[0].ten = 'sube'; mostrar(d, null); assert.equal(d.planos[0].ten, 'baja'); assert.deepEqual(distancias(d, 'tension').map((q) => q.k), ['p1']);
});
test('un plano que solo guarda lo que se busca no se vacía', () => { const d = poema(); d.planos.push({ id: 'p2', m: 'frase', u: { w: ['a'] } }); d.bus = { ten: { p2: { v: 'sube' } } }; vaciar(d, ['val', 'imp']); assert.ok(d.planos.some((q) => q.id === 'p2')); });
