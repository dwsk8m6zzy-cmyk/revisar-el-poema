// Motor de Pistas: lo que se puede calcular de un verso en español.
// Módulo puro (sin DOM). Sílabas, acentos, sinalefas, ecos y rimas son una propuesta
// que el poeta puede corregir; nada de esto interpreta el sentido.

import { versoEn } from './ingles.js';

const SIN_TILDE = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' };
const plano = (s) => s.replace(/[áéíóúü]/g, (c) => SIN_TILDE[c]);
const esVocal = (c) => !!c && 'aeiouáéíóúü'.includes(c);
const esDebil = (c) => !!c && 'iuü'.includes(c);
const FUSION = /^(?:[pbfgck][lr]|[td]r)$/;

// Palabras sin acento propio en la frase (Navarro Tomás, Quilis).
const ATONAS = new Set(('el la los las lo le les me te se nos os mi tu su mis tus sus nuestro nuestra nuestros nuestras '
  + 'a al ante con contra de del desde en entre hacia hasta para por sin sobre tras y e o u ni que pero mas sino si '
  + 'como cuando donde aunque porque pues cual quien cuyo cuya cuyos cuyas don san').split(' '));

const limpia = (w) => w.normalize('NFC').toLowerCase().replace(/[^a-zñáéíóúü]/g, '');

/** Letras con su papel: V (vocal), C (consonante o dígrafo), H (muda). */
function unidades(w) {
  const out = [];
  for (let i = 0; i < w.length; i++) {
    const c = w[i], d = w[i + 1], e = w[i + 2];
    if ((c === 'q' && d === 'u') || (c === 'g' && d === 'u' && e && 'eiéí'.includes(e))) { out.push({ t: c + d, k: 'C' }); i++; }
    else if ((c === 'c' && d === 'h') || (c === 'l' && d === 'l') || (c === 'r' && d === 'r')) { out.push({ t: c + d, k: 'C' }); i++; }
    else if (c === 'y') out.push({ t: c, k: esVocal(d) ? 'C' : 'V' });
    else if (c === 'h') out.push({ t: c, k: 'H' });
    else out.push({ t: c, k: esVocal(c) ? 'V' : 'C' });
  }
  return out;
}

const dichas = new Map(); // cada palabra se corta una sola vez: el poema se mide entero en cada toque
/** Divide una palabra en sílabas: «lluvia» → ['llu', 'via']. */
export function silabas(palabra) { let s = dichas.get(palabra); if (!s) { if (dichas.size > 20000) dichas.clear(); dichas.set(palabra, s = cortar(palabra)); } return [...s]; }
function cortar(palabra) {
  const w = limpia(palabra);
  if (!w) return palabra ? [palabra] : [];
  const us = unidades(w);
  const V = us.map((u, i) => (u.k === 'V' ? i : -1)).filter((i) => i >= 0);
  if (!V.length) return [w];
  const nucleos = [];
  V.forEach((i, n) => {
    const ult = nucleos.at(-1), j = V[n - 1];
    const pegadas = ult && us.slice(j + 1, i).every((u) => u.k === 'H');
    if (pegadas) {
      const a = us[j].t === 'y' ? 'i' : us[j].t, b = us[i].t === 'y' ? 'i' : us[i].t;
      const sig = V[n + 1] === i + 1 ? us[i + 1].t : '';
      const diptongo = (esDebil(a) || esDebil(b)) && !'íú'.includes(a) && !'íú'.includes(b) && a !== b;
      // débil entre dos vocales: va con la que sigue (pa-ra-no-ia, ca-ca-hue-te)
      const conLaQueSigue = esDebil(b) && sig && !esDebil(sig) && !esDebil(a);
      if (diptongo && !conLaQueSigue) { ult.push(i); return; }
    }
    nucleos.push([i]);
  });
  const cortes = [0];
  for (let n = 1; n < nucleos.length; n++) {
    const a = nucleos[n - 1].at(-1) + 1, z = nucleos[n][0];
    const m = z - a;
    let c = a;
    if (m === 2) c = FUSION.test(us[a].t + us[a + 1].t) ? a : a + 1;
    else if (m >= 3) c = FUSION.test(us[z - 2].t + us[z - 1].t) ? z - 2 : z - 1;
    cortes.push(c);
  }
  // se cortan las letras originales, para no perder mayúsculas
  const orig = [...palabra.normalize('NFC')].filter((c) => limpia(c));
  const largo = us.map((u) => u.t.length);
  const pos = (i) => largo.slice(0, i).reduce((s, x) => s + x, 0);
  return cortes.map((c, i) => orig.slice(pos(c), i + 1 < cortes.length ? pos(cortes[i + 1]) : undefined).join(''));
}

