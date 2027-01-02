// Lápiz: reconocer la forma de un trazo y calcular cómo se dibuja.
// Módulo puro (sin DOM). Ver docs/DISENO.md, «Lápiz: la forma decide» y
// «Lápiz: una paleta, dos puntas».
//
// Un trazo se recibe como puntos [{x, y}] en coordenadas del poema (px desde
// la esquina del bloque del poema). El contexto describe lo que hay debajo:
//   ctx = { lines: [{ id, top, bottom, mid, right }], words: [{ id, line, x0, x1, y0, y1 }],
//           textLeft, em }
// La forma reconocida se guarda enganchada a palabras y versos, nunca a la
// posición en pantalla: si cambia el ancho o el tamaño de letra, el trazo sigue
// a sus palabras.

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function pathLength(pts) {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
  return s;
}

export function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

/** Vuelve a muestrear el trazo a pasos iguales: la mano va a velocidades distintas. */
export function resample(pts, step = 4) {
  if (pts.length < 2) return pts.map((p) => ({ x: p.x, y: p.y }));
  const out = [{ x: pts[0].x, y: pts[0].y }];
  let prev = out[0], acc = 0;
  for (let i = 1; i < pts.length; i++) {
    let a = prev, b = pts[i], d = dist(a, b);
    while (acc + d >= step && d > 0) {
      const k = (step - acc) / d;
      const q = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      out.push(q);
      a = q; d = dist(a, b); acc = 0;
    }
    acc += d;
    prev = b;
  }
  const last = pts[pts.length - 1];
  if (dist(out[out.length - 1], last) > step / 3) out.push({ x: last.x, y: last.y });
  return out;
}

/** Esquinas: puntos donde el trazo dobla más de `deg` grados en una ventana corta. */
export function corners(pts, { win = 3, deg = 50 } = {}) {
  const r = resample(pts, 4);
  const found = [];
  for (let i = win; i < r.length - win; i++) {
    const a = r[i - win], b = r[i], c = r[i + win];
    const a1 = Math.atan2(b.y - a.y, b.x - a.x), a2 = Math.atan2(c.y - b.y, c.x - b.x);
    let d = Math.abs(a2 - a1) * 180 / Math.PI;
    if (d > 180) d = 360 - d;
    if (d >= deg) found.push({ i, x: b.x, y: b.y, deg: d });
  }
  // juntar las de una misma esquina: quedarse con la más cerrada
  const merged = [];
  for (const c of found) {
    const last = merged[merged.length - 1];
    if (last && c.i - last.i <= win * 2) { if (c.deg > last.deg) merged[merged.length - 1] = c; } else merged.push(c);
  }
  return merged;
}

/** Garabato: ida y vuelta varias veces en poco alto (tachar). */
export function isScribble(pts) {
  if (pts.length < 8) return false;
  const b = bbox(pts);
  if (b.w < 22 || b.h > 40 || b.h > b.w * 0.6 || pathLength(pts) < b.w * 2.4) return false;
  let turns = 0, dir = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    if (Math.abs(dx) < 2) continue;
    const s = dx > 0 ? 1 : -1;
    if (dir && s !== dir) turns++;
    dir = s;
  }
  return turns >= 4;
}

/** Busca un lazo: el trazo vuelve cerca de donde pasó antes. Devuelve el tramo cerrado y la cola. */
export function findLoop(pts) {
  const r = resample(pts, 4);
  for (let j = 12; j < r.length; j++) {
    for (let i = 0; i < j - 10; i++) {
      if (dist(r[i], r[j]) < 9) {
        const ring = r.slice(i, j + 1);
        const b = bbox(ring);
        if (b.w < 14 || b.h < 10) continue;
        return { ring, head: r.slice(0, i + 1), tail: r.slice(j), box: b };
      }
    }
  }
  return null;
}

const nearestLine = (ctx, y) => {
  let best = null, bd = Infinity;
  for (const l of ctx.lines) { const d = Math.abs(l.mid - y); if (d < bd) { bd = d; best = l; } }
  return best;
};

