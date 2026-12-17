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
  assert.equal(r.text, 'v3 ↦ sustitución (propuesto): «está la semilla» pasa a «duerme la semilla». Fundamento: ritmo, concreción (imaginario). El verbo da reposo sin nombrarlo.');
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
  assert.deepEqual(m.grupos.find((g) => g.nombre === 'ritmo').items.slice(0, 2), ['acentuación', 'pausas']);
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
  assert.match(n.texto, /pasa a «duerme la semilla»\. Fundamento: ritmo\.$/);
});
