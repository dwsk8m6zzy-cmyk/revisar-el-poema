// La vista guiada: el poema entero, una pregunta por vez y un dibujo que aparece al costado. Módulo puro (sin DOM).
// Cada respuesta se escribe donde vive en los carriles, y se lee de ahí: no hay dos copias. Lo que se marca en una vista está en la otra.
import { $t } from './idioma.js';
import { FUNCION } from './funciones.js';
import { abrirUnidad, conPeso, guardarUnidad, relVivas } from './unidades.js';

/** Las preguntas, de a tres por grupo. en: dónde se guarda. lados: cuando se marcan dos cosas. ley: se dice después de responder. de: de dónde sale. */
export const GRUPOS_G = [['fuerza', $t('La fuerza')], ['camino', $t('El camino')], ['imagen', $t('La imagen')], ['silencio', $t('Lo que no se dice')]];
const MUCHO = { a: 'saturar', b: 'vaciar' };
export const PREGUNTAS_G = [
  { k: 'fuerte', g: 'fuerza', en: 'oigo', p: 'energia', c: 'energia', q: $t('¿Cuál es la palabra más fuerte?'), pide: $t('Tocá, en cada verso, la que más pesa cuando lo leés. No hay una respuesta correcta.'),
    ley: $t('Si todo va fuerte, nada se oye fuerte: la fuerza sale de la diferencia.'), n: $t('Intensidad'), de: $t('Una palabra pesa por lo que tiene alrededor. La música lo escribe con matices, del piano al forte; la retórica llama clímax al orden que va de menor a mayor.') },
  { k: 'aprieta', g: 'fuerza', en: 'ten', p: 'tension', c: 'metrica', lados: { a: $t('Aprieta'), b: $t('Afloja') }, v: { a: 'sube', b: 'baja' }, q: $t('¿Dónde aprieta y dónde afloja?'), pide: $t('Deslizá el dedo por los versos donde algo aprieta. Después elegí «Afloja» y marcá dónde descansa.'),
    ley: $t('Lo que aprieta pide aflojar, y la espera entre las dos cosas es lo que hace seguir leyendo.'), n: $t('Tensión y relajación'), de: $t('En música, el acorde inestable pide el que descansa. En el relato, Aristóteles habló de nudo y desenlace.') },
  { k: 'giro', g: 'fuerza', en: 'fun', v: 'gira', p: 'estructura', c: 'fori', q: $t('¿Dónde cambia todo?'), pide: $t('Marcá el lugar donde el poema ya no es el mismo. Puede ser una sola palabra.'),
    ley: $t('Un cambio se siente más cuando antes algo se mantuvo igual.'), n: $t('Giro'), de: $t('En el soneto se llama volta: el lugar donde el poema toma otro rumbo. En la tragedia, Aristóteles lo llamó peripecia. Hace falta una costumbre para poder apartarse de ella.') },
  { k: 'prepara', g: 'camino', en: 'par', p: 'estructura', c: 'sonido', lados: { a: $t('Prepara'), b: $t('Resuelve') }, q: $t('¿Qué prepara y qué resuelve?'), pide: $t('Marcá algo que deja esperando. Después elegí «Resuelve» y marcá lo que llega.'),
    ley: $t('Lo que llega preparado parece inevitable; lo que llega solo parece casual.'), n: $t('Preparar y resolver'), de: $t('En armonía, la nota que tensa se prepara y después se resuelve. En el relato, Chéjov pedía que nada de lo que aparece al principio quede sin uso.') },
  { k: 'vuelve', g: 'camino', en: 'vuelta', p: 'foricidad', c: 'historia', q: $t('¿Qué vuelve?'), pide: $t('Marcá algo que aparece más de una vez: una palabra, un sonido, una idea.'), sigue: $t('¿Y dónde vuelve? Marcá el otro lugar.'),
    ley: $t('Lo que vuelve ya no es lo mismo: trae consigo todo lo que pasó en el medio.'), n: $t('Repetición y memoria'), de: $t('Anáfora, estribillo, leitmotiv: al reconocer, quien lee compara. Lo que cambió entre una vez y la otra es lo que dice algo.') },
  { k: 'abierto', g: 'camino', en: 'ope', v: { a: 'dejarabierto' }, p: 'operaciones', c: 'vaci', q: $t('¿Qué queda abierto?'), pide: $t('Marcá lo que el poema empieza y no termina, o lo que te deja preguntando.'),
    ley: $t('Lo que no se cierra sigue trabajando después de la última palabra.'), n: $t('Expectativa'), de: $t('Umberto Eco llamó obra abierta a la que deja una parte por hacer. En música, la cadencia suspensiva se detiene antes de llegar a casa.') },
  { k: 'claro', g: 'imagen', en: 'palabra', campo: 'pla', v: 'p', lee: ['p'], p: 'relieve', c: 'luz', q: $t('¿Qué ves más claro?'), pide: $t('Marcá la imagen que podrías dibujar con los ojos cerrados.'),
    ley: $t('Para que algo se vea, lo demás tiene que quedar atrás.'), n: $t('Figura y fondo'), de: $t('Edgar Rubin lo mostró con una copa que también son dos perfiles: no se pueden ver las dos cosas a la vez. En un poema, la imagen más nítida se recorta sobre las otras.') },
  { k: 'mucho', g: 'imagen', en: 'ope', v: MUCHO, p: 'operaciones', c: 'sintaxis', lados: { a: $t('Mucho'), b: $t('Casi nada') }, q: $t('¿Dónde hay mucho y dónde casi nada?'), pide: $t('Deslizá por donde el poema se llena. Después elegí «Casi nada» y marcá dónde se vacía.'),
    ley: $t('Después de mucho, lo poco pesa; después de poco, cualquier cosa parece mucho.'), n: $t('Saturar y vaciar'), de: $t('Es un contraste de densidades. La pintura lo hace con el blanco del papel; la música, con el silencio que queda cuando callan todos.') },
  { k: 'juntas', g: 'imagen', en: 'iso', p: 'isos', c: 'metrica', q: $t('¿Qué cosas van juntas?'), pide: $t('Marcá las palabras que podrían vivir en la misma casa, aunque estén lejos una de la otra.'), sigue: $t('¿Cuál más va con esa?'),
    ley: $t('Dos cosas puestas juntas se explican una a la otra, aunque nadie diga por qué.'), n: $t('Vincular'), de: $t('Varias palabras que comparten un sentido forman un campo. Greimas lo llamó isotopía: es lo que hace que un poema parezca de una sola pieza.') },
  { k: 'implicito', g: 'silencio', en: 'palabra', campo: 'sub', v: 's', lee: ['s', 'c'], p: 'subtexto', c: 'rela', q: $t('¿Qué se entiende sin estar dicho?'), pide: $t('Marcá las palabras que te hacen entender algo que el poema no dice.'),
    ley: $t('Lo que se deduce se siente propio; lo que se explica, no tanto.'), n: $t('Lo implícito'), de: $t('Paul Grice mostró que entendemos bastante más de lo que se dice. Hemingway lo comparaba con un témpano: se ve una parte y el resto la sostiene.') },
  { k: 'falta', g: 'silencio', en: 'ope', v: { a: 'omitir' }, p: 'operaciones', c: 'mute', q: $t('¿Qué falta?'), pide: $t('Marcá el lugar donde notás que falta algo, o alguien.'),
    ley: $t('Lo que falta pesa más cuando algo le guarda el lugar.'), n: $t('Omisión'), de: $t('La retórica distingue la elipsis, que deja afuera algo que igual se entiende, y la reticencia, que se detiene a tiempo. Para que el hueco se note hace falta un borde: la silla, no la ausencia.') },
  { k: 'quitar', g: 'silencio', en: 'palabra', campo: 'nec', v: 'p', lee: ['p'], p: 'necesidad', c: 'reve', q: $t('¿Qué podría no estar?'), pide: $t('Tapá una palabra y leé el verso de nuevo. Si no se pierde nada, marcala.'),
    ley: $t('Si al sacarla no se pierde nada, lo que queda gana.'), n: $t('Quitar'), de: $t('Es la prueba de conmutación: se saca algo y se mira qué cambia. Ezra Pound la volvió consejo: ninguna palabra que no contribuya.') },
];
export const PREGUNTA_G = Object.fromEntries(PREGUNTAS_G.map((x) => [x.k, x]));
/** Los carriles donde están esas respuestas, sin repetir. */
export const carrilesDe = (ks) => [...new Set(ks.map((k) => PREGUNTA_G[k].p))];

