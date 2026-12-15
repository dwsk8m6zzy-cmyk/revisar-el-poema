import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { defaultLegend, mergeLegend, colorLabel, isotopicChains, defaultRelations } from '../../js/legend.js';
import { t, setLang, missing } from '../../js/i18n.js';

test('cadena isotópica en orden de lectura con número de verso', () => {
  const d = M.createDoc('agua que cae\n\nla sed del río');
  const lg = defaultLegend();
  lg.colors.azul = { label: 'agua', kind: 'isotopia' };
  const [agua] = d.cur[0].ws;
  const [, sed, , rio] = d.cur[2].ws;
  M.addMark(d, { type: 'resaltado', color: 'azul', ws: [rio, agua] });
  M.addMark(d, { type: 'resaltado', color: 'azul', ws: [sed] });
  const [c] = isotopicChains(d, lg);
  assert.equal(c.label, 'agua');
  assert.deepEqual(c.items.map((x) => [x.t, x.n]), [['agua', 1], ['sed', 2], ['río', 2]]);
});

test('leyenda guardada se completa con el catálogo', () => {
  const lg = mergeLegend({ colors: { rojo: { label: 'tensión' } } });
  assert.equal(colorLabel(lg, 'rojo'), 'tensión');
  assert.equal(colorLabel(lg, 'verde'), 'Verde');
  assert.equal(defaultRelations().length, 7);
});

test('textos: los dos idiomas tienen las mismas claves', () => {
  assert.deepEqual(missing(), []);
  setLang('en');
  assert.equal(t('guardadoN', { n: 3 }), 'Save 3');
  setLang('es');
});

import { look, setEnd, setLabel, isSign, fromGrok, nestLook, SIGNS } from '../../js/legend.js';

test('lápiz: cada punta con su signo, cualquier combinación', () => {
  assert.equal(SIGNS.length, 14);
  let l = look();
  l = setEnd(l, 'principio', 'sube');
  l = setEnd(l, 'final', 'concreto');
  assert.deepEqual(l, { style: 'continuo', h0: 'sube', h1: 'concreto' });
  assert.deepEqual(setEnd(l, 'ambos', 'vertice'), { style: 'continuo', h0: 'vertice', h1: 'vertice' });
  assert.throws(() => setEnd(l, 'final', 'cruz'));
  assert.deepEqual(nestLook(), { style: 'continuo', h0: 'sube', h1: 'baja' });
});

test('lápiz: traducción de los trazos de la versión de Grok', () => {
  assert.deepEqual(fromGrok({ dash: 'wave', head: 'vertex', side: 'both' }), { style: 'ondulante', h0: 'vertice', h1: 'vertice' });
  assert.deepEqual(fromGrok({ head: 'vertex' }), { style: 'continuo', h0: 'ninguno', h1: 'vertice' });
  assert.deepEqual(fromGrok({ head: 'risefall', side: 'both' }), { style: 'continuo', h0: 'sube', h1: 'baja' });
  assert.deepEqual(fromGrok({ end: 'fo', head: 'none' }), { style: 'continuo', h0: 'concreto', h1: 'abstracto' });
  assert.deepEqual(fromGrok({ head: 'disc', side: 'start' }), { style: 'continuo', h0: 'concreto', h1: 'ninguno' });
  assert.deepEqual(fromGrok({ arrow: true }), { style: 'continuo', h0: 'ninguno', h1: 'vertice' });
});

test('libertad: signos libres y rótulos que conviven con los signos', () => {
  let l = setEnd(look(), 'principio', { texto: '  tesis ' });
  assert.deepEqual(l.h0, { texto: 'tesis' });
  l = setEnd(l, 'final', { trazo: 'M2 12 Q12 2 22 12' });
  assert.deepEqual(l.h1, { trazo: 'M2 12 Q12 2 22 12' });
  assert.deepEqual(setEnd(l, 'final', { trazo: 'M0 0L4 4', nombre: ' espiga ' }).h1, { trazo: 'M0 0L4 4', nombre: 'espiga' });
  assert.equal(isSign({ texto: '' }), false);
  assert.throws(() => setEnd(l, 'final', { texto: '   ' }));
  l = setEnd(look(), 'ambos', 'sube');
  l = setLabel(l, 'principio', 'A');
  l = setLabel(l, 'medio', 'eco del agua');
  assert.deepEqual(l, { style: 'continuo', h0: 'sube', h1: 'sube', t0: 'A', tm: 'eco del agua' });
  assert.equal('t0' in setLabel(l, 'principio', ''), false);
});
