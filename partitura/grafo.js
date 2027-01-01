// Preguntas al poema como estructura. Módulo puro (sin DOM).
// Recibe un contexto: { doc, versos: [{ ws, v, estrofa, hist, voz }], ecos, rimas, frases }.
// Las palabras son vértices; lo que las une (relación, isotopía, repetición, rima, eco) es un vínculo
// que puede reunir a dos o más: { tipo, nombre, id, ws: [id de palabra] }.

import { $t } from './idioma.js';
import { CAMPO } from './gramatica.js';
import { PAREJAS } from './capas.js';
import { partesEmo } from './emociones.js';
import { acentosDe } from './motor.js';
import { enRecta, gradoPuesto, paso } from './escala.js';
import { resumen } from './planos.js';
import { plenaEn, raizEn } from './ingles.js';
import { nexo, tonemas } from './forma.js';
import { FUNCION } from './funciones.js';

const plano = (t) => t.toLowerCase().normalize('NFD').replace(/(?!\u0303)[\u0300-\u036f]/g, '').normalize('NFC').replace(/[^a-zñ0-9]/g, '');
/** Raíz aproximada, para reconocer «casa» y «casas», «sola» y «solos». */
const raiz = (t) => { const p = plano(t); const r = p.replace(/(?:es|s)$/, '').replace(/[aeio]$/, ''); return r.length >= 3 ? r : p; };
export const plena = (w, lengua) => (lengua === 'en' ? plenaEn(w.t) : acentosDe(w.t).length > 0);
/** Palabras con acento que no nombran nada por sí mismas. */
const VACIAS = new Set('un una uno unos unas no ni muy mas tan ya asi es son era eran fue hay habia habian habiamos he ha han hemos esta este esto estos estas ese esa eso esos esas is are was were be been has have had there very more so'.split(' '));
const enIngles = (versos) => versos.some((f) => f.v?.lengua === 'en');

// ---------- repetición ----------

/**
 * Lo que vuelve: palabras plenas repetidas, iguales o variadas, y anáforas (versos seguidos que
 * empiezan igual). Devuelve [{ nombre, clase: 'repetición' | 'variación' | 'anáfora', ws: [id] }].
 */
export function repeticiones(versos) {
  const por = new Map(), out = [], l = enIngles(versos) ? 'en' : 'es';
  for (const { ws } of versos) for (const w of ws) if (plena(w, l) && !/^un[oa]?s?$/.test(plano(w.t))) { const r = (l === 'en' ? raizEn : raiz)(w.t); if (!por.has(r)) por.set(r, []); por.get(r).push(w); }
  for (const l of por.values()) if (l.length > 1) out.push({ nombre: l[0].t.toLowerCase(), clase: new Set(l.map((w) => plano(w.t))).size > 1 ? 'variación' : 'repetición', ws: l.map((w) => w.id) });
  const ini = new Map();
  versos.forEach(({ ws }, i) => {
    if (!ws.length) return;
    const p = plano(ws[0].t), g = ini.get(p);
    if (g && i - g.i === 1) { g.l.push(ws[0]); g.i = i; } else { const n = { i, l: [ws[0]] }; ini.set(p, n); (ini.todos ||= []).push(n); }
  });
  for (const g of ini.todos || []) if (g.l.length > 1 && !out.some((o) => o.ws.length === g.l.length && g.l.every((w) => o.ws.includes(w.id)))) out.push({ nombre: g.l[0].t.toLowerCase(), clase: 'anáfora', ws: g.l.map((w) => w.id) });
  return out;
}

// ---------- densidad ----------

/**
 * Cuántas cosas hay a la vez en cada verso: las palabras que nombran algo (una cosa, una acción, una cualidad); la que se repite cuenta una vez. Y de los campos de sentido y los
 * personajes marcados, cuáles entran, cuáles siguen y cuáles callan respecto del verso anterior.
 */
