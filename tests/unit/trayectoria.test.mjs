import { test } from 'node:test';
import assert from 'node:assert/strict';
import { record, trajectory, summary, GAP, MAX, THEMES } from '../../js/trayectoria.js';

const reg = (o, themes = '') => ({ lines: Object.entries(o).map(([id, text]) => ({ id, text })), themes });
const t0 = Date.parse('2026-12-15T10:00:00Z');
const at = (h) => new Date(t0 + h * GAP);

test('sin marcas no se guarda nada', () => {
  assert.deepEqual(record([], reg({}), at(0)), []);
});

test('dentro de una sesión la instantánea se reemplaza', () => {
  let tr = record([], reg({ a: 'v1 ✓' }), at(0));
  tr = record(tr, reg({ a: 'v1 ✗' }), at(0.5));
  assert.equal(tr.length, 1);
  assert.equal(tr[0].lines.a, 'v1 ✗');
  assert.equal(tr[0].at, at(0).toISOString());
});

test('una sesión nueva se abre solo si algo cambia', () => {
  let tr = record([], reg({ a: 'v1 ✓' }), at(0));
  tr = record(tr, reg({ a: 'v1 ✓' }), at(3));
  assert.equal(tr.length, 1);
  tr = record(tr, reg({ a: 'v1 ?' }), at(3));
  assert.equal(tr.length, 2);
  // deshacer dentro de la sesión, hasta dejar todo como antes, no deja rastro
  tr = record(tr, reg({ a: 'v1 ✓' }), at(3.2));
  assert.equal(tr.length, 1);
});

test('la forma temática se sigue como una marca más', () => {
  const tr = record([], reg({ a: 'x' }, 'A B A'), at(0));
  assert.equal(tr[0].lines[THEMES], 'A B A');
});

test('trayectoria: nace, cambia, se quita y vuelve', () => {
  let tr = [];
  tr = record(tr, reg({ a: 'v1 ✓', b: 'v2 ○' }), at(0));
  tr = record(tr, reg({ a: 'v1 ✗', b: 'v2 ○' }), at(2));
  tr = record(tr, reg({ a: 'v1 ✗' }), at(4));
  tr = record(tr, reg({ a: 'v1 ✗', b: 'v2 ●', c: 'v3 ▲' }), at(6));
  const t = trajectory(tr);
  assert.deepEqual(t.map((x) => x.id), ['a', 'b', 'c']);
  assert.deepEqual(t[0].steps.map((x) => [x.s, x.kind]), [[1, 'nace'], [2, 'cambia']]);
  assert.deepEqual(t[1].steps.map((x) => [x.s, x.kind, x.text]), [[1, 'nace', 'v2 ○'], [3, 'se quita', null], [4, 'vuelve', 'v2 ●']]);
  assert.deepEqual(t[2].steps.map((x) => x.kind), ['nace']);
  assert.deepEqual(summary(tr), { sessions: 4, marks: 3, moved: 3 });
});

test('las marcas quitadas van al final', () => {
  let tr = record([], reg({ a: 'x', b: 'y' }), at(0));
  tr = record(tr, reg({ b: 'y' }), at(2));
  assert.deepEqual(trajectory(tr).map((x) => x.id), ['b', 'a']);
});

test('el tope conserva la primera sesión', () => {
  let tr = [];
  for (let i = 0; i < MAX + 5; i++) tr = record(tr, reg({ a: 'v' + i }), at(i * 2));
  assert.equal(tr.length, MAX);
  assert.equal(tr[0].lines.a, 'v0');
  assert.equal(tr.at(-1).lines.a, 'v' + (MAX + 4));
});

test('no modifica la trayectoria recibida', () => {
  const tr = record([], reg({ a: 'x' }), at(0));
  const copy = JSON.stringify(tr);
  record(tr, reg({ a: 'y' }), at(0.1));
  record(tr, reg({ a: 'z' }), at(5));
  assert.equal(JSON.stringify(tr), copy);
});
