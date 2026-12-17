import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as F from '../../js/fundamentos.js';

// «está» pasa a «duerme» en el verso 3: la comparación propone sustitución
const poema = () => {
  const d = M.createDoc('Bajo la tierra,\nabandonada y a oscuras\nestá la semilla.');
  M.editWord(d, d.cur[2].ws[0], 'duerme');
  return d;
};

test('propone, confirma y cambia operadores por menú', () => {
  const d = poema();
  const [f] = F.filas(d);
  assert.equal(f.n, 3);
  assert.deepEqual(f.propuestos, ['sustitucion']);
  assert.equal(f.confirmado, false);
  assert.ok(F.confirmar(d, f.clave));
  assert.equal(F.filas(d)[0].confirmado, true);
  F.alternarOp(d, f.clave, 'permutacion');
  assert.deepEqual(F.filas(d)[0].ops, ['sustitucion', 'permutacion']); // en el orden del catálogo
  F.alternarOp(d, f.clave, 'sustitucion');
  assert.deepEqual(F.filas(d)[0].ops, ['permutacion']);
  F.restaurarOps(d, f.clave);
  assert.deepEqual(F.filas(d)[0].ops, ['sustitucion']);
  assert.deepEqual(d.fundamentos, {});
});

test('fundamento: etiquetas del menú y texto libre; Registro de fundamentos', () => {
  const d = poema();
  const [f] = F.filas(d);
  F.alternarEtiqueta(d, f.clave, 'ritmo');
  F.alternarEtiqueta(d, f.clave, 'concreción');
  F.escribir(d, f.clave, 'el verbo da reposo sin nombrarlo');
  const [r] = F.registroFundamentos(d);
  assert.equal(r.text, 'v3 ↦ sustitución (propuesto): «está» ] «duerme». Fundamento: ritmo, concreción (imaginario). El verbo da reposo sin nombrarlo.');
  F.alternarEtiqueta(d, f.clave, 'ritmo');
  F.alternarEtiqueta(d, f.clave, 'concreción');
  F.escribir(d, f.clave, '');
  assert.deepEqual(d.fundamentos, {}); // vacío no deja restos
});

test('se guarda limpio y sobrevive a normalize', () => {
  const d = poema();
  const [f] = F.filas(d);
  F.confirmar(d, f.clave);
  F.alternarEtiqueta(d, f.clave, 'economía');
  d.fundamentos.basura = 3;
  d.fundamentos[f.clave].ops.push('inventado');
  const n = M.normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(n.fundamentos, { [f.clave]: { ops: ['sustitucion'], etiquetas: ['economía'] } });
});

test('análisis de uso: los más usados primero en el menú', () => {
  let u = F.contarUso({}, { ops: ['sustitucion'], etiquetas: ['tono', 'tono'] });
  u = F.contarUso(u, { etiquetas: ['ritmo'] });
  assert.equal(u.etiquetas.tono, 2);
  const m = F.menuEtiquetas(['mi razón'], u, ['ritmo']);
  assert.deepEqual(m.usadas, ['tono']); // ritmo ya está elegido
  assert.equal(m.grupos.length, 9);
  assert.deepEqual(m.grupos.find((g) => g.nombre === 'ritmo').items.slice(0, 3), ['acentuación', 'cadencia', 'pausas']); // «ritmo» ya está elegido
  assert.deepEqual(m.propias, ['mi razón']);
  assert.equal(F.categoriaDe('pausas').nombre, 'ritmo');
  assert.equal(new Set(F.ETIQUETAS).size, F.ETIQUETAS.length); // ninguna se repite entre categorías
});

import { notasCalculadas } from '../../js/devolucion.js';
test('la devolución toma los operadores elegidos y el fundamento', () => {
  const d = poema();
  const [f] = F.filas(d);
  F.alternarOp(d, f.clave, 'permutacion');
  F.alternarEtiqueta(d, f.clave, 'ritmo');
  const [n] = notasCalculadas(d);
  assert.equal(n.recurso, 'Sustitución y Permutación');
  assert.match(n.texto, /^«está» pasa a «duerme»\. Fundamento: ritmo\.$/);
});

test('operadores propios: expansión, condensación e integración, solo desde el menú', () => {
  const d = poema();
  const [f] = F.filas(d);
  F.alternarOp(d, f.clave, 'condensacion');
  const [r] = F.registroFundamentos(d);
  assert.match(r.text, /^v3 ↦ sustitución, \u{1D193} condensación:/u);
  assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(d))).fundamentos[f.clave].ops, ['sustitucion', 'condensacion']);
});

