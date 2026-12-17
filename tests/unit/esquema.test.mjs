import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as E from '../../js/esquema.js';

const poema = () => M.createDoc('Bajo la tierra,\nabandonada y a oscuras\nestá la semilla.');

// escribe como en la lista: Enter agrega un hermano, Tab sangra
function escribir(doc) {
  const id = E.nuevoEsquema(doc, 'La semilla');
  const e = E.esquemaDe(doc, id);
  const a = e.nodos[0].id;
  E.renombrarNodo(e, a, 'Encierro');
  const a1 = E.agregarDespues(e, a, 'tierra'); E.sangrar(e, a1);
  const a2 = E.agregarDespues(e, a1, 'oscuras');
  const b = E.agregarDespues(e, a2, 'Espera'); E.desangrar(e, b);
  return { e, a, a1, a2, b };
}

test('Enter, Tab y Mayúscula + Tab producen el árbol', () => {
  const d = poema();
  const { e } = escribir(d);
  assert.deepEqual(e.nodos.map((n) => [n.t, n.nivel]), [['Encierro', 0], ['tierra', 1], ['oscuras', 1], ['Espera', 0]]);
  const r = E.arbol(e);
  assert.equal(r.t, 'La semilla');
  assert.deepEqual(r.hijos.map((h) => [h.t, h.hijos.map((x) => x.t)]), [['Encierro', ['tierra', 'oscuras']], ['Espera', []]]);
  assert.equal(E.esquemaTexto(d, e), '«La semilla»[«Encierro»[«tierra», «oscuras»], «Espera»]');
});

test('no se sangra sin hermano arriba; sangrar lleva el subárbol; quitar sube a los hijos', () => {
  const d = poema();
  const { e, a, a1, b } = escribir(d);
  assert.equal(E.sangrar(e, a), false); // el primero no tiene a quién colgarse
  E.sangrar(e, b); // Espera pasa a colgar de Encierro
  assert.deepEqual(E.arbol(e).hijos[0].hijos.map((x) => x.t), ['tierra', 'oscuras', 'Espera']);
  E.desangrar(e, b);
  E.quitarNodo(e, a);
  assert.deepEqual(E.arbol(e).hijos.map((x) => x.t), ['tierra', 'oscuras', 'Espera']);
  assert.ok(E.anclar(e, a1, []));
});

test('binario aparece solo; el estricto señala lo que no es binario', () => {
  const d = poema();
  const { e } = escribir(d);
  const r = E.arbol(e);
  const b = E.binarios(e);
  assert.ok(b.binarios.includes(r.id) && b.binarios.includes(r.hijos[0].id)); // la raíz y Encierro tienen dos ramas
  assert.deepEqual(b.fuera, []);
  E.agregarDespues(e, e.nodos[3].id, 'Brote');
  e.estricto = true;
  assert.deepEqual(E.binarios(e).fuera, [r.id]); // la raíz ahora tiene tres
});

test('disposición: hojas en filas, padres en el medio; cadena en orden de lectura', () => {
  const d = poema();
  const { e } = escribir(d);
  const L = E.disponer(e);
  const f = (t) => L.nodos.find((n) => n.t === t);
  assert.equal(L.filas, 3);
  assert.equal(f('Encierro').fila, 0.5);
  assert.equal(f('Espera').fila, 2);
  assert.equal(f('La semilla').fila, 1.25);
  assert.equal(L.cols, 3);
  e.vista = 'cadena';
  assert.deepEqual(E.disponer(e).nodos.map((n) => n.t), ['La semilla', 'Encierro', 'tierra', 'oscuras', 'Espera']);
});

test('nodos anclados muestran sus versos; normalize limpia', () => {
  const d = poema();
  const { e, a1 } = escribir(d);
  E.anclar(e, a1, [d.cur[0].ws[2], d.cur[1].ws[3]]);
  assert.equal(E.versosNodo(d, e.nodos[1]), 'v1–v2');
  assert.match(E.esquemaTexto(d, e), /«tierra» \(v1–v2\)/);
  e.nodos[2].nivel = 7;
  const n = M.normalize(JSON.parse(JSON.stringify(d)));
  assert.equal(n.schemas[0].nodos[2].nivel, 2);
});

test('coma: una rama se reparte en hermanas; en el nombre, en ramas de primer nivel', () => {
  const d = poema();
  const id = E.nuevoEsquema(d, '');
  const e = E.esquemaDe(d, id);
  // en el nombre: «La semilla, Encierro, Espera» → raíz y dos ramas (aprovecha la rama vacía)
  const u = E.ramasDesdeNombre(e, 'La semilla, Encierro,  Espera');
  assert.equal(e.nombre, 'La semilla');
  assert.deepEqual(e.nodos.map((n) => [n.t, n.nivel]), [['Encierro', 0], ['Espera', 0]]);
  assert.equal(u, e.nodos[1].id);
  assert.equal(E.ramasDesdeNombre(e, 'sin coma'), null);
  // en una rama: «tierra, oscuras,» → la rama queda «tierra» y aparecen «oscuras» y una vacía para seguir
  const t = E.agregarDespues(e, e.nodos[0].id, ''); E.sangrar(e, t);
  const v = E.repartirComa(e, t, 'tierra, oscuras,');
  assert.deepEqual(e.nodos.map((n) => [n.t, n.nivel]), [['Encierro', 0], ['tierra', 1], ['oscuras', 1], ['', 1], ['Espera', 0]]);
  assert.equal(v, e.nodos[3].id);
  assert.equal(E.repartirComa(e, t, 'tierra'), null);
});
