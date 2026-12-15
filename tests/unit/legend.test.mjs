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
