import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as K from '../../js/marcas.js';
import * as C from '../../js/conceptos.js';
import { leyenda } from '../../js/legend.js';
import { lecturaVisual, escritoPorMentor } from '../../js/lectura.js';

const poema = () => M.createDoc('Me tiré a la pileta\ny veo cosas turbias\nreflejos, una mosca.\nMe quedo.', { title: 'Pileta' });
const versos = (d) => d.cur.filter((l) => !l.gap).map((l) => l.ws);

test('resaltados y subrayados: por color, con el nombre de la leyenda, sin puntuación y en orden', () => {
  const d = poema(); const v = versos(d);
  const lg = leyenda('revision'); lg.colors.azul = { label: 'agua', kind: 'isotopia' };
  K.marcar(d, { type: 'resaltado', color: 'verde', ws: [v[1][0], v[1][1]] });
  K.marcar(d, { type: 'resaltado', color: 'azul', ws: [v[2][0], v[0][4]] });
  K.marcar(d, { type: 'subrayado', color: 'rojo', style: 'ondulante', ws: [v[1][3]] });
  K.marcar(d, { type: 'subrayado', color: 'rosa', ws: [v[3][1]] });
  const L = lecturaVisual(d, lg);
  assert.deepEqual(L.resaltado, [
    'Isotopía «agua» (resaltado azul): «pileta», «reflejos» (vv. 1, 3). Juntas forman una red de sentido que atraviesa el poema.',
    'Acierto (resaltado verde): «y veo» (v. 2).',
  ]);
  assert.deepEqual(L.subrayado, ['Problema de construcción (subrayado rojo ondulante): «turbias» (v. 2).', 'Subrayado rosa: «quedo» (v. 4).']);
});

test('lápiz: juicios en orden conservar, explorar, revisar; conceptos con su nota y sus conexiones', () => {
  const d = poema(); const v = versos(d);
  d.strokes.push({ id: 'k1', type: 'sello', w: v[3][0], items: [{ s: 'no-funciona' }] });
  d.strokes.push({ id: 'k2', type: 'sello', w: v[0][4], items: [{ s: 'funciona' }, { s: 'rel-alta' }] });
  C.agregarConcepto(d, { kind: 'conexion', concepto: 'anafora', ws: [v[0][0]], ws2: [v[3][0]] });
  C.agregarConcepto(d, { kind: 'nota', concepto: 'imagen', texto: 'Se ve la escena.', ws: [v[2][1], v[2][2]] });
  const L = lecturaVisual(d, leyenda('revision'));
  assert.deepEqual(L.lapiz, ['Para conservar: «pileta» (v. 1), de relevancia alta.', 'Para revisar: «Me» (v. 4).']);
  assert.deepEqual(L.conceptos, ['Anáfora: «Me» con «Me» (vv. 1, 4).', 'Imagen: «una mosca» (v. 3). Se ve la escena.']);
});

test('cambios: lo que pasó de la primera versión a esta; sin marcas, todo vacío', () => {
  const d = poema();
  assert.deepEqual(lecturaVisual(d, leyenda()), { resaltado: [], subrayado: [], lapiz: [], conceptos: [], cambios: [] });
  const w = versos(d)[1][3];
  M.editWord(d, w, 'quietas');
  const c = lecturaVisual(d, leyenda()).cambios;
  assert.equal(c.length, 1);
  assert.match(c[0], /^V\. 2 · Sustitución: «turbias» pasa a «quietas»\.$/);
});

test('escritoPorMentor: solo cuenta lo que el mentor escribió', () => {
  assert.equal(escritoPorMentor(undefined), false);
  assert.equal(escritoPorMentor({ mentor: 'Ana', modalidad: 'Taller', lectura: { queda: ' ' } }), false);
  assert.equal(escritoPorMentor({ notas: { v1: { quitar: true } } }), false);
  assert.equal(escritoPorMentor({ cierre: 'Seguí así.' }), true);
  assert.equal(escritoPorMentor({ lectura: { imagine: 'una pileta' } }), true);
  assert.equal(escritoPorMentor({ marcas: { k1: { pregunta: '¿Y si…?' } } }), true);
});

test('lecturaTexto: un título por capa con algo, en mayúsculas, y sus renglones', async () => {
  const { lecturaTexto } = await import('../../js/lectura.js');
  const L = { resaltado: ['A.', 'B.'], subrayado: [], lapiz: ['C.'], conceptos: [], cambios: [] };
  assert.equal(lecturaTexto(L, { resaltado: 'Resaltados', subrayado: 'Subrayados', lapiz: 'Lápiz', conceptos: 'Conceptos', cambios: 'Cambios' }), 'RESALTADOS\n· A.\n· B.\n\nLÁPIZ\n· C.');
  assert.equal(lecturaTexto({ resaltado: [] }, { resaltado: 'R' }), '');
});

test('consignas: una por sentido de la leyenda presente, solo si se piden', async () => {
  const { lecturaVisual, CONSIGNAS } = await import('../../js/lectura.js');
  const M = await import('../../js/model.js');
  const d = M.createDoc('uno dos tres\ncuatro cinco');
  const ws = d.cur.flatMap((l) => l.ws || []);
  d.marks = [
    { id: 'm1', type: 'subrayado', color: 'rojo', style: 'continuo', ws: [ws[0]] },
    { id: 'm2', type: 'subrayado', color: 'rojo', style: 'continuo', ws: [ws[3]] },
    { id: 'm3', type: 'resaltado', color: 'verde', ws: [ws[1]] },
  ];
  const lg = { colors: { rojo: { label: 'Problema de construcción', kind: 'libre' }, verde: { label: 'acierto', kind: 'libre' } } };
  const sin = lecturaVisual(d, lg);
  assert.ok(!sin.subrayado.some((x) => x.startsWith('Para trabajar')));
  const con = lecturaVisual(d, lg, { consignas: true });
  assert.deepEqual(con.subrayado.filter((x) => x.startsWith('Para trabajar')), ['Para trabajar: ' + CONSIGNAS['problema de construcción']]);
  assert.deepEqual(con.resaltado.filter((x) => x.startsWith('Para trabajar')), ['Para trabajar: ' + CONSIGNAS.acierto]);
});