const wordAt = (ctx, p, reach = 0) => {
  let best = null, bd = Infinity;
  for (const w of ctx.words) {
    const dx = p.x < w.x0 ? w.x0 - p.x : p.x > w.x1 ? p.x - w.x1 : 0;
    const dy = p.y < w.y0 ? w.y0 - p.y : p.y > w.y1 ? p.y - w.y1 : 0;
    const d = Math.hypot(dx, dy);
    if (d <= reach && d < bd) { bd = d; best = w; }
  }
  return best;
};

const wordsIn = (ctx, b) => ctx.words.filter((w) => {
  const cx = (w.x0 + w.x1) / 2, cy = (w.y0 + w.y1) / 2;
  return cx >= b.x0 && cx <= b.x1 && cy >= b.y0 && cy <= b.y1;
});

const wordsCrossed = (ctx, b) => ctx.words.filter((w) => w.x1 > b.x0 + 2 && w.x0 < b.x1 - 2 && w.y1 > b.y0 && w.y0 < b.y1);

/** Forma del signo de anidación según sus esquinas: corchete, paréntesis o llave. */
export function nestKind(pts) {
  const b = bbox(pts);
  if (b.h <= 0) return 'corchete';
  const cs = corners(pts).map((c) => (c.y - b.y0) / b.h);
  if (cs.some((f) => f > 0.3 && f < 0.7)) return 'llave';
  if (cs.some((f) => f <= 0.3) && cs.some((f) => f >= 0.7)) return 'corchete';
  return 'parentesis';
}

/**
 * Reconoce un trazo. Devuelve una forma enganchada a palabras y versos, o
 * { type: 'libre' } si no se parece a ninguna: lo libre siempre se acepta.
 *   tap       → { type: 'toque', w }            (sello o rótulo sobre una palabra; nada si no hay palabra)
 *   garabato  → { type: 'tachar', ws }
 *   margen izq. con las dos puntas hacia el texto → { type: 'nido', kind, la, lb }
 *   ida a la derecha y vuelta entre dos palabras  → { type: 'conexion', w0, w1 }
 *   cerrado   → { type: 'figura', shape: 'ovalo'|'rect', ws }
 *   raya recta justo debajo de las letras → { type: 'subrayar', ws }
 *   lazo con cola → { type: 'lazo', ws, w1 }
 *   abierto entre palabras → { type: 'linea', w0, w1 } (w1 null: punta libre)
 */
