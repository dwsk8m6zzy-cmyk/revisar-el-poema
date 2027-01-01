// Efectos: cómo se mueve cada carril, qué dibujan juntos y qué podría sentir quien lee. Módulo puro (sin DOM).
// Observar: el movimiento de cada carril con datos y cómo van entre sí. Evaluar: de cada efecto, qué condiciones ya están en el poema y cuáles no.
// Decidir: con qué operación, dónde y con cuánta fuerza. Crear: una forma elegida de antemano, verso por verso, para escribir hacia ella.
// Nunca dice que un efecto se logra: dice qué hay. Si se siente, lo dice quien lee.
import { $t } from './idioma.js';
import { PAREJAS, POR_PALABRA } from './capas.js';
import { ESCALONES, POLOS, enRecta } from './escala.js';
import { curvaTension } from './forma.js';
import { densidades, repeticiones } from './grafo.js';
import { OPERACION } from './operaciones.js';
import { resumen } from './planos.js';

// ---------- observar: cada carril ----------

/** Cómo se mueve algo de un verso al siguiente: [nombre, muestra de 0 a 10]. */
export const MOVIMIENTOS = {
  quieta: [$t('Se sostiene'), [5, 5, 5, 5, 5]], sube: [$t('Sube'), [1, 3, 5, 7, 9]], baja: [$t('Baja'), [9, 7, 5, 3, 1]], cima: [$t('Sube y después baja'), [2, 5, 9, 5, 2]], valle: [$t('Baja y después sube'), [8, 5, 1, 5, 8]],
  vaiven: [$t('Va y viene'), [2, 8, 2, 8, 2]], salta: [$t('Sube de golpe'), [2, 2, 8, 8, 8]], cae: [$t('Baja de golpe'), [8, 8, 2, 2, 2]], saltafin: [$t('Sube de golpe al final'), [2, 2, 2, 2, 9]], caefin: [$t('Baja de golpe al final'), [8, 8, 8, 8, 1]],
};
/** Las que se pueden elegir al crear: de las más simples a las más marcadas. */
export const ELEGIBLES = ['quieta', 'sube', 'baja', 'cima', 'valle', 'vaiven', 'saltafin', 'caefin'];

/** De una sucesión de valores (null: sin marcar) a su movimiento: { k, en: [lugares donde cambia] }. um: desde cuánto cuenta un cambio. */
export function movimiento(v, um = 1) {
  const q = v.flatMap((y, i) => (y == null ? [] : [{ i, y }])); if (q.length < 2) return null;
  const pasos = []; let a = q[0]; for (const x of q.slice(1)) if (Math.abs(x.y - a.y) >= um - 1e-9) { pasos.push({ i: x.i, d: Math.sign(x.y - a.y) }); a = x; }
  const en = pasos.map((p) => p.i), rachas = pasos.reduce((r, p) => (r.at(-1) === p.d ? r : [...r, p.d]), []);
  if (!rachas.length) return { k: 'quieta', en };
  if (rachas.length === 1) { const s = rachas[0] > 0; const j = q.findIndex((x) => x.i === pasos[0].i), golpe = Math.abs(q[j].y - q[j - 1].y) >= um - 1e-9; if (pasos.length > 1 || q.length < 4 || !golpe) return { k: s ? 'sube' : 'baja', en }; const fin = pasos[0].i === q.at(-1).i; return { k: fin ? (s ? 'saltafin' : 'caefin') : s ? 'salta' : 'cae', en }; }
  return { k: rachas.length > 2 ? 'vaiven' : rachas[0] > 0 ? 'cima' : 'valle', en };
}

const orden = (c) => new Map(c.versos.flatMap((f, i) => f.ws.map((w) => [w.id, i])));
/** Las flechas que abren una espera y cuándo se cierra cada una: { c, a, b, como, w, que, sabe }, con versos; w, la palabra que la abre. b: Infinity si queda abierta. */
const ESPERAN = new Set(['fori', 'pos', 'pro', 'res', 'dis', 'rev']);
export function pares(c) {
  const de = orden(c), out = [], con = new Set();
  for (const q of c.laz || []) { if (!PAREJAS[q.c] || !de.has(q.a) || !de.has(q.b)) continue; const a = de.get(q.a), b = de.get(q.b); con.add(q.a); out.push({ c: q.c, a: Math.min(a, b), b: q.como === 'suspenso' ? Infinity : Math.max(a, b), como: q.como || '', atras: b < a, llega: Math.max(a, b), w: b < a ? q.b : q.a, que: q.que || '', sabe: q.sabe || '' }); }
  for (const [w, i] of de) if (c.doc.fori?.[w] === 'ad' && !con.has(w)) out.push({ c: 'fori', a: i, b: Infinity, como: '', atras: false, llega: null, w, que: '', sabe: '' });
  return out;
}
/** De esas flechas, las que de verdad se esperan: una siembra, si no se nota, no se espera. */
export const seEsperan = (ps) => ps.filter((q) => ESPERAN.has(q.c) && !(q.c === 'fori' && q.atras));

const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
/** Los carriles que se dicen en palabras con una escala: un valor por verso, el promedio de lo marcado en él. */
const CON_ESCALA = Object.entries(POR_PALABRA).filter(([, q]) => POLOS[q.campo] || ESCALONES[q.campo]).map(([p, q]) => [p, q.campo]);

