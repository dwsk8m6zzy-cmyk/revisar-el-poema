import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as L from '../../js/lista.js';

const poema = () => { const d = M.createDoc('Bajo la tierra,\nabandonada y a oscuras\nestá la semilla.'); M.setTitle(d, 'Semilla'); return d; };

test('tarea enganchada a palabras: lugar, estado y valoración', () => {
  const d = poema();
  const id = L.agregarTarea(d, { texto: '  Probá un verbo  que no explique ', ws: [d.cur[2].ws[0]] });
  const t = d.lista[0];
  assert.equal(t.texto, 'Probá un verbo que no explique');
  assert.equal(L.lugarTarea(d, t), 'v. 3');
  assert.equal(L.agregarTarea(d, { texto: '   ' }), null);
  L.valorar(d, id); assert.equal(t.valoracion, 'acuerdo');
  L.valorar(d, id); assert.equal(t.valoracion, 'conversar');
  L.valorar(d, id, 'sin'); assert.equal(t.valoracion, 'sin');
  L.alternarEstado(d, id); assert.equal(t.estado, 'hecha');
  assert.match(L.listaTexto(d), /^1\. \[completada\] Probá un verbo que no explique \(v\. 3\)$/);
});

test('«¿ya está hecha?» cuando el verso de una tarea cambió', () => {
  const d = poema();
  L.agregarTarea(d, { texto: 'Revisar el verbo', ws: [d.cur[2].ws[0]] });
  const t = d.lista[0];
  assert.equal(L.cambio(d, t), false);
  M.editWord(d, d.cur[2].ws[0], 'duerme');
  assert.equal(L.cambio(d, t), true);
  assert.equal(L.lugarTarea(d, t), 'v. 3'); // la palabra se reescribió: sigue en su verso
  L.alternarEstado(d, t.id);
  assert.equal(L.cambio(d, t), false); // hecha: ya no pregunta
});

test('título y varios versos; sobrevive a normalize limpia', () => {
  const d = poema();
  L.agregarTarea(d, { texto: 'Título y cierre', ws: [d.tit.ws[0], d.cur[0].ws[0], d.cur[2].ws[1]] });
  assert.equal(L.lugarTarea(d, d.lista[0]), 'título, vv. 1, 3');
  d.lista.push({ texto: '' }, { texto: 'x', estado: 'rara' });
  const n = M.normalize(JSON.parse(JSON.stringify(d)));
  assert.equal(n.lista.length, 2);
  assert.equal(n.lista[1].estado, 'pendiente');
  assert.ok(L.quitarTarea(n, n.lista[1].id));
});
