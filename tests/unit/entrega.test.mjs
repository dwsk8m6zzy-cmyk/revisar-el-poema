import test from 'node:test';
import assert from 'node:assert/strict';
import { entregaHTML, prioridades, BLOQUES, EJERCICIOS } from '../../js/entrega.js';
import E from '../../docs/entrega/semilla.mjs';

test('cada bloque de la checklist tiene su ejercicio', () => {
  for (const b of Object.keys(BLOQUES)) assert.ok(EJERCICIOS[b], `falta el ejercicio del bloque ${b}`);
});

test('prioridades: como mucho tres, por cantidad de notas y luego por orden', () => {
  const p = prioridades(E.notas);
  assert.deepEqual(p.map((x) => x.b), [9, 3, 4]);
  assert.deepEqual(p[0].notas, [1, 6]);
  // sin bloque elegido, lo sugiere el operador
  assert.deepEqual(prioridades([{ operador: 'corte' }, { operador: 'supresion' }, { operador: 'union' }]).map((x) => x.b), [4, 9]);
});

test('la revisión sigue la plantilla: numeración, subrayados y notas', () => {
  const h = entregaHTML(E);
  assert.match(h, /<h1>Revisión de «Semilla»<\/h1><p class="sub">Mentoría individual<\/p>/);
  assert.match(h, /<span class="n">2<\/span><span class="ma">abandonada y a oscuras<\/span>/);
  assert.match(h, /<span class="n">13<\/span>no le deja ver el árbol que es hoy\./);
  assert.equal((h.match(/<li><em>/g) || []).length, E.notas.length);
  assert.match(h, /Revisar antes de decidir/);
  assert.match(h, /Sacar la explicación[\s\S]*Cambiá el «es»[\s\S]*Dos cortes para una oración/);
});

test('escapa el texto del poema', () => {
  const h = entregaHTML({ ...E, antes: ['a <b> & [[c]]'], notas: [] });
  assert.match(h, /a &lt;b&gt; &amp; <span class="ma">c<\/span>/);
});
