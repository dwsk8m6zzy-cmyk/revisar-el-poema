import { test } from 'node:test';
import assert from 'node:assert/strict';
import { citaMLA, autorMLA, fechaLarga } from '../../js/cita.js';

const F = '2026-12-16T12:00:00Z';

test('autor: Apellido, Nombre; con coma se respeta; con más de dos palabras no se adivina', () => {
  assert.equal(autorMLA('Ana Pérez'), 'Pérez, Ana');
  assert.equal(autorMLA('Pérez Gómez, Ana María'), 'Pérez Gómez, Ana María');
  assert.equal(autorMLA('Ana María Pérez'), 'Ana María Pérez');
  assert.equal(autorMLA(''), '');
});

test('alumno: poema inédito, revisado por el mentor, sesión de mentoría, versión, Laboratorio, fecha', () => {
  assert.equal(
    citaMLA({ title: 'Mar de sal', author: 'Ana Pérez', tipo: 'alumno', updated: F }, { mentor: 'Laura Méndez', version: 3 }),
    'Pérez, Ana. «Mar de sal». Poema inédito, revisado por Laura Méndez, sesión de mentoría, versión 3, Laboratorio del Poeta, 16 de diciembre de 2026.');
});

test('sin mentor ni versión; visitante: encuentro', () => {
  assert.equal(citaMLA({ title: 'Lluvia', author: 'Beto Gómez', tipo: 'visitante', updated: F }),
    'Gómez, Beto. «Lluvia». Poema inédito, encuentro, Laboratorio del Poeta, 16 de diciembre de 2026.');
});

test('título con signo final: no se duplica el punto; sin autor; poema propio', () => {
  assert.equal(citaMLA({ title: '¿Quién?', author: '', tipo: 'mentor', updated: F }),
    '«¿Quién?» Poema inédito, Laboratorio del Poeta, 16 de diciembre de 2026.');
});

test('autor consagrado: análisis del mentor', () => {
  assert.equal(citaMLA({ title: 'Masa', author: 'César Vallejo', tipo: 'autor', updated: F }, { mentor: 'Laura Méndez' }),
    'Vallejo, César. «Masa». Análisis de Laura Méndez, Laboratorio del Poeta, 16 de diciembre de 2026.');
  assert.equal(fechaLarga('2026-03-01T12:00:00Z'), '1 de marzo de 2026');
});