/** Índice de la sílaba tónica según la ortografía. */
export function tonicaDe(sil) {
  const s = sil.map((x) => x.toLowerCase());
  const t = s.findIndex((x) => /[áéíóú]/.test(x));
  if (t >= 0) return t;
  if (s.length < 2) return 0;
  return /[aeiouns]$/.test(s.at(-1)) ? s.length - 2 : s.length - 1;
}

/** Sílabas tónicas de una palabra en la frase. Los adverbios en -mente llevan dos. */
export function acentosDe(palabra, sil = silabas(palabra)) {
  const w = limpia(palabra);
  if (ATONAS.has(w) || !w) return [];
  if (w.length > 7 && w.endsWith('mente')) {
    const base = sil.slice(0, -2);
    if (base.length > 1) return [tonicaDe(base), sil.length - 2];
  }
  return [tonicaDe(sil)];
}

const empiezaVocal = (w) => /^h?[aeiouáéíóú]/.test(w) && !/^h?(ue|ie|ié|ué|ia|ió|io)/.test(w);
const terminaVocal = (w) => /[aeiouáéíóú]$/.test(w) || w === 'y';

/** ¿Hay encuentro de vocales entre estas dos palabras? ¿Se une por defecto? */
export function encuentro(a, b, anterior) {
  const x = limpia(a.t), y = limpia(b.t);
  if (!x || !y) return { posible: false, une: false };
  let posible = terminaVocal(x) && (empiezaVocal(y) || y === 'y');
  const pausa = /[.;:?!…—)]/.test(a.post || '') || /[—(¿¡]/.test(b.pre || '');
  return { posible, une: posible && !pausa && !(y === 'y' && anterior === 'vocal') };
}

// ---------- sonido ----------

/** Fonemas de una sílaba en pronunciación rioplatense (seseo y yeísmo). */
export function fonemas(sil) {
  let s = plano(sil.toLowerCase().replace(/ü/g, 'w'));
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i], d = s[i + 1] || '', suave = 'ei'.includes(d) && d;
    if ('aeiou'.includes(c)) out.push(c);
    else if (c === 'w') out.push('u');
    else if (c === 'c' && d === 'h') { out.push('ch'); i++; }
    else if (c === 'l' && d === 'l') { out.push('ll'); i++; }
    else if (c === 'r' && d === 'r') { out.push('rr'); i++; }
    else if (c === 'q') { out.push('k'); if (d === 'u') i++; }
    else if (c === 'g' && d === 'u' && 'ei'.includes(s[i + 2] || '-')) { out.push('g'); i++; }
    else if (c === 'c') out.push(suave ? 's' : 'k');
    else if (c === 'g') out.push(suave ? 'j' : 'g');
    else if (c === 'z') out.push('s');
    else if (c === 'v') out.push('b');
    else if (c === 'x') out.push('k', 's');
    else if (c === 'y') out.push(d ? 'll' : 'i');
    else if (c === 'r') out.push(i === 0 ? 'r0' : 'r');
    else if (c !== 'h') out.push(c);
  }
  return out;
}
const VOC = new Set(['a', 'e', 'i', 'o', 'u']);
const nucleo = (fs) => { const v = fs.filter((f) => VOC.has(f)); return v.find((f) => 'aeo'.includes(f)) || v.at(-1) || ''; };

/**
 * Analiza un verso. ws: [{id, t, pre, post}]. aj: { union: {id: bool}, tonica: {id: bool}, lengua }.
 * Devuelve las sílabas métricas, el cómputo, los acentos y la terminación.
 */
