import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { compare } from '../../js/diff.js';
import { Store, memoryBackend } from '../../js/store.js';

const POEMA = 'uno dos\ntres cuatro\ncinco seis\n\nsiete ocho\nnueve diez';
const ids = (d) => d.cur.filter(M.isVerse).map((l) => l.id);

test('espera: cada unidad conserva su tipo', () => {
  const d = M.createDoc(POEMA);
  const [l1, l2, l3, l4, l5] = ids(d);
  M.selectionToTray(d, { words: [d.cur[0].ws[1]] });
  M.selectionToTray(d, { words: [...d.cur[1].ws] });
  M.selectionToTray(d, { lines: [l3] });
  M.selectionToTray(d, { lines: [l4, l5] });
  assert.deepEqual(d.tray.map((u) => u.kind), ['palabra', 'fragmento', 'verso', 'bloque']);
  assert.deepEqual(d.tray[3].from, { a: 3, b: 4 }); // números que se ven al sacarlo
  assert.ok(l1 && l2);
  assert.equal(M.plain(d), 'uno\n');
});

test('un bloque vuelve como versos; dentro de un verso pide confirmación', () => {
  const d = M.createDoc(POEMA);
  const [, , , l4, l5] = ids(d);
  const u = M.selectionToTray(d, { lines: [l4, l5] });
  assert.equal(M.placeUnit(d, u, { line: d.cur[0].id, index: 1 }), 'confirmar');
  assert.equal(M.placeUnit(d, u, { at: 0 }), true);
  assert.equal(M.plain(d), 'siete ocho\nnueve diez\nuno dos\ntres cuatro\ncinco seis');
});

test('un bloque que abarca el blanco entre estrofas lo conserva', () => {
  const d = M.createDoc(POEMA);
  const [, , l3, l4] = ids(d);
  const u = M.selectionToTray(d, { lines: [l3, l4] });
  assert.equal(d.tray[0].lines.length, 3);
  M.placeUnit(d, u, { at: d.cur.length });
  assert.equal(M.plain(d), 'uno dos\ntres cuatro\nnueve diez\ncinco seis\n\nsiete ocho');
});

test('formato 1: la espera de palabras sueltas se convierte sola', () => {
  const d = M.createDoc('a b');
  const w = d.cur[0].ws[1];
  d.cur[0].ws.pop();
  d.tray = [w];
  d.v = 1;
  const n = M.normalize(d);
  assert.equal(n.tray[0].kind, 'palabra');
  assert.deepEqual(M.unitWords(n.tray[0]), [w]);
});

test('elaborar saca el original, deja la marca y reintegra en su lugar', () => {
  const d = M.createDoc(POEMA);
  const [, l2, l3] = ids(d);
  const e = M.elaborate(d, { lines: [l2, l3] });
  assert.equal(d.cur[1].slot, e);
  const nums = M.verseNumbers(d.cur);
  assert.equal(Object.keys(nums).length, 3); // la marca no se numera
  const sub = d.elab[0].doc;
  assert.equal(sub.title, 'vv. 2–3');
  assert.equal(M.plain(sub), 'tres cuatro\ncinco seis');
  // la comparación muestra los versos en elaboración, no suprimidos
  const r = compare(d);
  assert.ok(r[1].ops.includes('elaboracion'));
  assert.ok(!r[1].ops.includes('supresion'));
  // trabajo en el segmento
  M.editWord(sub, sub.cur[0].ws[1], 'cuarto');
  M.toTray(sub, sub.cur[1].ws[1]);
  d.elab[0].sessions = 2;
  assert.equal(M.reintegrate(d, e), true);
  assert.equal(M.plain(d), 'uno dos\ntres cuarto\ncinco\n\nsiete ocho\nnueve diez');
  assert.equal(d.elab.length, 0);
  assert.equal(d.tray.length, 1); // lo que quedó en espera en el segmento pasa al poema
  const r2 = compare(d);
  assert.ok(r2[1].ops.includes('sustitucion'));
  assert.equal(r2[1].elaborated, 2);
  assert.equal(r2[2].elaborated, 2);
});

test('variante: el original queda; al reintegrar se elige cuál', () => {
  const mk = () => { const d = M.createDoc(POEMA); return [d, M.elaborate(d, { lines: [ids(d)[0]] }, { variant: true })]; };
  let [d, e] = mk();
  assert.equal(M.plain(d), POEMA);
  const sub = d.elab[0].doc;
  assert.notEqual(sub.cur[0].ws[0], d.cur[0].ws[0]);
  M.editWord(sub, sub.cur[0].ws[0], 'una');
  M.reintegrate(d, e, { keep: 'original' });
  assert.equal(M.plain(d), POEMA);
  [d, e] = mk();
  M.editWord(d.elab[0].doc, d.elab[0].doc.cur[0].ws[0], 'una');
  M.reintegrate(d, e);
  assert.equal(M.plain(d).split('\n')[0], 'una dos');
});

test('una unidad de En espera también se puede elaborar y reintegrar al final', () => {
  const d = M.createDoc(POEMA);
  const u = M.selectionToTray(d, { lines: [ids(d)[0]] });
  const e = M.elaborate(d, { unit: u });
  assert.equal(d.tray.length, 0);
  M.reintegrate(d, e);
  assert.equal(M.plain(d).split('\n').at(-1), 'uno dos');
});

test('la elaboración se guarda y se recupera dentro del poema', async () => {
  const s = new Store(memoryBackend());
  const d = M.createDoc(POEMA);
  M.elaborate(d, { lines: [ids(d)[1]] });
  await s.put(d);
  const back = await s.load(d.id);
  assert.equal(M.plain(back.elab[0].doc), 'tres cuatro');
});

test('deshacer devuelve la elaboración al poema', async () => {
  const { History } = await import('../../js/history.js');
  const h = new History(M.createDoc(POEMA));
  h.apply('elaborar', (d) => M.elaborate(d, { lines: [ids(d)[0]] }) !== null);
  h.undo();
  assert.equal(M.plain(h.doc), POEMA);
  assert.equal(h.doc.elab.length, 0);
});

test('mover un bloque de versos', () => {
  const d = M.createDoc('a\nb\nc\nd');
  const [la, lb] = ids(d);
  assert.equal(M.moveLines(d, [la, lb], 4), true);
  assert.equal(M.plain(d), 'c\nd\na\nb');
  assert.equal(M.moveLines(d, [ids(d)[2], ids(d)[3]], 0), true);
  assert.equal(M.plain(d), 'a\nb\nc\nd');
  assert.equal(M.moveLines(d, [ids(d)[0]], 1), false);
});

test('mover varias palabras juntas', () => {
  const d = M.createDoc('uno dos tres\ncuatro cinco');
  const [u, dd] = d.cur[0].ws;
  M.moveWords(d, [u, dd], d.cur[1].id, 1);
  assert.equal(M.plain(d), 'tres\ncuatro uno dos cinco');
  const w = d.cur[1].ws;
  M.moveWords(d, [w[1], w[2]], d.cur[1].id, 4);
  assert.equal(M.plain(d), 'tres\ncuatro cinco uno dos');
});
