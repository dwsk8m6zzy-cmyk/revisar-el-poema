// Prosodia del inglés: sílabas, acentos, sonidos y rimas de un poema escrito en inglés. Módulo puro (sin DOM).
// La ortografía inglesa no dice cómo suena una palabra, así que se consulta un diccionario de pronunciación
// (voces-en.js, derivado del CMU Pronouncing Dictionary, inglés norteamericano) y, para lo que falta, reglas aproximadas.
// verso() devuelve la misma forma que motor.js, para que todos los carriles sirvan igual en los dos idiomas.

let VOCES = null, pidiendo = null;
export const hayVoces = () => !!VOCES;
/** Trae el diccionario una sola vez. */
export function cargarVoces() {
  return (pidiendo ||= import('./voces-en.js').then((m) => { VOCES = new Map(m.default.split('\n').map((l) => { const i = l.indexOf(' '); return [l.slice(0, i), l.slice(i + 1)]; })); memoria.clear(); }));
}

const L = (s) => new Set(s.split(' '));
/** Palabras que en la frase van sin acento propio. */
const ATONAS = L("a an the of to in on at by for from with as and or but nor so yet if than that i me my you your he him his she her it its we us our they them their is am are was were be been do does did has have had can could will would shall should may might must who whom whose which some when while thy thee thou ye i'm i'll i've i'd you're you'll you've you'd he's he'll he'd she's she'll she'd it's it'll we're we'll we've we'd they're they'll they've they'd that's there's tis twas");
const limpia = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z']/g, '');
export const atona = (t) => ATONAS.has(limpia(t));

// Cada sonido es un signo: vocales A { V O W Y E R e I i o Q U u (con 1 o 2 si llevan acento) y consonantes.
const VOCAL = 'A{VOWYEReIioQUu', LAXA = '{EIVU', esV = (c) => VOCAL.includes(c);
const FAMILIA = { i: 'i', I: 'i', e: 'e', E: 'e', R: 'e', '{': 'a', A: 'a', V: 'a', Y: 'a', W: 'a', O: 'o', o: 'o', Q: 'o', U: 'u', u: 'u' };
const NOMBRE = { C: 'ch', S: 'sh', T: 'th', D: 'th', Z: 'zh', N: 'ng' };
const letras = {
  A: 'a o ah aa ea e au ho ow', '{': 'a ai au i', V: 'u o a e i ou oo ia io eo ai y ea ie oi iou eou', O: 'o a au aw ou oa augh ough oo ho', W: 'ou ow ough au hou', Y: 'i y ie ye igh eigh ei ai ay uy eye ey', E: 'e ea a ai ie ei eo u he ay',
  R: 'er ir ur or ear ar our re yr err irr urr eur r olo ere ure ire oar ier', e: 'a ai ay ei eigh ey ea e ae aigh au et ee', I: 'i e y a ui u ie ee o ai ea ia', i: 'e ee ea y ie ey i ei ay eo ae oe', o: 'o oa ow oe ou ough ew eau oh au owe', Q: 'oi oy', U: 'oo u ou o', u: 'oo u ew ue ou o ui ough oe eu ieu iew wo',
  b: 'b bb', d: 'd dd ed ld', f: 'f ff ph gh lf ft', g: 'g gg gh gu', h: 'h wh', j: 'j g dg d gg di ge dj', k: 'k c ck ch q cc kh lk qu x', l: 'l ll', m: 'm mm mb mn lm', n: 'n nn kn gn pn', N: 'n ng', p: 'p pp', r: 'r rr wr rh', s: 's ss c sc ps st z', t: 't tt ed th bt pt ght', v: 'v f vv', w: 'w u wh o', y: 'y i u e', z: 'z s zz ss x', C: 'ch tch t c', T: 'th', D: 'th', S: 'sh s ti ci ss ch ssi si sch ce c t', Z: 's si z g ge ti',
};
for (const k in letras) letras[k] = new Set(letras[k].split(' '));
const RARAS = new Set('ed ld lf ft bt pt gh ce st ght et ho hw o:w'.split(' '));
const MUDA = { e: 0.3, h: 0.5, w: 0.6, k: 0.6, g: 0.6, b: 0.6, l: 0.6, t: 0.7, "'": 0 };