/** Cada carril con datos, verso por verso: [{ p, v, um, cuenta }]. cuenta: sale del texto, sin marcar nada. 'abierto' no es un carril: cuántas esperas hay sin cerrar. */
export function series(c) {
  const por = (campo) => c.versos.map((f) => media(resumen(f, c.doc[campo] || {}).map((w) => enRecta(c.doc, campo, w.id)).filter((x) => x != null))), ps = seEsperan(pares(c)), ten = c.versos.map((f) => f.ten ?? null);
  const out = [{ p: 'metrica', v: c.versos.map((f) => f.v.medida), um: Math.max(1.5, 0.15 * Math.max(...c.versos.map((f) => f.v.medida))), cuenta: true }, { p: 'cuanto', v: densidades(c).map((q) => q.cosas.length), um: 2, cuenta: true }, { p: 'pausas', v: c.versos.map((f) => f.ws.slice(0, -1).filter((w) => /[.,;:?!…—–)]/.test(w.post || '')).length), um: 1, cuenta: true },
    { p: 'tension', v: curvaTension(ten, c.versos.map((f) => f.gten)), um: 0.3 }, { p: 'energia', v: por('oigo'), um: 1.5 }, { p: 'relevancia', v: por('imp'), um: 2 }, ...CON_ESCALA.map(([p, k]) => ({ p, v: por(k), um: 2 })),
    { p: 'abierto', v: ps.length ? c.versos.map((_, i) => ps.filter((q) => q.a <= i && q.b > i).length) : [], um: 1 }];
  return out.filter((s) => s.v.filter((x) => x != null).length > 1 && !(s.cuenta && s.p === 'pausas' && !s.v.some(Boolean)));
}
/** Lo que se ve en una zona (versos seguidos): cada serie, recortada, con su movimiento. en: versos del poema, no de la zona. */
export const observar = (ss, is) => ss.flatMap((s) => { const v = is.map((i) => s.v[i]), m = movimiento(v, s.um); return m ? [{ ...s, v, k: m.k, en: m.en.map((j) => is[j]) }] : []; });

/** El mismo poema, como si lo que se busca fuera lo que se oye: para comparar cómo se mueven los dos. */
export function buscada(c) {
  const b = c.doc.bus || {}, d = { ...c.doc, oigo: c.doc.busco || {}, gra: { ...c.doc.gra } }; for (const k of ['val', 'imp', 'sub']) { d[k] = b[k] || {}; if (k !== 'imp') d.gra[k] = b.gra?.[k] || {}; }
  return { ...c, doc: d, versos: c.versos.map((f) => ({ ...f, ten: b.ten?.[f.l]?.v ?? null, gten: b.ten?.[f.l]?.g ?? undefined })) };
}

// ---------- observar: cómo van entre sí ----------

/** Lo que dibujan varios carriles juntos: [nombre, qué es, la operación que lo hace]. */
export const TEXTURAS = {
  juntas: [$t('Van juntos'), $t('suben y bajan a la vez'), 'acoplar'], contra: [$t('Van al revés'), $t('cuando uno sube, el otro baja'), 'contraponer'], eco: [$t('Uno sigue al otro'), $t('lo que hace el primero, el segundo lo hace un verso después'), 'canon'],
  fija: [$t('Uno queda quieto'), $t('mientras otro se mueve, este no cambia'), 'pedal'], propia: [$t('Cada uno por su lado'), $t('se mueven los dos, y no coinciden'), 'contrapunto'], escalonada: [$t('Entran de a uno'), $t('las cosas se van sumando, y ninguna se retira'), 'escalonar'], anillo: [$t('El final vuelve al principio'), $t('el último verso y el primero están unidos'), 'bucle'],
};
const signos = (s) => s.v.map((y, i) => { const x = i ? s.v[i - 1] : null; return y == null || x == null ? null : Math.abs(y - x) >= s.um - 1e-9 ? Math.sign(y - x) : 0; });
/** Cómo van dos carriles: { k, en } (lugares en la zona), o null si faltan datos o no se mueve ninguno. */
export function juntos(a, b) {
  const x = signos(a), y = signos(b), ix = x.map((_, i) => i).filter((i) => x[i] != null && y[i] != null); if (ix.length < 2) return null;
  const na = ix.filter((i) => x[i]), nb = ix.filter((i) => y[i]), alguno = ix.filter((i) => x[i] || y[i]).length, igual = ix.filter((i) => x[i] && x[i] === y[i]), al = ix.filter((i) => x[i] && x[i] === -y[i]), pide = ix.length > 4 ? 3 : 2, va = (xs) => xs.length >= pide && xs.length / alguno >= 0.7; // con más versos hacen falta más coincidencias: dos pueden ser azar
  if (!na.length || !nb.length) { const m = na.length ? na : nb; return m.length > 1 ? { k: 'fija', en: m, quieta: na.length ? 'b' : 'a' } : null; }
  if (va(igual)) return { k: 'juntas', en: igual }; if (va(al)) return { k: 'contra', en: al };
  const tras = (p, q) => ix.filter((i) => p[i - 1] && p[i - 1] === q[i]); for (const [t, primero] of [[tras(x, y), 'a'], [tras(y, x), 'b']]) if (t.length >= pide && t.length / Math.max(na.length, nb.length) >= 0.7) return { k: 'eco', en: t, primero };
  return na.length > 1 && nb.length > 1 ? { k: 'propia', en: ix.filter((i) => !!x[i] !== !!y[i]) } : null;
}
/**
 * Las configuraciones de una zona, de la que reúne más carriles a la que menos: [{ id, k, ps, con, en }].
 * En 'eco', ps va en orden; en 'fija', ps son los quietos y con, los que se mueven. en: versos del poema.
 */
