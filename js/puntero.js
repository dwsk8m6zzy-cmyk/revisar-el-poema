// Puntero para señalar en clase, como el de PDF Expert. No escribe nada en el poema: una capa encima
// de la zona del poema dibuja trazos continuos por donde pasa el dedo, el lápiz o el mouse apretado.
// Los trazos quedan a pleno unos segundos y después se van transparentando. Cada toque nuevo vuelve a
// encender todos los que siguen a la vista: así se pueden señalar varias cosas y verlas a la vez.
// Solo se dibuja sobre el poema (no sobre botones, recuadros ni la columna de la derecha).
// Con dos dedos se desplaza el poema.

export const PLENO = 3000; // ms a pleno color después del último toque
export const DESVANECE = 1500; // ms que tarda en transparentarse del todo
const COLOR = '224, 80, 58'; // rojo cálido, como un puntero láser
const ANCHO = 4;

/** Intensidad (0 a 1) de los trazos, según el tiempo desde el último toque. */
export function intensidad(desde) {
  if (desde <= PLENO) return 1;
  return Math.max(0, 1 - (desde - PLENO) / DESVANECE);
}

export function crearPuntero(zona, { alCambiar, evitar = () => [], area = () => null } = {}) {
  let lienzo = null, ctx = null, cuadro = 0;
  let trazos = []; // cada uno, una lista de puntos { x, y }
  let actual = null; // el trazo que se está haciendo
  let ultimo = 0; // momento del último toque o movimiento con el dedo apoyado
  let cursor = null; // dónde está el mouse o el lápiz sin apretar (un punto chico)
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
    // y se achica al poema, con un poco de aire para subrayar debajo del último verso
    const a = area()?.getBoundingClientRect();
    if (a && a.width) { left = Math.max(left, a.left - 12); top = Math.max(top, a.top - 12); right = Math.min(right, a.right + 12); bottom = Math.min(bottom, a.bottom + 24); }
    const r = { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
    const dpr = window.devicePixelRatio || 1;
    Object.assign(lienzo.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    lienzo.width = Math.round(r.width * dpr); lienzo.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pedirCuadro();
  }

  /** Un trazo como una sola línea suave (curvas por los puntos medios): sin cortes ni puntitos. */
  function linea(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 1) { ctx.lineTo(pts[0].x + 0.01, pts[0].y); return ctx.stroke(); }
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    ctx.lineTo(pts.at(-1).x, pts.at(-1).y);
    ctx.stroke();
  }

  function dibujar() {
    cuadro = 0;
    if (!ctx) return;
    const k = actual ? 1 : intensidad(performance.now() - ultimo);
    if (k <= 0 && !actual) trazos = [];
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = ANCHO;
    // un solo valor de transparencia para todo: los trazos que se cruzan no se oscurecen en el cruce
    ctx.globalAlpha = 0.85 * k;
    ctx.strokeStyle = `rgb(${COLOR})`;
    for (const t of trazos) linea(t);
    ctx.globalAlpha = 1;
    if (cursor) { ctx.fillStyle = `rgba(${COLOR}, .7)`; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 4, 0, Math.PI * 2); ctx.fill(); }
    if (trazos.length && (actual || k > 0)) pedirCuadro();
  }
  function pedirCuadro() { if (!cuadro && ctx) cuadro = requestAnimationFrame(dibujar); }

  const punto = (e) => { const r = lienzo.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const medio = () => { let y = 0; for (const p of toques.values()) y += p.y; return y / toques.size; };

  function empezar(e) {
    actual = [punto(e)];
    trazos.push(actual);
    ultimo = performance.now(); // el toque vuelve a encender todos los trazos a la vista
    pedirCuadro();
  }

  // dentro del poema (con su aire), según lo que mide ahora: el poema pudo cambiar desde que se encendió
  const enPoema = (e) => {
    const a = area()?.getBoundingClientRect();
    return !a || !a.width || (e.clientX >= a.left - 12 && e.clientX <= a.right + 12 && e.clientY >= a.top - 12 && e.clientY <= a.bottom + 24);
  };

  function abajo(e) {
    e.preventDefault();
    medir(); // cada toque vuelve a medir: la capa queda siempre ajustada al poema que se ve
    if (!enPoema(e)) return;
    if (e.pointerType === 'touch') {
      toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (toques.size >= 2) {
        // el segundo dedo es para desplazar: el trazo que empezó el primero no cuenta
        if (actual) { trazos = trazos.filter((t) => t !== actual); actual = null; }
        desplazando = medio(); return;
      }
    }
    lienzo.setPointerCapture?.(e.pointerId);
    cursor = null;
    empezar(e);
  }
  function mueve(e) {
    if (e.pointerType === 'touch') {
      if (!toques.has(e.pointerId)) return;
      toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (desplazando != null) { const m = medio(); zona.scrollBy(0, desplazando - m); desplazando = m; return; }
    }
    if (actual) {
      if (!enPoema(e)) return; // fuera del texto no se dibuja
      const p = punto(e), u = actual.at(-1);
      if (Math.hypot(p.x - u.x, p.y - u.y) >= 1.5) actual.push(p);
      ultimo = performance.now();
      pedirCuadro();
    } else if (e.pointerType !== 'touch') { cursor = punto(e); pedirCuadro(); }
  }
  function arriba(e) {
    toques.delete(e.pointerId);
    if (!toques.size) desplazando = null;
    if (actual) { actual = null; ultimo = performance.now(); pedirCuadro(); }
  }
  const fuera = () => { cursor = null; pedirCuadro(); };
  // el poema se mueve: el lienzo lo acompaña y los trazos se corren con él, para seguir sobre sus palabras
  function alDesplazar() {
    if (!lienzo) return;
    const antes = lienzo.getBoundingClientRect(), a0 = area()?.getBoundingClientRect();
    const y0 = alDesplazar.y ?? a0?.top;
    medir();
    const despues = lienzo.getBoundingClientRect();
    const dy = a0 && y0 != null ? a0.top - y0 : 0;
    alDesplazar.y = a0?.top;
    const corr = dy - (despues.top - antes.top);
    if (corr) for (const tr of trazos) for (const q of tr) q.y += corr;
    pedirCuadro();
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
      lienzo.addEventListener('pointerleave', fuera);
      lienzo.addEventListener('wheel', rueda, { passive: false });
      document.body.append(lienzo);
      medir(); alDesplazar.y = area()?.getBoundingClientRect().top;
      addEventListener('resize', medir);
      addEventListener('scroll', alDesplazar, true);
      addEventListener('keydown', tecla);
      ro?.observe(zona);
      const a0 = area(); if (a0) ro?.observe(a0);
    } else {
      ro?.disconnect();
      cancelAnimationFrame(cuadro); cuadro = 0;
      lienzo.remove(); lienzo = ctx = null; trazos = []; actual = null; cursor = null; toques.clear(); desplazando = null;
      removeEventListener('resize', medir);
      removeEventListener('scroll', alDesplazar, true);
      removeEventListener('keydown', tecla);
    }
    alCambiar?.(si);
  }

  return { poner, activo: () => !!lienzo, medir };
}
