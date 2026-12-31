// La lectura en voz alta como dato: fuerza, pausas y dónde cae cada verso. Módulo puro (sin DOM ni micrófono).
// Mide volumen, duración y silencio. Qué se siente al leer lo marca quien lee.

export const HZ = 50; // puntos de la envolvente por segundo
const med = (a, p) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(p * b.length))] : 0; };
/** ¿Van juntas la línea que se dibujó y la que hizo la voz? De −1 (al revés) a 1 (igual); null si no hay con qué comparar. */
export function parecido(pide, oye) {
  const q = pide.map((x, i) => [x, oye[i]]).filter(([x, y]) => x != null && y != null); if (q.length < 3) return null; const mx = q.reduce((s, z) => s + z[0], 0) / q.length, my = q.reduce((s, z) => s + z[1], 0) / q.length;
  let a = 0, b = 0, c = 0; for (const [x, y] of q) { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; } return b / q.length < 0.08 || c / q.length < 0.04 ? null : a / Math.sqrt(b * c);
}
const prom = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/** Muestras de audio → volumen medio cada 20 milésimas. */
export function envolvente(m, tasa) {
  const n = tasa / HZ, out = new Array(Math.floor(m.length / n));
  for (let i = 0; i < out.length; i++) { const a = Math.floor(i * n), b = Math.floor((i + 1) * n); let s = 0; for (let j = a; j < b; j++) s += m[j] * m[j]; out[i] = Math.round(Math.sqrt(s / (b - a)) * 1e4) / 1e4; }
  return out;
}
/** Tramos con voz [a, b) en segundos. El umbral sale de la propia grabación: el piso de ruido y la voz más frecuente. */
export function tramosDeVoz(env, { hueco = 0.14, corto = 0.06 } = {}) {
  const ruido = med(env, 0.08), alta = med(env, 0.9); if (alta < 0.004 || alta < ruido * 1.6) return [];
  const u = ruido + (alta - ruido) * 0.14, out = [];
  for (let i = 0; i < env.length; i++) if (env[i] > u) { const t = i / HZ, z = (i + 1) / HZ, q = out.at(-1); if (q && t - q[1] < hueco) q[1] = z; else out.push([t, z]); }
  return out.filter(([a, b]) => b - a >= corto);
}

/**
 * Ubica los versos en la grabación. versos: [{ sil, cierre: 0..2 (fuerza del signo final), corte: termina estrofa }].
 * marcas: [{ i, t }], el verso donde se tocó y cuándo. anclas: { i: segundo } donde quien escucha dijo «empieza acá».
 * Devuelve [{ a, b }] por verso, o null si no hay voz. Elige los cortes que dejan a cada verso un tiempo parecido
 * al que piden sus sílabas y que, de ser posible, caen en un silencio.
 */
export function ubicar(env, versos, marcas = [], anclas = {}) {
  const v = tramosDeVoz(env), N = versos.length; if (!v.length || !N) return null;
  const ini = v[0][0], fin = v.at(-1)[1], habla = v.reduce((s, [a, b]) => s + b - a, 0), sil = versos.reduce((s, x) => s + Math.max(1, x.sil), 0), porSil = habla / sil;
  const hasta = (t) => v.reduce((s, [a, b]) => s + Math.max(0, Math.min(b, t) - a), 0); // tiempo de voz acumulado
  const C = [{ t: ini, p: 0, s: ini, e: ini }]; // cortes posibles: en cada silencio y, por si se leyó de corrido, cada dos décimas
  v.forEach(([a, b], k) => { for (let t = a + 0.2; t < b - 0.1; t += 0.2) C.push({ t, p: 0, s: t, e: t }); if (k < v.length - 1) C.push({ t: (b + v[k + 1][0]) / 2, p: v[k + 1][0] - b, s: b, e: v[k + 1][0] }); });
  for (const t of Object.values(anclas)) C.push({ t, p: 0.3, s: t, e: t, ancla: true }); C.push({ t: fin, p: 0, s: fin, e: fin }); C.sort((x, y) => x.t - y.t);
  C.forEach((c) => { c.h = hasta(c.t); }); const K = C.length, INF = 1e12;
  const fijo = (i) => anclas[i], vale = (i, c) => fijo(i) == null || Math.abs(C[c].t - fijo(i)) < 1e-6;
  // premio por cortar en un silencio, mayor si ahí hay signo o fin de estrofa; costo por cortar en medio de la voz
  const corte = (i, c) => { const q = C[c], x = versos[i]; return q.ancla ? 0 : q.p ? -Math.min(1.2, q.p) * (0.5 + 0.35 * x.cierre + (x.corte ? 0.5 : 0)) : 0.7; };
  const toque = (i, a, b) => { let s = 0; for (const m of marcas) if (m.i === i && m.t != null) { const z = m.t - 0.35; s += z < a ? Math.min(3, a - z) : z > b + 0.4 ? Math.min(3, z - b - 0.4) : 0; } return s * 0.8; };
  let D = new Array(K).fill(INF); D[0] = 0; const desde = []; // el primer verso empieza donde empieza la voz, o donde diga su ancla
  if (fijo(0) != null) { D.fill(INF); C.forEach((c, k) => { if (vale(0, k)) D[k] = 0; }); }
  for (let i = 0; i < N; i++) {
    const E = new Array(K).fill(INF), P = new Array(K).fill(-1), pide = Math.max(1, versos[i].sil) * porSil;
    for (let z = 1; z < K; z++) {
      if (i === N - 1 ? z !== K - 1 : !vale(i + 1, z)) continue; const cz = i === N - 1 ? 0 : corte(i, z);
      for (let a = z - 1; a >= 0; a--) {
        if (D[a] >= INF) continue; const d = C[z].h - C[a].h; if (d > pide * 5 + 1 && fijo(i) == null) break;
        const costo = D[a] + ((d - pide) ** 2) / (pide * pide * 0.35 + 0.02) + toque(i, C[a].e, C[z].s) + cz; if (costo < E[z]) { E[z] = costo; P[z] = a; }
      }
    }
    D = E; desde.push(P);
  }
  if (D[K - 1] >= INF) return Object.keys(anclas).length ? ubicar(env, versos, marcas) : null;
  const out = []; for (let i = N - 1, z = K - 1; i >= 0; i--) { const a = desde[i][z]; out.unshift({ a: C[a].e, b: C[z].s }); z = a; }
  return out;
}

