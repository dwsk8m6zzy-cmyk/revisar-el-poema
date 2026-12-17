import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as C from '../../js/conceptos.js';

const poema = () => { const d = M.createDoc('Bajo la tierra,\nbajo la sombra\nestá la semilla.'); M.setTitle(d, 'Semilla'); return d; };

test('titulillo y recuadro: necesitan palabras y un nombre', () => {
  const d = poema();
  assert.equal(C.agregarConcepto(d, { kind: 'titulillo', concepto: 'anafora', ws: [] }), null);
  assert.equal(C.agregarConcepto(d, { kind: 'titulillo', concepto: '  ', ws: [d.cur[0].ws[0]] }), null);
  assert.equal(C.agregarConcepto(d, { kind: 'rara', concepto: 'x', ws: [d.cur[0].ws[0]] }), null);
  const a = C.agregarConcepto(d, { kind: 'titulillo', concepto: 'anafora', ws: [d.cur[0].ws[0], d.cur[1].ws[0]] });
  const b = C.agregarConcepto(d, { kind: 'recuadro', concepto: ' ritmo  ternario ', ws: d.cur[2].ws });
  assert.ok(a && b);
  assert.equal(b.concepto, 'ritmo ternario');
  assert.equal(C.nombreConcepto('anafora'), 'anáfora');
  assert.equal(C.nombreConcepto('anafora', 'en'), 'anaphora');
  assert.equal(C.nombreConcepto('ritmo ternario'), 'ritmo ternario');
  const r = C.conceptosRegister(d);
  assert.deepEqual(r.map((x) => x.text), [
    'v1–v2 titulillo (anáfora): «Bajo» «bajo»',
    'v3 recuadro (ritmo ternario): «está» «la» «semilla.»',
  ]);
});

test('conexión: dos partes distintas, con sus versos', () => {
  const d = poema();
  assert.equal(C.agregarConcepto(d, { kind: 'conexion', concepto: 'contraste', ws: [d.cur[0].ws[2]] }), null);
  assert.equal(C.agregarConcepto(d, { kind: 'conexion', concepto: 'contraste', ws: [d.cur[0].ws[2]], ws2: [d.cur[0].ws[2]] }), null);
  C.agregarConcepto(d, { kind: 'conexion', concepto: 'contraste', ws: [d.tit.ws[0]], ws2: [d.cur[2].ws[2]] });
  const [x] = C.conceptosRegister(d);
  assert.equal(x.v, 0);
  assert.equal(x.text, 'v0 conexión (contraste) v3: «Semilla» — «semilla.»');
  assert.equal(x.ws.length, 2);
});

test('notas: texto obligatorio, numeradas en el orden del poema', () => {
  const d = poema();
  assert.equal(C.agregarConcepto(d, { kind: 'nota', texto: '  ', ws: [d.cur[1].ws[2]] }), null);
  const tarde = C.agregarConcepto(d, { kind: 'nota', texto: 'La sombra pide un adjetivo menos previsible.', ws: [d.cur[1].ws[2]] });
  const temprano = C.agregarConcepto(d, { kind: 'nota', concepto: 'imagen', texto: 'Muy bien elegida.', ws: [d.cur[0].ws[1], d.cur[0].ws[2]] });
  const nums = C.numerarNotas(d);
  assert.deepEqual(nums.map((x) => [x.n, x.id]), [[1, temprano.id], [2, tarde.id]]);
  assert.equal(nums[0].ultima, d.cur[0].ws[2]);
  const r = C.conceptosRegister(d).map((x) => x.text);
  assert.deepEqual(r, ['v1 nota 1 (imagen): «la» «tierra,». Muy bien elegida.', 'v2 nota 2: «sombra». La sombra pide un adjetivo menos previsible.']);
  assert.equal(C.renombrarConcepto(d, tarde.id, 'Otra idea.'), true);
  assert.equal(tarde.texto, 'Otra idea.');
  assert.equal(C.renombrarConcepto(d, tarde.id, '   '), false);
});

test('se quita como cualquier anotación y normalize limpia lo que no se puede dibujar', () => {
  const d = poema();
  const a = C.agregarConcepto(d, { kind: 'recuadro', concepto: 'isotopia', ws: [d.cur[0].ws[2], d.cur[1].ws[2]] });
  assert.equal(M.findAnnotation(d, a.id).kind, 'notes');
  d.notes.push({ kind: 'conexion', concepto: 'x', ws: ['w1'] }, { kind: 'nota', ws: ['w1'] }, { kind: 'titulillo', concepto: 'y', ws: [d.cur[0].ws[0]] }, null);
  const n = M.normalize(JSON.parse(JSON.stringify(d)));
  assert.equal(n.notes.length, 2);
  assert.equal(C.conceptosUsados(n).isotopia, 1);
  M.removeAnnotation(n, a.id);
  assert.equal(n.notes.some((x) => x.id === a.id), false);
});