export function verso(ws, aj = {}) {
  if (aj.lengua === 'en') return versoEn(ws, aj);
  const union = aj.union || {}, tonica = aj.tonica || {};
  const sil = [];
  const juntas = {}; // encuentros de vocales, por la primera palabra
  let antes = null;
  const con = ws.filter((w) => limpia(w.t) || /\d/.test(w.t));
  con.forEach((w, n) => {
    const s = silabas(w.t);
    let ac = acentosDe(w.t, s);
    const ultima = n === con.length - 1;
    if (tonica[w.id] === false) ac = [];
    else if ((tonica[w.id] === true || ultima) && !ac.length) ac = [tonicaDe(s)];
    s.forEach((t, k) => {
      const parte = { w: w.id, k, t: (k === 0 ? w.pre || '' : '') + t + (k === s.length - 1 ? w.post || '' : '') };
      const fs = fonemas(t);
      // la erre simple suena fuerte solo al comienzo de palabra
      const f = fs.map((x) => (x === 'r0' ? (k === 0 ? 'rr' : 'r') : x));
      const fuerte = ac.includes(k);
      const dato = { w: w.id, k, f, fuerte, inicio: k === 0, plena: ac.length > 0, v: nucleo(f) };
      if (k === 0 && antes?.une) {
        const x = sil.at(-1);
        x.partes.push(parte); x.datos.push(dato);
        if (fuerte) x.fuerte = true;
      } else sil.push({ partes: [parte], datos: [dato], fuerte });
    });
    const sig = con[n + 1];
    if (sig) {
      const vocalDespues = con[n + 2] && limpia(sig.t) === 'y' && empiezaVocal(limpia(con[n + 2].t)) ? 'vocal' : '';
      const e = encuentro(w, sig, vocalDespues);
      if (e.posible) { juntas[w.id] = union[w.id] ?? e.une; }
      antes = { une: e.posible && juntas[w.id] };
    }
  });
  for (const s of sil) {
    const d = s.datos.find((x) => x.fuerte) || s.datos.find((x) => 'aeo'.includes(x.v) && x.v) || s.datos[0];
    s.v = d.v;
  }
  const acentos = sil.map((s, i) => (s.fuerte ? i + 1 : 0)).filter(Boolean);
  let ajuste = 0;
  if (acentos.length) {
    const cola = sil.length - acentos.at(-1);
    ajuste = cola === 0 ? 1 : cola >= 2 ? 1 - cola : 0;
  }
  return { sil, medida: sil.length + ajuste, ajuste, acentos, juntas, fin: terminacion(sil, acentos) };
}

function terminacion(sil, acentos) {
  if (!acentos.length) return { son: '', cons: '' };
  const datos = sil.slice(acentos.at(-1) - 1).flatMap((s) => s.datos);
  while (datos.length && !datos[0].fuerte) datos.shift();
  if (!datos.length) return { son: '', cons: '' };
  const primero = datos[0].f, i = primero.lastIndexOf(datos[0].v);
  const cons = [primero.slice(i), ...datos.slice(1).map((d) => d.f)].flat().join('');
  const son = datos.length === 1 ? datos[0].v : datos[0].v + datos.at(-1).v;
  return { son, cons };
}

/**
 * Ecos de consonantes: una misma consonante que abre sílaba tónica o palabra plena y vuelve
 * a oírse a no más de `alcance` sílabas. Devuelve [{ f, en: [índice global de sílaba] }].
 */
export function ecos(versos, alcance = 7) {
  const por = new Map();
  let g = 0;
  for (const v of versos) for (const s of v.sil) {
    for (const d of s.datos) {
      if (!d.plena || !(d.inicio || d.fuerte)) continue;
      const f = d.f[0];
      if (!f || VOC.has(f)) continue;
      if (!por.has(f)) por.set(f, []);
      const l = por.get(f);
      if (l.at(-1) !== g) l.push(g);
    }
    g++;
  }
  const out = [];
  for (const [f, l] of por) {
    const en = l.filter((x, i) => (i > 0 && x - l[i - 1] <= alcance) || (i < l.length - 1 && l[i + 1] - x <= alcance));
    if (en.length) out.push({ f, en });
  }
  return out.sort((a, b) => b.en.length - a.en.length || a.en[0] - b.en[0]);
}