export function texturas(ob, is, c = null) {
  const out = [], usados = new Set(), pon = (k, ps, en, con = []) => { const vs = [...new Set(en)].sort((a, b) => a - b); out.push({ id: `${k}:${ps.join('+')}`, k, ps, con, en: vs }); };
  const R = new Map(); ob.forEach((a, i) => ob.slice(i + 1).forEach((b) => { const r = juntos(a, b); if (r) R.set(`${a.p}/${b.p}`, r); })); const rel = (a, b) => R.get(`${a}/${b}`) || (R.get(`${b}/${a}`) ? { ...R.get(`${b}/${a}`), dada: true } : null), nom = ob.map((o) => o.p), verso = (js) => js.map((j) => is[j]);
  for (const a of nom) { if (usados.has(a)) continue; const g = [a]; for (const b of nom) if (b !== a && !usados.has(b) && g.every((x) => rel(x, b)?.k === 'juntas')) g.push(b); if (g.length > 1) { g.forEach((x) => usados.add(x)); pon('juntas', g, g.slice(1).flatMap((b) => verso(rel(a, b).en))); } }
  const uno = (p) => !usados.has(p) || out.some((t) => t.k === 'juntas' && t.ps[0] === p); // de los que van juntos habla el primero
  for (const k of ['contra', 'eco', 'propia']) for (const [q, r] of R) { const [a, b] = q.split('/'); if (r.k === k && uno(a) && uno(b)) pon(k, r.primero === 'b' ? [b, a] : [a, b], verso(r.en)); }
  const quietas = nom.filter((p) => ob.find((o) => o.p === p).k === 'quieta'), mueven = nom.filter((p) => quietas.some((q) => rel(p, q)?.k === 'fija')); if (quietas.length && mueven.length) pon('fija', quietas, mueven.flatMap((m) => verso(quietas.flatMap((q) => rel(m, q)?.en || []))), mueven);
  if (c) {
    const d = densidades(c), ent = is.filter((i) => d[i].entran.length); if (ent.length > 2 && !is.some((i) => i > ent[0] && i <= ent[2] && d[i].callan.length)) pon('escalonada', [], ent);
    const a = is[0], z = is.at(-1), de = orden(c); if (z - a > 1 && ((c.laz || []).some((q) => PAREJAS[q.c] && [de.get(q.a), de.get(q.b)].sort((x, y) => x - y).join() === `${a},${z}`) || repeticiones(c.versos).some((r) => { const en = new Set(r.ws.map((w) => de.get(w))); return en.has(a) && en.has(z) && en.size < is.length; }))) pon('anillo', [], [a, z]);
  }
  const PESO = { juntas: 3, contra: 3, anillo: 3, escalonada: 2, eco: 2, fija: 2, propia: 0 }; return out.sort((x, y) => PESO[y.k] - PESO[x.k] || y.ps.length - x.ps.length || y.en.length - x.en.length);
}

// ---------- evaluar: los efectos ----------