test('consignas: cada concepto del menú trae su definición y su ejercicio, una sola vez', async () => {
  const { lecturaVisual, GUIA_CONCEPTO } = await import('../../js/lectura.js');
  const M = await import('../../js/model.js');
  const C = await import('../../js/conceptos.js');
  const d = M.createDoc('uno dos tres\ncuatro cinco');
  const ws = d.cur.flatMap((l) => l.ws || []);
  C.agregarConcepto(d, { kind: 'titulillo', concepto: 'imagen', ws: [ws[0]] });
  C.agregarConcepto(d, { kind: 'titulillo', concepto: 'imagen', ws: [ws[3]] });
  C.agregarConcepto(d, { kind: 'titulillo', concepto: 'propio', ws: [ws[1]] });
  const L = lecturaVisual(d, null, { consignas: true });
  const g = L.conceptos.filter((x) => x.includes('Para trabajar'));
  assert.equal(g.length, 1);
  assert.ok(g[0].startsWith('Imagen: ' + GUIA_CONCEPTO.imagen.es));
  assert.ok(!lecturaVisual(d, null).conceptos.some((x) => x.includes('Para trabajar')));
});

test('tareasDevolucion: una tarea por consigna, con las palabras marcadas; respeta las vistas fuera del PDF', async () => {
  const { tareasDevolucion, CONSIGNAS } = await import('../../js/lectura.js');
  const M = await import('../../js/model.js');
  const C = await import('../../js/conceptos.js');
  const d = M.createDoc('uno dos tres\ncuatro cinco');
  const ws = d.cur.flatMap((l) => l.ws || []);
  d.marks = [
    { id: 'm1', type: 'subrayado', color: 'rojo', style: 'continuo', ws: [ws[0]] },
    { id: 'm2', type: 'subrayado', color: 'rojo', style: 'continuo', ws: [ws[3]] },
  ];
  C.agregarConcepto(d, { kind: 'titulillo', concepto: 'contraste', ws: [ws[1]] });
  const lg = { colors: { rojo: { label: 'problema de construcción', kind: 'libre' } } };
  const ts = tareasDevolucion(d, lg);
  assert.equal(ts.length, 2);
  assert.equal(ts[0].texto, CONSIGNAS['problema de construcción'][0].toUpperCase() + CONSIGNAS['problema de construcción'].slice(1));
  assert.deepEqual(ts[0].ws, [ws[0], ws[3]]);
  assert.ok(ts[1].texto.startsWith('Contraste: '));
  d.entrega = { sinCapas: { subrayado: true } };
  assert.equal(tareasDevolucion(d, lg).length, 1);
});

test('la misma cita en muchos versos se dice una vez, con cuántos versos; la consigna va pegada a su sentido', async () => {
  const { lecturaVisual, CONSIGNAS } = await import('../../js/lectura.js');
  const M = await import('../../js/model.js');
  const vs = []; for (let i = 0; i < 30; i++) vs.push('el agua baja ' + i);
  const d = M.createDoc(vs.join('\n'));
  const L = d.cur.filter((l) => l.ws?.length).map((l) => l.ws);
  d.marks = [];
  L.forEach((ws, i) => { if (i % 3 === 0) d.marks.push({ id: 'a' + i, type: 'resaltado', color: 'verde', ws: [ws[1]] }); if (i % 3 === 1) d.marks.push({ id: 'b' + i, type: 'resaltado', color: 'azul', ws: [ws[2]] }); });
  const lg = { colors: { verde: { label: 'acierto', kind: 'libre' }, azul: { label: 'sugerencia', kind: 'libre' } } };
  const r = lecturaVisual(d, lg, { consignas: true }).resaltado;
  assert.equal(r[0], 'Acierto (resaltado verde): «agua» (10 versos, entre el 1 y el 28).');
  assert.equal(r[1], 'Para trabajar: ' + CONSIGNAS.acierto);
  assert.ok(r[2].startsWith('Sugerencia (resaltado azul): «baja» (10 versos'));
  assert.equal(r[3], 'Para trabajar: ' + CONSIGNAS.sugerencia);
});

test('lápiz: el mismo juicio sobre la misma palabra en varios versos se dice una vez', async () => {
  const { lecturaVisual } = await import('../../js/lectura.js');
  const M = await import('../../js/model.js');
  const d = M.createDoc('el agua baja\nel agua baja\nla piedra quieta');
  const L = d.cur.filter((l) => l.ws?.length).map((l) => l.ws);
  d.strokes = [
    { id: 's1', type: 'sello', w: L[0][2], items: [{ s: 'funciona' }] },
    { id: 's2', type: 'sello', w: L[1][2], items: [{ s: 'funciona' }] },
    { id: 's3', type: 'sello', w: L[2][1], items: [{ s: 'funciona' }] },
  ];
  const l = lecturaVisual(M.normalize(d), null).lapiz;
  assert.deepEqual(l, ['Para conservar: «baja» (vv. 1–2).', 'Para conservar: «piedra» (v. 3).']);
});
