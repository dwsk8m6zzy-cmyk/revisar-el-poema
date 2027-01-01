import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALTOS, BASE, asentar, elegirEn, marcas, ordenarEn, valorDe } from '../primero.js';

const nuevo = () => ({ de: new Map(), orden: [] });

test('una palabra por verso: otra la reemplaza, la misma la saca', () => {
  const e = nuevo(); elegirEn(e, 'a', 'w1'); elegirEn(e, 'a', 'w2'); assert.equal(e.de.get('a'), 'w2');
  elegirEn(e, 'a', 'w2'); assert.equal(e.de.size, 0);
});

test('solo se ordenan las elegidas, tres como mucho, y se puede volver atrás', () => {
  const e = nuevo(); for (const l of ['a', 'b', 'c', 'd']) elegirEn(e, l, `w${l}`);
  ordenarEn(e, 'z'); for (const l of ['c', 'a', 'd', 'b']) ordenarEn(e, l); assert.deepEqual(e.orden, ['c', 'a', 'd']);
  ordenarEn(e, 'a'); assert.deepEqual(e.orden, ['c', 'd']);
  elegirEn(e, 'c', 'wc'); assert.deepEqual(e.orden, ['d']); // al sacar la palabra, deja de contar
});

test('la primera queda arriba de todo y las que no se ordenaron, parejas', () => {
  const e = nuevo(); for (const l of ['a', 'b', 'c', 'd', 'e']) elegirEn(e, l, `w${l}`); for (const l of ['d', 'b', 'a']) ordenarEn(e, l);
  assert.deepEqual(marcas(e, ['a', 'b', 'c', 'd', 'e', 'sin']), [['wa', ALTOS[2]], ['wb', ALTOS[1]], ['wc', BASE], ['wd', ALTOS[0]], ['we', BASE]]);
  assert.equal(valorDe(e, 'sin'), null); assert.ok(ALTOS[2] > BASE);
});

test('al asentar no se pierde lo que el verso ya tenía: solo queda por debajo', () => {
  const o = { x: 70, y: 20, z: 90, de_otro: 95 }; asentar(o, ['x', 'y', 'z', 'w'], 'w', 60);
  assert.deepEqual(o, { x: 50, y: 20, z: 50, de_otro: 95, w: 60 });
  const p = { x: 5 }; asentar(p, ['x', 'w'], 'w', 5); assert.ok(p.x >= 0 && p.x < p.w);
});