export function classify(pts, ctx) {
  if (!pts.length) return null;
  const em = ctx.em || 20;
  const b = bbox(pts);
  const len = pathLength(pts);
  const p0 = pts[0], p1 = pts[pts.length - 1];

  if (len < 12 && b.w < 10 && b.h < 10) {
    const w = wordAt(ctx, p0, 6);
    return w ? { type: 'toque', w: w.id } : null;
  }

  if (isScribble(pts)) {
    const ws = wordsCrossed(ctx, b);
    if (ws.length) return { type: 'tachar', ws: ws.map((w) => w.id) };
  }

  // raya casi recta y horizontal que pasa por el cuerpo de las letras (entre el pie y la parte alta
  // de la x): tacha las palabras que atraviesa, tenga la punta que tenga. Las líneas entre palabras
  // se trazan por debajo o por encima de las letras, nunca por el medio.
  if (b.h < em * 0.6 && len < Math.max(b.w * 1.25, b.w + 12)) {
    const y = (p0.y + p1.y) / 2;
    const cuerpo = (w) => {
      if (w.base == null) { const h = w.y1 - w.y0; return [w.y0 + h * 0.35, w.y0 + h * 0.75]; }
      const xh = w.xh || (w.base - w.iy0) * 0.6;
      return [w.base - xh * 1.05, w.base - 1];
    };
    const ws = ctx.words.filter((w) => { const [t, u] = cuerpo(w); return y > t && y < u && b.x1 > w.x0 + Math.min(4, (w.x1 - w.x0) / 3) && b.x0 < w.x1 - Math.min(4, (w.x1 - w.x0) / 3); });
    const fila = ws.length ? ws.filter((w) => w.line === ws[0].line) : [];
    if (fila.length) return { type: 'tachar', ws: fila.map((w) => w.id) };
    // justo debajo de las letras (del pie hasta media x más abajo): subraya las palabras que recorre
    const pie = (w) => (w.base != null ? w.base : w.y0 + (w.y1 - w.y0) * 0.78);
    const xh = (w) => w.xh || (w.y1 - w.y0) * 0.3;
    const bajo = ctx.words.filter((w) => y >= pie(w) - 1 && y <= pie(w) + Math.max(6, xh(w) * 0.9) && b.x1 > w.x0 + Math.min(4, (w.x1 - w.x0) / 3) && b.x0 < w.x1 - Math.min(4, (w.x1 - w.x0) / 3));
    const renglon = bajo.length ? bajo.filter((w) => w.line === bajo[0].line) : [];
    if (renglon.length) return { type: 'subrayar', ws: renglon.map((w) => w.id) };
  }

  // margen izquierdo: todo a la izquierda del texto, las dos puntas hacia el texto
  // (o una raya casi vertical en el margen, sin doblar las puntas: también une los versos que abarca)
  const vertical = b.h >= em * 0.9 && b.w <= Math.max(14, b.h * 0.25);
  if (b.x1 < ctx.textLeft + 4 && b.h >= em * 0.5 && ((p0.x - b.x0 > 5 && p1.x - b.x0 > 5) || vertical)) {
    const a = nearestLine(ctx, Math.min(p0.y, p1.y)), z = nearestLine(ctx, Math.max(p0.y, p1.y));
    if (a && z) return { type: 'nido', kind: nestKind(pts), la: a.id, lb: z.id };
  }

  // corte: una raya casi recta y horizontal en el blanco entre versos (o entre estrofas)
  // (si va inclinada de una palabra a otra de otro verso, es una línea entre ellas, no un corte)
  const wa = wordAt(ctx, p0, em * 0.5), wb = wordAt(ctx, p1, em * 0.5);
  const enlaza = wa && wb && wa.line !== wb.line && Math.abs(p1.y - p0.y) > em * 0.3;
  if (!enlaza && b.h < em * 0.6 && b.w > em * 3 && len < b.w * 1.25) {
    const y = (p0.y + p1.y) / 2;
    const onWord = ctx.words.some((w) => y > w.y0 + 2 && y < w.y1 - 2 && b.x1 > w.x0 && b.x0 < w.x1);
    if (!onWord) {
      const verses = ctx.lines.filter((l) => ctx.words.some((w) => w.line === l.id));
      const above = verses.filter((l) => l.mid < y).pop(), below = verses.find((l) => l.mid >= y);
      if (above || below) return { type: 'corte', la: above ? above.id : null, lb: below ? below.id : null };
    }
  }

  const closed = len > 50 && dist(p0, p1) < Math.max(16, len * 0.18);
  if (closed) {
    const ws = wordsIn(ctx, b);
    if (ws.length) {
      // cuánto llena su cuadro: rectángulo ≈ 1, óvalo ≈ π/4. Solo hay óvalos y rectángulos (lo que no es
      // un rectángulo, aunque tenga puntas, queda como óvalo): el lápiz es la versión rápida
      let area = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) area += (pts[j].x + pts[i].x) * (pts[j].y - pts[i].y);
      const fill = Math.abs(area / 2) / Math.max(1, b.w * b.h);
      const shape = fill >= 0.82 ? 'rect' : 'ovalo';
      return { type: 'figura', shape, ws: ws.map((w) => w.id) };
    }
  }

  const loop = findLoop(pts);
  if (loop && pathLength(loop.tail) > 24) {
    const ws = wordsIn(ctx, loop.box);
    if (ws.length) {
      const end = loop.tail[loop.tail.length - 1];
      const w1 = wordAt(ctx, end, em * 1.2);
      return { type: 'lazo', ws: ws.map((w) => w.id), w1: w1 && !ws.includes(w1) ? w1.id : null };
    }
  }

  const reach = em * 1.2;
  const w0 = wordAt(ctx, p0, reach), w1 = wordAt(ctx, p1, reach);
  if (w0 && w1 && w0.id !== w1.id) {
    const lines = ctx.lines.filter((l) => l.id === w0.line || l.id === w1.line);
    const edge = Math.max(...lines.map((l) => l.right), w0.x1, w1.x1);
    if (b.x1 > edge + 10 && p0.x > w0.x0 && p1.x > w1.x0) return { type: 'conexion', w0: w0.id, w1: w1.id };
    return { type: 'linea', w0: w0.id, w1: w1.id };
  }
  if (w0 && !closed) return { type: 'linea', w0: w0.id, w1: null };
  return { type: 'libre' };
}

