import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.PARTITURA_LENGUA = 'en';
const { $t, faltan } = await import('../idioma.js');
const { NOMBRES, DICE, POR_PALABRA, TIPOS } = await import('../capas.js');
const { SIGNOS, PREGUNTA } = await import('../glosas.js');
await import('../figuras.js'); await import('../trama.js'); await import('../grafo.js'); await import('../implicito.js');

test('las tablas quedan en inglés', () => {
  assert.equal(NOMBRES.metrica, 'Meter'); assert.equal(POR_PALABRA.valencia.v[0][1], 'Positive'); assert.ok(TIPOS.causa.n && DICE.rima && SIGNOS.rima && PREGUNTA.rima[0]);
  assert.deepEqual([...faltan], []);
});
test('lo que se interpola no se traduce y los huecos pueden cambiar de lugar', () => {
  assert.equal($t`eco de ${'casa'}`, 'echo of casa');
  assert.equal($t`<b title="Alejar">${'Alejar'}</b>`, '<b title="Zoom out">Alejar</b>');
  assert.equal($t(' vez'), ' time');
  assert.equal($t`v${3}`, 'L3');
});
