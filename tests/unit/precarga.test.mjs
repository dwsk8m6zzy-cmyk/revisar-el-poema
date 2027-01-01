import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// index.html pide con modulepreload todos los módulos que main.js importa (directa o indirectamente):
// así el navegador los baja a la vez, en lugar de descubrirlos nivel por nivel.
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

function grafo(f, vistos = new Set()) {
  if (vistos.has(f)) return vistos;
  vistos.add(f);
  const s = readFileSync(join(raiz, f), 'utf8');
  for (const m of s.matchAll(/^\s*import\s(?:[^'"]*?from\s+)?['"](\.[^'"]+)['"]/gm)) grafo(join(dirname(f), m[1]).replace(/\\/g, '/'), vistos);
  return vistos;
}

test('index.html precarga exactamente los módulos del arranque', () => {
  const html = readFileSync(join(raiz, 'index.html'), 'utf8');
  const precargados = new Set([...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]));
  const necesarios = grafo('js/main.js');
  assert.deepEqual([...necesarios].filter((f) => !precargados.has(f)), [], 'faltan en index.html');
  assert.deepEqual([...precargados].filter((f) => !necesarios.has(f)), [], 'sobran en index.html');
});
