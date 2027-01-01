// El dedo sobre un poema: un toque marca una palabra; deslizar de costado, varias, sin esperar; hacia arriba o hacia abajo, recorre el poema.
// Lo usan la vista guiada y las hojas. Escucha en la caja entera, porque también responde por sus botones.
const CORTO = 8, SIN_CLIC = 500;

/**
 * puede(): si ahora se puede marcar; pal(): las palabras, en orden de lectura, { id: su elemento }; esta(w): si ya está marcada;
 * muestra(trazo | undefined): lo que se está marcando, { ws, pon }; aplicar(ws, pon): al soltar; hacer(boton): un toque; clic(boton): si hay que esperar el clic del navegador.
 */
export function crearDedo(caja, { puede, pal, esta, muestra, aplicar, hacer, clic = () => false }) {
  let trazo = null, sinClic = -1e9, toca = null;
  const entre = (a, b) => { const o = [...pal().keys()], i = o.indexOf(a), j = o.indexOf(b); return o.slice(Math.min(i, j), Math.max(i, j) + 1); };
  /** La palabra que está bajo el dedo o, si cayó al costado, la más cercana de ese renglón. */
  function cerca(x, y) { let m = null, d = 1e9; for (const [w, r] of trazo.cajas) { const e = Math.max(0, r.top - y, y - r.bottom) * 6 + Math.max(0, r.left - x, x - r.right); if (e < d) { d = e; m = w; } } return m; }
  caja.addEventListener('pointerdown', (e) => {
    if (!e.target.closest?.('.vers') || !puede() || !e.isPrimary || e.button) return;
    trazo = { id: e.pointerId, x: e.clientX, y: e.clientY, va: false, cajas: [...pal()].map(([w, b]) => [w, b.getBoundingClientRect()]) }; trazo.w = cerca(e.clientX, e.clientY);
  });
  caja.addEventListener('pointermove', (e) => {
    if (trazo?.id !== e.pointerId) return; const dx = Math.abs(e.clientX - trazo.x), dy = Math.abs(e.clientY - trazo.y);
    if (!trazo.va) { if (e.pointerType === 'mouse' ? Math.max(dx, dy) < 5 : dx < CORTO || dx < dy) return; trazo.va = true; trazo.pon = !esta(trazo.w); try { caja.querySelector('.vers').setPointerCapture(e.pointerId); } catch { /* ya soltó */ } }
    const h = cerca(e.clientX, e.clientY); if (h === trazo.h) return; trazo.h = h; trazo.ws = entre(trazo.w, h); muestra(trazo);
  });
  const soltar = (e, vale) => { if (trazo?.id !== e.pointerId) return false; const t = trazo; trazo = null; if (!t.va) return false; sinClic = e.timeStamp; if (vale) aplicar(t.ws, t.pon); else muestra(); return true; };
  // después de deslizar rápido, el navegador puede perder el toque siguiente: con el dedo se responde al levantarlo, sin esperar el clic
  caja.addEventListener('pointerdown', (e) => { sinClic = -1e9; toca = e.isPrimary && e.pointerType !== 'mouse' ? { b: e.target.closest('button'), x: e.clientX, y: e.clientY } : null; }, true);
  caja.addEventListener('pointerup', (e) => { const t = toca; toca = null; if (soltar(e, true) || !t?.b || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10 || clic(t.b)) return; sinClic = e.timeStamp; hacer(t.b); });
  caja.addEventListener('pointercancel', (e) => { toca = null; soltar(e, false); });
  caja.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !(e.detail && e.timeStamp - sinClic < SIN_CLIC)) hacer(b); });
  return { entre, limpiar() { trazo = null; } };
}
/** Con el teclado se entra una sola vez al poema; adentro, las flechas van de palabra en palabra, y con Mayúsculas subrayan. */
export function enfocar(pal, w) { for (const e of pal.values()) e.tabIndex = -1; const e = pal.get(w); if (e) { e.tabIndex = 0; e.focus({ preventScroll: true }); } return e; }
/** La palabra a la que lleva una flecha del teclado desde w. versos: [{ ws }]. */
export function vecina(versos, w, tecla) {
  const o = versos.flatMap((f) => f.ws), i = o.findIndex((x) => x.id === w), d = { ArrowLeft: -1, ArrowRight: 1 }[tecla]; if (d) return o[i + d]?.id;
  const v = versos.findIndex((f) => f.ws.some((x) => x.id === w)), k = { ArrowUp: -1, ArrowDown: 1 }[tecla], s = k && versos[v + k]; return s?.ws[Math.min(versos[v].ws.findIndex((x) => x.id === w), s.ws.length - 1)]?.id;
}
/** Las palabras de un poema como botones. ls: [{ ws, sang, blanco }]. */
export const enBotones = (ls, esc) => ls.map((v) => `<p class="${v.blanco ? 'blanco' : ''}" style="--s:${v.sang || 0}">${v.ws.map((w) => `<button data-w="${esc(w.id)}" tabindex="-1" aria-pressed="false">${esc(`${w.pre || ''}${w.t}${w.post || ''}`)}</button>`).join('')}</p>`).join('');