export function densidades(c) {
  const l = enIngles(c.versos) ? 'en' : 'es', nombre = new Map([...c.doc.isos.map((s) => [`i${s.id}`, s.nombre]), ...c.doc.pers.map((s) => [`p${s.id}`, s.nombre])]); let ant = [];
  return c.versos.map((f) => {
    const ya = new Set(), nueva = (w) => { const r = (l === 'en' ? raizEn : raiz)(w.t); return !ya.has(r) && !!ya.add(r); }, cosas = f.ws.filter((w) => plena(w, l) && !VACIAS.has(plano(w.t)) && nueva(w)), voces = [...new Set([...f.ws.flatMap((w) => (c.doc.iso[w.id] || []).map((k) => `i${k}`)), ...resumen(f, c.doc.per).flatMap((w) => (c.doc.per[w.id] || []).map((k) => `p${k}`))])].filter((k) => nombre.has(k));
    const era = ant, dice = (ks) => ks.map((k) => nombre.get(k)); ant = voces; return { cosas, entran: dice(voces.filter((k) => !era.includes(k))), siguen: dice(voces.filter((k) => era.includes(k))), callan: dice(era.filter((k) => !voces.includes(k))) };
  });
}

// ---------- vínculos ----------

export const CLASES = { relaciones: $t('Relaciones'), funcion: $t('Función'), foricidad: $t('Anticipo y retoma'), siembra: $t('Siembra y cosecha'), posible: $t('Posibilidad y resultado'), problema: $t('Problema y solución'), presenta: $t('Presentación y transformación'), respuesta: $t('Pregunta y respuesta'), resolucion: $t('Discrepancia y conciliación'), vacio: $t('Vacío y saturación'), revelacion: $t('Ocultamiento y revelación'), isos: $t('Campos de sentido'), repeticion: $t('Repetición'), rima: $t('Rima'), eco: $t('Ecos') };

export function vinculos(c, nombreRel = (r) => r.tipo) {
  const vivas = new Set(c.versos.flatMap((f) => f.ws.map((w) => w.id))), out = [];
  for (const r of c.rel || c.doc.rel) if (vivas.has(r.a) && vivas.has(r.b)) out.push({ tipo: 'relaciones', nombre: nombreRel(r), id: r.id, ws: [r.a, r.b] });
  const orden = [...vivas];
  for (const q of c.laz || c.doc.lazos) if (vivas.has(q.a) && vivas.has(q.b)) out.push(q.c === 'fori' ? { tipo: 'foricidad', nombre: orden.indexOf(q.b) > orden.indexOf(q.a) ? $t('anticipa') : $t('retoma'), id: q.id, ws: [q.a, q.b] } : PAREJAS[q.c] ? { tipo: PAREJAS[q.c].p, nombre: PAREJAS[q.c].va, id: q.id, ws: [q.a, q.b] } : { tipo: 'funcion', nombre: FUNCION[q.tipo]?.n.toLowerCase() || $t('sin nombrar'), id: q.id, ws: [q.a, q.b] });
  for (const s of c.doc.isos) { const ws = [...vivas].filter((w) => c.doc.iso[w]?.includes(s.id)); if (ws.length > 1) out.push({ tipo: 'isos', nombre: s.nombre, id: s.id, ws }); }
  repeticiones(c.versos).forEach((r) => out.push({ tipo: 'repeticion', nombre: $t`${$t(r.clase)} de «${r.nombre}»`, id: 'rep' + r.ws[0], ws: r.ws }));
  const rg = new Map();
  c.rimas.forEach((r, i) => { if (r.grupo == null || !c.versos[i].ws.length) return; if (!rg.has(r.grupo)) rg.set(r.grupo, []); rg.get(r.grupo).push(c.versos[i].ws.at(-1).id); });
  for (const [g, ws] of rg) if (ws.length > 1) out.push({ tipo: 'rima', nombre: $t('rima'), id: 'rima' + g, ws });
  // ecos: cada racha de una consonante es un vínculo aparte
  const sil = c.versos.flatMap((f) => f.v.sil);
  for (const e of c.ecos) {
    let racha = [], ant = null;
    const cerrar = () => { const ws = [...new Set(racha)]; if (ws.length > 1) out.push({ tipo: 'eco', nombre: $t`eco de ${e.f === 'll' ? 'y' : e.f}`, id: `eco${e.f}${ws[0]}`, ws }); };
    for (const g of e.en) {
      if (ant != null && g - ant > 7) { cerrar(); racha = []; }
      sil[g].datos.filter((d) => d.plena && (d.inicio || d.fuerte) && d.f[0] === e.f).forEach((d) => racha.push(d.w)); ant = g;
    }
    cerrar();
  }
  return out;
}

