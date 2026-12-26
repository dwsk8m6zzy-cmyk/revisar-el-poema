import test from 'node:test';
import assert from 'node:assert/strict';
import { palabras } from '../motor.js';
import { inductores, tresTextos } from '../implicito.js';

const ver = (...t) => inductores(t.map(palabras)).filter((q) => !q.articulo).map((q) => q.frase);
test('inductores de presuposición', () => {
  assert.deepEqual(ver('El hilo sigue, la aguja se cansa.'), ['sigue']);
  assert.deepEqual(ver('dejó de llover', 'y volvió a cantar'), ['dejó de llover', 'volvió a cantar']);
  assert.deepEqual(ver('Ya no espero otra vez tu carta'), ['Ya no', 'otra vez', 'tu carta']);
  assert.deepEqual(ver('Todavía sé que logré verlo'), ['Todavía', 'sé que', 'logré']);
  assert.deepEqual(ver('Mi madre volvió'), ['Mi madre', 'volvió']);
});
test('no confunde lo parecido', () => {
  assert.deepEqual(ver('Dejó la casa', 'tú y él', 'para mí, nada', 'según el logro', 'un segundo'), []);
  assert.deepEqual(inductores([palabras('Las casas y el mar')]).map((q) => [q.frase, q.da]), [['Las casas', 'existen, y el lector ya las ubica'], ['el mar', 'existe, y el lector ya lo ubica']]);
});
test('tres textos: cada reposición queda en su verso y en el orden del texto', () => {
  const v = [palabras('sol de abril'), palabras('mar')], inf = [{ id: 1, w: v[0][2].id, tipo: 'imp', t: 'x' }, { id: 2, w: v[0][0].id, tipo: 'alu', t: 'y' }, { id: 3, w: v[1][0].id, tipo: 'pre', t: 'z' }, { id: 4, w: 'otra', tipo: 'pre', t: '-' }];
  const r = tresTextos(v, inf);
  assert.deepEqual(r.map((q) => [q.antes.map((x) => x.id), q.despues.map((x) => x.id)]), [[[], [2, 1]], [[3], []]]);
});
test('cada inductor dice su clase', () => {
  const ks = (t) => inductores([palabras(t)]).map((q) => q.clase);
  assert.deepEqual(ks('Volvió a llover'), ['iterativa']); assert.deepEqual(ks('Dejó de llover'), ['cambio']); assert.deepEqual(ks('Sé que llueve'), ['factiva']); assert.deepEqual(ks('Mi casa'), ['existencial']); assert.deepEqual(ks('También logré otro'), ['aditiva', 'implicativa', 'aditiva']);
});
