import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { History } from '../../js/history.js';

test('deshacer y rehacer', () => {
  const h = new History(M.createDoc('a b'));
  h.apply('mover', (d) => M.moveWord(d, d.cur[0].ws[0], d.cur[0].id, 2));
  assert.equal(M.plain(h.doc), 'b a');
  assert.equal(h.undoLabel, 'mover');
  h.undo();
  assert.equal(M.plain(h.doc), 'a b');
  h.redo();
  assert.equal(M.plain(h.doc), 'b a');
});

test('una operación que falla no deja rastro', () => {
  const h = new History(M.createDoc('a'));
  assert.throws(() => h.apply('x', (d) => { d.cur = []; throw new Error('no'); }));
  assert.equal(M.plain(h.doc), 'a');
  assert.equal(h.canUndo, false);
  assert.equal(h.apply('nada', () => false), false);
  assert.equal(h.canUndo, false);
});

test('una operación nueva borra lo rehacible', () => {
  const h = new History(M.createDoc('a b'));
  h.apply('1', (d) => M.toTray(d, d.cur[0].ws[0]));
  h.undo();
  h.apply('2', (d) => M.toTray(d, d.cur[0].ws[1]));
  assert.equal(h.canRedo, false);
});