/** Camino más corto entre dos palabras (búsqueda en anchura). → [{ w }, { w, por }, …] o null. */
export function camino(vs, a, b) {
  if (a === b) return [{ w: a }];
  const desde = new Map([[a, null]]), usados = new Set(), cola = [a];
  while (cola.length) {
    const x = cola.shift();
    for (const v of vs) {
      if (usados.has(v) || !v.ws.includes(x)) continue;
      usados.add(v);
      for (const y of v.ws) if (!desde.has(y)) { desde.set(y, { w: x, por: v }); cola.push(y); }
    }
    if (desde.has(b)) break;
  }
  if (!desde.has(b)) return null;
  const out = [];
  for (let w = b; w; w = desde.get(w)?.w) out.unshift({ w, por: desde.get(w)?.por });
  return out;
}

/** Islas: grupos de palabras unidas entre sí por algún camino, de mayor a menor. */
export function islas(vs, sin) {
  const p = new Map(), r = (x) => { while (p.get(x) !== x) x = p.get(x); return x; };
  for (const v of vs) { const ws = v.ws.filter((w) => w !== sin); ws.forEach((w) => { if (!p.has(w)) p.set(w, w); p.set(r(w), r(ws[0])); }); }
  const g = new Map();
  for (const w of p.keys()) { const k = r(w); if (!g.has(k)) g.set(k, []); g.get(k).push(w); }
  return [...g.values()].sort((a, b) => b.length - a.length);
}

/** Por palabra: cuántos vínculos la sostienen, y si es puente (al quitarla, su isla se parte). */
export function nudos(vs) {
  const n = new Map(), base = islas(vs).length;
  for (const v of vs) for (const w of v.ws) n.set(w, (n.get(w) || 0) + 1);
  return [...n].map(([w, grado]) => {
    // las que quedan sin nadie al quitarla también cuentan como parte separada
    const queda = islas(vs, w).length;
    return { w, grado, puente: grado > 1 && queda > base };
  }).sort((a, b) => b.grado - a.grado || b.puente - a.puente);
}

// ---------- filtros ----------

export const DONDE = {
  todo: $t('todo el poema'), primera: $t('primera palabra de cada verso'), ultima: $t('última palabra de cada verso'), extremos: $t('extremos de cada verso'), centro: $t('palabra central de cada verso'),
  oraIni: $t('primera palabra de cada oración'), oraFin: $t('última palabra de cada oración'), estIni: $t('primera palabra de cada estrofa'), estFin: $t('última palabra de cada estrofa'),
  abre: $t('primer verso de cada estrofa'), cierra: $t('último verso de cada estrofa'), pausa: $t('palabras antes de una pausa'), acento: $t('palabras con acento'),
};

/** Relevancia, en los cuatro pasos de la escala. */
export const gradoImp = (n) => (n == null ? null : ['neutra', 'baja', 'media', 'alta'][paso(n)]);
/** Los campos de la palabra que llevan grado. */
const CON_GRADO = ['imp', 'val', 'den', 'sen', 'sor', 'nec', 'fori', 'pla', 'sub', 'fig', 'mod', 'din', 'esc', 'amb', 'rec', 'des', 'ind', 'emo', 'ine'];

