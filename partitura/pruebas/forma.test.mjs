import test from 'node:test';
import assert from 'node:assert/strict';
import { frases, palabras, verso } from '../motor.js';
import { posiciones, nexo, tonemas, final, extensiones, curvaTension } from '../forma.js';
import { NIVELES, nivelDe, TODAS, POR_PALABRA, ROLES, ESTRUCTURA, TENSION } from '../capas.js';
import { PREGUNTA, VALOR } from '../glosas.js';

const vs = (ts) => ts.map((t, i) => { const ws = palabras(t); return { ws, v: verso(ws), estrofa: i > 1 ? 1 : 0 }; });

test('posiciones: el final de estrofa pesa más que el medio', () => {
  const V = vs(['La lluvia cose la casa', 'sin hacer ruido.', 'Nadie pregunta.']), P = posiciones(V), n = (i, j) => P.get(V[i].ws[j].id).n;
  assert.equal(n(0, 1), 1); assert.equal(n(0, 0), 2); assert.equal(n(0, 4), 3); assert.equal(n(1, 2), 4);
  assert.ok(P.get(V[2].ws[0].id).por.includes('abre la estrofa'));
});
test('nexos: con tilde no une', () => { assert.deepEqual(['que', 'Y', 'sin', 'luego', 'qué', 'casa'].map(nexo), ['sub', 'coo', 'pre', 'mar', null, null]); });
test('entonación probable', () => {
  const t = (...xs) => { const V = vs(xs); return tonemas(frases(V.map((f) => f.v)).frases, V).map((x) => x.tono); };
  assert.deepEqual(t('Llueve, y canta.'), ['sube', 'baja']);
  assert.deepEqual(t('¿Vino?', '¿Quién vino?'), ['sube', 'baja']);
  assert.equal(final(verso(palabras('en un cajón'))), 'agudo'); assert.equal(final(verso(palabras('la casa'))), 'llano');
});
test('extensión y tensión', () => {
  assert.deepEqual(extensiones([10, 20, 30]), ['breve', 'mediano', 'largo']);
  assert.deepEqual(curvaTension(['sube', null, 'sube', 'baja', 'igual']), [1, null, 2, 1, 1]);
  assert.deepEqual(curvaTension(['sube', 'baja'], [10, 5]), [2, 1]);
});
test('niveles: cada uno contiene al anterior y el último los tiene todos', () => {
  NIVELES.slice(1).forEach(([, , ps], i) => assert.ok(NIVELES[i][2].every((p) => ps.includes(p)) && ps.length > NIVELES[i][2].length));
  assert.equal(NIVELES.at(-1)[2].length, TODAS.length); assert.equal(nivelDe(NIVELES[1][2]), 'intermedio'); assert.equal(nivelDe(['metrica']), '');
});
test('todo carril tiene sus preguntas y todo valor su glosa', () => {
  for (const p of TODAS) assert.equal(PREGUNTA[p]?.length, 2, p);
  for (const [p, vs] of [...Object.entries(POR_PALABRA).map(([p, q]) => [p, q.v]), ['actantes', ROLES], ['estructura', ESTRUCTURA], ['tension', TENSION]]) for (const [k] of vs) assert.ok(VALOR[p]?.[k], `${p}:${k}`);
});
