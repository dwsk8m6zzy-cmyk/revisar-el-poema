import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PASOS, abarcar, lugarGlobo } from '../recorrido.js';

test('cada paso tiene lugar, nombre y una explicación breve', () => {
  for (const ps of Object.values(PASOS)) { assert.equal(new Set(ps.map((p) => p.t)).size, ps.length); for (const p of ps) assert.ok(p.s && p.t && p.x.length > 15 && p.x.length < 150, p.t); }
});
test('los botones que se explican existen', () => {
  const todo = ['index.html', 'app.js', 'subraya.js'].map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n');
  for (const p of PASOS.completa) for (const [, id] of p.s.matchAll(/#([\w]+)/g)) assert.ok(todo.includes(`id="${id}"`), id);
  for (const p of PASOS.guiada) for (const [, g] of p.s.matchAll(/data-g=(\w+)/g)) assert.ok(todo.includes(`data-g="${g}"`), g);
});
test('todos los botones de la barra están explicados', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), barra = html.slice(html.indexOf('<header id="barra">'), html.indexOf('</header>')), s = PASOS.completa.map((p) => p.s).join();
  // «Más» se abre solo durante el recorrido; las dos vistas van juntas en «Guiada y Completa»
  for (const [, id] of barra.matchAll(/<button id="(\w+)"/g)) if (!['mas', 'aguiada'].includes(id)) assert.match(s, new RegExp(`#${id}\\b`), id);
});
test('lo principal son pocos pasos', () => { const n = PASOS.completa.filter((p) => p.p).length; assert.ok(n >= 8 && n <= 11); });
test('el globo entra en la pantalla y no tapa lo iluminado si hay lugar', () => {
  const W = 1180, H = 820, w = 350, h = 200;
  const casos = { abajo: { left: 5, top: 5, right: 60, bottom: 40 }, arriba: { left: 900, top: 760, right: 1175, bottom: 815 }, derecha: { left: 10, top: 100, right: 400, bottom: 700 }, izquierda: { left: 700, top: 100, right: 1170, bottom: 700 }, '': { left: 10, top: 90, right: 1170, bottom: 720 } };
  for (const [lado, r] of Object.entries(casos)) { const g = lugarGlobo(r, W, H, w, h); assert.equal(g.lado, lado); assert.ok(g.left >= 12 && g.top >= 12 && g.left + w <= W - 12 && g.top + h <= H - 12); if (lado) assert.ok(g.left >= r.right || g.left + w <= r.left || g.top >= r.bottom || g.top + h <= r.top); }
  assert.equal(lugarGlobo(casos.abajo, W, H, w, h).flecha, 20.5);
});
test('varias cajas se iluminan juntas, sin salirse de la pantalla', () => assert.deepEqual(abarcar([{ left: 0, top: 10, right: 40, bottom: 50 }, { left: 60, top: 12, right: 99, bottom: 40 }], 100, 100), { left: 3, top: 4, right: 97, bottom: 56 }));