/**
 * Qué hizo la voz en cada verso: { a, b, dur, fuerza (0 a 1 entre los versos de esta lectura), ritmo (sílabas por segundo),
 * pausa (silencio que sigue), dentro: [{ d, j }] silencios en medio, después de la palabra j }.
 * versos: además, pal: sílabas de cada palabra.
 */
export function medir(env, lugares, versos) {
  const tr = tramosDeVoz(env), F = lugares.map(({ a, b }) => { const e = env.slice(Math.floor(a * HZ), Math.ceil(b * HZ)), u = med(e, 0.5); return prom(e.filter((x) => x >= u)); }), hi = Math.max(...F), lo = Math.min(...F);
  return lugares.map(({ a, b }, i) => {
    const den = tr.filter(([x, y]) => y > a && x < b).map(([x, y]) => [Math.max(a, x), Math.min(b, y)]), voz = den.reduce((s, [x, y]) => s + y - x, 0), S = versos[i].pal.reduce((s, n) => s + n, 0) || 1, dentro = [];
    let ac = 0; den.forEach(([x, y], k) => { ac += y - x; const q = den[k + 1]; if (!q || q[0] - y < 0.28) return; const s = (ac / voz) * S; let c = 0, j = 0, mejor = 1e9; versos[i].pal.forEach((n, w) => { c += n; if (w < versos[i].pal.length - 1 && Math.abs(c - s) < mejor) { mejor = Math.abs(c - s); j = w; } }); dentro.push({ d: q[0] - y, j }); });
    return { a, b, dur: b - a, fuerza: hi - lo < 1e-6 ? 0.5 : (F[i] - lo) / (hi - lo), ritmo: voz ? S / voz : 0, pausa: lugares[i + 1] ? Math.max(0, lugares[i + 1].a - b) : null, dentro };
  });
}

/**
 * Dónde se separan la voz, el texto y lo que se buscaba. Una por verso como mucho: la más elocuente.
 * versos: { cierre, corte, signos: [cierre de cada palabra], pide: -1|0|1 (marcas), busca: 0..10 | null }.
 * Con m, lo que pide el mapa de lectura (mapa.js, pideVerso): { p: pausa por palabra, f: volumen 1..3 | null, r: -1 lento | 1 de corrido, s: sigue }.
 * También t, la cadencia por palabra, y h, el tono por palabra (1 grave a 3 agudo). La medida trae lo suyo en cad y tono (tono.js, medirTono).
 * Devuelve [{ i, clase, j?, d? }]; la pantalla lo dice como pregunta.
 */
