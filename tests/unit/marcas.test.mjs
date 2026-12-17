import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { marcar, borrarMarcas, capas, enUso, fondo, subrayados, marcasRegister } from '../../js/marcas.js';
import { leyenda, mergeLegend } from '../../js/legend.js';

const poema = () => M.createDoc('agua que cae\n\nla sed del río');

test('las capas se acumulan: dos colores y dos subrayados en la misma palabra', () => {
  const d = poema();
  const [agua, que] = d.cur[0].ws;
  assert.equal(marcar(d, { type: 'resaltado', color: 'amarillo', ws: [agua, que] }), 'puesto');
  marcar(d, { type: 'resaltado', color: 'azul', ws: [agua] });
  marcar(d, { type: 'subrayado', color: 'rojo', style: 'ondulante', ws: [agua] });
  marcar(d, { type: 'subrayado', color: 'rojo', style: 'punteado', ws: [agua] });
  const c = capas(d).get(agua);
  assert.deepEqual(c.res, ['amarillo', 'azul']);
  assert.deepEqual(c.sub.map((s) => s.style), ['ondulante', 'punteado']);
  assert.deepEqual(capas(d).get(que).res, ['amarillo']);
});

test('tocar de nuevo con la misma capa la quita; con otra palabra, la suma', () => {
  const d = poema();
  const [agua, que, cae] = d.cur[0].ws;
  marcar(d, { type: 'resaltado', color: 'verde', ws: [agua, que] });
  assert.equal(marcar(d, { type: 'resaltado', color: 'verde', ws: [que, cae] }), 'puesto');
  assert.equal(d.marks.length, 1); // la misma capa se extiende
  assert.deepEqual(d.marks[0].ws, [agua, que, cae]);
  assert.equal(marcar(d, { type: 'resaltado', color: 'verde', ws: [agua, que, cae] }), 'quitado');
  assert.equal(d.marks.length, 0);
  assert.equal(marcar(d, { type: 'resaltado', color: 'fucsia', ws: [agua] }), null);
});

test('borrar quita todas las capas o solo las de un color', () => {
  const d = poema();
  const [agua] = d.cur[0].ws;
  marcar(d, { type: 'resaltado', color: 'verde', ws: [agua] });
  marcar(d, { type: 'subrayado', color: 'azul', ws: [agua] });
  assert.equal(borrarMarcas(d, [agua], { color: 'azul' }), 1);
  assert.deepEqual(enUso(d), [{ color: 'verde', n: 1, nRes: 1 }]);
  borrarMarcas(d, [agua]);
  assert.equal(d.marks.length, 0);
});

test('aspecto: franjas que se reparten la altura y subrayados cada vez más abajo', () => {
  const f = fondo(['amarillo', 'azul']);
  assert.match(f, /background-size:100% 50%,100% 50%/);
  assert.match(f, /background-position:0 0%,0 100%/);
  const solo = fondo(['amarillo', 'azul'], { solo: 'azul' });
  assert.match(solo, /#e9c93c0d/); // lo demás casi transparente
  const [a, b] = subrayados([{ color: 'rojo', style: 'ondulante' }, { color: 'azul', style: 'doble' }]);
  assert.match(a, /svg/); // la ondulada es un dibujo que se repite
  assert.match(a, /repeat-x/);
  assert.equal(b.match(/linear-gradient/g).length, 2); // la doble, dos líneas
  assert.doesNotMatch(a + b, /text-decoration/); // Safari no lo dibujaba
  assert.ok(parseFloat(b.match(/padding-bottom:([\d.]+)/)[1]) > parseFloat(a.match(/padding-bottom:([\d.]+)/)[1]));
});

test('Registro: una línea por capa y por verso, con el nombre de la leyenda; el título es v0', () => {
  const d = poema();
  M.setTitle(d, 'Sed');
  const [agua] = d.cur[0].ws;
  const [, sed, , rio] = d.cur[2].ws;
  marcar(d, { type: 'resaltado', color: 'rojo', ws: [rio, agua, sed] });
  marcar(d, { type: 'subrayado', color: 'azul', style: 'cortado', ws: [sed] });
  const r = marcasRegister(d, leyenda('revision')).map((x) => x.text);
  assert.deepEqual(r, [
    'v1 resaltado rojo (problema de construcción): «agua»',
    'v2 resaltado rojo (problema de construcción): «sed» «río»',
    'v2 subrayado azul, cortado (sugerencia): «sed»',
  ]);
  {
    marcar(d, { type: 'resaltado', color: 'verde', ws: [d.tit.ws[0]] });
    assert.equal(marcasRegister(d, leyenda()).at(0).text, 'v0 resaltado verde (acierto): «Sed»');
  }
});

test('leyendas de partida y su copia guardada', () => {
  assert.equal(leyenda().colors.violeta.label, 'posibilidad compositiva');
  assert.equal(leyenda('isotopias').colors.azul.kind, 'isotopia');
  const lg = mergeLegend({ id: 'energia', colors: { rojo: { label: 'alta' } } });
  assert.equal(lg.id, 'energia');
  assert.equal(lg.colors.rojo.label, 'alta');
});

test('Registro: la cadena isotópica va al final, en orden de lectura', () => {
  const d = poema();
  const lg = leyenda('isotopias');
  lg.colors.azul.label = 'agua';
  const [agua] = d.cur[0].ws;
  const [, sed, , rio] = d.cur[2].ws;
  marcar(d, { type: 'resaltado', color: 'azul', ws: [rio, sed, agua] });
  assert.equal(marcasRegister(d, lg).at(-1).text, 'cadena isotópica (agua): «agua» v1, «sed» v2, «río» v2');
});

test('una isotopía cuenta solo sus palabras resaltadas, no los subrayados del mismo color', () => {
  const d = poema();
  const [a, b] = d.cur[0].ws;
  marcar(d, { type: 'resaltado', color: 'azul', ws: [a] });
  marcar(d, { type: 'subrayado', color: 'azul', ws: [a, b] });
  assert.deepEqual(enUso(d), [{ color: 'azul', n: 3, nRes: 1 }]);
});
