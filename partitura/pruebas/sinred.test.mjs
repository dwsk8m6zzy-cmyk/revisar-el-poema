import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const aca = new URL('../', import.meta.url), leer = (f) => readFileSync(new URL(f, aca), 'utf8');

test('la copia para abrir sin conexión nombra todos los archivos de la página, y ninguno de más', () => {
  const lista = [...leer('sinred.js').match(/const ARCHIVOS = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './').sort();
  const hay = [...readdirSync(aca).filter((f) => /\.(js|css)$/.test(f) && f !== 'sinred.js'), ...readdirSync(new URL('fuentes/', aca)).filter((f) => /\.(woff2|ttf)$/.test(f)).map((f) => `fuentes/${f}`)].sort();
  assert.deepEqual(lista, hay);
});

test('la página pide desde el comienzo todas las partes que necesita para abrir', () => {
  const van = ['app.js'];
  for (const f of van) for (const [, q] of leer(f).matchAll(/^[^\n]*?\bfrom '\.\/([\w-]+\.js)'/gm)) if (!van.includes(q)) van.push(q);
  assert.deepEqual([...leer('index.html').matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]).sort(), van.sort());
});
