import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as K from '../../js/marcas.js';
import * as E from '../../js/ejemplario.js';

const poema = () => {
  const d = M.createDoc('Bajo la tierra,\nabandonada y a oscuras\nestá la semilla.', { title: 'Semilla', author: 'Ana Pérez' });
  return d;
};

test('claves de recurso: operadores, categorías, propios', () => {
  assert.ok(E.valido('op:corte'));
  assert.ok(E.valido('cat:ritmo'));
  assert.ok(E.valido('cat:pausas'));
  assert.ok(E.valido('propio:anáfora'));
  assert.ok(!E.valido('op:nada'));
  assert.ok(!E.valido('cat:inventada'));
  assert.ok(!E.valido('anáfora'));
  assert.equal(E.nombreRecurso('op:condensacion'), '\u{1D193} Condensación');
  assert.equal(E.nombreRecurso('cat:pausas'), 'pausas');
});

test('menú de recursos: operadores, nueve categorías con su nombre primero, propios al final', () => {
  const m = E.menuRecursos(['anáfora', 'anáfora', ' quiasmo ']);
  assert.equal(m[0].grupo, 'operadores');
  assert.equal(m.length, 1 + 9 + 1);
  const ritmo = m.find((g) => g.grupo === 'ritmo');
  assert.equal(ritmo.items[0].clave, 'cat:ritmo');
  assert.deepEqual(m.at(-1).items.map((x) => x.nombre), ['anáfora', 'quiasmo']);
});

test('una ficha guarda los versos enteros, con número y marcas, y la fuente en MLA', () => {
  const d = poema();
  const w = d.cur[1].ws[3]; // oscuras
  K.marcar(d, { type: 'resaltado', color: 'amarillo', ws: [w] });
  const f = E.crearFicha(d, { ws: [w] }, { recurso: 'cat:imagen', comentario: ' La oscuridad como lugar. ', fecha: '2026-12-18T10:00:00.000Z' });
  assert.equal(f.versos.length, 1);
  assert.equal(f.versos[0].n, 2);
  assert.deepEqual(f.versos[0].ps.map((p) => p.t), ['abandonada', 'y', 'a', 'oscuras']);
  assert.deepEqual(f.versos[0].ps[3].res, ['amarillo']);
  assert.equal(f.versos[0].ps[0].res, undefined);
  assert.equal(f.comentario, 'La oscuridad como lugar.');
  assert.equal(f.cita, 'Pérez, Ana. «Semilla».');
  assert.equal(f.publicar, false);
  assert.equal(E.textoFicha(f), 'imagen\n\nabandonada y a oscuras\n\nLa oscuridad como lugar.\n\nPérez, Ana. «Semilla». v. 2.');
});

test('varios versos y el título; nada elegido o recurso inválido no da ficha', () => {
  const d = poema();
  const f = E.crearFicha(d, { lines: [d.cur[2].id], ws: [d.tit.ws[0], d.cur[0].ws[0]] }, { recurso: 'op:corte' });
  assert.deepEqual(f.versos.map((v) => v.n), [0, 1, 3]);
  assert.match(E.textoFicha(f), /vv\. 1–3\.$/);
  assert.equal(E.crearFicha(d, { ws: [] }, { recurso: 'op:corte' }), null);
  assert.equal(E.crearFicha(d, { ws: [d.cur[0].ws[0]] }, { recurso: 'op:nada' }), null);
});

test('índice por recurso: solo lo que tiene fichas; la categoría entera incluye sus distinciones', () => {
  const d = poema();
  const ws = { ws: [d.cur[0].ws[0]] };
  const fs = [
    E.crearFicha(d, ws, { recurso: 'cat:pausas', fecha: '2026-12-01T00:00:00Z' }),
    E.crearFicha(d, ws, { recurso: 'cat:ritmo', fecha: '2026-12-03T00:00:00Z' }),
    E.crearFicha(d, ws, { recurso: 'op:corte', fecha: '2026-12-02T00:00:00Z' }),
    E.crearFicha(d, ws, { recurso: 'propio:anáfora', fecha: '2026-12-04T00:00:00Z' }),
  ];
  const ix = E.indice(fs);
  assert.deepEqual(ix.map((g) => g.grupo), ['operadores', 'ritmo', 'propios']);
  assert.deepEqual(ix[1].items.map((x) => [x.nombre, x.n]), [['ritmo', 1], ['pausas', 1]]);
  assert.deepEqual(E.delRecurso(fs, 'cat:ritmo').map((f) => f.recurso), ['cat:ritmo', 'cat:pausas']);
  assert.deepEqual(E.novedades(fs).map((f) => f.recurso), ['propio:anáfora', 'cat:ritmo', 'op:corte', 'cat:pausas']);
});

test('editar, limpiar y juntar dos listas (gana la cambiada más tarde; las borradas no vuelven)', () => {
  const d = poema();
  const a = E.crearFicha(d, { ws: [d.cur[0].ws[0]] }, { recurso: 'op:corte', fecha: '2026-12-01T00:00:00Z' });
  const b = E.crearFicha(d, { ws: [d.cur[1].ws[0]] }, { recurso: 'op:union', fecha: '2026-12-02T00:00:00Z' });
  const a2 = E.editar(a, { comentario: 'nuevo', recurso: 'op:nada' }, '2026-12-05T00:00:00Z');
  assert.equal(a2.recurso, 'op:corte');
  assert.equal(a2.comentario, 'nuevo');
  assert.equal(E.limpiar([a, a, { id: 'x', recurso: 'op:corte', versos: [] }, null]).length, 1);
  const j = E.juntar([a], [a2, b]);
  assert.equal(j.find((f) => f.id === a.id).comentario, 'nuevo');
  assert.equal(j.length, 2);
  assert.equal(E.juntar([a], [b], [b.id]).length, 1);
});

test('el almacén guarda el Ejemplario aparte y lo suma al recuperar una copia', async () => {
  const { Store, memoryBackend } = await import('../../js/store.js');
  const st = new Store(memoryBackend());
  const d = poema();
  const a = E.crearFicha(d, { ws: [d.cur[0].ws[0]] }, { recurso: 'op:corte' });
  const b = E.crearFicha(d, { ws: [d.cur[1].ws[0]] }, { recurso: 'op:union' });
  await st.setEjemplario({ fichas: [a], borradas: [] });
  const copia = await st.backup();
  copia.data.ejemplario = { fichas: [b], borradas: [] };
  await st.restoreBackup(copia);
  assert.equal((await st.ejemplario()).fichas.length, 2);
});
