import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';

const POEMA = 'Las palabras caen\ncomo lluvia sobre el mar\n\n    y el mar no las nombra';

test('parse: versos, blanco entre estrofas y sangría', () => {
  const d = M.createDoc(POEMA);
  assert.equal(d.orig.length, 4);
  assert.ok(d.orig[2].gap);
  assert.equal(d.orig[3].ind, 1);
  assert.equal(M.lineText(d, d.orig[1]), 'como lluvia sobre el mar');
  assert.equal(d.title, 'Las palabras caen');
  assert.equal(M.plain(d), POEMA);
});

test('parse: blancos repetidos, al principio y al final se ignoran', () => {
  const { lines } = M.parse('\n\nuno\n\n\n\ndos\n\n');
  assert.deepEqual(lines.map((l) => !!l.gap), [false, true, false]);
});

test('numeración: los blancos no cuentan', () => {
  const d = M.createDoc(POEMA);
  const n = M.verseNumbers(d.cur);
  assert.equal(n[d.cur[3].id], 3);
});

test('mover palabra dentro del verso y a otro verso', () => {
  const d = M.createDoc('a b c\nd e');
  const [a, b, c] = d.cur[0].ws;
  M.moveWord(d, a, d.cur[0].id, 3);
  assert.equal(M.lineText(d, d.cur[0]), 'b c a');
  M.moveWord(d, c, d.cur[1].id, 0);
  assert.equal(M.lineText(d, d.cur[1]), 'c d e');
  assert.equal(M.lineText(d, d.cur[0]), 'b a');
  assert.ok(b);
});

test('espera: la palabra sale y vuelve', () => {
  const d = M.createDoc('a b c');
  const b = d.cur[0].ws[1];
  M.toTray(d, b);
  assert.equal(d.tray.length, 1);
  assert.equal(d.tray[0].kind, 'palabra');
  assert.deepEqual(M.unitWords(d.tray[0]), [b]);
  M.moveWord(d, b, d.cur[0].id, 0);
  assert.deepEqual(d.tray, []);
  assert.equal(M.lineText(d, d.cur[0]), 'b a c');
});

test('cortar y unir versos', () => {
  const d = M.createDoc('uno dos tres');
  const id = M.splitLine(d, d.cur[0].id, 1);
  assert.equal(d.cur.length, 2);
  assert.equal(M.lineText(d, d.cur[1]), 'dos tres');
  M.joinLine(d, id);
  assert.equal(M.lineText(d, d.cur[0]), 'uno dos tres');
});

test('unir quita primero el blanco entre estrofas', () => {
  const d = M.createDoc('uno\n\ndos');
  M.joinLine(d, d.cur[2].id);
  assert.equal(d.cur.length, 2);
  M.joinLine(d, d.cur[1].id);
  assert.equal(M.plain(d), 'uno dos');
});

test('reescribir una palabra le da otra identidad; el inicio no cambia', () => {
  const d = M.createDoc('la noche');
  const w = d.cur[0].ws[1];
  const [nw] = M.editWord(d, w, 'tarde');
  assert.notEqual(nw, w);
  assert.equal(M.lineText(d, d.orig[0]), 'la noche');
  assert.equal(M.lineText(d, d.cur[0]), 'la tarde');
  assert.deepEqual(M.editWord(d, nw, 'tarde'), [nw]);
  const two = M.editWord(d, nw, 'tarde gris');
  assert.equal(two.length, 2);
  assert.equal(two[0], nw); // «tarde» conserva su identidad; solo «gris» es nueva
});

test('mover verso y restaurar', () => {
  const d = M.createDoc('a\nb\nc');
  M.moveLine(d, d.cur[2].id, 0);
  assert.equal(M.plain(d), 'c\na\nb');
  M.restore(d);
  assert.equal(M.plain(d), 'a\nb\nc');
});

test('normalize completa y rechaza versiones nuevas', () => {
  const d = M.createDoc('a');
  delete d.marks;
  assert.deepEqual(M.normalize(d).marks, []);
  assert.throws(() => M.normalize({ ...d, v: 99 }));
});

test('marcas: capas y borrado', () => {
  const d = M.createDoc('a b');
  const w = d.cur[0].ws[0];
  const m1 = M.addMark(d, { type: 'subrayado', ws: [w], color: 'azul' });
  M.addMark(d, { type: 'subrayado', ws: [w], color: 'rojo' });
  assert.equal(d.marks.length, 2);
  d.items[m1] = { kind: 'tarea', state: 'pendiente' };
  M.removeAnnotation(d, m1);
  assert.equal(d.marks.length, 1);
  assert.equal(d.items[m1], undefined);
});

