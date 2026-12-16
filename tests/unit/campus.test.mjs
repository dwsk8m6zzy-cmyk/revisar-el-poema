// La pieza del campus (campus/revisar-el-poema.js) y la herramienta hablan el mismo contrato.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { entrada } from '../../js/biblioteca.js';
import { PARAMETROS } from '../../js/materiales.js';

const g = { URL };
vm.runInNewContext(readFileSync(new URL('../../campus/revisar-el-poema.js', import.meta.url), 'utf8'), g);
const R = g.RevisarElPoema;

const datos = {
  poema: 'Bajo la tierra,\nuna semilla.', titulo: 'Semilla', autor: 'Ana Pérez',
  intencion: { quiso: 'Algo que crece', efecto: 'Que pese', dudas: 'El final', ayuda: 'ambas', espera: 'Ver el cierre' },
  ensayo: { url: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMn/edit', titulo: 'Crecer' },
  diario: { url: 'https://docs.google.com/document/d/1ZyXwVuTsRqPoNm/edit', fecha: '2026-12-14' },
  clase: '2026-12-16',
};

test('los nombres de los parámetros son los mismos en el campus y en la herramienta', () => {
  assert.deepEqual({ ...R.PARAMETROS }, { ...PARAMETROS });
});

test('lo que manda el campus llega entero a la herramienta', () => {
  const u = R.enlace(datos);
  assert.ok(u.startsWith(R.APP + '#nuevo='));
  const e = entrada(u.slice(u.indexOf('#')));
  assert.equal(e.texto, datos.poema);
  assert.equal(e.tipo, 'alumno');
  assert.equal(e.autor, 'Ana Pérez');
  assert.equal(e.titulo, 'Semilla');
  assert.deepEqual(JSON.parse(JSON.stringify(e.materiales)), datos.intencion && {
    intencion: datos.intencion,
    ensayo: { titulo: 'Crecer', url: datos.ensayo.url },
    diario: { fecha: '2026-12-14', url: datos.diario.url },
    clase: '2026-12-16',
  });
});

test('descarta lo que no vale: ayuda desconocida, enlaces que no son web, fechas mal escritas', () => {
  const u = R.enlace({ poema: 'x', intencion: { ayuda: 'toda' }, ensayo: { url: 'javascript:alert(1)' }, clase: '16/12' });
  assert.equal(u, R.APP + '#nuevo=x&tipo=alumno');
});

test('la nota de intención tiene dos partes y una sola pregunta obligatoria', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(R.NOTA.map((p) => p.parte))), ['El poema', 'La sesión']);
  assert.deepEqual(JSON.parse(JSON.stringify(R.NOTA.flatMap((p) => p.campos.filter((c) => c.obligatorio).map((c) => c.clave)))), ['quiso']);
});
