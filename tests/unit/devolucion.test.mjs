import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as DV from '../../js/devolucion.js';
import { entregaHTML } from '../../js/entrega.js';

const poema = () => {
  const d = M.createDoc('Bajo la tierra, abandonada\nestá la semilla.\n\nNadie la ha regado', { title: 'Semilla' });
  M.editWord(d, d.cur[1].ws[0], 'duerme');
  M.toTray(d, d.cur[0].ws[3]);
  return d;
};

test('antes y después: lo que cambió va entre [[ ]], y el blanco separa estrofas', () => {
  const E = DV.datosEntrega(poema(), { fecha: '2026-12-16T12:00:00' });
  assert.deepEqual(E.antes, ['Bajo la tierra, [[abandonada]]', '[[está]] la semilla.', '', 'Nadie la ha regado']);
  assert.deepEqual(E.despues, ['Bajo la tierra,', '[[duerme]] la semilla.', '', 'Nadie la ha regado']);
  assert.equal(E.fechaTexto, '16 de diciembre de 2026');
});

test('una nota por verso que cambió, con su operador, su lugar y su bloque', () => {
  const n = DV.notasCalculadas(poema());
  assert.deepEqual(n.map((x) => [x.clave, x.operador, x.lugar, x.bloque]), [['v1', 'supresion', 'v. 1', 9], ['v2', 'sustitucion', 'v. 2', 1]]);
  assert.match(n[1].texto, /^«está la semilla» pasa a «duerme la semilla»\.$/);
  assert.equal(DV.lugarDe([5, 3, 4, 9]), 'vv. 3–5, 9');
});

test('marcas del lápiz que juzgan, con cita, verso y relevancia', () => {
  const d = poema();
  d.strokes.push({ id: 'k1', type: 'sello', w: d.cur[3].ws[0], items: [{ s: 'funciona' }, { s: 'rel-alta' }] });
  d.strokes.push({ id: 'k2', type: 'figura', ws: [...d.cur[1].ws], look: { h0: [], h1: [{ s: 'a-revisar' }] } });
  d.strokes.push({ id: 'k3', type: 'sello', w: d.cur[0].ws[0], items: [{ s: 'sube' }] }); // no juzga
  const m = DV.marcasCalculadas(d);
  assert.deepEqual(m.map((x) => [x.id, x.tipo, x.cita, x.v, x.alta]), [['k1', 'funciona', 'Nadie', '3', true], ['k2', 'a-revisar', 'duerme la semilla.', '2', false]]);
});

test('lo que escribe el mentor gana sobre lo calculado, y se puede quitar una nota', () => {
  const d = poema();
  DV.anotar(d, 'notas.v2.texto', 'El verbo pone a la semilla en reposo.');
  DV.anotar(d, 'notas.v1.quitar', true);
  DV.anotar(d, 'lectura.queda', 'Me queda la semilla.');
  DV.anotar(d, 'foco.bloque', 3);
  const E = DV.datosEntrega(d);
  assert.deepEqual(E.notas.map((x) => x.texto), ['El verbo pone a la semilla en reposo.']);
  assert.equal(E.lectura.queda, 'Me queda la semilla.');
  assert.equal(E.foco.bloque, 3);
  // borrar deja lo calculado
  DV.anotar(d, 'notas.v2.texto', '');
  assert.match(DV.datosEntrega(d).notas[0].texto, /pasa a/);
  assert.equal(DV.leer(d, 'foco.bloque'), 3);
});

test('doc.entrega sobrevive a normalize, limpio', () => {
  const d = poema();
  d.entrega = { lectura: { queda: 'x', basura: [1, 2] }, vacio: '', f: () => 1 };
  const n = M.normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(n.entrega, { lectura: { queda: 'x' } });
  assert.equal('entrega' in M.normalize({ ...JSON.parse(JSON.stringify(d)), entrega: {} }), false);
});

test('la vista previa marca los campos que se corrigen; el PDF no los lleva', () => {
  const d = poema();
  const E = DV.datosEntrega(d);
  const ed = entregaHTML(E, { editable: true });
  for (const c of ['lectura.queda', 'lectura.detuve', 'notas.v2.texto', 'notas.v2.utilidad', 'foco.objetivo', 'foco.logro', 'lecturaModelo.obra', 'patron.texto', 'cierre', 'cita']) assert.ok(ed.includes(`data-campo="${c}"`), c);
  const pdf = entregaHTML(E);
  assert.ok(!pdf.includes('data-campo') && !pdf.includes('contenteditable'));
  assert.ok(!pdf.includes('Lectura devuelta'), 'sin lectura escrita, la sección no va al PDF');
});

test('la devolución como texto, para copiar y compartir', () => {
  const d = poema();
  DV.anotar(d, 'lectura.queda', 'Me queda la semilla.');
  const s = DV.devolucionTexto(DV.datosEntrega(d, { mentor: 'Mentor' }));
  assert.match(s, /^Devolución de «Semilla»/);
  assert.match(s, /LECTURA DEVUELTA\n\nMe queda la semilla\.\n— Mentor/);
  assert.match(s, /1\. Supresión \(v\. 1\)/);
  assert.match(s, /OBRA CITADA/);
});
