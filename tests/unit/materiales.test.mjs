import test from 'node:test';
import assert from 'node:assert/strict';
import { limpiar, desdeParametros, aParametros, carpetaClase, archivosClase, notaTexto, tiene } from '../../js/materiales.js';
import { entrada, enlace } from '../../js/biblioteca.js';
import { createDoc, normalize } from '../../js/model.js';

const M = { intencion: { quiso: 'Algo que crece', efecto: 'Que duela poco', dudas: 'El final', ayuda: 'creativa', espera: 'Ver el cierre' }, ensayo: { titulo: 'Crecer', texto: 'Texto del ensayo.' }, diario: { fecha: '2026-12-14', texto: 'Hoy llovió.' }, clase: '2026-12-16' };

test('limpiar: descarta lo vacío y lo que no vale; nada → null', () => {
  assert.equal(limpiar({}), null);
  assert.equal(limpiar({ intencion: { quiso: '  ' }, clase: '2026-12-16' }), null);
  assert.deepEqual(limpiar({ intencion: { ayuda: 'toda' , quiso: ' x ' } }), { intencion: { quiso: 'x' } });
  assert.deepEqual(limpiar({ diario: { fecha: 'ayer', texto: 'a' } }), { diario: { texto: 'a' } });
  assert.deepEqual(limpiar({ ensayo: { url: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMn/edit' }, diario: { url: 'javascript:x' } }), { ensayo: { url: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMn/edit' } });
});

test('la dirección del campus lleva y trae los cuatro documentos', () => {
  const e = entrada(enlace('', { texto: 'la sal\ndel mar', tipo: 'alumno', autor: 'Ana', titulo: 'Mar', materiales: M }));
  assert.deepEqual(e.materiales, M);
  assert.equal(entrada(enlace('', { texto: 'x' })).materiales, undefined);
  assert.deepEqual(desdeParametros({ intencion_quiso: 'a', sesion_ayuda: 'ambas' }), { intencion: { quiso: 'a', ayuda: 'ambas' } });
  assert.equal(aParametros(null), '');
});

test('el documento guarda los materiales y los conserva al normalizar', () => {
  const d = createDoc('la sal', { title: 'Mar', materiales: M });
  assert.ok(tiene(d.materiales));
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).materiales, M);
  assert.equal('materiales' in createDoc('la sal'), false);
});

test('carpeta y archivos de la clase', () => {
  const d = createDoc('la sal', { title: 'Mar / sal', author: 'Ana', materiales: M });
  assert.equal(carpetaClase(d), '2026-12-16 · Mar - sal');
  assert.deepEqual(archivosClase(d).map((f) => f.nombre), ['Nota de intención.txt', 'Micro ensayo.txt', 'Diario.txt']);
  assert.match(notaTexto(M), /^EL POEMA\n\nQué quise hacer con el poema\nAlgo que crece[\s\S]*Dónde tengo dudas\nEl final\n\n\nLA SESIÓN\n\nQué ayuda pido\nrevisión creativa\n\nQué espero de la sesión\nVer el cierre$/);
});