test('selección que cruza versos: final de uno, versos enteros y comienzo de otro', () => {
  const d = M.createDoc('uno dos tres\ncuatro cinco\n\nseis siete ocho\nnueve');
  const L = d.cur.filter((l) => !l.gap);
  const ws = [L[0].ws[2], ...L[1].ws, ...L[2].ws.slice(0, 2)];
  const id = M.selectionToTray(d, { words: ws });
  assert.ok(id);
  const u = d.tray[0];
  assert.equal(u.kind, 'bloque');
  assert.deepEqual(u.from, { a: 1, b: 3 });
  assert.deepEqual(u.lines.map((l) => (l.gap ? '/' : l.ws.map((w) => d.words[w].t).join(' '))), ['tres', 'cuatro cinco', '/', 'seis siete']);
  assert.equal(M.plain(d), 'uno dos\n\nocho\nnueve');
});

test('elaborar un tramo que cruza versos deja la marca después del verso parcial', () => {
  const d = M.createDoc('uno dos\ntres cuatro\ncinco');
  const L = d.cur;
  const id = M.elaborate(d, { words: [L[0].ws[1], L[1].ws[0]] });
  assert.ok(id);
  assert.deepEqual(d.cur.map((l) => (l.slot ? '#' : l.ws.map((w) => d.words[w].t).join(' '))), ['uno', '#', 'cuatro', 'cinco']);
});

test('elaborar una sola palabra', () => {
  const d = M.createDoc('uno dos\ntres');
  assert.ok(M.elaborate(d, { words: [d.cur[0].ws[0]] }));
  assert.equal(d.elab[0].doc.cur[0].ws.length, 1);
});

test('el título es el verso 0, con palabras propias que conservan su identidad', () => {
  const d = M.createDoc('uno dos', { title: 'La casa vacía' });
  assert.deepEqual(d.tit.ws.map((w) => M.text(d, w)), ['La', 'casa', 'vacía']);
  const [la, casa, vacia] = d.tit.ws;
  M.setTitle(d, 'La casa  sola y vacía');
  assert.equal(d.title, 'La casa sola y vacía');
  assert.equal(d.tit.ws[0], la);
  assert.equal(d.tit.ws[1], casa);
  assert.equal(d.tit.ws[4], vacia, 'las palabras que no cambian siguen siendo las mismas (y sus marcas también)');
  assert.deepEqual(M.withTitle(d)[0], d.tit);
  // un documento de antes, sin palabras en el título: se arman al leerlo
  const viejo = M.createDoc('uno', { title: 'Viejo título' });
  delete viejo.tit;
  const n = M.normalize(viejo);
  assert.deepEqual(n.tit.ws.map((w) => n.words[w].t), ['Viejo', 'título']);
  assert.equal(viejo.words[n.tit.ws[0]], undefined, 'no toca el documento leído');
});

test('linesIntoLine: versos enteros entran entre palabras de otro verso y desaparecen', () => {
  const d = M.createDoc('uno dos\ntres cuatro\ncinco seis\nsiete');
  const [a, b, c, e] = d.cur;
  assert.ok(M.linesIntoLine(d, [b.id, c.id], e.id, 0));
  assert.equal(d.cur.length, 2);
  assert.equal(M.lineText(d, d.cur[1]), 'tres cuatro cinco seis siete');
  assert.equal(M.lineText(d, d.cur[0]), 'uno dos');
  assert.equal(M.linesIntoLine(d, [a.id], a.id, 1), false);
});

test('mover todas las palabras de un verso a otro no deja un hueco blanco', async () => {
  const M = await import('../../js/model.js');
  const d = M.createDoc('uno dos\ntres\ncuatro cinco');
  const [a, b, c] = d.cur.filter(M.isVerse);
  assert.ok(M.moveWords(d, [...a.ws], c.id, 1));
  assert.equal(d.cur.filter(M.isVerse).length, 2);
  assert.ok(!d.cur.some((l) => M.isVerse(l) && !l.ws.length));
  assert.ok(M.moveWord(d, b.ws[0], c.id, 0));
  assert.equal(d.cur.filter(M.isVerse).length, 1);
  assert.equal(M.lineText(d, d.cur.find(M.isVerse)), 'tres cuatro uno dos cinco');
});