// ---------- palabras seguidas ----------
// C: { versos: [{ ws: [{ id, t }], estrofa }], ids: [id de verso], lengua }

const fila = (C) => (C.fila ||= new Map(C.versos.flatMap((f, v) => f.ws.map((w) => [w.id, v])).map(([w, v], i) => [w, { i, v }])));
const lugar = (C, w) => fila(C).get(w) || { i: -1, v: -1 }, primero = (C, ws) => lugar(C, ws[0]).i;
/** Las palabras de una lista, en el orden del poema y de a tramos sin cortes. */
export function tramos(C, ws) {
  const S = new Set(ws), out = []; let u = -2;
  for (const [w, { i }] of fila(C)) if (S.has(w)) { if (i === u + 1) out.at(-1).push(w); else out.push([w]); u = i; }
  return out;
}
/**
 * Lo que queda al pasar el dedo por ws sobre las partes que ya estaban (us): [{ ws, de }], con de = cuáles de las anteriores son.
 * Lo nuevo se une a lo que toca en el mismo verso; dos partes que ya estaban separadas siguen separadas, aunque se toquen.
 */
export function reunir(C, us, ws, pon) {
  const S = new Set(ws);
  if (!pon) return us.flatMap((u, i) => (u.some((w) => S.has(w)) ? tramos(C, u.filter((w) => !S.has(w))).map((r, n) => ({ ws: r, de: n ? [] : [i] })) : [{ ws: u, de: [i] }]));
  const ya = new Set(us.flat()), nuevas = new Set(ws.filter((w) => !ya.has(w))), ps = [...us.map((u, i) => ({ ws: u, de: [i] })), ...tramos(C, [...nuevas]).map((r) => ({ ws: r, de: [] }))].sort((a, b) => primero(C, a.ws) - primero(C, b.ws)), out = [];
  for (const p of ps) {
    const a = out.at(-1), x = a?.ws.at(-1), y = p.ws[0], X = a && lugar(C, x), Y = lugar(C, y);
    if (a && Y.i === X.i + 1 && Y.v === X.v && (nuevas.has(x) || nuevas.has(y))) { a.ws = [...a.ws, ...p.ws]; a.de = [...a.de, ...p.de]; } else out.push({ ...p });
  }
  return out;
}