/** Palabras que cumplen la posición y la condición. al: 'val:+' | 'iso:id' | 'vin:tipo' | ''. */
export function filtrar(c, donde, que = '', alReves = false, vs = []) {
  const n = c.versos.length, [k, ...resto] = que.split(':'), valor = resto.join(':');
  const enVinculo = k === 'vin' ? new Set(vs.filter((v) => v.tipo === valor).flatMap((v) => v.ws)) : null;
  const out = new Set();
  c.versos.forEach((f, i) => {
    const u = f.ws.length - 1, abre = i === 0 || c.versos[i - 1].estrofa !== f.estrofa, cierra = i === n - 1 || c.versos[i + 1].estrofa !== f.estrofa;
    const plenas = f.ws.filter(plena), centro = plenas[Math.floor((plenas.length - 1) / 2)];
    f.ws.forEach((w, j) => {
      const cierraOra = (x) => /[.?!…]/.test(x?.post || ''), previa = j ? f.ws[j - 1] : c.versos[i - 1]?.ws.at(-1), ultimaDeTodas = i === n - 1 && j === u;
      const lugar = { oraIni: !previa || cierraOra(previa), oraFin: cierraOra(w) || ultimaDeTodas, estIni: abre && j === 0, estFin: cierra && j === u, todo: true, primera: j === 0, ultima: j === u, extremos: j === 0 || j === u, centro: w === centro, abre, cierra, pausa: /[.,;:?!…—]/.test(w.post || ''), acento: f.v.sil.some((s) => s.datos.some((d) => d.w === w.id && d.fuerte)) }[donde];
      const partes = c.en?.get(w.id) || [], ids = [w.id, ...partes.map((q) => q.id)]; // lo que está marcado en una parte mayor también alumbra sus palabras
      const cond = !k ? true : k === 'iso' ? ids.some((x) => c.doc.iso[x]?.includes(valor)) : k === 'vin' ? enVinculo.has(w.id) : k === 'per' ? ids.some((x) => c.doc.per[x]?.includes(valor)) : k === 'ope' ? !!c.usos?.some((q) => q.k === valor && q.ws.includes(w.id)) : k === 'rol' ? c.doc.micro.some((m) => ids.some((x) => m.roles[x]?.includes(valor))) : ['mot', 'lec', 'voz', 'acto', 'fas'].includes(k) ? f[k] === valor || partes.some((q) => (k === 'lec' ? q.lec?.e : q[k]) === valor) : k === 'inf' ? c.doc.inf.some((q) => q.w === w.id && q.tipo === valor) : k === 'gra' ? CON_GRADO.some((q) => ids.some((x) => { const g = gradoPuesto(c.doc, q, x); return g != null && paso(g) === +valor; })) : k === 'imp' ? ids.some((x) => gradoImp(c.doc.imp[x]) === valor) : ids.some((x) => c.doc[k]?.[x] === valor);
      if ((lugar && cond) !== alReves) out.add(w.id);
    });
  });
  return out;
}

// ---------- actividad, cruces, acoplamientos ----------