export function contrastes(m, versos) {
  const N = m.length, orden = m.map((x, i) => [x.fuerza, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), lugar = (i) => (N < 3 ? 0.5 : orden.indexOf(i) / (N - 1)), ps = m.map((x) => x.pausa).filter((x) => x != null), tip = Math.max(0.25, med(ps, 0.5)), out = [];
  const con = versos.map((v, i) => [v.busca, i]).filter((x) => x[0] != null), cima = con.length > 1 ? con.sort((a, b) => b[0] - a[0])[0][1] : -1, voz = orden.at(-1), paso = med(m.map((x) => x.ritmo).filter(Boolean), 0.5);
  m.forEach((x, i) => {
    const v = versos[i], q = [], z = v.m, u = v.signos.length - 1;
    if (z) {
      const j = z.p.findIndex((n, k) => n && k < u && !x.dentro.some((d) => Math.abs(d.j - k) <= 1)); if (j >= 0) q.push([4.6, { clase: 'faltapausa', j }]); else if (z.p[u] === 2 && x.pausa != null && x.pausa < 0.3) q.push([4.2, { clase: 'faltapausa', j: u }]);
      const c = x.dentro.filter((d) => z.u?.[d.j] && d.d >= 0.2).sort((a, b) => b.d - a.d)[0]; if (c) q.push([4.7, { clase: 'separa', j: c.j, d: c.d }]);
      if (z.s && x.pausa > 0.45) q.push([4.5, { clase: 'nosigue', d: x.pausa }]);
      const d = (z.t || []).findIndex((t, k) => t && x.cad?.[k] && x.cad[k] !== t); if (d >= 0) q.push([z.t[d] === 'queda' || x.cad[d] === 'queda' ? 4.55 : 4.65, { clase: 'cadencia', j: d, pide: z.t[d], oye: x.cad[d] }]);
      if (z.h && x.tono) { const h = z.h.filter((y) => y != null), o = x.tono.filter((y) => y != null), m = (a) => a.reduce((s, y) => s + y, 0) / a.length, c = parecido(z.h, x.tono); if (c != null && c < -0.35) q.push([4.6, { clase: 'tonoreves' }]); else if (o.length >= 2 && h.length && c == null) { if (m(h) >= 2.5 && m(o) < 1.75) q.push([4.4, { clase: 'tonoalto' }]); if (m(h) <= 1.5 && m(o) > 2.25) q.push([4.4, { clase: 'tonobajo' }]); } }
      if (z.f >= 2.5 && lugar(i) <= 0.34) q.push([4.8, { clase: 'mapaalto' }]); if (z.f != null && z.f <= 1.5 && lugar(i) >= 0.67) q.push([4.8, { clase: 'mapabajo' }]);
      if (N >= 3 && z.r < 0 && x.ritmo > paso * 1.12) q.push([4.4, { clase: 'mapalento' }]); if (N >= 3 && z.r > 0 && x.ritmo && x.ritmo < paso * 0.9) q.push([4.4, { clase: 'maparapido' }]);
    }
    if (v.pide > 0 && lugar(i) <= 0.34) q.push([5, { clase: 'pidemas' }]); if (v.pide < 0 && lugar(i) >= 0.67) q.push([5, { clase: 'pidemenos' }]);
    const sin = x.dentro.filter((p) => !v.signos[p.j] && !z?.p.some((n, k) => n && k < u && Math.abs(k - p.j) <= 1)).sort((a, b) => b.d - a.d)[0]; if (sin && sin.d >= 0.35) q.push([3 + sin.d, { clase: 'cortedentro', j: sin.j, d: sin.d }]);
    if (x.pausa != null && !v.corte) { if (!v.cierre && !z?.p[u] && !z?.s && x.pausa > Math.max(0.6, tip * 1.4)) q.push([2 + x.pausa, { clase: 'sesuspende', d: x.pausa }]); if (v.cierre === 2 && x.pausa < 0.2) q.push([3.5, { clase: 'delargo', d: x.pausa }]); }
    if (N >= 4 && i === cima && voz !== cima && lugar(i) < 0.6) q.push([4, { clase: 'cima', otro: voz }]);
    if (q.length) out.push({ i, ...q.sort((a, b) => b[0] - a[0])[0][1] });
  });
  return out;
}
/** Fuerza del signo con que termina una palabra: 2 cierra la frase, 1 la demora, 0 no hay. */
export const signo = (post) => (/[.;:?!…]/.test(post || '') ? 2 : /[,—–)]/.test(post || '') ? 1 : 0);
/** Muestras → archivo WAV de 16 bits: se escucha en cualquier navegador y permite saltar a cualquier punto. */
export function aWav(m, tasa) {
  const b = new DataView(new ArrayBuffer(44 + m.length * 2)), t = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  t(0, 'RIFF'); b.setUint32(4, 36 + m.length * 2, true); t(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, tasa, true); b.setUint32(28, tasa * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); t(36, 'data'); b.setUint32(40, m.length * 2, true);
  for (let i = 0; i < m.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, m[i])) * 32767, true); return b.buffer;
}