// ---------- dónde vive cada respuesta ----------

const verso = (doc, i) => doc.lineas.find((l) => l.id === i), igual = (a, b) => a.join() === b.join();
const unVerso = (doc, C, ws) => { const u = guardarUnidad(ws, C.versos, C.ids); return u.v?.length === 1 ? verso(doc, u.v[0]) : null; };
const abrir = (C, u) => abrirUnidad(u, C.versos, C.ids);
/** Las partes que tienen esa función: la del verso o las marcadas aparte. */
const conFun = (doc, C, f) => [...C.ids.flatMap((i, n) => (verso(doc, i)?.fun === f ? [C.versos[n].ws.map((w) => w.id)] : [])), ...doc.funs.filter((q) => q.f === f).map((q) => abrir(C, q.u)).filter((u) => u.length)];
function ponerF(doc, C, ws, f, nid) {
  const { fam } = FUNCION[f], l = unVerso(doc, C, ws), ya = doc.funs.find((q) => FUNCION[q.f]?.fam === fam && igual(abrir(C, q.u), ws));
  if (l && (!l.fun || FUNCION[l.fun]?.fam === fam)) { l.fun = f; if (l.gra) delete l.gra.fun; } else if (ya) { ya.f = f; delete ya.g; } else doc.funs.push({ id: nid(), u: guardarUnidad(ws, C.versos, C.ids), f });
}
function quitarF(doc, C, ws, f) {
  const l = unVerso(doc, C, ws), suyas = (q) => igual(abrir(C, q.u), ws); doc.funs = doc.funs.filter((q) => !(q.f === f && suyas(q))); if (l?.fun !== f) return;
  const otra = doc.funs.find(suyas); l.fun = otra?.f || null; if (l.gra) delete l.gra.fun; if (otra) { if (otra.g != null) (l.gra ||= {}).fun = otra.g; doc.funs = doc.funs.filter((q) => q !== otra); } // la que sigue pasa a ser la del verso
}
const ES = { par: (r) => r.c === 'fun' && r.tipo === 'prepara', vuelta: (r) => r.c === 'fori' };
const vivas = (doc, C, en) => relVivas(doc, C.versos, C.ids, doc.lazos.filter(ES[en]));
const unicas = (C, us) => [...new Map(us.map((u) => [u.join(), u])).values()].sort((a, b) => primero(C, a) - primero(C, b));
/** Las puntas de las flechas y lo que todavía está suelto. */
const puntas = {
  a: (doc, C) => unicas(C, [...vivas(doc, C, 'par').map((r) => r.As), ...conFun(doc, C, 'prepara')]), b: (doc, C) => unicas(C, [...vivas(doc, C, 'par').map((r) => r.Bs), ...conFun(doc, C, 'completa')]),
  v: (doc, C) => { const us = vivas(doc, C, 'vuelta').flatMap((r) => [r.As, r.Bs]), ya = new Set(us.flat()); return unicas(C, [...us, ...Object.keys(doc.fori).filter((w) => fila(C).has(w) && !ya.has(w)).map((w) => [w])]); },
};
function punta(r, x, ws, C) { r[x] = conPeso(ws, C.versos, C.lengua)[0]; if (ws.length > 1) r[`u${x}`] = guardarUnidad(ws, C.versos, C.ids); else delete r[`u${x}`]; }
/** Las flechas siguen a sus puntas: si una creció o se achicó, va con ella; si ya no está, la flecha se va. ps: { a: [antes, ahora], b: … } */
function seguir(doc, C, en, ps) {
  const va = {}; for (const r of vivas(doc, C, en)) { const [A, B] = [['a', r.As], ['b', r.Bs]].map(([x, ws]) => { const i = ps[x][0].findIndex((u) => igual(u, ws)); return ps[x][1].find((n) => n.de.includes(i)); }); va[r.id] = A && B && A !== B ? { a: [r.As, A.ws], b: [r.Bs, B.ws] } : null; }
  doc.lazos = doc.lazos.filter((r) => { if (!(r.id in va)) return true; const v = va[r.id]; if (en === 'vuelta' && r.puso) delete doc.fori[r.a]; if (!v) return false; for (const x of ['a', 'b']) if (!igual(...v[x])) punta(r, x, v[x][1], C); if (en === 'vuelta' && r.puso) doc.fori[r.a] = primero(C, v.a[1]) < primero(C, v.b[1]) ? 'ad' : 'at'; return true; });
}

