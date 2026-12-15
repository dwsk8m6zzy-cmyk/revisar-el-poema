import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crosses, levels, fit, formal, layout } from '../../js/nest.js';

test('niveles de corchetes anidados', () => {
  const l = [{ a: 1, b: 8 }, { a: 2, b: 5 }, { a: 3, b: 4 }, { a: 6, b: 7 }];
  assert.deepEqual(levels(l), { levels: [0, 1, 2, 1], depth: 3 });
  assert.equal(formal(l[2], 2), '[v3 … v4]^2');
});

test('cruce', () => {
  assert.equal(crosses({ a: 1, b: 4 }, { a: 3, b: 6 }), true);
  assert.equal(crosses({ a: 1, b: 6 }, { a: 3, b: 4 }), false);
  assert.equal(crosses({ a: 1, b: 2 }, { a: 3, b: 4 }), false);
});

test('un corchete que cruzaría se ajusta al verso más cercano', () => {
  const l = [{ a: 3, b: 8 }];
  assert.deepEqual(fit(l, { a: 1, b: 4 }), { a: 1, b: 2 }); // queda fuera
  assert.deepEqual(fit(l, { a: 2, b: 7 }), { a: 2, b: 8 }); // lo encierra
  assert.deepEqual(fit(l, { a: 5, b: 6 }), { a: 5, b: 6 }); // dentro, sin cambios
});

test('disposición: más hondo, más cerca del texto; puntas compartidas escalonadas', () => {
  const l = [{ a: 1, b: 9 }, { a: 2, b: 7 }, { a: 3, b: 5 }, { a: 6, b: 7 }, { a: 8, b: 9 }];
  const { items, width } = layout(l, { step: 10, gutter: 30 });
  assert.deepEqual(items.map((x) => x.spine), [60, 50, 40, 40, 50]);
  assert.equal(width, 70);
  // en el verso 7 terminan el de nivel 1 y el de nivel 2: el más hondo queda en el verso
  assert.equal(items[3].shift1, 0);
  assert.equal(items[1].shift1, 1);
  // en el verso 9 terminan el exterior (nivel 0) y el de 8–9 (nivel 1)
  assert.equal(items[4].shift1, 0);
  assert.equal(items[0].shift1, 1);
});

test('registro con forma y signos de las puntas', () => {
  assert.equal(formal({ a: 2, b: 7, kind: 'corchete', h0: 'positivo', h1: 'negativo' }, 1), '[⊕ v2 … v7 ⊖]^1');
  assert.equal(formal({ a: 6, b: 7, kind: 'parentesis', h0: 'ninguno', h1: 'negativo' }, 2), '(v6 … v7 ⊖)^2');
  assert.equal(formal({ a: 1, b: 3, kind: 'llave', h0: 'sube', h1: 'baja' }, 0), '{↑ v1 … v3 ↓}^0');
});

test('los dos márgenes se ordenan por separado', () => {
  const l = [{ a: 1, b: 6 }, { a: 2, b: 3 }, { a: 1, b: 4, side: 'der' }, { a: 2, b: 3, side: 'der' }];
  const { items } = layout(l, { step: 10, gutter: 30, gutterRight: 8 });
  assert.deepEqual(items.map((x) => [x.level, x.spine]), [[0, 50], [1, 40], [0, 28], [1, 18]]);
  assert.equal(formal({ a: 1, b: 4, side: 'der', kind: 'llave' }, 0), 'v1 … v4}^0');
});