/** Todo lo que hace falta saber de una zona para mirar las condiciones. usos: [{ k, ws }], las operaciones reconocidas (marcadas, o dichas por una función o una flecha). */
export function situacion(c, is = c.versos.map((_, i) => i), usos = c.usos || []) {
  const de = orden(c), en = new Set(is), ops = new Map(); for (const q of usos) for (const i of new Set(q.ws.map((w) => de.get(w)))) if (en.has(i)) ops.set(q.k, [...new Set([...(ops.get(q.k) || []), i])].sort((a, b) => a - b));
  const ob = observar(series(c), is), ps = pares(c).filter((q) => en.has(q.a)), sin = (q) => (q.b > is.at(-1) ? Infinity : q.b), d = densidades(c), med = is.map((i) => c.versos[i].v.medida).sort((a, b) => a - b)[Math.floor((is.length - 1) / 2)];
  return {
    c, is, ops, ob, ini: is[0], fin: is.at(-1), ten: (i) => c.versos[i].ten ?? null, k: (p) => ob.find((o) => o.p === p)?.k || null, cuantas: (i) => d[i].cosas.length, breve: (i) => c.versos[i].v.medida <= Math.max(3, med * 0.75),
    con: (...ks) => [...new Set(ks.flatMap((k) => ops.get(k) || []))].sort((a, b) => a - b), pares: ps.map((q) => ({ ...q, b: sin(q) })), esp: seEsperan(ps).map((q) => ({ ...q, b: sin(q) })),
    /** Versos de la zona con una palabra marcada así. */
    marca: (campo, ...vs) => is.filter((i) => resumen(c.versos[i], c.doc[campo] || {}).some((w) => vs.includes(c.doc[campo]?.[w.id]))), peso: (campo, min) => is.filter((i) => resumen(c.versos[i], c.doc[campo] || {}).some((w) => (enRecta(c.doc, campo, w.id) ?? -99) >= min)), hayMarca: (campo) => is.some((i) => resumen(c.versos[i], c.doc[campo] || {}).some((w) => c.doc[campo]?.[w.id] != null)),
    repite: () => repeticiones(c.versos).map((r) => [...new Set(r.ws.map((w) => de.get(w)))].filter((i) => en.has(i))).filter((xs) => xs.length > 1), iso: () => is.map((i) => [...new Set(c.versos[i].ws.flatMap((w) => c.doc.iso?.[w.id] || []))]), sigue: is.filter((i) => c.frases?.sigue?.includes(i)),
  };
}
const SI = (en) => ({ r: true, en: [...new Set(en)].sort((a, b) => a - b) }), union = (...xs) => xs.flat();
/** Está, no está, o falta marcarlo: si en ese carril no hay nada escrito, no se puede saber. */
const segun = (en, sabe) => (en.length ? SI(en) : { r: sabe ? false : null, en: [] });
const tens = (S) => S.is.some((i) => S.ten(i)), sube = (S) => S.is.filter((i) => S.ten(i) === 'sube'), baja = (S) => S.is.filter((i) => S.ten(i) === 'baja'), hubo = (S) => S.ops.size > 0;
/** Una costumbre necesita dos versos, por lo menos: los que repiten algo, o aquellos donde se reconoció una operación que repite. */
const costumbre = (S) => { const r = S.repite().sort((a, b) => b.length - a.length)[0], q = S.con('repetir', 'ritmar', 'pautar', 'acostumbrar', 'pedal'); return r || (q.length > 1 ? q : []); };
const siembras = (S) => S.pares.filter((q) => q.c === 'sie'), cortan = (S) => union(S.con('renovar', 'quebrar', 'desviar', 'irrumpir', 'saltar', 'corte', 'contrariar', 'liberar'), S.marca('sor', 'i'), S.pares.filter((q) => q.como === 'desvia' && q.b < Infinity).map((q) => q.b));
const unen = (S) => union(S.con('unir', 'fundir', 'componer', 'converger', 'recomponer', 'acoplar', 'unisono'), S.is.filter((i) => S.c.versos[i].ws.some((w) => (S.c.doc.iso?.[w.id] || []).length > 1)));
const faltan = (S) => union(S.con('desactivar', 'omitir', 'silenciar', 'apagar', 'despojar', 'vaciar', 'quitar', 'abstener'), S.pares.filter((q) => q.c === 'vac' && q.como === 'vacia').map((q) => q.llega)), huella = (S) => union(S.con('recordar', 'volver', 'cosechar', 'prolongar', 'latir', 'suponer'), S.marca('sub', 's', 'c'), S.marca('fori', 'at'), S.pares.filter((q) => q.c === 'fori' && q.atras).map((q) => q.llega));

/**
 * Los efectos: clave, nombre, qué siente quien lee, un ejemplo, qué tiene que haber antes, otras artes, cómo suele moverse (para crear) y sus condiciones.
 * Condición: [qué tiene que pasar, cómo se mira, operaciones que lo hacen, carril donde se marca, dónde conviene: 'ini', 'medio', 'previo' o 'fin'].
 */