// ---------- puntos guardados en relación con una palabra ----------
// En unidades de letra (em) desde la esquina de la palabra: sobreviven a
// cambios de ancho y de tamaño de letra.

export function toLocal(pts, box, em) {
  const r = (v) => Math.round(v * 1000) / 1000;
  return pts.map((p) => [r((p.x - box.x0) / em), r((p.y - box.y0) / em)]);
}

export function fromLocal(arr, box, em) {
  return arr.map(([x, y]) => ({ x: box.x0 + x * em, y: box.y0 + y * em }));
}

/** Aligera el trazo para guardarlo: menos puntos, la misma forma. */
export function simplify(pts, tol = 1.2) {
  if (pts.length < 3) return pts.slice();
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, z] = stack.pop();
    let md = 0, mi = -1;
    const A = pts[a], Z = pts[z], L = dist(A, Z) || 1;
    for (let i = a + 1; i < z; i++) {
      const d = Math.abs((Z.x - A.x) * (A.y - pts[i].y) - (A.x - pts[i].x) * (Z.y - A.y)) / L;
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol) { keep[mi] = 1; stack.push([a, mi], [mi, z]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// ---------- geometría de lo reconocido ----------

const r1 = (v) => Math.round(v * 10) / 10;

/**
 * Camino del signo de anidación. spine: x de la espina; tip: x donde terminan
 * los brazos (antes del número); y0, y1: centros de los versos de las puntas.
 */
export function nestPath(kind, spine, tip, y0, y1) {
  const [s, t, a, z] = [spine, tip, y0, y1].map(r1);
  if (kind === 'parentesis') {
    const m = r1((a + z) / 2);
    return `M${t} ${a} C${s} ${a} ${s} ${m} ${s} ${m} C${s} ${m} ${s} ${z} ${t} ${z}`;
  }
  if (kind === 'llave') {
    const m = r1((a + z) / 2), p = r1(s - Math.min(7, (t - s) * 0.8)), q = r1((t - s) * 0.5);
    return `M${t} ${a} Q${s} ${a} ${s} ${r1(a + q)} L${s} ${r1(m - q)} Q${s} ${m} ${p} ${m} Q${s} ${m} ${s} ${r1(m + q)} L${s} ${r1(z - q)} Q${s} ${z} ${t} ${z}`;
  }
  return `M${t} ${a} H${s} V${z} H${t}`;
}

/**
 * Óvalo alrededor de un cuadro: centrado en él, con el mismo aire arriba y abajo (1,5·pad) y al
 * menos 2·pad a los costados; si la palabra es larga, se ensancha lo justo para que las esquinas
 * del cuadro (una mayúscula inicial, una ele final) queden adentro.
 */
export function ovalo(box, pad = 4) {
  const hw = (box.x1 - box.x0) / 2, hh = (box.y1 - box.y0) / 2;
  const ry = hh + 1.5 * pad, k = hh / ry;
  const rx = Math.max(hw + 2 * pad, hw / Math.sqrt(1 - k * k));
  return { cx: (box.x0 + box.x1) / 2, cy: (box.y0 + box.y1) / 2, rx, ry };
}

/** Figura alrededor de un cuadro (óvalo, rectángulo o triángulo), con aire. */
export function figurePath(shape, box, pad = 4) {
  const x0 = box.x0 - pad, x1 = box.x1 + pad, y0 = box.y0 - pad, y1 = box.y1 + pad;
  if (shape === 'ovalo') {
    const { cx, cy, rx, ry } = ovalo(box, pad);
    return `M${r1(cx - rx)} ${r1(cy)} A${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx + rx)} ${r1(cy)} A${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx - rx)} ${r1(cy)}Z`;
  }
  if (shape === 'triangulo') {
    const cx = (x0 + x1) / 2, h = y1 - y0;
    return `M${r1(cx)} ${r1(y0 - h * 0.6)} L${r1(x1 + h * 0.6)} ${r1(y1)} L${r1(x0 - h * 0.6)} ${r1(y1)}Z`;
  }
  // rectángulo con las esquinas apenas curvadas, como el recorte
  const r = Math.min(5, (x1 - x0) / 4, (y1 - y0) / 4);
  return `M${r1(x0 + r)} ${r1(y0)} H${r1(x1 - r)} Q${r1(x1)} ${r1(y0)} ${r1(x1)} ${r1(y0 + r)} V${r1(y1 - r)} Q${r1(x1)} ${r1(y1)} ${r1(x1 - r)} ${r1(y1)} H${r1(x0 + r)} Q${r1(x0)} ${r1(y1)} ${r1(x0)} ${r1(y1 - r)} V${r1(y0 + r)} Q${r1(x0)} ${r1(y0)} ${r1(x0 + r)} ${r1(y0)}Z`;
}

/**
 * Línea entre dos palabras que no cruza las letras: sale por debajo de la
 * primera y llega por arriba (o por debajo) de la segunda, por el blanco entre versos.
 * a, b: cuadros de palabra {x0, x1, y0, y1}.
 */
/**
 * Línea de una palabra a otra. Las cabezas van perpendiculares a la palabra
 * (vertical), y la línea llega en vertical, para que la cabeza se lea y no la
 * pise: si viene muy horizontal, baja lo justo para engancharla.
 * level/gap: en el mismo renglón, cada línea que envuelve o cruza a otra baja
 * un escalón (lo justo para no pisarse; más si hay leyendas que escribir).
 * base: lo que baja el primer escalón (más si lleva una leyenda adentro).
 * x0, x1: dónde llega a cada palabra (por omisión, al centro).
 * Devuelve { d, p0, p1, dir0, dir1, bottom }.
 */
export function wordLink(a, b, { level = 0, gap = 6, base = 6, x0, x1, f0 = 0, f1 = 0, aire = 5, aire0 = aire, aire1 = aire, carril = null, paso = 6, pasos = [] } = {}) {
  const ca = x0 ?? (a.x0 + a.x1) / 2, cb = x1 ?? (b.x0 + b.x1) / 2;
  const path = (s, c1, c2, e) => `M${r1(s.x)} ${r1(s.y)} C${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${r1(e.x)} ${r1(e.y)}`;
  if (Math.abs(a.y0 - b.y0) < 4) {
    // mismo renglón: por debajo, saliendo y llegando en vertical
    // la cabeza más adelantada (f0, f1) no toca la tinta: queda el aire entre medio
    const ea = a.iy1 != null ? a.iy1 + aire0 + f0 : a.y1 + 2 + f0, eb = b.iy1 != null ? b.iy1 + aire1 + f1 : b.y1 + 2 + f1;
    const y = Math.max(Math.max(a.fig ? 0 : a.y1, b.fig ? 0 : b.y1) + 2, ea, eb), w = Math.abs(cb - ca);
    const depth = base + Math.min(6, w * 0.02) + level * gap;
    // desde (o hacia) un globo, la punta queda justo en su contorno
    const s = { x: ca, y: a.fig ? ea : y }, e = { x: cb, y: b.fig ? eb : y };
    const c1 = { x: ca, y: y + depth * 1.33 }, c2 = { x: cb, y: y + depth * 1.33 };
    return { d: path(s, c1, c2, e), p0: s, p1: e, dir0: [0, -1], dir1: [0, -1], bottom: y + depth };
  }
  const down = b.y0 > a.y0;
  // entre renglones, la línea sale y llega a la tinta de la palabra (iy0, iy1), no a su caja
  const top = (w) => w.iy0 ?? w.y0, bot = (w) => w.iy1 ?? w.y1;
  // y lo que avance la cabeza (f0, f1) más el aire, para que no toque las letras
  const s = down ? { x: ca, y: bot(a) + aire0 + f0 } : { x: ca, y: top(a) - aire0 - f0 };
  const e = down ? { x: cb, y: top(b) - aire1 - f1 } : { x: cb, y: bot(b) + aire1 + f1 };
  // la curva hace el viaje de costado en el medio; al final, un tramo recto vertical
  // (lo que ocupa una cabeza y un poco más) para que la cabeza no choque con la línea
  const sg = down ? 1 : -1, dy = Math.abs(e.y - s.y);
  const v1 = Math.min(12, dy * 0.4), v0 = Math.min(4, dy * 0.15);
  // si salta versos, pasa por el blanco entre palabras de cada verso intermedio (pasos: { x, t, u },
  // con t y u el borde de arriba y de abajo de la tinta de ese verso): atraviesa cada uno en vertical
  // y en cada blanco entre versos cambia de columna con una curva suave
  if (pasos.length) {
    const sv0 = { x: s.x, y: s.y + sg * Math.min(4, Math.abs(e.y - s.y) * 0.1) };
    let d = `M${r1(s.x)} ${r1(s.y)} L${r1(sv0.x)} ${r1(sv0.y)}`, cur = sv0;
    // cambio de columna en el blanco entre versos: una curva suave (los controles se acercan al otro lado)
    const curva = (p, q) => { const k = Math.abs(q.y - p.y) * 0.4, m = (q.x - p.x) * 0.2; return ` C${r1(p.x + m)} ${r1(p.y + sg * k)} ${r1(q.x - m)} ${r1(q.y - sg * k)} ${r1(q.x)} ${r1(q.y)}`; };
    for (const ps of pasos) {
      const ent = { x: ps.x, y: (down ? ps.t : ps.u) - sg * 3 }, sal = { x: ps.x, y: (down ? ps.u : ps.t) + sg * 3 };
      d += (Math.abs(cur.x - ent.x) < 0.5 ? ` L${r1(ent.x)} ${r1(ent.y)}` : curva(cur, ent)) + ` L${r1(sal.x)} ${r1(sal.y)}`;
      cur = sal;
    }
    const dy1 = Math.abs(e.y - cur.y), t1 = Math.min(12, dy1 * 0.4), e3 = { x: e.x, y: e.y - sg * t1 };
    let c1y, c2y;
    if (carril == null) { const k = (e3.y - cur.y) * 0.55; c1y = cur.y + k; c2y = e3.y - k; }
    else { const ym = Math.max(cur.y, e3.y) - Math.min(Math.abs(e3.y - cur.y) * 0.85, 5 + carril * paso); c1y = c2y = ym; }
    d += (Math.abs(cur.x - e3.x) < 0.5 ? ` L${r1(e3.x)} ${r1(e3.y)}` : ` C${r1(cur.x)} ${r1(c1y)} ${r1(e3.x)} ${r1(c2y)} ${r1(e3.x)} ${r1(e3.y)}`) + ` L${r1(e.x)} ${r1(e.y)}`;
    return { d, p0: s, p1: e, dir0: [0, down ? -1 : 1], dir1: [0, down ? 1 : -1], bottom: Math.max(s.y, e.y) };
  }
  const s2 = { x: s.x, y: s.y + sg * v0 }, e2 = { x: e.x, y: e.y - sg * v1 };
  // carril: las líneas que pasan por un mismo blanco entre versos hacen su tramo de costado cada
  // una a su altura (0 = la más cercana al verso de abajo), así no se tocan
  let c1y, c2y;
  if (carril == null) {
    // economía: sin nada que esquivar, casi recta; sale en la dirección de la palabra de destino y se
    // endereza al final, lo justo para que la cabeza llegue vertical (una curva suave, no una S)
    const dx = e2.x - s2.x, dyy = e2.y - s2.y;
    const c1 = { x: s2.x + dx * 0.4, y: s2.y + dyy * 0.3 }, c2 = { x: e2.x, y: e2.y - dyy * 0.35 };
    const d = `M${r1(s.x)} ${r1(s.y)} L${r1(s2.x)} ${r1(s2.y)} C${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${r1(e2.x)} ${r1(e2.y)} L${r1(e.x)} ${r1(e.y)}`;
    return { d, p0: s, p1: e, dir0: [0, down ? -1 : 1], dir1: [0, down ? 1 : -1], bottom: Math.max(s.y, e.y) };
  } else {
    const lim = Math.abs(e2.y - s2.y), bajo = Math.max(s2.y, e2.y);
    const ym = bajo - Math.min(lim * 0.85, 5 + carril * paso);
    c1y = c2y = ym;
  }
  const d = `M${r1(s.x)} ${r1(s.y)} L${r1(s2.x)} ${r1(s2.y)} C${r1(s2.x)} ${r1(c1y)} ${r1(e2.x)} ${r1(c2y)} ${r1(e2.x)} ${r1(e2.y)} L${r1(e.x)} ${r1(e.y)}`;
  return { d, p0: s, p1: e, dir0: [0, down ? -1 : 1], dir1: [0, down ? 1 : -1], bottom: Math.max(s.y, e.y) };
}

/**
 * Escalones de las líneas de un mismo verso: [{ id, x0, x1, h }] → Map(id → nivel).
 * Las cortas van más cerca del texto; la que envuelve o cruza a otra, más abajo.
 * h: escalones que ocupa (2 si su leyenda va por debajo del arco).
 */
export function linkLevels(spans, pad = 8) {
  const out = new Map(), placed = [];
  const sorted = spans.slice().sort((p, q) => (p.x1 - p.x0) - (q.x1 - q.x0) || p.x0 - q.x0);
  for (const sp of sorted) {
    const h = sp.h || 1;
    const busy = (k) => placed.some((o) => k >= o.k && k < o.k + o.h && sp.x0 < o.x1 + pad && o.x0 < sp.x1 + pad);
    let k = 0;
    while ([...Array(h).keys()].some((j) => busy(k + j))) k++;
    placed.push({ ...sp, k, h });
    out.set(sp.id, k);
  }
  return out;
}

/** Ondula una polilínea: para el estilo «ondulante». */
export function wave(pts, { amp = 2.2, period = 9 } = {}) {
  const r = resample(pts, 1.5);
  if (r.length < 3) return r;
  let s = 0;
  return r.map((p, i) => {
    const q = r[Math.min(i + 1, r.length - 1)], o = r[Math.max(i - 1, 0)];
    if (i) s += dist(r[i - 1], p);
    const dx = q.x - o.x, dy = q.y - o.y, L = Math.hypot(dx, dy) || 1;
    const k = Math.sin((s / period) * Math.PI * 2) * amp;
    return { x: p.x - (dy / L) * k, y: p.y + (dx / L) * k };
  });
}

export const polyPath = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p.x)} ${r1(p.y)}`).join(' ');

/**
 * Contorno de un recorte que sigue el texto (como una selección): una franja
 * por verso, de arriba abajo, cada una pegada a la siguiente (y1 de una = y0
 * de la otra). Devuelve un solo contorno con vértices rectos (la forma de
 * escalera de una selección de texto); si dos franjas seguidas no se tocan a
 * lo ancho, el recorte se parte en dos contornos.
 * bands: [{ x0, x1, y0, y1 }]
 */
export function bandsPath(bands) {
  const groups = [];
  for (const b of bands) {
    const g = groups[groups.length - 1];
    const prev = g && g[g.length - 1];
    if (prev && b.x0 < prev.x1 && prev.x0 < b.x1) g.push(b); else groups.push([b]);
  }
  return groups.map((g) => {
    const pts = [[g[0].x0, g[0].y0]];
    for (const b of g) pts.push([b.x1, b.y0], [b.x1, b.y1]);
    for (let i = g.length - 1; i >= 0; i--) pts.push([g[i].x0, g[i].y1], [g[i].x0, g[i].y0]);
    let clean = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    if (clean.length > 1 && clean[0][0] === clean[clean.length - 1][0] && clean[0][1] === clean[clean.length - 1][1]) clean.pop();
    // sin vértices de más: un punto en medio de un tramo recto no es una esquina
    clean = clean.filter((p, i) => {
      const a = clean[(i - 1 + clean.length) % clean.length], c = clean[(i + 1) % clean.length];
      return !((a[0] === p[0] && p[0] === c[0]) || (a[1] === p[1] && p[1] === c[1]));
    });
    return 'M' + clean.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L') + 'Z';
  }).join(' ');
}