/** Reparte las letras entre los sonidos: [inicio de cada sonido, …, largo]. Las mudas quedan con el sonido anterior. */
function alinear(w, fs) {
  const n = w.length, m = fs.length, C = Array.from({ length: m + 1 }, () => Array(n + 1).fill(Infinity)), de = Array.from({ length: m + 1 }, () => Array(n + 1));
  C[0][0] = 0;
  const va = (i, j, c, d) => { if (c < C[i][j]) { C[i][j] = c; de[i][j] = d; } };
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
    const c = C[i][j]; if (c === Infinity) continue;
    if (j < n) va(i, j + 1, c + (MUDA[w[j]] ?? 1.2), [i, j]);
    if (i === m) continue;
    va(i + 1, j, c + (w[j - 1] === 'x' ? 0.1 : fs[i][0] === 'V' || fs[i][0] === 'y' ? 0.9 : 2), [i, j]);
    for (let k = 1; k <= 4 && j + k <= n; k++) { if (letras[fs[i][0]].has(w.slice(j, j + k))) va(i + 1, j + k, c + 0.05 * (4 - k) + (!esV(fs[i][0]) && RARAS.has(w.slice(j, j + k)) ? 0.15 : 0), [i, j]); else if (k === 1) va(i + 1, j + 1, c + 3, [i, j]); }
  }
  const pos = Array(m); let i = m, j = n;
  while (i || j) { const [a, b] = de[i][j]; if (a < i) pos[a] = b; [i, j] = [a, b]; }
  pos[0] = 0; return [...pos, n];
}

const ATAQUES = L('pr br tr dr kr gr fr Tr Sr pl bl kl gl fl sl sp st sk sm sn sw sf tw dw kw gw Tw hw py by ky fy my vy hy gy spr spl str skr skw spy sky');
/** Corta los sonidos en sílabas y lleva el corte a las letras. → [{ t, f: [sonidos], ac, vocal: letra donde empieza la vocal }] */
function enSilabas(orig, w, son) {
  const fs = son.match(/[^12][12]?/g) || [], nuc = fs.flatMap((f, i) => (esV(f[0]) ? [i] : []));
  if (!nuc.length) return [{ t: orig, f: fs.map((f) => f[0]), ac: 0, vocal: 0 }];
  const pos = alinear(w, fs), cortes = [0], enLetra = [0];
  for (let n = 1; n < nuc.length; n++) {
    const a = nuc[n - 1], z = nuc[n]; let c = z;
    while (c - 1 > a && fs[c - 1] !== 'N' && (z - c === 0 || ATAQUES.has(fs.slice(c - 1, z).join('')))) c--;
    let l = pos[c]; const tr = c < z ? w.slice(pos[c], pos[c + 1]) : '', doble = /^([a-z])\1$/.test(tr);
    if (doble) l++; // «lit|tle»
    else if (c === a + 1 && c < z && ((LAXA.includes(fs[a][0]) && (fs[a][1] || w.startsWith('with'))) || ('OA'.includes(fs[a][0]) && fs[a][1] && fs[c] === 'r'))) { c++; l = pos[c] - (tr === 'st' ? 1 : 0); } // «riv|er», «lis|ten»
    cortes.push(c); enLetra.push(l);
  }
  return cortes.map((c, i) => {
    const f = fs.slice(c, cortes[i + 1]), k = f.findIndex((x) => esV(x[0]));
    return { t: orig.slice(enLetra[i], enLetra[i + 1]), f: f.map((x) => x[0]), ac: +(f[k][1] || 0), vocal: Math.max(0, pos[c + k] - enLetra[i]) };
  });
}

// ---------- lo que no está en el diccionario ----------