const LISTA = [
  ['expectativa', $t('Expectativa'), $t('Algo va a venir, y se lo espera.'), $t('Ayer, el río. / Ayer, tu abrigo. / Ayer'), $t('atención disponible'), $t('Música: un tema que vuelve. Danza: una frase repetida. Imagen: líneas que llevan fuera del cuadro.'), { tension: 'sube', energia: 'sube' }, [
    [$t('Algo se repite, y se aprende a esperarlo'), (S) => SI(costumbre(S)).en.length ? SI(costumbre(S)) : { r: false, en: [] }, ['repetir', 'pautar', 'ritmar'], 'repeticion', 'ini'],
    [$t('Algo se anuncia o se pide, y no llega enseguida'), (S) => segun(union(S.esp.filter((q) => q.b > q.a).map((q) => q.a), S.con('anunciar', 'preparar', 'preguntar', 'plantear', 'exigir')), hubo(S) || S.pares.length), ['anunciar', 'preguntar', 'preparar'], 'foricidad', 'medio']]],
  ['suspenso', $t('Suspenso'), $t('Se sabe que algo viene, y todavía no llega.'), $t('Alguien subía la escalera. / Conté los escalones. / Se detuvo.'), $t('una expectativa ya formada'), $t('Música: la dominante que se prolonga. Danza: quedar inmóvil antes del salto. Imagen: una figura al borde del vacío.'), { tension: 'sube', energia: 'quieta', subtexto: 'sube' }, [
    [$t('Hay algo abierto: una espera, una pregunta, un problema'), (S) => segun(union(S.esp.map((q) => q.a), S.con('preguntar', 'plantear', 'preparar', 'anunciar', 'ocultar', 'partir')), S.pares.length || hubo(S)), ['plantear', 'preguntar', 'plazo'], 'posible', 'ini'],
    [$t('Se cierra tarde, o todavía no se cerró'), (S) => segun(union(S.esp.filter((q) => q.b - q.a > 1).map((q) => (q.b === Infinity ? S.fin : q.b - 1)), S.con('tensar', 'demorar', 'suspender', 'contener', 'postergar', 'distanciar', 'intercalar')), S.pares.length || hubo(S)), ['demorar', 'tensar', 'intercalar'], 'operaciones', 'medio'],
    [$t('Mientras tanto, la tensión no baja'), (S) => { const xs = S.is.filter((i) => i > S.ini && i < S.fin || S.is.length < 3); return !xs.some((i) => S.ten(i)) ? segun([], false) : xs.some((i) => S.ten(i) === 'baja') ? segun([], true) : SI(xs.filter((i) => S.ten(i))); }, ['tensar', 'contener', 'intensificar'], 'tension', 'medio']]],
  ['sorpresa', $t('Sorpresa'), $t('Se esperaba una cosa, y vino otra.'), $t('Lunes, sopa. / Martes, sopa. / Miércoles, el mar.'), $t('una costumbre establecida'), $t('Música: la cadencia rota. Danza: un giro fuera del pulso. Imagen: el elemento que no encaja.'), { tension: 'saltafin', energia: 'saltafin', relevancia: 'saltafin' }, [
    [$t('Hay una costumbre: algo se repite'), (S) => { const r = costumbre(S); return segun(r, true); }, ['repetir', 'acostumbrar', 'pautar'], 'repeticion', 'ini'],
    [$t('Después, algo la corta'), (S) => { const r = costumbre(S), d = r.length ? r[1] : S.ini; return segun(cortan(S).filter((i) => i >= d && (i > d || !r.includes(i))), hubo(S) || S.hayMarca('sor')); }, ['renovar', 'quebrar', 'irrumpir'], 'sorpresa', 'fin']]],
  ['asombro', $t('Asombro'), $t('Lo que estaba ahí, de pronto, se ve.'), $t('La nena no hablaba. / Le mostraron el agua. / Dijo: mar.'), $t('una costumbre firme, y algo sembrado que nadie notó'), $t('Música: la armonía inesperada que resuelve. Danza: un gesto mínimo después de la quietud. Imagen: la luz que muestra lo que estaba.'), { tension: 'sube', energia: 'caefin', relevancia: 'saltafin' }, [
    [$t('Algo quedó sembrado sin llamar la atención'), (S) => segun(union(siembras(S).filter((q) => q.como !== 'nota').map((q) => q.a), S.con('sembrar', 'ocultar')), S.pares.length || hubo(S)), ['sembrar', 'ocultar'], 'siembra', 'ini'],
    [$t('Se cosecha con poco: un verso breve'), (S) => { const xs = union(siembras(S).filter((q) => q.b < Infinity).map((q) => q.b), S.con('cosechar', 'revelar')); return segun(xs.filter(S.breve), xs.length); }, ['cosechar', 'comprimir', 'revelar'], 'siembra', 'fin']]],
  ['alivio', $t('Alivio'), $t('Lo que apretaba, afloja.'), $t('El teléfono, a las tres. / Nadie atendía. / Era mi hermana, y se reía.'), $t('tensión acumulada'), $t('Música: la resolución a la tónica. Danza: la caída suelta del peso. Imagen: la diagonal que se abre.'), { tension: 'cima', energia: 'cima', valencia: 'saltafin' }, [
    [$t('La tensión venía subiendo'), (S) => segun(sube(S), tens(S)), ['tensar', 'intensificar', 'plantear'], 'tension', 'medio'],
    [$t('Después baja, o algo se resuelve'), (S) => { const a = sube(S)[0] ?? S.ini; return segun(union(baja(S), S.con('descargar', 'cumplir', 'solucionar', 'conciliar', 'responder', 'soltar'), S.esp.filter((q) => q.b < Infinity).map((q) => q.b)).filter((i) => i > a && S.ten(i) !== 'sube'), tens(S) || hubo(S)); }, ['descargar', 'solucionar', 'responder'], 'tension', 'fin']]],
  ['calma', $t('Calma'), $t('No falta nada, no apura nada.'), $t('La tarde, entera, sobre el patio. / Una silla. / La sombra de la parra.'), $t('poca capacidad: hace falta lugar'), $t('Música: notas largas, pocas a la vez. Danza: un movimiento libre y lento. Imagen: horizontales, pocos contrastes.'), { tension: 'quieta', energia: 'quieta', valencia: 'quieta' }, [
    [$t('Pocas cosas por verso'), (S) => { const xs = S.is.filter((i) => S.cuantas(i) <= 3); return segun(xs.length > S.is.length * 0.7 ? xs : [], true); }, ['aligerar', 'airear', 'quitar'], 'cuanto', 'medio'],
    [$t('La tensión no sube'), (S) => (!tens(S) ? segun([], false) : segun(sube(S).length ? [] : S.is.filter((i) => S.ten(i)), true)), ['aquietar', 'atenuar', 'neutralizar'], 'tension', 'medio'],
    [$t('Los versos se parecen en el largo'), (S) => segun(S.k('metrica') === 'quieta' ? S.is : S.con('ritmar', 'aquietar'), true), ['ritmar', 'conservar'], 'metrica', 'medio']]],
  ['vertigo', $t('Vértigo'), $t('Todo pasa más rápido de lo que se puede seguir.'), $t('La calle, las luces, el perro, la llave, / la puerta, la voz, ya, / ya.'), $t('quien lee está quieto, en equilibrio'), $t('Música: el tempo que se acelera, muchas notas. Danza: giros rápidos. Imagen: una perspectiva extrema.'), { tension: 'sube', energia: 'sube' }, [
    [$t('Cada vez pasan más cosas'), (S) => segun(union(S.con('densificar', 'multiplicar', 'desbordar'), S.con('acumular').filter((i) => S.cuantas(i) > 4), ['sube', 'salta', 'saltafin'].includes(S.k('cuanto')) ? S.ob.find((o) => o.p === 'cuanto').en : []), true), ['densificar', 'acumular', 'multiplicar'], 'cuanto', 'medio'],
    [$t('Nada frena: las frases siguen de un verso a otro, o los versos se acortan'), (S) => segun(union(S.sigue.filter((i) => S.sigue.includes(i - 1) || S.sigue.includes(i + 1)), S.con('acelerar', 'comprimir', 'impulsar'), S.k('metrica') === 'baja' ? S.ob.find((o) => o.p === 'metrica').en : []), true), ['acelerar', 'partir', 'comprimir'], 'sintaxis', 'medio'],
    [$t('La tensión sube'), (S) => segun(sube(S), tens(S)), ['intensificar', 'tensar'], 'tension', 'fin']]],
  ['extranamiento', $t('Extrañamiento'), $t('Lo de todos los días, como si fuera la primera vez.'), $t('Metió los pies en dos bolsas de cuero, / tiró de unas cuerdas, hizo un moño: / había que salir.'), $t('un hábito: eso se ve siempre igual'), $t('Música: un instrumento usado de otro modo. Danza: un movimiento cotidiano, descompuesto. Imagen: un objeto común en otra escala.'), { tension: 'quieta', relevancia: 'cima', subtexto: 'quieta' }, [
    [$t('Se habla de algo conocido'), (S) => segun(union(S.marca('des', 'n'), S.marca('sor', 'e'), S.marca('den', 'c')), S.hayMarca('des') || S.hayMarca('sor') || S.hayMarca('den')), ['detallar', 'nombrar'], 'densidad', 'ini'],
    [$t('Y se lo dice de un modo que no es el habitual'), (S) => segun(union(S.marca('des', 's'), S.marca('fig', 'f'), S.con('extranar', 'separar', 'traducir', 'refractar')), S.hayMarca('des') || S.hayMarca('fig') || hubo(S)), ['extranar', 'separar', 'traducir'], 'desvio', 'medio']]],
  ['reconocimiento', $t('Reconocimiento'), $t('Esto ya lo conozco: estaba antes.'), $t('Una llave, en el bolsillo. / Barrimos, comimos, se hizo de noche. / La llave.'), $t('una huella de antes'), $t('Música: la reexposición. Danza: la frase del comienzo, al final. Imagen: el motivo que reaparece.'), { relevancia: 'valle', energia: 'valle', tension: 'caefin' }, [
    [$t('Algo aparece temprano'), (S) => { const xs = union(vueltas(S).map((q) => q[0]), S.con('anticipar', 'sembrar')); return segun(xs, true); }, ['anticipar', 'nombrar', 'sembrar'], 'foricidad', 'ini'],
    [$t('Y vuelve, cuando ya se lo había dejado atrás'), (S) => segun(union(vueltas(S).map((q) => q[1]), S.con('volver', 'cosechar')), true), ['volver', 'cosechar', 'hilar'], 'foricidad', 'fin']]],
  ['resignificacion', $t('Todo cambia al final'), $t('El último verso obliga a leer de nuevo los de antes.'), $t('Le guardó el plato. / Le planchó la camisa. / Hacía un año que dormía sola.'), $t('memoria de lo recorrido'), $t('Música: el tema, en modo menor, al final. Danza: el primer gesto, con otro peso. Imagen: el título que cambia el cuadro.'), { relevancia: 'saltafin', tension: 'saltafin', subtexto: 'caefin' }, [
    [$t('Algo quedó sembrado al principio'), (S) => segun(union(siembras(S).map((q) => q.a), S.con('sembrar', 'ocultar', 'anticipar'), S.pares.filter((q) => q.c === 'rev').map((q) => q.a)).filter((i) => i < S.fin), S.pares.length || hubo(S)), ['sembrar', 'ocultar'], 'siembra', 'ini'],
    [$t('Y el último verso lo cosecha'), (S) => segun(union(S.pares.filter((q) => ['sie', 'rev', 'vac'].includes(q.c)).map((q) => q.b), S.con('cosechar', 'revelar', 'releer')).filter((i) => i === S.fin), S.pares.length || hubo(S)), ['cosechar', 'revelar', 'releer'], 'siembra', 'fin']]],
  ['epifania', $t('Epifanía'), $t('Varias cosas sueltas, de golpe, son una.'), $t('La harina en el aire. / La nieve, en una foto. / Mi abuela: eso era lo blanco.'), $t('elementos dispersos en la memoria'), $t('Música: las voces que se juntan en un acorde. Danza: los cuerpos que se encuentran. Imagen: el patrón que aparece de golpe.'), { energia: 'saltafin', relevancia: 'saltafin', tension: 'cima' }, [
    [$t('Hay cosas sueltas, de mundos distintos'), (S) => { const is = S.iso(), de = new Set(is.flat()); return segun(de.size > 1 ? S.is.filter((_, j) => is[j].length) : S.con('separar', 'fragmentar', 'escalonar', 'dispersar'), de.size || hubo(S)); }, ['separar', 'escalonar'], 'isos', 'ini'],
    [$t('Y se juntan de golpe, tarde'), (S) => segun(unen(S).filter((i) => i >= S.is[Math.floor(S.is.length / 2)]), S.iso().flat().length || hubo(S)), ['unir', 'fundir', 'converger'], 'isos', 'fin']]],
  ['ternura', $t('Ternura'), $t('Algo mínimo importa mucho.'), $t('En la mesada, / la taza, todavía tibia.'), $t('atención disponible'), $t('Música: una melodía simple, cercana. Danza: un gesto mínimo de cuidado. Imagen: un detalle pequeño, iluminado.'), { tension: 'quieta', relevancia: 'sube', energia: 'baja' }, [
    [$t('Hay algo pequeño'), (S) => segun(union(S.marca('esc', 'm'), S.con('detallar', 'aligerar', 'concentrar')), S.hayMarca('esc') || hubo(S)), ['detallar', 'concentrar'], 'escala', 'fin'],
    [$t('Y ese lugar recibe peso'), (S) => { const ch = union(S.marca('esc', 'm'), S.con('detallar')), xs = union(S.peso('imp', 7), S.con('enfocar', 'intensificar', 'elevar')); return segun(ch.length ? xs.filter((i) => ch.includes(i)) : xs, S.hayMarca('imp') || hubo(S)); }, ['enfocar', 'intensificar'], 'relevancia', 'fin']]],
  ['melancolia', $t('Melancolía'), $t('Lo que ya no está sigue estando.'), $t('La silla, corrida apenas, / como si fuera a volver.'), $t('la huella de algo ausente'), $t('Música: un tema que vuelve, más tenue. Danza: un gesto hacia un lugar vacío. Imagen: el espacio vacío como protagonista.'), { energia: 'baja', valencia: 'baja', subtexto: 'sube' }, [
    [$t('Algo dejó de estar'), (S) => segun(faltan(S), hubo(S) || S.pares.some((q) => q.c === 'vac')), ['desactivar', 'apagar', 'omitir'], 'vacio', 'medio'],
    [$t('Y queda una huella'), (S) => segun(huella(S), hubo(S) || S.hayMarca('sub') || S.hayMarca('fori')), ['recordar', 'suponer', 'volver'], 'subtexto', 'fin']]],
  ['plenitud', $t('Plenitud'), $t('Todo llegó a su lugar.'), $t('Llegaron todos. / Faltaba el pan, / y había pan.'), $t('varias esperas abiertas'), $t('Música: la cadencia final, plena. Danza: el unísono del final. Imagen: la composición en equilibrio.'), { tension: 'caefin', valencia: 'sube', energia: 'sube' }, [
    [$t('Se abrió algo, y todo lo que se abrió se cierra'), (S) => { const ok = S.esp.length && S.esp.every((q) => q.b < Infinity && !['evita', 'falla', 'desvia', 'esquiva', 'falsa'].includes(q.como)); return segun(ok ? S.esp.map((q) => q.b) : S.esp.length ? [] : S.con('cumplir', 'completar', 'recorrer'), S.esp.length || hubo(S)); }, ['cumplir', 'completar', 'conciliar'], 'posible', 'fin'],
    [$t('Las cosas se juntan'), (S) => segun(unen(S), S.iso().flat().length || hubo(S)), ['unir', 'converger', 'unisono'], 'isos', 'fin']]],
  ['inquietud', $t('Inquietud'), $t('Algo quedó sin decir, y se nota.'), $t('Cerramos la casa. / Arriba, una luz.'), $t('una espera abierta'), $t('Música: termina en la dominante. Danza: termina en un gesto suspendido. Imagen: una mirada fuera del cuadro.'), { tension: 'saltafin', subtexto: 'sube', energia: 'quieta' }, [
    [$t('Algo queda sin cerrar'), (S) => segun(union(S.esp.filter((q) => q.b === Infinity).map((q) => q.a), S.con('dejarabierto', 'suspender', 'insinuar', 'indecidir')), S.esp.length || hubo(S)), ['dejarabierto', 'insinuar', 'ocultar'], 'posible', 'previo'],
    [$t('Al final, la tensión no baja'), (S) => (S.ten(S.fin) ? segun(S.ten(S.fin) === 'baja' ? [] : [S.fin], true) : segun([], false)), ['tensar', 'suspender'], 'tension', 'fin']]],
  ['resonancia', $t('Resonancia'), $t('El poema termina, y sigue sonando.'), $t('Y después de eso / nadie barrió el patio.'), $t('una carga alta al final'), $t('Música: el eco y el silencio. Danza: la quietud antes del aplauso. Imagen: el vacío alrededor de la figura.'), { relevancia: 'saltafin', energia: 'caefin', tension: 'quieta' }, [
    [$t('El final tiene peso'), (S) => segun(union(S.peso('imp', 7), S.peso('oigo', 7), sube(S), S.con('intensificar', 'culminar', 'enfocar')).filter((i) => i === S.fin), S.hayMarca('imp') || S.hayMarca('oigo') || tens(S)), ['enfocar', 'intensificar'], 'relevancia', 'fin'],
    [$t('Y termina antes de explicarse: un verso breve, o algo que no se dice'), (S) => segun(union(S.breve(S.fin) ? [S.fin] : [], union(S.con('omitir', 'silenciar', 'desactivar', 'abstener', 'prolongar', 'suponer'), S.marca('sub', 'c', 's')).filter((i) => i === S.fin)), true), ['omitir', 'abstener', 'silenciar'], 'subtexto', 'fin']]],
];
/** Lo que vuelve con algo en el medio: [primer verso, último]. */
function vueltas(S) { return [...S.repite().map((xs) => [xs[0], xs.at(-1)]), ...S.pares.filter((q) => ['fori', 'sie', 'pre'].includes(q.c) && q.llega != null).map((q) => [q.a, q.llega])].filter(([a, b]) => b - a > 1 && b <= S.fin); }