const conj = (a) => [...new Set(a)].sort().join(',');
const media = (o, ws) => { const v = ws.map((w) => o[w.id]).filter((x) => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
const marcas = (o, ws) => { const v = ws.map((w) => o[w.id]).filter((x) => x != null); return v.length ? conj(v) : null; };
/** Hacia dónde se inclina el verso: 1, 0 o -1 según lo que predomina entre lo marcado. */
const ESCALA = { c: -1, s: 0, a: 1 }, GRADO = { i: 1, a: 0, e: -1, n: 1, f: 0, p: -1 }, PLANO = { p: 1, m: 0, f: -1 }, SUB = { d: -1, s: 0, c: 1 }, FIG = { l: -1, d: 0, f: 1 }, DESVIO = { n: -1, d: 0, s: 1 };
/** En las capas con número, cuánto tiene que variar el promedio del verso para contar como cambio. */
const UMBRAL = { energia: 20, relevancia: 2, cuanto: 2 };
const inclina = (o, ws, esc) => { const v = ws.map((w) => o[w.id]).filter((x) => x != null); return v.length ? Math.sign(v.reduce((s, x) => s + esc[x], 0)) : null; };
/** En los parámetros con polos, hacia qué lado pesa más el verso: cada palabra cuenta según su grado. */
const pesa = (d, campo, ws) => { const v = ws.map((w) => enRecta(d, campo, w.id)).filter((x) => x != null); return v.length ? Math.sign(v.reduce((s, x) => s + x, 0)) : null; };
/** Carriles hechos de elementos: cambian cuando aparece uno que el verso anterior no tenía. */
const POR_ELEMENTOS = new Set(['operaciones', 'sonido', 'repeticion', 'isos', 'relaciones', 'sentidos', 'implicito', 'modalidad', 'personajes', 'actantes', 'nexos', 'recursos', 'indeterminacion', 'emocion', 'inercia', 'nucleo', ...Object.keys(CAMPO)]);

/** Qué se compara, en palabras, para decir que un carril cambia de un verso al siguiente. */
export const QUE_CAMBIA = {
  clase: $t('la clase de palabra, porque entra una nueva'), funsin: $t('la función en la oración'), oracional: $t('cómo se dice la oración'), diatesis: $t('si el sujeto hace o recibe'), foco: $t('qué se pone delante o se destaca'),
  estructura: $t('lo que hace el verso en el recorrido'), fases: $t('el tramo: inicio, medio o final'), nucleo: $t('el papel, porque entra uno nuevo'), cuanto: $t('cuántas cosas nombra, en 2 o más'), nexos: $t('el modo de unir, porque entra una clase de nexo nueva'), recursos: $t('el recurso, porque entra uno nuevo'), rima: $t('la clase de rima'), cadencia: $t('el tono final'), tension: $t('la dirección de la tensión'), extension: $t('la extensión: breve, mediano o largo'), escala: $t('lo que predomina, grande o mínimo'), ambito: $t('lo que predomina, afuera o adentro'),
  metrica: $t('la medida'), sonido: $t('el juego de ecos, porque entra una consonante nueva'), sintaxis: $t('el modo de cerrar el verso (pausa larga, breve o la frase sigue)'), repeticion: $t('lo que se repite, porque entra una palabra que vuelve'), isos: $t('el campo de sentido, porque entra uno que no estaba en el verso anterior'), relaciones: $t('la red, porque se abre una relación nueva'),
  densidad: $t('lo que predomina, concreto o abstracto'), sentidos: $t('el sentido, porque entra uno nuevo'), sorpresa: $t('el grado que predomina'), necesidad: $t('el grado que predomina'), historia: $t('el momento'), enunciacion: $t('quién habla'), energia: $t('la curva que oigo, en 2 grados o más'), valencia: $t('el ánimo que predomina'),
  operaciones: $t('lo que se le hace al material'), emocion: $t('la emoción, porque entra una nueva'), inercia: $t('si algo está quieto o se mueve'), siembra: $t('si siembra o cosecha'), posible: $t('si algo puede pasar o se decide'), problema: $t('si plantea un problema o lo soluciona'), presenta: $t('si presenta o transforma'), respuesta: $t('si pregunta o responde'), resolucion: $t('si algo no encaja o se concilia'), revelacion: $t('si oculta o revela'), vacio: $t('si es el antes o el después de una transformación'), foricidad: $t('la dirección que predomina, adelante o atrás'), relevancia: $t('la relevancia media del verso, en 2 grados o más'), relieve: $t('el plano que predomina'), subtexto: $t('el grado que predomina'), pausas: $t('cuántas pausas hay dentro del verso'), dinamica: $t('lo que predomina, describir o narrar'), personajes: $t('los personajes, porque entra uno que no estaba en el verso anterior'), actantes: $t('los microrrelatos, porque entra uno nuevo'), actos: $t('lo que hace al decir'), modalidad: $t('la certeza o el deseo, porque entra una actitud nueva'), intencion: $t('la intención del verso'), lector: $t('el estado de quien lee'), implicito: $t('lo implícito, porque entra una clase que no estaba en el verso anterior'), figuracion: $t('lo que predomina, literal o figurado'), desvio: $t('el grado que predomina'), indeterminacion: $t('lo que queda sin precisar, porque entra una clase nueva'),
};

/** Estado de cada carril en cada verso; null si ahí no hay dato. */
export function estados(c, carriles) {
  const vs = vinculos(c), silDe = []; let g = 0;
  for (const f of c.versos) { silDe.push([g, g + f.v.sil.length]); g += f.v.sil.length; }
  const llenos = carriles.includes('cuanto') && densidades(c), tono = tonemas(c.frases.frases, c.versos), hayRima = c.rimas.some((r) => r.grupo != null);
  const de = {
    estructura: (f) => (f.funs?.length ? conj(f.funs) : f.fun || null), tension: (f) => f.ten || null, extension: (f) => f.ext || null,
    operaciones: (f) => (f.opes?.length ? conj(f.opes) : null), fases: (f) => f.fas || null, nucleo: (f) => marcas(c.doc.nuc, resumen(f, c.doc.nuc)), cuanto: (f, i) => llenos[i].cosas.length,
    nexos: (f) => conj(f.ws.map((w) => nexo(w.t, f.v.lengua)).filter(Boolean)), recursos: (f) => marcas(c.doc.rec, resumen(f, c.doc.rec)),
    rima: (f, i) => (hayRima ? c.rimas[i].clase : null), cadencia: (f, i) => { const g = silDe[i][1] - 1, t = tono.find((x) => x.de <= g && x.a >= g); return !t ? null : t.a > g ? 'sigue' : t.tono; },
    ...Object.fromEntries(Object.entries(CAMPO).map(([p, k]) => [p, (f) => marcas(c.doc[k] || {}, resumen(f, c.doc[k] || {}))])),
    escala: (f) => pesa(c.doc, 'esc', resumen(f, c.doc.esc)), ambito: (f) => pesa(c.doc, 'amb', resumen(f, c.doc.amb)),
    metrica: (f) => f.v.medida,
    sonido: (f, i) => conj(c.ecos.filter((e) => e.en.some((x) => x >= silDe[i][0] && x < silDe[i][1])).map((e) => e.f)),
    sintaxis: (f) => { const fin = f.ws.at(-1)?.post || '', cierre = /[.;:?!…]/.test(fin) ? 'larga' : /[,—)]/.test(fin) ? 'breve' : 'sigue'; return cierre; },
    repeticion: (f) => conj(vs.filter((v) => v.tipo === 'repeticion' && f.ws.some((w) => v.ws.includes(w.id))).map((v) => v.id)),
    isos: (f) => conj(f.ws.flatMap((w) => c.doc.iso[w.id] || [])),
    relaciones: (f, i) => conj(vs.filter((v) => v.tipo === 'relaciones' && f.ws.some((w) => v.ws.includes(w.id)) && !c.versos.slice(0, i).some((g) => g.ws.some((w) => v.ws.includes(w.id)))).map((v) => v.id)),
    ...Object.fromEntries(['siembra', 'problema', 'posible', 'presenta', 'respuesta', 'resolucion', 'vacio', 'revelacion'].map((p) => [p, (f) => conj(vs.filter((v) => v.tipo === p).flatMap((v) => v.ws.flatMap((w, k) => (f.ws.some((x) => x.id === w) ? [k ? 'llega' : 'sale'] : []))))])),
    densidad: (f) => inclina(c.doc.den, resumen(f, c.doc.den), ESCALA), sentidos: (f) => marcas(c.doc.sen, resumen(f, c.doc.sen)), inercia: (f) => marcas(c.doc.ine, resumen(f, c.doc.ine)), emocion: (f) => { const v = resumen(f, c.doc.emo).flatMap((w) => partesEmo(c.doc.emo[w.id])); return v.length ? conj(v) : null; },  sorpresa: (f) => inclina(c.doc.sor, resumen(f, c.doc.sor), GRADO), necesidad: (f) => inclina(c.doc.nec, resumen(f, c.doc.nec), GRADO), valencia: (f) => pesa(c.doc, 'val', resumen(f, c.doc.val)),
    historia: (f) => (f.hist?.m == null ? null : String(f.hist.m)), enunciacion: (f) => f.voz || null, energia: (f) => media(c.doc.oigo, resumen(f, c.doc.oigo)),
    foricidad: (f) => pesa(c.doc, 'fori', resumen(f, c.doc.fori)), relevancia: (f) => media(c.doc.imp, resumen(f, c.doc.imp)), relieve: (f) => inclina(c.doc.pla, resumen(f, c.doc.pla), PLANO), pausas: (f) => String(f.ws.slice(0, -1).filter((w) => /[.,;:?!…—–)]/.test(w.post || '')).length), dinamica: (f) => pesa(c.doc, 'din', resumen(f, c.doc.din)), personajes: (f) => conj(resumen(f, c.doc.per).flatMap((w) => c.doc.per[w.id] || [])), actantes: (f) => conj(c.doc.micro.filter((m) => resumen(f, m.roles).some((w) => m.roles[w.id])).map((m) => m.id)), actos: (f) => f.acto || null, modalidad: (f) => marcas(c.doc.mod, resumen(f, c.doc.mod)), intencion: (f) => f.mot || null, lector: (f) => f.lec || null, implicito: (f) => conj(c.doc.inf.filter((q) => f.ws.some((w) => w.id === q.w)).map((q) => q.tipo)), subtexto: (f) => inclina(c.doc.sub, resumen(f, c.doc.sub), SUB), figuracion: (f) => inclina(c.doc.fig, resumen(f, c.doc.fig), FIG), desvio: (f) => inclina(c.doc.des, resumen(f, c.doc.des), DESVIO), indeterminacion: (f) => marcas(c.doc.ind, resumen(f, c.doc.ind)),
  };
  const out = {};
  for (const p of carriles) {
    if (!de[p]) continue;
    const e = c.versos.map(de[p]);
    if (e.some((x) => x != null && x !== '')) out[p] = e; // sin ninguna marca no entra en la cuenta
  }
  return out;
}

