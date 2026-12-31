// El mapa de lectura conversa con la escritura: dónde lo que se quiere decir en voz alta y lo que está escrito no van juntos.
// Cada hallazgo es una pregunta, nunca una corrección. También compara dos mapas del mismo poema. Módulo puro (sin DOM).
import { signo } from './voz.js';
import { enOrden, pideVerso, queCubre, unida } from './mapa.js';

const cierra = (post) => /[.;:]/.test(post || '') && !/[?!…]/.test(post || '');

/**
 * versos: [{ id, ws: [{ id, t, post }], cierraEstrofa }], sin los blancos. m: el mapa. busca(id): la intensidad que se busca en ese verso (0 a 10) o null.
 * leve(t): ¿es una palabra sin acento propio («la», «de»)?
 * Devuelve, a lo sumo una por verso y en orden: [{ i, clase, w, otra?, n?, hacer? }]. hacer: el cambio que se puede probar: 'cortar' después de w | 'juntar' el verso con el próximo.
 */
export function preguntas(m, versos, { busca = () => null, leve = () => false } = {}) {
  const out = [], todas = enOrden(versos), pal = new Map(versos.flatMap((v) => v.ws.map((w) => [w.id, w]))), vols = versos.map((v) => pideVerso(m, v, versos).f), bus = versos.map((v) => busca(v.id));
  const unico = (xs) => { const q = xs.filter((x) => x != null), hi = Math.max(...q); return q.length > 1 && q.filter((x) => x === hi).length === 1 && hi > Math.min(...q) ? xs.indexOf(hi) : -1; }, alta = unico(vols), cima = unico(bus);
  versos.forEach((v, i) => {
    const q = [], ult = v.ws.at(-1), sig = versos[i + 1], pon = (peso, clase, w, mas = {}) => q.push([peso, { i, clase, w: w.id, ...mas }]), enf = v.ws.filter((w) => m.e[w.id]);
    v.ws.forEach((w, k) => {
      const fin = k === v.ws.length - 1, s = signo(w.post), junta = unida(m, versos, w.id), otra = todas[todas.indexOf(w.id) + 1];
      if (junta && s === 2) pon(5, 'signounido', w, { otra }); else if (junta && s === 1) pon(2.6, 'comaunida', w, { otra });
      if (junta && fin && !s && sig) pon(3.4, 'corteunido', w, { otra, hacer: 'juntar' });
      if (!fin && !s && m.p[w.id]) pon(m.p[w.id] === 2 ? 4.8 : 2.4, 'pausadentro', w, { n: m.p[w.id], hacer: 'cortar' });
      if (fin && !s && m.p[w.id] === 2 && sig && !v.cierraEstrofa) pon(2.8, 'pausafin', w);
      if (m.t[w.id] === 'sube' && cierra(w.post)) pon(3.8, 'subepunto', w);
      if (m.t[w.id] === 'baja' && fin && !s && sig && !v.cierraEstrofa) pon(3.2, 'bajasinsigno', w);
      if (m.e[w.id] && leve(w.t)) pon(2.2, 'enfasisleve', w);
    });
    if (enf.length > 2) pon(4, 'muchoenfasis', enf[0], { n: enf.length });
    else if (enf.length && !m.e[ult.id] && leve(ult.t)) pon(3, 'finaldebil', enf.at(-1), { otra: ult.id });
    if (i === alta && cima >= 0 && cima !== alta) pon(4.4, 'cumbre', v.ws[0], { n: cima });
    q.sort((a, b) => b[0] - a[0]); if (q.length && pal.has(q[0][1].w)) out.push(q[0][1]);
  });
  return out;
}

/** En qué se separan dos mapas del mismo poema: [{ i, clase, w, a, b }]. a y b: lo que pide cada uno en ese lugar (0 si nada). */
export function diferencias(m, n, versos) {
  const out = [], todas = enOrden(versos);
  versos.forEach((v, i) => {
    for (const w of v.ws) {
      const u = [m, n].map((x) => unida(x, versos, w.id)), p = [m, n].map((x, k) => (u[k] ? 'u' : x.p[w.id] || 0)), t = [m, n].map((x) => x.t[w.id] || 0), e = [m, n].map((x) => (x.e[w.id] ? 1 : 0));
      if (p[0] !== p[1]) out.push({ i, clase: 'pausa', w: w.id, a: p[0], b: p[1] }); if (t[0] !== t[1]) out.push({ i, clase: 'cadencia', w: w.id, a: t[0], b: t[1] }); if (e[0] !== e[1]) out.push({ i, clase: 'enfasis', w: w.id, a: e[0], b: e[1] });
    }
    const [x, y] = [m, n].map((z) => pideVerso(z, v, versos)), nivel = (f) => (f == null ? 0 : f < 1.67 ? 1 : f < 2.34 ? 2 : 3); if (nivel(x.f) !== nivel(y.f)) out.push({ i, clase: 'volumen', w: v.ws[0].id, a: nivel(x.f), b: nivel(y.f) });
    const r = [m, n].map((z) => { const c = v.ws.map((w) => queCubre(z.r, todas, w.id)?.k).filter(Boolean); return c.length * 2 >= v.ws.length ? c[0] : 0; }); if (r[0] !== r[1]) out.push({ i, clase: 'velocidad', w: v.ws[0].id, a: r[0], b: r[1] });
    const h = [x, y].map((z) => { const q = (z.h || []).filter((c) => c != null); return q.length * 2 >= v.ws.length ? nivel(q.reduce((s, c) => s + c, 0) / q.length) : 0; }); if (h[0] !== h[1]) out.push({ i, clase: 'tono', w: v.ws[0].id, a: h[0], b: h[1] });
  });
  return out;
}
