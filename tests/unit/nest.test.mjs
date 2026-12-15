import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crosses, levels, fit, formal, layout, rightArc, label, labelText, nextLetter, themeForm, isSystemTheme } from '../../js/nest.js';

test('niveles de corchetes anidados', () => {
  const l = [{ a: 1, b: 8 }, { a: 2, b: 5 }, { a: 3, b: 4 }, { a: 6, b: 7 }];
  assert.deepEqual(levels(l), { levels: [0, 1, 2, 1], depth: 3, cruce: [false, false, false, false] });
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

test('conexión por la derecha: curva que pasa por fuera del verso más largo', () => {
  const d = rightArc({ x: 100, y: 10 }, { x: 140, y: 70 }, 300);
  assert.equal(d, 'M100 10 C318 10 318 40 318 40 C318 40 318 70 140 70');
  assert.ok(rightArc({ x: 0, y: 0 }, { x: 0, y: 9 }, 300, { level: 2 }).includes('C342 '));
});

test('rótulo: letra de tema y relevancia, sin quitar los signos de las puntas', () => {
  assert.deepEqual(label({ tema: 'B', relevancia: 'alta' }), { tema: 'B', relevancia: 'alta' });
  // lo que está fuera del sistema no se descarta: queda como texto libre
  assert.deepEqual(label({ tema: 'B', relevancia: 'fuera' }), { tema: 'B', relevancia: 'fuera' });
  assert.deepEqual(label({ tema: 'ab', relevancia: 'mucha' }), { tema: 'ab', relevancia: { texto: 'mucha' } });
  assert.equal(labelText({ tema: 'A', relevancia: 'baja' }), 'A▼');
  assert.equal(formal({ a: 1, b: 4, kind: 'corchete', h0: 'sube', h1: 'baja', tema: 'A', relevancia: 'alta' }, 0), 'A▲[↑ v1 … v4 ↓]^0');
  assert.equal(formal({ a: 5, b: 5, kind: 'parentesis', relevancia: 'fuera' }, 1), '···(v5 … v5)^1');
});

test('letra que se propone y forma temática', () => {
  const l = [
    { a: 1, b: 8, tema: 'A' }, { a: 1, b: 4, tema: 'B' }, { a: 5, b: 8, tema: 'C' },
    { a: 2, b: 3, relevancia: 'alta' }, { a: 9, b: 12, tema: 'A' },
  ];
  assert.equal(nextLetter(l), 'D');
  assert.equal(nextLetter([]), 'A');
  assert.equal(themeForm(l), 'A(B C) A');
  assert.equal(themeForm([{ a: 4, b: 6, tema: 'B' }, { a: 1, b: 3, tema: 'A' }]), 'A B');
});

test('subtemas numerados dentro de un tema', () => {
  const l = [{ a: 1, b: 8, tema: 'A' }, { a: 1, b: 4, tema: 'A1' }];
  assert.equal(nextLetter(l, { a: 5, b: 8 }), 'A2');
  assert.equal(nextLetter(l, { a: 2, b: 3 }), 'A1.1');
  assert.equal(nextLetter(l, { a: 9, b: 10 }), 'B');
  assert.equal(label({ tema: 'A1.2' }).tema, 'A1.2');
  assert.equal(label({ tema: 'a1' }).tema, 'a1'); // libre, fuera de la numeración propuesta
  assert.equal(isSystemTheme('a1'), false);
  assert.equal(themeForm([...l, { a: 5, b: 8, tema: 'A2' }]), 'A(A1 A2)');
});

test('libertad: temas y relevancias libres, y corchetes cruzados que se respetan', () => {
  assert.deepEqual(label({ tema: ' la casa ' }), { tema: 'la casa', relevancia: '' });
  assert.equal(labelText({ tema: 'A', relevancia: 'alta-baja' }), 'A▲▼');
  assert.equal(labelText({ tema: 'A', relevancia: { texto: 'clave' } }), 'A clave');
  assert.equal(formal({ a: 1, b: 2, h0: { texto: 'tesis' }, h1: { trazo: 'M0 0L4 4' } }, 0), '[«tesis» v1 … v2 ✎]^0');
  // un tema libre no rompe la numeración propuesta
  assert.equal(nextLetter([{ a: 1, b: 9, tema: 'la casa' }], { a: 2, b: 3 }), 'A');
  assert.equal(themeForm([{ a: 1, b: 4, tema: 'la casa' }, { a: 5, b: 6, tema: 'A' }]), 'la casa A');
  // cruce: 1–5 y 3–8 quedan en columnas distintas, marcados
  const { levels: lv, cruce } = levels([{ a: 1, b: 5 }, { a: 3, b: 8 }, { a: 10, b: 12 }]);
  assert.notEqual(lv[0], lv[1]);
  assert.deepEqual(cruce, [true, true, false]);
  const out = layout([{ a: 1, b: 5 }, { a: 3, b: 8 }, { a: 4, b: 4 }]).items;
  assert.ok(out[2].level > out[0].level && out[2].level > out[1].level);
  assert.notEqual(out[0].spine, out[1].spine);
});

test('ajuste: a igual costo se achica, y dos signos del mismo tramo se anidan', () => {
  const list = [{ a: 1, b: 8 }, { a: 1, b: 4 }, { a: 5, b: 8 }];
  const f = fit(list, { a: 3, b: 6 });
  assert.ok(f.b - f.a < 3, JSON.stringify(f));
  assert.ok(!list.some((x) => crosses(x, f)));
  assert.deepEqual(levels([{ a: 1, b: 8 }, { a: 1, b: 8 }]).levels, [0, 1]);
});