/** Cambios por carril: 1 si cambia respecto del último verso con dato, 0 si no, null si no se puede saber. */
export function cambios(est) {
  const out = {};
  for (const p in est) {
    let ant = null;
    out[p] = est[p].map((x) => {
      if (x == null) return null;
      const r = ant == null ? null : UMBRAL[p] ? +(Math.abs(x - ant) >= UMBRAL[p]) : POR_ELEMENTOS.has(p) ? +x.split(',').some((e) => e && !ant.split(',').includes(e)) : +(x !== ant);
      if (!UMBRAL[p] || ant == null || r) ant = x; // una subida lenta también termina siendo un cambio
      return r;
    });
  }
  return out;
}

/** De más a menos movimiento: { p, n: cambios, de: pasos con dato }. */
export const actividad = (cs) => Object.entries(cs).map(([p, v]) => ({ p, n: v.filter((x) => x === 1).length, de: v.filter((x) => x != null).length })).filter((x) => x.de).sort((a, b) => b.n / b.de - a.n / a.de || b.n - a.n);

/** K por verso: qué carriles cambian al entrar en él. */
export const cruces = (cs, n) => Array.from({ length: n }, (_, i) => Object.keys(cs).filter((p) => cs[p][i] === 1));

/** Pares de carriles: juntos = versos donde cambian los dos; alguno = donde cambia al menos uno. */
export function acoples(cs) {
  const ps = Object.keys(cs), out = [];
  ps.forEach((a, i) => ps.slice(i + 1).forEach((b) => {
    const pares = cs[a].map((x, k) => [x, cs[b][k], k]).filter(([x, y]) => x != null && y != null);
    const en = pares.filter(([x, y]) => x && y).map((q) => q[2]), alguno = pares.filter(([x, y]) => x || y).length;
    const na = pares.filter((q) => q[0]).length, nb = pares.filter((q) => q[1]).length;
    if (na && nb) out.push({ a, b, juntos: en.length, alguno, en, r: en.length / alguno, na, nb });
  }));
  return out.sort((x, y) => y.r - x.r || y.juntos - x.juntos);
}