// ---------- la intensidad: una por verso y, de esas, las tres más fuertes ----------

/** Cuánto vale cada una: las tres que se ordenaron, de más a menos; las demás quedan parejas. */
export const ALTOS = [100, 80, 60], BASE = 35; const MIAS = new Set([...ALTOS, BASE]);
/** Las que más pesan de cada verso. */
const fuertes = (doc, C) => C.versos.flatMap((f) => { const m = Math.max(...f.ws.map((w) => doc.oigo[w.id] ?? -1)); return m < BASE ? [] : f.ws.filter((w) => doc.oigo[w.id] === m).map((w) => w.id); });
/** Las más fuertes de todas, en orden. */
export const ordenadas = (doc, C) => fuertes(doc, C).filter((w) => doc.oigo[w] >= ALTOS[2]).sort((a, b) => doc.oigo[b] - doc.oigo[a]).slice(0, ALTOS.length);
/** La que se toca pasa a ser la que sigue; otra vez, deja de estar. */
export function ordenar(doc, C, w) {
  const todas = fuertes(doc, C); let o = ordenadas(doc, C); if (o.includes(w)) o = o.filter((x) => x !== w); else if (o.length < ALTOS.length && todas.includes(w)) o.push(w); else return o;
  for (const x of todas) { const i = o.indexOf(x), v = i >= 0 ? ALTOS[i] : x === w ? BASE : Math.min(doc.oigo[x], ALTOS[2] - 5); doc.oigo[x] = v; for (const y of C.versos[lugar(C, x).v].ws) if (!todas.includes(y.id) && doc.oigo[y.id] >= v) doc.oigo[y.id] = Math.max(0, v - 10); }
  return o;
}
function pesar(doc, C, ws, pon) {
  const S = new Set(ws); if (!pon) { for (const w of ws) delete doc.oigo[w]; return; }
  for (const v of new Set(ws.map((w) => lugar(C, w).v))) for (const { id: x } of C.versos[v].ws) if (S.has(x)) doc.oigo[x] = BASE; else if (doc.oigo[x] >= BASE) { if (MIAS.has(doc.oigo[x])) delete doc.oigo[x]; else doc.oigo[x] = BASE - 10; }
}

// ---------- leer y marcar ----------

/** Lo marcado en una pregunta, tal como está en los carriles: [{ s: lado, ws }], en el orden del poema. */
export function crudo(doc, C, k) {
  const q = PREGUNTA_G[k], de = (s, us) => us.map((ws) => ({ s, ws })); let r;
  if (q.en === 'oigo') r = de('a', tramos(C, fuertes(doc, C)));
  else if (q.en === 'palabra') r = de('a', tramos(C, [...fila(C).keys()].filter((w) => q.lee.includes(doc[q.campo][w]))));
  else if (q.en === 'ten') r = C.ids.flatMap((i, n) => { const t = verso(doc, i)?.ten, s = Object.keys(q.v).find((x) => q.v[x] === t); return s ? [{ s, ws: C.versos[n].ws.map((w) => w.id) }] : []; });
  else if (q.en === 'fun') r = de('a', conFun(doc, C, q.v));
  else if (q.en === 'ope') r = Object.entries(q.v).flatMap(([s, o]) => de(s, doc.opes.filter((x) => x.k === o).map((x) => abrir(C, x.u)).filter((u) => u.length)));
  else if (q.en === 'par') r = [...de('a', puntas.a(doc, C)), ...de('b', puntas.b(doc, C))];
  else if (q.en === 'vuelta') r = de('a', puntas.v(doc, C));
  else r = doc.isos.flatMap((g) => de(g.id, tramos(C, [...fila(C).keys()].filter((w) => doc.iso[w]?.includes(g.id)))));
  return r.sort((a, b) => primero(C, a.ws) - primero(C, b.ws));
}
const huella = (doc, C, k) => { const gs = doc.isos.map((g) => g.id); return crudo(doc, C, k).map((u) => `${gs.includes(u.s) ? gs.indexOf(u.s) : u.s}:${primero(C, u.ws)}+${u.ws.length}${k === 'fuerte' ? `=${doc.oigo[u.ws[0]]}` : ''}`).join(); };
/** El poema de muestra ya viene marcado: mientras nadie respondió, esas marcas no cuentan. X: { doc, C } de la muestra, si el texto es el mismo. */
export const ajena = (doc, C, k, X) => !!X && !doc.guia?.hechas.includes(k) && huella(doc, C, k) === huella(X.doc, X.C, k);
export const leer = (doc, C, k, X) => (ajena(doc, C, k, X) ? [] : crudo(doc, C, k));
/** Las que ya tienen respuesta: primero las que se respondieron acá, en su orden; después, las que se marcaron en los carriles. */
export function contestadas(doc, C, X) { const h = doc.guia?.hechas || [], hay = (k) => leer(doc, C, k, X).length; return [...h.filter((k) => PREGUNTA_G[k] && hay(k)), ...PREGUNTAS_G.map((q) => q.k).filter((k) => !h.includes(k) && hay(k))]; }
/** Las flechas de una pregunta, para el dibujo: [[de, a]], con las palabras de cada punta. */
export const flechasDe = (doc, C, k) => (ES[PREGUNTA_G[k].en] ? vivas(doc, C, PREGUNTA_G[k].en).map((r) => [r.As, r.Bs]) : []);

