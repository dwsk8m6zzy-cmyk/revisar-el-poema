import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { CAPAS, cuantas, vista, borrarCapa, soloOriginal } from '../../js/capas.js';

function ejemplo() {
  const d = M.normalize(M.createDoc('Bajo la tierra profunda\nestá la semilla', { title: 'S' }));
  const [a, b] = d.cur[0].ws;
  d.marks = [{ id: 'm1', type: 'resaltado', color: 'amarillo', ws: [a] }, { id: 'm2', type: 'subrayado', color: 'azul', style: 'doble', ws: [a, b] }, { id: 'm3', type: 'subrayado', color: 'rojo', ws: [b] }];
  d.strokes = [{ id: 's1' }];
  d.notes = [{ id: 'n1', kind: 'nota', texto: 'x', ws: [a] }];
  return d;
}

test('cuenta cada capa', () => {
  assert.deepEqual(cuantas(ejemplo()), { resaltado: 1, subrayado: 2, lapiz: 1, conceptos: 1 });
  assert.deepEqual(CAPAS, ['resaltado', 'subrayado', 'lapiz', 'conceptos']);
});

test('ocultar no cambia el documento', () => {
  const d = ejemplo();
  assert.equal(vista(d, []), d);
  const v = vista(d, ['subrayado', 'lapiz']);
  assert.deepEqual(v.marks.map((m) => m.id), ['m1']);
  assert.equal(v.strokes.length, 0);
  assert.equal(v.notes.length, 1);
  assert.equal(d.marks.length, 3);
  assert.equal(d.strokes.length, 1);
});

test('borrar una capa deja las demás', () => {
  const d = ejemplo();
  assert.equal(borrarCapa(d, 'subrayado'), true);
  assert.deepEqual(d.marks.map((m) => m.id), ['m1']);
  assert.equal(borrarCapa(d, 'subrayado'), false);
  assert.equal(borrarCapa(d, 'conceptos'), true);
  assert.equal(d.notes.length, 0);
  assert.equal(borrarCapa(d, 'otra'), false);
});

test('solo el original: texto del inicio y sin capas', () => {
  const d = ejemplo();
  M.editWord(d, d.cur[0].ws[0], 'Sobre');
  d.fundamentos = { x: 1 };
  soloOriginal(d);
  assert.deepEqual(d.cur, d.orig);
  assert.deepEqual(cuantas(d), { resaltado: 0, subrayado: 0, lapiz: 0, conceptos: 0 });
  assert.deepEqual(d.fundamentos, { x: 1 });
});

test('densidad: qué capas tocan cada verso', async () => {
  const M = await import('../../js/model.js');
  const { densidad } = await import('../../js/capas.js');
  const d = M.createDoc('Bajo la tierra\nestá la semilla\nsin más');
  const [l1, l2] = d.cur;
  d.marks = [{ id: 'm1', type: 'resaltado', color: 'amarillo', ws: [l1.ws[2]] }, { id: 'm2', type: 'subrayado', color: 'azul', ws: [l1.ws[0], l2.ws[0]] }];
  d.strokes = [{ id: 's1', raw: { w: l2.ws[1], pts: [[0, 0]] } }];
  const D = densidad(d);
  assert.deepEqual([...D.get(l1.id)].sort(), ['resaltado', 'subrayado']);
  assert.deepEqual([...D.get(l2.id)].sort(), ['lapiz', 'subrayado']);
  assert.equal(D.has(d.cur[2].id), false);
});

test('blanco: saca palabras de la vista sin tocar el poema, y se vuelve a mostrar', async () => {
  const { blanco, blancoAlResto, quitarBlancos, blancosVigentes } = await import('../../js/capas.js');
  const d = M.createDoc('uno dos tres\ncuatro cinco', { title: 'Título' });
  const antes = M.plain(d);
  const [a, b] = d.cur[0].ws;
  assert.equal(blanco(d, [a, b]), 'puesto');
  assert.deepEqual(blancosVigentes(d), [a, b]);
  assert.equal(M.plain(d), antes, 'el texto no cambia');
  assert.equal(blanco(d, [a, b]), 'quitado');
  assert.deepEqual(blancosVigentes(d), []);
  assert.equal(blanco(d, ['nada']), null);
  // fragmento: solo el segundo verso a la vista (el título también queda en blanco)
  assert.ok(blancoAlResto(d, d.cur[1].ws));
  assert.equal(blancosVigentes(d).length, 4);
  assert.ok(d.tit.ws.every((w) => d.blancos.includes(w)));
  // sobrevive a guardar y abrir; lo que no existe se limpia
  const n = M.normalize(JSON.parse(JSON.stringify({ ...d, blancos: [...d.blancos, 'w-inexistente', 3] })));
  assert.deepEqual(n.blancos, d.blancos);
  assert.ok(quitarBlancos(d));
  assert.equal(quitarBlancos(d), false);
});

test('blanco: en pantalla se oculta lo que se apoya en las palabras en blanco; en el PDF, no', async () => {
  const { blanco } = await import('../../js/capas.js');
  const d = M.createDoc('uno dos tres\ncuatro cinco');
  const [a, b, c] = d.cur[0].ws; const [x, y] = d.cur[1].ws;
  d.marks = [{ id: 'm1', type: 'resaltado', color: 'amarillo', ws: [a, b] }, { id: 'm2', type: 'subrayado', color: 'azul', ws: [x] }];
  d.strokes = [{ id: 's1', type: 'tachar', ws: [c] }, { id: 's2', type: 'conexion', a: { w: a }, b: { w: y } }, { id: 's3', type: 'tachar', ws: [x] }];
  d.notes = [{ id: 'n1', kind: 'recuadro', ws: [a, b], concepto: 'imagen' }, { id: 'n2', kind: 'nota', ws: [x], texto: 'bien' }];
  blanco(d, [b, y]);
  const v = vista(d, [], { blancos: true });
  assert.deepEqual(v.marks.map((m) => m.ws), [[a], [x]]);
  assert.deepEqual(v.strokes.map((s) => s.id), ['s1', 's3']);
  assert.deepEqual(v.notes.map((n) => n.id), ['n2']);
  assert.equal(d.strokes.length, 3, 'el documento no cambia');
  assert.equal(vista(d, []), d, 'sin la opción (PDF), nada se oculta');
});

test('sinMarcas: quita todas las capas y deja el texto', async () => {
  const CA = await import('../../js/capas.js');
  const M = await import('../../js/model.js');
  const d = M.createDoc('uno dos\ntres');
  const w = d.cur[0].ws[0];
  d.marks = [{ id: 'm', type: 'resaltado', color: 'verde', ws: [w] }];
  d.strokes = [{ id: 's', type: 'sello', w }];
  const antes = JSON.stringify(d.cur);
  assert.equal(CA.sinMarcas(d), true);
  assert.equal(d.marks.length + d.strokes.length, 0);
  assert.equal(JSON.stringify(d.cur), antes);
  assert.equal(CA.sinMarcas(d), false);
});