export const EFECTOS = LISTA.map(([k, n, d, ej, antes, artes, forma, cs]) => ({ k, n, d, ej, antes, artes, forma, cs: cs.map(([t, mira, ks, p, donde]) => ({ t, mira, ks, p, donde })) }));
export const EFECTO = Object.fromEntries(EFECTOS.map((e) => [e.k, e]));

/** Dónde conviene hacerlo: un verso de la zona. */
export const lugar = (S, donde) => ({ ini: S.ini, medio: S.is[Math.floor(S.is.length / 2)], previo: S.is[Math.max(0, S.is.length - 2)], fin: S.fin })[donde];
/** Un efecto en una zona: { k, cs: [{ …, r, en, i }], si, no, falta }. r: true está, false no está, null falta marcarlo. */
export function evaluar(S, k) { const cs = EFECTO[k].cs.map((q) => ({ ...q, ...q.mira(S), i: lugar(S, q.donde) })), n = (r) => cs.filter((q) => q.r === r).length, r = { k, cs, si: n(true), no: n(false), falta: n(null) }; return { ...r, en: r.si === cs.length ? tramo(cs.map((q) => q.en)) : [] }; }
/** El tramo más corto donde están todas: de cada condición, al menos un verso. Un efecto pasa en un lugar, no en todo el poema. */
function tramo(xss) { let mejor = null; for (const a of [...new Set(xss.flat())]) { const van = xss.map((xs) => xs.find((x) => x >= a)); if (van.some((x) => x == null)) continue; const b = Math.max(...van); if (!mejor || b - a < mejor[1] - mejor[0]) mejor = [a, b]; } return mejor || []; }
/** Los que tienen todas sus condiciones, del más concentrado al más repartido: [{ k, en: [primer verso, último] }]. */
export const completos = (S) => EFECTOS.map((e) => evaluar(S, e.k)).filter((r) => r.en.length).map(({ k, en }) => ({ k, en })).sort((a, b) => (a.en[1] - a.en[0]) - (b.en[1] - b.en[0]));