/** Todo lo que hay en el carril de una pregunta, dicho por lugares: dos poemas iguales con las mismas marcas dan lo mismo. */
function huellaCarril(doc, C, k) {
  const q = PREGUNTA_G[k], u = (ws) => `${primero(C, ws)}+${ws.length}`, abre = (x) => u(abrir(C, x));
  if (q.p === 'operaciones') return doc.opes.map((x) => x.k + abre(x.u)).join();
  if (q.p === 'estructura') return [...C.ids.map((i) => verso(doc, i)?.fun || ''), ...doc.funs.map((x) => x.f + abre(x.u)), ...relVivas(doc, C.versos, C.ids, doc.lazos.filter((r) => r.c === 'fun')).map((r) => `${r.tipo}${u(r.As)}>${u(r.Bs)}`)].join();
  if (q.p === 'energia') return [...fila(C).keys()].map((w) => `${doc.oigo[w] ?? ''}/${doc.busco[w] ?? ''}`).join();
  return q.campo ? [...fila(C).keys()].map((w) => doc[q.campo][w] || '').join() : null;
}
/** Con la muestra, se va todo el carril, así queda solo lo que respondió quien mira; si alguien ya lo tocó, apenas lo que ocupa el lugar de la respuesta. */
function vaciarla(doc, C, k, X) {
  const q = PREGUNTA_G[k], todo = huellaCarril(doc, C, k); if (todo != null && todo === huellaCarril(X.doc, X.C, k)) {
    if (q.p === 'operaciones') doc.opes = []; else if (q.p === 'energia') { doc.oigo = {}; doc.busco = {}; } else if (q.campo) { doc[q.campo] = {}; if (doc.gra) delete doc.gra[q.campo]; } else { doc.funs = []; doc.lazos = doc.lazos.filter((r) => r.c !== 'fun'); for (const l of doc.lineas) { l.fun = null; if (l.gra) delete l.gra.fun; } } return;
  }
  const saca = (m, vs) => { for (const w of Object.keys(doc[m])) if (vs.includes(doc[m][w])) { delete doc[m][w]; if (doc.gra?.[m]) delete doc.gra[m][w]; } };
  if (q.en === 'oigo') doc.oigo = {}; else if (q.en === 'palabra') saca(q.campo, q.lee);
  else if (q.en === 'ten') { for (const l of doc.lineas) { l.ten = null; if (l.gra) delete l.gra.ten; } for (const p of doc.planos || []) delete p.ten; }
  else if (q.en === 'fun') for (const u of conFun(doc, C, q.v)) quitarF(doc, C, u, q.v);
  else if (q.en === 'ope') doc.opes = doc.opes.filter((x) => !Object.values(q.v).includes(x.k));
  else if (q.en === 'par') { doc.lazos = doc.lazos.filter((r) => !ES.par(r)); for (const f of ['prepara', 'completa']) for (const u of conFun(doc, C, f)) quitarF(doc, C, u, f); }
  else if (q.en === 'vuelta') { doc.lazos = doc.lazos.filter((r) => !ES.vuelta(r)); doc.fori = {}; doc.foria = {}; if (doc.gra) delete doc.gra.fori; }
  else { doc.isos = []; doc.iso = {}; }
}
/** Pasa el dedo por ws en el lado s: pon marca, si no borra. Devuelve el lado en que quedó (un grupo nuevo recibe su nombre ahí). nid: da un nombre propio. */
export function marcar(doc, C, k, s, ws, pon, nid, X) {
  const q = PREGUNTA_G[k]; if (ajena(doc, C, k, X)) vaciarla(doc, C, k, X);
  doc.guia = { hechas: [...new Set([...(doc.guia?.hechas || []), k])] };
  if (q.en === 'oigo') pesar(doc, C, ws, pon);
  else if (q.en === 'palabra') for (const w of ws) { if (pon) { if (!q.lee.includes(doc[q.campo][w])) doc[q.campo][w] = q.v; } else delete doc[q.campo][w]; if (doc.gra?.[q.campo]) delete doc.gra[q.campo][w]; }
  else if (q.en === 'ten') for (const v of new Set(ws.map((w) => lugar(C, w).v))) { const l = verso(doc, C.ids[v]); if (l) { l.ten = pon ? q.v[s] : null; if (l.gra) delete l.gra.ten; } }
  else if (q.en === 'fun') { const us = conFun(doc, C, q.v), n = reunir(C, us, ws, pon), sigue = (u) => n.some((x) => igual(x.ws, u)); for (const u of us) if (!sigue(u)) quitarF(doc, C, u, q.v); for (const x of n) if (!us.some((u) => igual(u, x.ws))) ponerF(doc, C, x.ws, q.v, nid); }
  else if (q.en === 'ope') for (const [x, o] of Object.entries(q.v)) {
    if (x !== s && !pon) continue; const os = doc.opes.filter((y) => y.k === o && abrir(C, y.u).length), us = os.map((y) => abrir(C, y.u)), n = reunir(C, us, ws, pon && x === s), quedan = new Set(n.map((y) => os[y.de[0]]).filter(Boolean));
    doc.opes = doc.opes.filter((y) => !os.includes(y) || quedan.has(y)); for (const y of n) { const u = guardarUnidad(y.ws, C.versos, C.ids), era = os[y.de[0]]; if (era) { if (!igual(us[y.de[0]], y.ws)) era.u = u; } else doc.opes.push({ id: nid(), u, k: o }); }
  } else if (q.en === 'par') parear(doc, C, s, ws, pon, nid); else if (q.en === 'vuelta') volver(doc, C, ws, pon, nid); else return juntar(doc, C, s, ws, pon, nid);
  return s;
}
/** Lo que prepara y lo que resuelve: cada uno queda unido al que le sigue; lo que todavía no tiene con quién, espera. */
function parear(doc, C, s, ws, pon, nid) {
  const F = { a: 'prepara', b: 'completa' }, ps = {};
  for (const x of ['a', 'b']) { const us = puntas[x](doc, C); ps[x] = [us, x === s || pon ? reunir(C, us, ws, pon && x === s) : us.map((u, i) => ({ ws: u, de: [i] }))]; }
  seguir(doc, C, 'par', ps);
  for (const x of ['a', 'b']) { const [us, n] = ps[x]; for (const u of us) if (!n.some((y) => igual(y.ws, u))) quitarF(doc, C, u, F[x]); for (const y of n) if (!us.some((u) => igual(u, y.ws))) ponerF(doc, C, y.ws, F[x], nid); }
  const con = { a: new Set(), b: new Set() }, anota = (A, B) => { con.a.add(A.join()); con.b.add(B.join()); }; for (const r of vivas(doc, C, 'par')) anota(r.As, r.Bs);
  const A = ps.a[1].map((y) => y.ws), B = ps.b[1].map((y) => y.ws), une = (a, b) => { const r = { id: nid(), c: 'fun', tipo: 'prepara', puso: 'ab' }; punta(r, 'a', a, C); punta(r, 'b', b, C); doc.lazos.push(r); anota(a, b); }, p = (u) => primero(C, u);
  for (const a of A) if (!con.a.has(a.join())) { const b = B.find((b) => p(b) > p(a) && !con.b.has(b.join())) || B.find((b) => p(b) > p(a)) || B.at(-1); if (b) une(a, b); }
  for (const b of B) if (!con.b.has(b.join())) { const a = A.findLast((a) => p(a) < p(b)) || A[0]; if (a) une(a, b); }
}
/** Lo que vuelve: cada vez se une con la anterior. Una sola todavía no vuelve: queda anunciada. */
function volver(doc, C, ws, pon, nid) {
  const us = puntas.v(doc, C), n = reunir(C, us, ws, pon); seguir(doc, C, 'vuelta', { a: [us, n], b: [us, n] });
  const unidas = new Set(vivas(doc, C, 'vuelta').flatMap((r) => [r.As.join(), r.Bs.join()])), sueltas = n.filter((x) => !unidas.has(x.ws.join()));
  for (const u of us) if (u.length === 1 && !unidas.has(u.join())) { delete doc.fori[u[0]]; if (doc.gra?.fori) delete doc.gra.fori[u[0]]; }
  for (const x of sueltas) if (!unidas.has(x.ws.join())) {
    const i = n.indexOf(x), a = i ? x : n[1], b = i ? n[i - 1] : x; if (!a) { doc.fori[conPeso(x.ws, C.versos, C.lengua)[0]] = 'ad'; continue; }
    const r = { id: nid(), c: 'fori', puso: 'a' }; punta(r, 'a', a.ws, C); punta(r, 'b', b.ws, C); if (doc.fori[r.a] == null) doc.fori[r.a] = 'at'; else delete r.puso; doc.lazos.push(r); unidas.add(a.ws.join()); unidas.add(b.ws.join());
  }
}
export const COLORES_G = ['#4a7fc1', '#e08a3c', '#6fae6a', '#8c6bb8', '#d9718f', '#c8443a', '#7d7d7d'];
/** Lo que va junto es un campo de sentido. El grupo nuevo lleva el nombre de su primera palabra con peso. */
function juntar(doc, C, s, ws, pon, nid) {
  let g = doc.isos.find((x) => x.id === s); const llamar = () => { const suyas = [...fila(C).keys()].filter((w) => doc.iso[w]?.includes(g.id)), w = conPeso(suyas, C.versos, C.lengua)[0]; return (C.versos.flatMap((f) => f.ws).find((x) => x.id === w)?.t || '').toLowerCase(); };
  const era = g ? llamar() : ''; if (!g) { if (!pon) return s; doc.isos.push(g = { id: nid(), nombre: '', color: COLORES_G.find((c) => !doc.isos.some((x) => x.color === c)) || COLORES_G[doc.isos.length % COLORES_G.length], valor: 1, g: 5, guiada: true }); }
  for (const w of ws) { const S = new Set(doc.iso[w] || []); if (pon) S.add(g.id); else S.delete(g.id); if (S.size) doc.iso[w] = [...S]; else delete doc.iso[w]; }
  if (g.guiada && !Object.values(doc.iso).some((x) => x.includes(g.id))) { doc.isos = doc.isos.filter((x) => x !== g); return 'nuevo'; }
  if (g.guiada && g.nombre === era) g.nombre = llamar(); return g.id; // si alguien le puso otro nombre, queda ese
}

