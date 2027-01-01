// El primer minuto: el poema entero y una sola pregunta. Con las palabras que se tocan aparece la primera curva, al lado de cada verso.
// La cuenta (marcar, ordenar, valores, puntos) es pura; crearPrimero la pone en pantalla.
import { $t } from './idioma.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Cuánto vale cada una: las tres que se ordenaron, de más a menos; las demás quedan parejas. */
export const ALTOS = [100, 80, 60], BASE = 35;
/** e: { de: Map verso → palabra, orden: [verso…] }. Tocar otra palabra del mismo verso la reemplaza; la misma, la saca. */
export function elegirEn(e, l, w) { if (e.de.get(l) === w) { e.de.delete(l); e.orden = e.orden.filter((x) => x !== l); } else e.de.set(l, w); return e; }
/** Las más fuertes de todas, en orden: la que se toca pasa a ser la que sigue; otra vez, deja de estar. */
export function ordenarEn(e, l) { if (e.orden.includes(l)) e.orden = e.orden.filter((x) => x !== l); else if (e.orden.length < ALTOS.length && e.de.has(l)) e.orden.push(l); return e; }
export const valorDe = (e, l) => (e.de.has(l) ? ALTOS[e.orden.indexOf(l)] ?? BASE : null);
/** Lo que queda marcado: [[palabra, valor]], en el orden del poema. */
export const marcas = (e, ls) => ls.filter((l) => e.de.has(l)).map((l) => [e.de.get(l), valorDe(e, l)]);
/** Pone las marcas en un verso sin perder las que ya tenía: las que valían lo mismo o más quedan apenas por debajo. */
export function asentar(oigo, ws, w, v) { for (const x of ws) if (x !== w && oigo[x] >= v) oigo[x] = Math.max(0, v - 10); oigo[w] = v; return oigo; }

export function crearPrimero(caja, A) {
  let e, paso, ls, suelta = null; const $ = (s) => caja.querySelector(s);
  const pregunta = () => (paso === 1 ? $t('Tocá la palabra más fuerte de cada verso') : [$t('De todas esas, ¿cuál es la más fuerte?'), $t('¿Y cuál le sigue?'), $t('¿Y la tercera?')][e.orden.length] || $t('Esta es tu curva'));
  const bajo = () => {
    if (paso === 1) return e.de.size ? $t`${e.de.size} de ${ls.length}` : $t('La que más pesa cuando lo leés. No hay una respuesta correcta.');
    const i = ls.findIndex((q) => q.l === e.orden[0]); return i < 0 ? $t('Por ahora la curva es pareja: falta el punto más alto.') : $t`El punto más alto está en el verso ${i + 1} de ${ls.length}. ¿Es ahí donde la lectura se detiene?`;
  };
  function pintar() {
    caja.dataset.paso = paso; $('h2').textContent = pregunta(); $('.bajo').textContent = bajo();
    for (const b of caja.querySelectorAll('[data-w]')) { const l = b.closest('[data-l]').dataset.l, si = e.de.get(l) === b.dataset.w; b.setAttribute('aria-pressed', si); b.disabled = paso === 2 && !si; b.dataset.n = si && e.orden.includes(l) ? e.orden.indexOf(l) + 1 : ''; }
    const s = $('.sigue'); s.textContent = paso === 1 ? $t('Seguir') : $t('Verla en los carriles'); s.disabled = paso === 1 ? e.de.size < Math.min(2, ls.length) : !e.orden.length; $('.vuelve').hidden = paso === 1; curva();
  }
  function curva() {
    const c = $('.curva'), r0 = c.getBoundingClientRect(), an = r0.width, xs = ls.map((q) => { const f = caja.querySelector(`[data-l="${CSS.escape(q.l)}"]`), r = f.getBoundingClientRect(), v = valorDe(e, q.l); return { y: r.top + r.height / 2 - r0.top, v, x: 10 + ((an - 26) * (v || 0)) / 100 }; }), hay = xs.filter((p) => p.v != null);
    c.innerHTML = `<svg width="${an}" height="${r0.height}" aria-hidden="true">${xs.map((p) => `<path class="guia" d="M10 ${p.y}H${an - 8}"/>`).join('')}${hay.length > 1 ? `<path class="area" d="M10 ${hay[0].y}${hay.map((p) => `L${p.x} ${p.y}`).join('')}L10 ${hay.at(-1).y}Z"/><path class="linea" d="M${hay.map((p) => `${p.x} ${p.y}`).join('L')}"/>` : ''}${hay.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${p.v > BASE ? 7 : 5}"/>`).join('')}</svg>`;
  }
  function cerrar() { caja.hidden = true; caja.innerHTML = ''; A.visto(); removeEventListener('resize', curva); suelta?.focus?.({ preventScroll: true }); }
  caja.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.w) { const l = b.closest('[data-l]').dataset.l; if (paso === 1) elegirEn(e, l, b.dataset.w); else ordenarEn(e, l); return pintar(); }
    if (b.matches('.vuelve')) { paso = 1; return pintar(); }
    if (b.matches('.sigue')) { if (paso === 1) { paso = 2; return pintar(); } const m = marcas(e, ls.map((q) => q.l)), alto = e.orden[0]; cerrar(); return A.listo(m, alto); }
    if (b.matches('.mio')) { cerrar(); return A.mio(); } if (b.matches('.salta')) { cerrar(); return A.salta(); }
  });
  caja.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); cerrar(); A.salta(); } });
  return {
    abrir() {
      const d = A.poema(); ls = d.ls; e = { de: new Map(d.de), orden: [...d.orden] }; paso = 1; suelta = document.activeElement; caja.hidden = false;
      caja.innerHTML = `<header><h2 tabindex="-1"></h2><p class="bajo" aria-live="polite"></p></header><div class="centro"><div class="hojap"><h3>${esc(d.titulo)}</h3><div class="conc"><div class="vers">${ls.map((q) => `<p data-l="${esc(q.l)}" class="${q.blanco ? 'blanco' : ''}" style="--s:${q.sang || 0}">${q.ws.map((w) => `<button data-w="${esc(w.id)}" aria-pressed="false">${esc(`${w.pre || ''}${w.t}${w.post || ''}`)}</button>`).join(' ')}</p>`).join('')}</div><div class="curva"></div></div></div></div>
        <footer><button class="salta">${$t('Ir directo a los carriles')}</button><button class="mio">${$t('Usar un poema mío')}</button><span></span><button class="vuelve" hidden>${$t('Volver')}</button><button class="sigue fuerte"></button></footer>`;
      pintar(); addEventListener('resize', curva); document.fonts?.ready.then(() => { if (!caja.hidden) curva(); }); $('h2').focus({ preventScroll: true });
    },
    get abierto() { return !caja.hidden; },
  };
}
