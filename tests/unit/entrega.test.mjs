import test from 'node:test';
import assert from 'node:assert/strict';
import { entregaHTML, pesos, plan, relieve, BLOQUES, EJERCICIOS, CONCIENCIA } from '../../js/entrega.js';
import E from '../../docs/entrega/semilla.mjs';

test('cada bloque tiene capacidad, ejercicio con criterio de logro y tres preguntas de conciencia', () => {
  for (const b of Object.keys(BLOQUES)) {
    assert.ok(BLOQUES[b].capacidad);
    assert.ok(EJERCICIOS[b]?.logro, `bloque ${b}`);
    assert.equal(CONCIENCIA[b].length, 3);
  }
});

test('relieve: sellos y juicios en tres direcciones, la relevancia alta primero', () => {
  const r = relieve([{ tipo: 'duda', cita: 'a' }, { tipo: 'acierto', cita: 'b' }, { tipo: 'explorar', cita: 'c', alta: true }, { tipo: 'no-funciona', cita: 'd' }, { tipo: 'otra', cita: 'e' }]);
  assert.deepEqual(r.conservar.map((x) => x.cita), ['b']);
  assert.deepEqual(r.explorar.map((x) => x.cita), ['c', 'a']);
  assert.deepEqual(r.reparar.map((x) => x.cita), ['d']);
});

test('foco: un solo bloque; pesa la relevancia y más lo que vuelve de poemas anteriores', () => {
  const notas = [{ bloque: 4 }, { bloque: 4 }, { bloque: 9 }];
  assert.equal(pesos(notas)[0].b, 4);
  assert.equal(pesos(notas, { reparar: [{ bloque: 9, alta: true, i: 0 }] })[0].b, 9);
  assert.equal(pesos(notas, undefined, [9])[0].b, 9);
  // sin bloque elegido, lo sugiere el operador
  assert.equal(pesos([{ operador: 'corte' }])[0].b, 4);
});

test('el plan tiene una tarjeta por dirección presente, no un número fijo', () => {
  const P = plan(E);
  assert.equal(P.foco, 9);
  assert.deepEqual(P.tarjetas.map((t) => t.dir), ['reparar', 'explorar', 'desarrollar']);
  assert.ok(P.despues.includes(3) && P.despues.includes(4));
  const solo = plan({ notas: [{ bloque: 3 }], marcas: [] });
  assert.deepEqual(solo.tarjetas.map((t) => t.dir), ['reparar']);
});

test('la revisión sigue la plantilla: numeración, subrayados y notas', () => {
  const h = entregaHTML(E);
  assert.match(h, /<h1>Revisión de «Semilla»<\/h1><p class="sub">Mentoría individual<\/p>/);
  assert.match(h, /<span class="n">2<\/span><span class="ma">abandonada y a oscuras<\/span>/);
  assert.match(h, /<span class="n">13<\/span>no le deja ver el árbol que es hoy\./);
  assert.equal((h.match(/<li><em>/g) || []).length, E.notas.length);
  assert.match(h, /Lectura devuelta[\s\S]*Lo que se puso de relieve[\s\S]*Revisión de «Semilla»[\s\S]*Tu foco[\s\S]*Tu próximo proceso/);
});

test('escapa el texto del poema', () => {
  const h = entregaHTML({ ...E, antes: ['a <b> & [[c]]'], notas: [] });
  assert.match(h, /a &lt;b&gt; &amp; <span class="ma">c<\/span>/);
});

test('categorías nuevas y propias: foco, ficha y PDF con su nombre', async () => {
  const { bloqueInfo, rotuloBloque, ejercicioDe, concienciaDe, BLOQUE_DE_OPERADOR } = await import('../../js/entrega.js');
  for (const [b, n] of [[11, 'Expansión'], [12, 'Condensación'], [13, 'Sinceridad'], [14, 'Contemporaneidad'], [15, 'Fuerza']]) assert.equal(BLOQUES[b].nombre, n);
  assert.equal(BLOQUE_DE_OPERADOR.expansion, 11);
  assert.equal(BLOQUE_DE_OPERADOR.condensacion, 12);
  const F = { ...E, foco: { bloque: 'p-abc' }, bloques: { 'p-abc': { nombre: 'Humor', capacidad: 'reírse con el poema' } } };
  assert.equal(bloqueInfo('p-abc', F).capacidad, 'reírse con el poema');
  assert.equal(rotuloBloque('p-abc', F), 'Humor');
  assert.equal(rotuloBloque(3, F), '3 · Verbos');
  assert.equal(concienciaDe('p-abc', F).length, 3);
  assert.match(ejercicioDe('p-abc', F).consigna, /reírse con el poema/);
  const P = plan(F);
  assert.equal(P.foco, 'p-abc');
  assert.match(P.objetivo, /reírse con el poema/);
  const html = entregaHTML(F);
  assert.match(html, /Humor/);
  assert.doesNotMatch(html, /undefined|null del Kit/);
  // una categoría propia que no viajó con el poema no rompe la ficha
  assert.equal(bloqueInfo('p-zzz', E).nombre, 'p-zzz');
});
