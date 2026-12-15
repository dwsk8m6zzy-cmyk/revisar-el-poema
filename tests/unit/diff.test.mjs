import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { compare, hasChanges } from '../../js/diff.js';

const ops = (d) => compare(d).map((r) => r.ops.sort().join(','));

test('sin cambios', () => {
  const d = M.createDoc('a b\nc d');
  assert.equal(hasChanges(d), false);
});

test('supresión, adición y sustitución', () => {
  const d = M.createDoc('el mar azul\nla luz\nun día');
  M.toTray(d, d.cur[0].ws[2]);
  M.insertWords(d, d.cur[1].id, 2, 'quieta');
  M.editWord(d, d.cur[2].ws[1], 'año');
  assert.deepEqual(ops(d), ['espera,supresion', 'adicion', 'sustitucion']); // lo suprimido sigue en espera
});

test('negación', () => {
  const d = M.createDoc('el mar nombra');
  M.insertWords(d, d.cur[0].id, 2, 'no');
  assert.deepEqual(ops(d), ['adicion,negacion']);
});

test('permutación dentro del verso', () => {
  const d = M.createDoc('a b c');
  M.moveWord(d, d.cur[0].ws[0], d.cur[0].id, 3);
  assert.deepEqual(ops(d), ['permutacion']);
});

test('corte y unión', () => {
  const d = M.createDoc('uno dos\ntres');
  M.splitLine(d, d.cur[0].id, 1);
  let r = compare(d);
  assert.deepEqual(r[0].ops, ['corte']);
  assert.equal(r[0].final.length, 2);
  M.restore(d);
  M.joinLine(d, d.cur[1].id);
  r = compare(d);
  assert.ok(r[0].ops.includes('union'));
  assert.equal(r[1].final.length, 0);
});

test('traslado de verso', () => {
  const d = M.createDoc('a\nb\nc');
  M.moveLine(d, d.cur[0].id, 2);
  const r = compare(d);
  assert.deepEqual(r.map((x) => x.ops.includes('traslado')), [true, false, false]);
});

test('verso suprimido entero', () => {
  const d = M.createDoc('a\nb');
  M.toTray(d, d.cur[1].ws[0]);
  M.tidy(d);
  const r = compare(d);
  assert.ok(r[1].changed);
  assert.ok(r[1].ops.includes('supresion'));
});