// ---------- decidir ----------

export const FUERZAS = [['1', $t('apenas')], ['2', $t('a medias')], ['3', $t('con toda la fuerza')]];
/** Una decisión completa, dicha en una oración: qué, dónde, con cuánta fuerza y para qué. */
export const decision = ({ ope, i, fuerza, k }) => $t`${OPERACION[ope].n} en el verso ${i + 1}, ${FUERZAS.find(([f]) => f === String(fuerza))[1]}, para buscar ${EFECTO[k].n.toLowerCase()}.`;

// ---------- crear ----------

/** Los efectos que suelen tener esa forma, mirando solo los carriles elegidos (al menos dos). */
export const deForma = (forma) => { const q = Object.entries(forma).filter(([, k]) => k); return q.length < 2 ? [] : EFECTOS.filter((e) => q.every(([p, k]) => e.forma[p] === k)).map((e) => e.k); };

/** Los carriles donde se puede escribir de antemano lo que se busca. */
export const CREABLES = ['tension', 'energia', 'valencia', 'relevancia', 'subtexto'];
/** La muestra de un movimiento, estirada a n versos. */
export function estirar(k, n) { const m = MOVIMIENTOS[k][1]; if (n < 2) return [m.at(-1)]; if (k === 'saltafin' || k === 'caefin') return Array.from({ length: n }, (_, i) => (i === n - 1 ? m.at(-1) : m[0])); if (k === 'vaiven') return Array.from({ length: n }, (_, i) => m[i % 2]); return Array.from({ length: n }, (_, i) => { const x = (i * (m.length - 1)) / (n - 1), a = Math.floor(x), t = x - a; return m[a] + ((m[a + 1] ?? m[a]) - m[a]) * t; }); }
/** Cómo quedaría: el mismo análisis que al observar, sobre la forma elegida. forma: { carril: movimiento } */
export function previa(forma, n) { const is = Array.from({ length: n }, (_, i) => i), ob = Object.entries(forma).filter(([, k]) => k).map(([p, k]) => ({ p, v: estirar(k, n), um: 0.3, k, en: [] })); return texturas(ob, is); }
/** Qué se escribe en cada verso para que un carril se mueva así: en la tensión, hacia dónde va; en los demás, un grado de 0 a 10 (con signo en el ánimo). */
export function escribir(p, k, n) {
  const y = estirar(k, n); if (p === 'tension') return y.map((v, i) => { const d = i ? v - y[i - 1] : 0; return Math.abs(d) < 0.3 ? { v: 'igual' } : { v: d > 0 ? 'sube' : 'baja', g: Math.min(9, Math.max(2, Math.round(Math.abs(d) * 1.3))) }; });
  return y.map((v) => (p === 'valencia' ? Math.round((v - 5) * 2) : Math.round(v)));
}