// ---------- el dibujo ----------

const r1 = (n) => Math.round(n * 10) / 10;
/** Una línea que baja por el poema y se corre de costado sin esquinas. */
const suave = (ps) => ps.map(([x, y], i) => { if (!i) return `M${r1(x)} ${r1(y)}`; const [a, b] = ps[i - 1], m = r1((b + y) / 2); return `C${r1(a)} ${m} ${r1(x)} ${m} ${r1(x)} ${r1(y)}`; }).join('');
/** El lugar de cada verso y de cada palabra cuando no hay hoja que medir: para las miniaturas y las pruebas. */
export function enHoja(C, W, H) {
  const a = H / C.versos.length, y = new Map(); C.versos.forEach((f, i) => f.ws.forEach((w, n) => y.set(w.id, a * (i + 0.5 + ((n + 0.5) / f.ws.length - 0.5) * 0.5))));
  return { W, H, a, y, v: C.versos.map((f, i) => ({ y0: a * i, y1: a * (i + 1) })) };
}
/** El eje del poema, siempre a la vista. */
export const eje = (G) => `<path class="eje" d="M${X0(G)} 0V${r1(G.H)}"/>`;
const X0 = (G) => (G.W < 110 ? 7 : 12);
/**
 * Lo que se dibuja al costado, según la pregunta. us: lo marcado; G: { W, H, a: alto de renglón, y: palabra → y, v: [{ y0, y1 }] };
 * fl: las flechas; e: { valor: palabra → 0-100, color: grupo → color }. Devuelve SVG, sin texto.
 */
