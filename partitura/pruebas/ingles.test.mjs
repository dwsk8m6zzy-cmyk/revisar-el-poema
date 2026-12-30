import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarVoces, silabasEn, versoEn, pie, detectar, nexoEn, raizEn } from '../ingles.js';
import { palabras, rimas, verso } from '../motor.js';
import { formas } from '../enunciado.js';
import { tonemas, final } from '../forma.js';
import { frases } from '../motor.js';
import { inductores } from '../implicito.js';
import en from '../en.js';

await cargarVoces();
const V = (t) => versoEn(palabras(t)), corte = (w) => silabasEn(w).map((s) => s.t).join('|'), poema = (t) => t.split('\n').map(V);

test('corta las palabras en sílabas sin perder letras', () => {
  for (const [w, c] of Object.entries({ river: 'riv|er', little: 'lit|tle', table: 'ta|ble', through: 'through', fire: 'fire', beautiful: 'beau|ti|ful', lightning: 'light|ning', 'half-light': 'half-|light', wanted: 'wan|ted', asked: 'asked' })) assert.equal(corte(w), c);
});
test('mide un pentámetro y reconoce los pies', () => {
  assert.equal(V("Shall I compare thee to a summer's day?").medida, 10);
  assert.equal(pie(poema('Because I could not stop for Death –\nHe kindly stopped for me –\nThe Carriage held but just Ourselves –\nAnd Immortality.')), 'yámbico');
  assert.equal(pie(poema('Tyger Tyger, burning bright,\nIn the forests of the night;\nWhat immortal hand or eye,\nCould frame thy fearful symmetry?')), 'trocaico');
  assert.equal(pie(poema('so much depends\nupon\na red wheel\nbarrow')), '');
});
test('rima por el sonido y no por la letra', () => {
  const r = rimas(poema('burning bright\nof the night\nthe kite\nbeside the sea\nI thought\nof daughters caught')); // bright, night, kite; thought, caught
  assert.deepEqual(r.map((q) => q.letra), ['a', 'a', 'a', '–', 'b', 'b']);
  assert.equal(rimas(poema('all the night\nat your side'))[0].clase, 'asonante');
  assert.equal(rimas(poema('they love\nthey move')).every((q) => q.letra === '–'), true); // igual letra, distinto sonido
});
test('una palabra puede decirse con una sílaba menos', () => {
  const ws = palabras('heaven above'), v = versoEn(ws, { union: { [ws[0].id]: true } });
  assert.equal(versoEn(ws).medida, 4); assert.equal(v.medida, 3); assert.equal(v.sil[0].partes[0].t, 'heaven');
});
test('el final se nombra igual en los dos idiomas', () => {
  assert.equal(final(V('in the night')), 'agudo'); assert.equal(final(V('by the river')), 'llano');
  assert.equal(final(verso(palabras('en el río'))), 'llano'); assert.equal(final(verso(palabras('el color'))), 'agudo');
});
test('reconoce el idioma de un poema', () => {
  assert.equal(detectar('The rain is sewing the house to the night'), 'en'); assert.equal(detectar('La lluvia cose la casa a la noche'), 'es'); assert.equal(detectar('sol'), '');
});
test('preguntas, nexos, raíces y presuposiciones del inglés', () => {
  const vs = ['Who asks about', 'the empty chair?', 'Nobody.'].map(palabras);
  assert.deepEqual(formas(vs, 'en'), ['interrogativa', 'interrogativa', 'enunciativa']);
  const f = vs.map((ws) => ({ v: versoEn(ws) })); assert.equal(tonemas(frases(f.map((x) => x.v)).frases, f)[0].tono, 'baja');
  const g = [palabras('Are you there?')].map((ws) => ({ v: versoEn(ws) })); assert.equal(tonemas(frases(g.map((x) => x.v)).frases, g)[0].tono, 'sube');
  assert.equal(nexoEn('because'), 'sub'); assert.equal(raizEn('houses'), raizEn('house'));
  assert.deepEqual(inductores([palabras('She stopped singing and returned to my house')], 'en').map((q) => q.clase), ['cambio', 'iterativa', 'existencial']);
});
test('cada texto conserva sus huecos en la versión en inglés', () => {
  const h = (t) => (t.match(/\{\d\}/g) || []).sort().join();
  for (const [k, v] of Object.entries(en)) { assert.equal(h(v), h(k), k); assert.ok(v.trim(), k); }
});
