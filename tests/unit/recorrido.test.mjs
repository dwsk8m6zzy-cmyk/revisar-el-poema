import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PASOS, abarcar, lugarGlobo } from '../../js/recorrido.js';
import { t, setLang } from '../../js/i18n.js';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('recorrido: cada paso tiene su nombre y una explicación breve, en los dos idiomas', () => {
  for (const lang of ['es', 'en']) {
    setLang(lang);
    for (const p of PASOS) {
      const tt = t('rc_' + p.k + '_t'), x = t('rc_' + p.k + '_x');
      assert.ok(tt !== 'rc_' + p.k + '_t' && x.length > 15 && x.length < 160, `${lang} ${p.k}`);
    }
  }
  setLang('es');
});

test('recorrido: todos los botones de la barra lateral y de la de arriba están explicados', () => {
  const s = PASOS.map((p) => p.s).join();
  const barras = html.slice(html.indexOf('<header class="top">'), html.indexOf('</header>')) + html.slice(html.indexOf('<nav class="rail"'), html.indexOf('</nav>'));
  // lo de «Más» se explica en el paso de Más; la devolución de la barra lateral está oculta (va arriba)
  for (const [tag, id] of barras.matchAll(/<button([^>]*) id="(\w+)"/g).map((m) => [m[1], m[2]])) {
    if (/data-e="mas"/.test(tag) && id !== 'ayudaRail') continue;
    if (id === 'devRail') continue;
    assert.match(s, new RegExp(`#${id}\\b`), id);
  }
});

test('recorrido: lo principal son pocos pasos', () => { const n = PASOS.filter((p) => p.p).length; assert.ok(n >= 8 && n <= 14, String(n)); });

test('recorrido: el globo entra en la pantalla y no tapa lo iluminado si hay lugar', () => {
  const W = 1180, H = 820, w = 350, h = 200;
  const casos = { abajo: { left: 5, top: 5, right: 60, bottom: 40 }, arriba: { left: 900, top: 760, right: 1175, bottom: 815 }, derecha: { left: 10, top: 100, right: 400, bottom: 700 }, izquierda: { left: 700, top: 100, right: 1170, bottom: 700 }, '': { left: 10, top: 90, right: 1170, bottom: 720 } };
  for (const [lado, r] of Object.entries(casos)) {
    const g = lugarGlobo(r, W, H, w, h);
    assert.equal(g.lado, lado);
    assert.ok(g.left >= 12 && g.top >= 12 && g.left + w <= W - 12 && g.top + h <= H - 12);
    if (lado) assert.ok(g.left >= r.right || g.left + w <= r.left || g.top >= r.bottom || g.top + h <= r.top);
  }
});

test('recorrido: varias cajas se iluminan juntas, sin salirse de la pantalla', () => {
  assert.deepEqual(abarcar([{ left: 0, top: 10, right: 40, bottom: 50 }, { left: 60, top: 12, right: 99, bottom: 40 }], 100, 100), { left: 3, top: 4, right: 97, bottom: 56 });
});
