import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tap, tapLook, clearLook, count, normEnd, endText, themeOf, migrateStroke, MAXN } from '../../js/heads.js';

test('intensidad: tocar de nuevo suma; el cuarto toque quita', () => {
  let e = [];
  e = tap(e, { s: 'sube' });
  assert.equal(count(e, 'sube'), 1);
  e = tap(tap(e, { s: 'sube' }), { s: 'sube' });
  assert.equal(count(e, 'sube'), MAXN);
  assert.equal(endText(e), '↑↑↑');
  e = tap(e, { s: 'sube' });
  assert.equal(count(e, 'sube'), 0);
});

test('una sola forma de cabeza por punta; los demás signos se combinan', () => {
  assert.equal(endText(tap([], { s: 'transicion' })), '≻');
  assert.deepEqual(tap(tap([], { s: 'vertice' }), { s: 'transicion' }), [{ s: 'transicion' }], 'una sola forma de cabeza por punta');
  let e = tap([], { s: 'vertice' });
  e = tap(e, { s: 'doble-barra' });
  assert.deepEqual(e, [{ s: 'doble-barra' }]);
  assert.deepEqual(tap(e, { s: 'doble-barra' }), []);
  // se toquen en el orden que se toquen, quedan en el orden de Peirce
  e = [];
  for (const it of [{ tema: 'A' }, { s: 'rel-alta' }, { s: 'positivo' }, { s: 'concreto' }, { s: 'sube' }, { s: 'vertice' }, { texto: 'eco' }]) e = tap(e, it);
  assert.equal(endText(e), '> ↑ ● ⊕ ▲ A «eco»');
});

test('el tema es uno por punta, en cualquier punta', () => {
  let lk = tapLook({ h0: [], h1: [] }, 'inicio', { tema: 'A' });
  lk = tapLook(lk, 'final', { tema: 'B' });
  assert.deepEqual([themeOf(lk.h0).tema, themeOf(lk.h1).tema], ['A', 'B']);
  lk = tapLook(lk, 'final', { tema: 'C' });
  assert.equal(themeOf(lk.h1).tema, 'C');
  lk = tapLook(lk, 'ambos', { s: 'rel-baja' });
  assert.equal(endText(lk.h0), '▼ A');
  assert.deepEqual(clearLook(lk, 'inicio').h0, []);
  assert.equal(endText(clearLook(lk, 'inicio').h1), '▼ C');
  assert.equal(endText([{ tema: 'auto' }], 'A.1'), 'A.1');
});

test('lo viejo se lee: un signo por punta, tema y relevancia aparte', () => {
  assert.deepEqual(normEnd('ninguno'), []);
  assert.deepEqual(normEnd('sube'), [{ s: 'sube', n: 1 }]);
  assert.deepEqual(normEnd({ texto: ' tesis ' }), [{ texto: 'tesis' }]);
  const m = migrateStroke({ type: 'nido', look: { h0: 'sube', h1: 'baja', t1: 'fin' }, tema: 'A', relevancia: 'alta-baja' });
  assert.equal(endText(m.look.h0), '↑ ▲ A');
  assert.equal(endText(m.look.h1), '↓ ▼ «fin»');
  assert.ok(!('tema' in m) && !('relevancia' in m));
  const st = migrateStroke({ type: 'sello', sign: 'positivo', tema: 'la casa', look: {} });
  assert.equal(endText(st.items), '⊕ la casa');
  // «Fuera de tema» ya no es una relevancia: pasa a ser un tema
  assert.equal(endText(migrateStroke({ type: 'nido', look: {}, relevancia: 'fuera' }).look.h0), '···');
  // lo que ya está al día no cambia
  assert.deepEqual(migrateStroke(m), m);
});

test('diagnóstico lingüístico y barras en texto', async () => {
  const { endText, tap } = await import('../../js/heads.js');
  let e = tap([], { s: 'agramatical' });
  e = tap(e, { s: 'no-funciona' });
  assert.equal(endText(e), '* ✗');
  assert.equal(endText(tap([], { s: 'anomalo' })), '#');
  assert.equal(endText([{ s: 'barra' }]), '⊣');
  assert.equal(endText([{ s: 'doble-barra' }]), '⫤');
  // es un interruptor: un segundo toque lo quita
  assert.equal(endText(tap(tap([], { s: 'variacion' }), { s: 'variacion' })), '');
});