test('lista de uso: cuántas veces, qué queda fuera del menú, exportable', () => {
  const u = F.contarUso({}, { ops: ['condensacion'], etiquetas: ['pausas', 'pausas', 'mía'] });
  const tb = F.tablaUso(['mía'], u, ['tono']);
  const ritmo = tb.grupos.find((g) => g.nombre === 'ritmo').items.find((x) => x.e === 'pausas');
  assert.deepEqual(ritmo, { e: 'pausas', n: 2, visible: true, propia: false });
  assert.equal(tb.grupos.find((g) => g.nombre === 'enunciación').items.find((x) => x.e === 'tono').visible, false);
  assert.ok(!F.menuEtiquetas([], u, [], ['tono']).grupos.find((g) => g.nombre === 'enunciación').items.includes('tono'));
  const txt = F.usoTexto(tb);
  assert.match(txt, /^Fundamentos\n2\tpausas \(ritmo\)\n1\tmía \(propia\)/);
  assert.match(txt, /tono \(enunciación\) \[fuera del menú\]/);
  assert.match(txt, /Operadores\n1\t\u{1D193} condensación/u);
});

test('orden alfabético: categorías y distinciones; la categoría entera primero', () => {
  const m = F.menuEtiquetas();
  assert.deepEqual(m.grupos.map((g) => g.nombre), ['enunciación', 'estructura', 'imaginario', 'lenguaje', 'proyecto poético', 'ritmo', 'significación', 'sintaxis', 'sonoridad']);
  assert.deepEqual(m.grupos.find((g) => g.nombre === 'imaginario').items.slice(0, 5), ['imaginario', 'analogía', 'asociación', 'concreción', 'extrañamiento']);
});

test('las propias van en la categoría que se eligió, en su lugar alfabético', () => {
  const cats = { 'contemporaneidad': 'enunciacion', 'fuerza': 'lenguaje' };
  const m = F.menuEtiquetas(['contemporaneidad', 'fuerza', 'vieja'], {}, [], [], cats);
  assert.deepEqual(m.grupos.find((g) => g.id === 'enunciacion').items, ['enunciación', 'contemporaneidad', 'destinatario', 'distancia', 'focalización', 'perspectiva', 'tono', 'voz']);
  assert.ok(m.grupos.find((g) => g.id === 'lenguaje').items.includes('fuerza'));
  assert.deepEqual(m.propias, ['vieja']); // solo la que no tiene categoría queda aparte
  assert.equal(F.categoriaDe('fuerza', cats).nombre, 'lenguaje');
  assert.equal(F.categoriaDe('vieja', cats), null);
  const tb = F.tablaUso(['fuerza'], { etiquetas: { fuerza: 1 } }, [], cats);
  assert.equal(tb.propias.length, 0);
  assert.deepEqual(tb.grupos.find((g) => g.id === 'lenguaje').items.find((x) => x.e === 'fuerza'), { e: 'fuerza', n: 1, visible: true, propia: true });
  assert.match(F.usoTexto(tb), /^Fundamentos\n1\tfuerza \(lenguaje\)/);
});

test('tramo: solo lo que se tomó y lo que quedó', () => {
  assert.deepEqual(F.tramo('está la semilla.', 'duerme la semilla.'), { quita: 'está', pone: 'duerme' });
  assert.deepEqual(F.tramo('que no tiene testigos.', 'que no tiene nombre.'), { quita: 'testigos.', pone: 'nombre.' });
  assert.deepEqual(F.tramo('nadie la riega,', 'nadie la riega, despacio'), { quita: '', pone: 'despacio', ctx: 'riega,', lado: 'antes' });
  assert.deepEqual(F.tramo('la luz del agua', ''), { quita: 'la luz del agua', pone: '' });
  assert.deepEqual(F.tramo('a b c', 'c b a'), { quita: 'a b c', pone: 'c b a' });
});

test('el mismo porqué en otro verso, y los que faltan', () => {
  const d = poema();
  d.fundamentos = { x: { etiquetas: ['pausas'], texto: 'reposo' }, y: { etiquetas: ['tono'] } };
  assert.equal(F.copiarPorque(d, 'x', 'y'), true);
  assert.deepEqual(d.fundamentos.y, { etiquetas: ['tono', 'pausas'], texto: 'reposo' });
  assert.equal(F.copiarPorque(d, 'x', 'y'), false);
  assert.equal(F.sinPorque([{ etiquetas: [], texto: '' }, { etiquetas: ['a'], texto: '' }]).length, 1);
});

test('lema y variante, como en un aparato crítico', () => {
  assert.equal(F.lemaVariante('está la semilla.', 'duerme la semilla.'), '«está» ] «duerme»');
  assert.equal(F.lemaVariante('que no tiene testigos.', ''), '«que no tiene testigos» ] om.');
  assert.equal(F.lemaVariante('la luz del agua', 'la luz agua'), '«del» ] om.');
  assert.equal(F.lemaVariante('nadie la riega', 'nadie la riega despacio'), '«riega» ] «riega despacio»');
  assert.equal(F.lemaVariante('la noche', 'toda la noche'), '«la» ] «toda la»');
});
