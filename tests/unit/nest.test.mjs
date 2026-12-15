import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crosses, levels, fit, formal } from '../../js/nest.js';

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