const GRAFIAS = [['tion', 'SVn'], ['sion', 'ZVn'], ['ough', 'o'], ['augh', 'O'], ['eigh', 'e'], ['igh', 'Y'], ['tch', 'C'], ['dge', 'j'], ['ch', 'C'], ['sh', 'S'], ['th', 'T'], ['ph', 'f'], ['wh', 'w'], ['ck', 'k'], ['ng', 'N'], ['qu', 'kw'], ['kn', 'n'], ['wr', 'r'], ['ee', 'i'], ['ea', 'i'], ['oo', 'u'], ['ai', 'e'], ['ay', 'e'], ['oa', 'o'], ['ow', 'o'], ['ou', 'W'], ['oi', 'Q'], ['oy', 'Q'], ['au', 'O'], ['aw', 'O'], ['ew', 'u'], ['ie', 'i'], ['ey', 'i'], ['er', 'R'], ['ir', 'R'], ['ur', 'R'], ['ar', 'Ar'], ['or', 'Or'], ['x', 'ks'], ['c', 'k'], ['a', '{'], ['e', 'E'], ['i', 'I'], ['o', 'A'], ['u', 'V']];
const LARGA = { a: 'e', e: 'i', i: 'Y', o: 'o', u: 'u', y: 'Y' };
/** Lectura aproximada, letra por letra. */
function deletrear(w) {
  let s = w.replace(/'/g, ''), out = [], i = 0;
  const mudaE = /[^aeiou]e$/.test(s) && /[aeiouy].*e$/.test(s); if (mudaE) s = s.slice(0, -1);
  while (i < s.length) {
    const c = s[i];
    if (mudaE && i === s.length - 2 && LARGA[c]) { out.push(LARGA[c]); i++; continue; }
    if (c === 'y' && i) { out.push(i === s.length - 1 && out.some((x) => esV(x)) ? 'i' : 'Y'); i++; continue; }
    if (c === s[i + 1] && !esV(c) && !'aeiou'.includes(c)) { i++; continue; }
    const g = GRAFIAS.find(([k]) => s.startsWith(k, i)); if (g) { out.push(...g[1]); i += g[0].length; } else { if (/[a-z]/.test(c)) out.push(c); i++; }
  }
  const nuc = out.flatMap((x, k) => (esV(x) ? [k] : [])), n = nuc.length; if (!n) return out.join('') || 'V1';
  const ac = n === 1 ? 0 : /(tion|sion|ic|ity|ical)$/.test(w) ? Math.max(0, n - (/(ity|ical)$/.test(w) ? 3 : 2)) : n === 2 ? (/^(a|be|re|de|ex|en|un|for|con|com)[^aeiou]/.test(w) ? 1 : 0) : n - 3;
  return out.map((x, k) => (k === nuc[ac] ? x + 1 : x)).join('');
}
const SUELTAS = { "o'er": 'Or1', "e'er": 'Er1', "ne'er": 'nEr1', tis: 'tI1z', twas: 'twV1z', "heav'n": 'hE1vn', "pow'r": 'pW1r', "ev'ry": 'E1vri', "flow'r": 'flW1r', oer: 'Or1' };
/** Terminación -s, -ed según el sonido que tiene antes. */
export const conS = (p) => p + (/[szSZCj]$/.test(p) ? 'Iz' : /[ptkfT]$/.test(p) ? 's' : 'z');
const conEd = (p) => p + (/[td]$/.test(p) ? 'Id' : /[pkfTsSC]$/.test(p) ? 't' : 'd');
const debil = (p) => p.replaceAll('1', '2');
/** Sonidos de una palabra derivada de otra que sí está; null si no hay de dónde. */
export function derivar(w, dic) {
  const de = (b) => dic(b), base = (r) => de(r) || de(r + 'e') || (/([^aeiou])\1$/.test(r) && de(r.slice(0, -1))) || (/i$/.test(r) && de(r.slice(0, -1) + 'y')) || null;
  let p;
  if (/'s$|s'$/.test(w) && (p = de(w.replace(/'s$|'$/, '')))) return w.endsWith("'s") ? conS(p) : p;
  if (/s$/.test(w) && !/ss$/.test(w) && (p = de(w.slice(0, -1)) || (/es$/.test(w) && (de(w.slice(0, -2)) || base(w.slice(0, -2)))))) return conS(p);
  if (/ed$/.test(w) && (p = base(w.slice(0, -2)))) return conEd(p);
  if (/ing$/.test(w) && (p = base(w.slice(0, -3)))) return p + 'IN';
  if (/ly$/.test(w) && (p = base(w.slice(0, -2)))) return p + 'li';
  for (const [s, q] of [['ness', 'nVs'], ['less', 'lVs'], ['ful', 'fVl'], ['er', 'R'], ['est', 'Vst'], ['y', 'i']]) if (w.endsWith(s) && w.length > s.length + 2 && (p = base(w.slice(0, -s.length)))) return p + q;
  if (/^un/.test(w) && w.length > 4 && (p = de(w.slice(2)))) return 'Vn' + p;
  for (let i = w.length - 3; i >= 3; i--) { const a = de(w.slice(0, i)), b = a && de(w.slice(i)); if (b) return a + debil(b); } // «moon|light»
  return null;
}
const memoria = new Map();
function sonidos(w) {
  if (memoria.has(w)) return memoria.get(w);
  const dic = (x) => SUELTAS[x] || VOCES?.get(x), p = dic(w) || (VOCES && (derivar(w, dic) || derivar(w, (x) => dic(x) || (x.length > 4 ? derivar(x, dic) : null)))) || deletrear(w);
  memoria.set(w, p); return p;
}

// ---------- verso ----------

/** Sílabas de una palabra: [{ t, f, ac }]; ac: 1 acento principal, 2 secundario, 0 sin acento. */
export function silabasEn(t) {
  return t.split(/(?<=[-–—/])/).flatMap((x) => { const w = [...x].map((c) => limpia(c) || ' ').join(''), k = w.replace(/ /g, ''); if (!k) return [{ t: x, f: [], ac: 0, vocal: 0 }]; return w.length === k.length ? enSilabas(x, k, sonidos(k)) : conSignos(x, w, enSilabas(k, k, sonidos(k))); });
}
/** Devuelve a cada sílaba sus letras originales cuando la palabra trae guion u otro signo adentro. */
function conSignos(x, w, ss) { let i = 0; return ss.map((s, n) => { let q = '', k = s.t.length; while (i < w.length && (k > 0 || n === ss.length - 1)) { q += x[i]; if (w[i] !== ' ') k--; i++; } return { ...s, t: q }; }); }

const CLASE = (c) => (!c ? '0' : 'pbtdkg'.includes(c) ? 'p' : 'fvTDszSZCj'.includes(c) ? 'f' : 'mnN'.includes(c) ? 'n' : 'l');
/**
 * Lo mismo que verso() de motor.js, para el inglés: la medida es la cantidad de sílabas, sin ajuste por el final.
 * aj.union[id]: la palabra se dice con una sílaba menos (heaven → heav'n). aj.tonica[id]: con o sin acento.
 */
export function versoEn(ws, aj = {}) {
  const union = aj.union || {}, tonica = aj.tonica || {}, juntas = {}, sil = [];
  const con = ws.filter((w) => /[\p{L}\d]/u.test(w.t));
  con.forEach((w, n) => {
    const ss = silabasEn(w.t), ultima = n === con.length - 1; let ac = ss.map((s) => s.ac);
    ac = ac.map((a, i) => (a === 1 || (a === 2 && ac[i - 1] !== 1 && ac[i + 1] !== 1) ? 1 : 0)); // el secundario se oye si no toca al principal
    const mejor = Math.max(0, ss.findIndex((s) => s.ac === 1)), leve = atona(w.t) && tonica[w.id] !== true && !(ultima && !sil.at(-1)?.fuerte);
    if (tonica[w.id] === false || leve) ac = ac.map(() => 0); else if (!ac.some(Boolean)) ac[mejor] = 1;
    const cae = ss.findIndex((s, i) => i && !ac[i] && s.f.length < 4); if (cae > 0) juntas[w.id] = !!union[w.id];
    const nuevas = ss.map((s, k) => {
      const f = s.f.map((c) => (esV(c) ? FAMILIA[c] : NOMBRE[c] || c)), v = f.find((c, i) => esV(s.f[i])) || '';
      return { partes: [{ w: w.id, k, t: (k ? '' : w.pre || '') + s.t + (k === ss.length - 1 ? w.post || '' : '') }], datos: [{ w: w.id, k, f, fuerte: !!ac[k], inicio: k === 0, plena: !atona(w.t), v }], fuerte: !!ac[k], v, crudo: s };
    });
    if (juntas[w.id]) { const [q] = nuevas.splice(cae, 1), a = nuevas[cae - 1]; a.partes[0].t += q.partes[0].t; a.crudo = { ...a.crudo, t: a.crudo.t + q.crudo.t, f: [...a.crudo.f, ...q.crudo.f.filter((c) => !esV(c))] }; }
    sil.push(...nuevas);
  });
  const acentos = sil.flatMap((s, i) => (s.fuerte ? [i + 1] : [])), fin = { son: '', cons: '', ver: '' };
  if (acentos.length) {
    const cola = sil.slice(acentos.at(-1) - 1).map((s) => s.crudo), a = cola[0], i = a.f.findIndex(esV), todo = [a.f.slice(i), ...cola.slice(1).map((s) => s.f)].flat();
    if (todo[0] === 'O' && todo[1] !== 'r') todo[0] = 'A'; // «thought» y «lot» suenan igual para buena parte de los hablantes, y el diccionario vacila
    fin.cons = todo.join(''); fin.son = `${todo[0]}${cola.length}${CLASE(esV(todo.at(-1)) ? '' : todo.at(-1))}`; fin.ver = (a.t.slice(a.vocal) + cola.slice(1).map((s) => s.t).join('')).toLowerCase();
  }
  for (const s of sil) delete s.crudo;
  return { sil, medida: sil.length, ajuste: 0, acentos, juntas, fin, lengua: 'en' };
}

const PIES = [['yámbico', [0, 1]], ['trocaico', [1, 0]], ['anapéstico', [0, 0, 1]], ['dactílico', [1, 0, 0]]];
/** Pie que predomina en el poema (si alguno se sostiene): dónde caen los acentos respecto de cada molde. */
export function pie(versos) {
  const vs = versos.filter((v) => v.sil.length > 3); if (vs.length < 2) return '';
  const nota = ([n, m]) => {
    let en = 0, ac = 0, golpes = 0;
    for (const v of vs) v.sil.forEach((s, i) => { const g = m[(m.length === 3 && m[2] ? i + (3 - (v.sil.length % 3)) % 3 : i) % m.length]; golpes += g; if (s.fuerte) { ac++; en += g; } });
    return [n, en / (ac || 1), en / (golpes || 1)];
  };
  const [[n, a, b], [, c, d]] = PIES.map(nota).sort((x, y) => y[1] * y[2] - x[1] * x[2]);
  return a >= 0.74 && b >= 0.6 && a * b > c * d * 1.35 ? n : '';
}

// ---------- palabras ----------

export const plenaEn = (t) => !atona(t) && !/^(no|not|this|these|those|there|then|where|into|onto|upon|one)$/.test(limpia(t));
/** Raíz aproximada: «house» y «houses», «sew» y «sewing». */
export const raizEn = (t) => { const p = limpia(t).replace(/'s?$|'/g, ''), r = p.replace(/ies$|ied$/, 'y').replace(/(?:ing|ed|es|s|ly)$/, '').replace(/([^aeiouls])\1$/, '$1').replace(/e$/, ''); return r.length >= 3 ? r : p; };

const NEXO = [
  ['sub', L('that which who whom whose when whenever where wherever because although though if while whilst since unless until till whether as')],
  ['coo', L('and or but nor yet so')],
  ['mar', L('then now later afterwards also too still again however therefore meanwhile finally first')],
  ['pre', L('of to in on at by for from with without within into onto upon over under above below beneath beside between among through across against along around behind before after during toward towards near off beyond past like')],
];
export const nexoEn = (t) => NEXO.find(([, s]) => s.has(limpia(t)))?.[0] || null;
export const preguntaEn = (t) => /^\W*(?:(?:and|but|so|or|then|oh)\W+)?(?:what|who|whom|whose|which|when|where|why|how)\b/i.test(t);

// ---------- idioma de un poema ----------

const DICE = {
  en: L("the and of to in is it that you he she was for on are with as his they at be this have from or had by not but what all were we when your can said there an each which do how their if will up other about out many then them these so some her would make like him into time has look two more write go see no way could my than first been who now down did get come made may part over i me our us its"),
  es: L('el la los las de del que y en un una unos unas por con no se su sus lo le al como más pero para este esta es son era fue mi tu te me si sin sobre entre cuando donde nos hay ya todo nada nadie yo él ella porque hasta desde también muy ser'),
};
/** 'en' | 'es' | '' si no alcanza para saber. */
export function detectar(tx) {
  const ws = tx.toLowerCase().normalize('NFC').match(/[\p{L}'’]+/gu) || []; let en = 0, es = 0;
  for (const w of ws) { if (DICE.en.has(w)) en++; if (DICE.es.has(w)) es++; if (/[ñáíóú]|ción$/.test(w)) es++; if (/'|’|th|wh|ght|^w|ing$|ed$/.test(w)) en += 0.5; }
  if (/[¿¡]/.test(tx)) es += 2;
  return Math.abs(en - es) < 1 ? '' : en > es ? 'en' : 'es';
}