export function dibujo(C, k, us, G, fl = [], e = {}) {
  if (!us.length) return ''; const x0 = X0(G), an = G.W - x0 - (G.W < 110 ? 8 : 12), X = (v) => r1(x0 + v * an), y = (w) => r1(G.y.get(w) ?? 0), chica = G.W < 110, R = chica ? 4 : 6, v = (w) => lugar(C, w).v;
  const franja = (ws) => { const a = v(ws[0]), b = v(ws.at(-1)), todo = unidadEntera(C, ws); return todo ? [G.v[a].y0, G.v[b].y1] : [y(ws[0]) - G.a * 0.3, y(ws.at(-1)) + G.a * 0.3]; };
  const punto = (x, yy, cl = '', r = R) => `<circle class="${cl}" cx="${r1(x)}" cy="${r1(yy)}" r="${r}"/>`, arco = (a, b, cl = '') => { const l = X(Math.min(0.96, 0.3 + Math.abs(b - a) / G.H)); return `<path class="${cl}" d="M${X(0)} ${r1(a)}C${l} ${r1(a)} ${l} ${r1(b)} ${X(0)} ${r1(b)}"/>`; };
  if (k === 'fuerte') {
    const S = new Set(us.flatMap((u) => u.ws)), ps = C.versos.flatMap((f, i) => { const m = f.ws.filter((w) => S.has(w.id)); return m.length ? m.map((w) => [X((e.valor?.(w.id) ?? BASE) / 100), y(w.id), 1]) : [[X(0.06), (G.v[i].y0 + G.v[i].y1) / 2]]; });
    const d = suave([[X(0.06), 0], ...ps, [X(0.06), G.H]]); return `<path class="area" d="${d}L${X(0)} ${r1(G.H)}L${X(0)} 0Z"/><path class="linea" d="${d}"/>${ps.filter((p) => p[2]).map((p) => punto(p[0], p[1], '', R)).join('')}`;
  }
  if (k === 'aprieta') {
    const de = new Map(us.map((u) => [v(u.ws[0]), u.s === 'a' ? 1 : -1])); let n = 0; const ns = [0, ...C.versos.map((f, i) => (n += de.get(i) || 0))], a = Math.min(...ns), b = Math.max(...ns), x = (t) => X(0.14 + (0.74 * (t - a)) / (b - a || 1));
    return `<path class="linea" d="${suave(ns.flatMap((t, i) => (i < C.versos.length ? [[x(t), G.v[i].y0 + (i ? 3 : 0)], [x(ns[i + 1]), G.v[i].y1 - 3]] : [[x(t), G.H]])))}"/>`;
  }
  if (k === 'giro') {
    let d = 0; const X2 = [X(0.24), X(0.76)], ps = [[X2[0], 0]], qs = []; for (const u of us) { const c = y(u.ws[0]), m = G.a * 0.45, q = [X2[d], X2[1 - d]]; ps.push([q[0], Math.max(0, c - m)], [q[1], Math.min(G.H, c + m)]); qs.push([(q[0] + q[1]) / 2, c]); d = 1 - d; } ps.push([X2[d], G.H]);
    return `<path class="linea" d="${suave(ps)}"/>${qs.map(([x, c]) => punto(x, c)).join('')}`;
  }
  if (k === 'prepara') {
    const con = new Set(fl.flat().map((u) => u.join()));
    return fl.map(([a, b]) => arco(y(a[0]), y(b[0]), 'linea')).join('') + us.filter((u) => !con.has(u.ws.join())).map((u) => `<path class="linea trunca" d="M${X(0)} ${y(u.ws[0])}Q${X(0.3)} ${y(u.ws[0])} ${X(0.34)} ${r1(y(u.ws[0]) + (u.s === 'a' ? 1 : -1) * G.a * 0.6)}"/>`).join('') + us.map((u) => punto(X(0), y(u.ws[0]), u.s === 'a' ? 'hueco' : '')).join('');
  }
  if (k === 'vuelve') return fl.map(([a, b]) => arco(y(a[0]), y(b[0]), 'linea punteada')).join('') + us.map((u) => punto(X(0), y(u.ws[0]))).join('');
  if (k === 'abierto') return us.map((u) => { const c = y(u.ws[0]), f = Math.min(G.H, c + Math.max(G.a * 2, (G.H - c) * 0.9)), i = `ab${Math.round(c)}-${Math.round(G.W)}`; return `<defs><linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${c}" x2="0" y2="${r1(f)}"><stop offset="0" stop-color="var(--c)"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path class="linea" style="stroke:url(#${i})" d="M${X(0)} ${c}C${X(0.75)} ${c} ${X(0.8)} ${r1((c + f) / 2)} ${X(0.8)} ${r1(f)}"/>${punto(X(0), c)}`; }).join('');
  if (k === 'claro') return us.map((u) => { const [a, b] = [y(u.ws[0]), y(u.ws.at(-1))], c = (a + b) / 2, r = Math.min(an * 0.46, G.a * 0.8 + (b - a) / 2); return punto(X(0.5), c, 'lumbre', r1(r)) + punto(X(0.5), c, 'lumbre', r1(r * 0.62)) + punto(X(0.5), c); }).join('');
  if (k === 'mucho') return us.map((u) => {
    const [a, b] = franja(u.ws), h = b - a; if (u.s === 'b') return `<path class="fina" d="M${X(0.1)} ${r1(a + 2)}V${r1(b - 2)}M${X(0.9)} ${r1(a + 2)}V${r1(b - 2)}"/>${punto(X(0.5), (a + b) / 2, '', chica ? 1.6 : 2.4)}`;
    const n = Math.min(160, Math.round((an * h) / (chica ? 55 : 150))); let s = 7 + primero(C, u.ws); const az = () => (s = (s * 16807) % 2147483647) / 2147483647; az(); return Array.from({ length: n }, () => punto(X(0.06 + 0.88 * az()), a + 2 + (h - 4) * az(), 'grano', r1((chica ? 1.2 : 2) * (1 + az())))).join('');
  }).join('');
  if (k === 'juntas') { const gs = [...new Set(us.map((u) => u.s))]; return gs.map((g, i) => { const x = X(0.14 + (0.72 * (i + 0.5)) / gs.length), ys = us.filter((u) => u.s === g).map((u) => y(u.ws[0])); return `<g style="--c:${e.color?.(g) || 'var(--mute)'}"><path class="linea fina" d="M${x} ${ys[0]}V${ys.at(-1)}"/>${ys.map((c) => punto(x, c)).join('')}</g>`; }).join(''); }
  if (k === 'implicito') return us.map((u) => { const c = y(u.ws[0]); return punto(X(0.5), c, 'eco', r1(G.a * 0.8)) + punto(X(0.5), c, 'eco', r1(G.a * 0.48)) + punto(X(0.5), c, '', chica ? 2 : 3); }).join('');
  // los dos que sacan: el poema es una banda entera; lo que falta deja un hueco, y lo que sobra se corre
  const fs = us.map((u) => franja(u.ws)).sort((a, b) => a[0] - b[0]), I = k === 'falta' ? [0.2, 0.8] : [0.1, 0.5], caja = (a, b, x1, x2, cl) => `<rect class="${cl}" x="${X(x1)}" y="${r1(a)}" width="${r1(X(x2) - X(x1))}" height="${r1(Math.max(0, b - a))}" rx="${chica ? 2 : 4}"/>`; let u = 0, out = '';
  for (const [a, b] of fs) { if (a > u) out += caja(u, a, ...I, 'area'); u = Math.max(u, b); out += k === 'falta' ? caja(a + 1, b - 1, ...I, 'vacio') : caja(a + 1, b - 1, I[0] + 0.46, I[1] + 0.46, 'corrida'); }
  return out + caja(u, G.H, ...I, 'area');
}
const unidadEntera = (C, ws) => !!guardarUnidad(ws, C.versos, C.ids).v;