/** Esquema de rimas: letra por verso, «–» si queda suelto. Mayúscula en arte mayor (9 o más). */
export function rimas(versos, alcance = 8) {
  const out = versos.map(() => null);
  let n = 0;
  versos.forEach((v, i) => {
    if (!v.fin.son) { out[i] = { letra: '–', clase: 'suelto' }; return; }
    let j = i - 1;
    while (j >= 0 && i - j <= alcance && versos[j].fin.son !== v.fin.son) j--;
    if (j >= 0 && i - j <= alcance) {
      if (out[j].grupo == null) out[j].grupo = n++;
      out[i] = { grupo: out[j].grupo };
    } else out[i] = { grupo: null };
  });
  return out.map((r, i) => {
    if (r.letra) return r;
    if (r.grupo == null) return { letra: '–', clase: 'suelto' };
    const pares = versos.filter((_, k) => k !== i && out[k].grupo === r.grupo);
    const l = String.fromCharCode(97 + (r.grupo % 26));
    return { letra: versos[i].medida > 8 ? l.toUpperCase() : l, grupo: r.grupo, clase: pares.some((p) => p.fin.cons === versos[i].fin.cons) ? 'consonante' : 'asonante' };
  });
}

// ---------- texto ----------

let cuenta = 0;
const nid = () => 'w' + Date.now().toString(36) + (cuenta++).toString(36);

/** Texto de un verso → palabras con identidad y puntuación aparte. */
export function palabras(texto) {
  const out = [];
  let suelto = '';
  for (const x of texto.trim().split(/\s+/).filter(Boolean)) {
    const [, pre, t, post] = x.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su);
    if (!t) { if (out.length) out.at(-1).post += ' ' + pre; else suelto += pre + ' '; continue; }
    out.push({ id: nid(), t, pre: suelto + pre, post });
    suelto = '';
  }
  return out;
}
export const texto = (ws) => ws.map((w) => (w.pre || '') + w.t + (w.post || '')).join(' ');

/**
 * Reescribe un verso conservando la identidad de las palabras que siguen estando (subsecuencia común).
 * `otras`: palabras de las demás variantes; una que vuelve recupera su identidad y, con ella, sus marcas.
 */
export function reescribir(base, nuevoTexto, otras = []) {
  const n = palabras(nuevoTexto), a = base.map((w) => limpia(w.t) || w.t), b = n.map((w) => limpia(w.t) || w.t);
  const L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1]);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { n[j].id = base[i].id; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const usadas = new Set(n.map((w) => w.id)), viejas = new Set(base.map((w) => w.id));
  n.forEach((w, j) => {
    if (viejas.has(w.id)) return;
    const o = [...base, ...otras].find((x) => !usadas.has(x.id) && limpia(x.t) === b[j]);
    if (o) { w.id = o.id; usadas.add(o.id); }
  });
  return n;
}

// ---------- frases ----------

/**
 * Frases entre pausas, según la puntuación. Devuelve { frases: [{ de, a, pausa }], sigue: [índice de verso] }.
 * de y a son índices globales de sílaba; pausa: 'breve' (coma), 'larga' (punto y afines) o ''.
 * sigue: versos que terminan sin puntuación, donde la frase pasa al verso siguiente (posible encabalgamiento).
 */
export function frases(versos) {
  const out = [], sigue = [];
  let g = 0, de = 0;
  versos.forEach((v, n) => {
    v.sil.forEach((s, i) => {
      for (const p of s.partes) {
        const pausa = /[.;:?!…]/.test(p.t) ? 'larga' : /[,—)]\s*[»”"]?$/.test(p.t) ? 'breve' : '';
        if (pausa && g >= de) { out.push({ de, a: g, pausa }); de = g + 1; }
      }
      if (i === v.sil.length - 1 && de <= g && n < versos.length - 1) sigue.push(n);
      g++;
    });
  });
  if (de < g) out.push({ de, a: g - 1, pausa: '' });
  return { frases: out, sigue };
}

// ---------- historia ----------

/**
 * Orden del texto frente al orden de la historia. ms: momento de la historia de cada verso (1, 2…) o null.
 * pasos: por verso, 'abre' | 'sigue' | 'avanza' | 'salta' | 'retrocede' | null.
 */
export function historia(ms) {
  const vistos = [], pasos = ms.map((m) => {
    if (m == null) return null;
    const a = vistos.at(-1); vistos.push(m);
    return a == null ? 'abre' : m === a ? 'sigue' : m < a ? 'retrocede' : m === a + 1 ? 'avanza' : 'salta';
  });
  const sube = pasos.some((p) => p === 'avanza' || p === 'salta'), baja = pasos.includes('retrocede');
  const orden = vistos.length < 2 ? '' : !sube && !baja ? 'detenida en un momento' : !baja ? 'orden lineal' : !sube ? 'orden invertido' : 'orden alterado';
  return { pasos, orden };
}
