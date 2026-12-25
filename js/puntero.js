// Puntero con estela (para señalar en clase, como el de la vieja). No escribe nada en el poema:
// una capa encima de la zona del poema dibuja por donde pasa el dedo, el lápiz o el mouse,
// y el trazo se desvanece en menos de un segundo. Con dos dedos se desplaza el poema.

const VIDA = 750; // ms que tarda en desvanecerse un punto de la estela
const COLOR = '224, 80, 58'; // rojo cálido, como un puntero láser

export function crearPuntero(zona, { alCambiar, evitar = () => [] } = {}) {
  let lienzo = null, ctx = null, cuadro = 0;
  let puntos = []; // { x, y, t, corte }
  const toques = new Map();
  let desplazando = null;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => medir()) : null;

  function medir() {
    if (!lienzo) return;
    const z = zona.getBoundingClientRect();
    // la capa nunca tapa las barras (en el teléfono la de abajo queda sobre el poema): se recorta
    let { left, top, right, bottom } = z;
    for (const el of evitar()) {
      if (!el || el.hidden) continue;
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height || b.right <= left || b.left >= right || b.bottom <= top || b.top >= bottom) continue;
      if (b.width >= b.height) { if (b.top > (top + bottom) / 2) bottom = Math.min(bottom, b.top); else top = Math.max(top, b.bottom); }
      else if (b.left < (left + right) / 2) left = Math.max(left, b.right); else right = Math.min(right, b.left);
    }
    const r = { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
    const dpr = window.devicePixelRatio || 1;
    Object.assign(lienzo.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    lienzo.width = Math.round(r.width * dpr); lienzo.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function dibujar() {
    cuadro = 0;
    if (!ctx) return;
    const ahora = performance.now();
    puntos = puntos.filter((p) => ahora - p.t < VIDA);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 1; i < puntos.length; i++) {
      const a = puntos[i - 1], b = puntos[i];
      if (b.corte) continue;
      const k = 1 - (ahora - b.t) / VIDA;
      ctx.strokeStyle = `rgba(${COLOR}, ${0.75 * k})`;
      ctx.lineWidth = 2 + 5 * k;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    const u = puntos.at(-1);
    if (u && ahora - u.t < VIDA) {
      ctx.fillStyle = `rgba(${COLOR}, ${0.9 * (1 - (ahora - u.t) / VIDA)})`;
      ctx.beginPath(); ctx.arc(u.x, u.y, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (puntos.length) cuadro = requestAnimationFrame(dibujar);
  }

  function anotar(e, corte = false) {
    const r = lienzo.getBoundingClientRect();
    puntos.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), corte });
    if (!cuadro) cuadro = requestAnimationFrame(dibujar);
  }

  const medio = () => { let y = 0; for (const p of toques.values()) y += p.y; return y / toques.size; };

  function abajo(e) {
    e.preventDefault();
    if (e.pointerType === 'touch') {
      toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (toques.size >= 2) { desplazando = medio(); return; }
    }
    lienzo.setPointerCapture?.(e.pointerId);
    anotar(e, true);
  }
  function mueve(e) {
    if (e.pointerType === 'touch') {
      if (!toques.has(e.pointerId)) return;
      toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (desplazando != null) { const m = medio(); zona.scrollBy(0, desplazando - m); desplazando = m; return; }
      anotar(e);
      return;
    }
    // mouse y lápiz: la estela sigue también sin apretar (sirve con un proyector)
    anotar(e);
  }
  function arriba(e) {
    toques.delete(e.pointerId);
    if (!toques.size) desplazando = null;
  }
  const rueda = (e) => { e.preventDefault(); zona.scrollBy(0, e.deltaY); };
  const tecla = (e) => { if (e.key === 'Escape') poner(false); };

  function poner(si) {
    if (!!lienzo === si) return;
    if (si) {
      lienzo = document.createElement('canvas');
      lienzo.className = 'puntero';
      ctx = lienzo.getContext('2d');
      lienzo.addEventListener('pointerdown', abajo);
      lienzo.addEventListener('pointermove', mueve);
      lienzo.addEventListener('pointerup', arriba);
      lienzo.addEventListener('pointercancel', arriba);
      lienzo.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && puntos.length) puntos.push({ ...puntos.at(-1), corte: true }); });
      lienzo.addEventListener('wheel', rueda, { passive: false });
      document.body.append(lienzo);
      medir();
      addEventListener('resize', medir);
      addEventListener('keydown', tecla);
      ro?.observe(zona);
    } else {
      ro?.disconnect();
      cancelAnimationFrame(cuadro); cuadro = 0;
      lienzo.remove(); lienzo = ctx = null; puntos = []; toques.clear(); desplazando = null;
      removeEventListener('resize', medir);
      removeEventListener('keydown', tecla);
    }
    alCambiar?.(si);
  }

  return { poner, activo: () => !!lienzo, medir };
}
