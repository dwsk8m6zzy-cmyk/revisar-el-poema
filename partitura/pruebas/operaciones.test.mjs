import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, CLASES_OPE, DE_FLECHA, DE_FUNCION, FAM_OPE, GRADOS, OPERACIONES, OPERACION, PREGUNTAS, TALLER, buscaOpe, hechaDe, operacionesVerso, proponer, recuento } from '../operaciones.js';
import { FUNCION } from '../funciones.js';
import { completar, DICE, NIVELES, NOMBRES, PAREJAS } from '../capas.js';
import { cambios, estados, filtrar } from '../grafo.js';
import { firmas } from '../comparar.js';
import { PREGUNTA, SIGNOS, TEORIA, VALOR } from '../glosas.js';
import { notar, RECORRIDOS } from '../notar.js';
import { enPlanos } from '../planos.js';
import { palabras, verso, ecos, rimas, frases } from '../motor.js';

/** Cada comportamiento del inventario general (1 a 251), con la operación que lo recoge: ninguno queda afuera. */
const INVENTARIO = {
  surgir: [1, 117, 118, 225], encarnar: [2], omitir: [3], latir: [4, 193], cumplir: [5], conservar: [6, 221], titilar: [7], encadenar: [8, 61], saltar: [9], aquietar: [10, 232], desestabilizar: [11, 181, 233], convivir: [12, 60, 70],
  superponer: [13, 144], suponer: [14], volver: [15, 149], mover: [16, 242], expandir: [17, 75], concentrar: [18, 20, 197, 209, 216], dilatar: [19, 146, 215], dispersar: [21, 81, 198], transformar: [22], transfigurar: [23, 224], convertir: [24, 205],
  invertir: [25, 212, 249], trasponer: [26], traducir: [27], intensificar: [28, 173], atenuar: [29], modular: [30, 241], acoplar: [31, 199], desacoplar: [32, 200], acercar: [33], rechazar: [34], converger: [35, 153, 229, 245], divergir: [36, 246],
  interferir: [37, 217], resonar: [38, 191, 226, 250], acompasar: [39, 218], desfasar: [40, 141, 219], contagiar: [41, 207, 238], causar: [42, 179, 237], colaborar: [43], competir: [44], mandar: [45], depender: [46], corresponder: [47, 177], cargar: [48, 50],
  equilibrar: [49], anticipar: [51, 187], postergar: [52], contener: [53, 161, 228], proyectar: [54], preparar: [55, 93], demorar: [56, 143], acelerar: [57, 195], frenar: [58, 196], acumular: [59, 168, 247], repetir: [62], ritmar: [63, 155], quebrar: [64],
  suspender: [65, 154, 251], desandar: [66, 148, 189], prolongar: [67], interrumpir: [68], reavivar: [69, 223], estratificar: [71, 72], jerarquizar: [73], ahondar: [74], envolver: [76], anidar: [77, 78, 89, 133], espejar: [79, 121], absorber: [80, 163],
  correr: [82], enfocar: [83, 243], filtrar: [84, 86, 130, 134], clausurar: [85, 88, 92], entreabrir: [87, 91, 99, 176, 184], agrandar: [90, 236], afinar: [94], acostumbrar: [95, 178], extranar: [96], saturar: [97, 201], vaciar: [98, 136, 202], elegir: [100],
  apropiar: [101, 234], amoldar: [102, 103, 105, 106, 235], resistir: [104, 186], rehacer: [107, 125, 220], gastar: [108, 185], componer: [109, 111, 116], fragmentar: [110], distinguir: [112], ramificar: [113, 210, 230, 244], bifurcar: [114, 123, 152, 231],
  multiplicar: [115], recomponer: [119, 137], mirarse: [120], alimentar: [122, 192], apagar: [124, 167, 222], fundar: [126, 139], disolver: [127, 140], delimitar: [128], desbordar: [129, 227], fundir: [131], dividir: [132], ocupar: [135], reglar: [138, 182],
  adelantar: [142], comprimir: [145], oscilar: [147, 240], releer: [150, 151, 211], prestar: [156, 206], repartir: [157], conducir: [158, 159, 160], descargar: [162, 248], irradiar: [164, 208], refractar: [165], reflejar: [166], circular: [169, 170],
  facilitar: [171], impedir: [172], condicionar: [174], restringir: [175], fondo: [180], umbral: [183, 194], contrastar: [188], recordar: [190], indecidir: [203], reconocer: [204], desplegar: [213], replegar: [214], polarizar: [239],
};

/** La matriz de pensamiento compositivo, familia por familia, con la operación que recoge cada verbo. */
const MATRIZ = {
  pre: 'activar desactivar latir nombrar silenciar', ide: 'conservar cambiar repetir renovar intensificar atenuar sumar quitar densificar aligerar neutralizar desviar invertir variar transformar convertir', rel: 'vincular desvincular unir separar senalar hilar converger arrastrar',
  con: 'condicionar exigir favorecer entreabrir restringir impedir pautar liberar reglar fundar orientar facilitar umbral filtrar clausurar reservar abstener autorizar',
  fue: 'guardar replegar soltar lanzar apropiar absorber expulsar rechazar resistir amoldar ceder partirse equilibrar cargar', lug: 'demorar prolongar puente bisagra corte interrumpir anteponer postergar distanciar intercalar plazo adelantar bucle recorrer', cap: 'acoplar desacoplar trasladar contraponer unisono contrapunto canon dialogo pedal reflejar escalonar fondo heterofonia',
  esp: 'preparar dejarabierto tensar descargar vaciar saturar desbordar cumplir contrariar equivoco anunciar sembrar cosechar discrepar conciliar plantear solucionar preguntar responder anticipar volver partir completar ocultar revelar insinuar culminar',
  rec: 'airear enfocar recordar releer acostumbrar correrpregunta indecidir confiar secreto afinar gastar',
};
test('la matriz entera está en el menú, cada verbo en su familia', () => { for (const [f, ks] of Object.entries(MATRIZ)) for (const k of ks.split(' ')) assert.equal(OPERACION[k]?.fam, f, k); assert.deepEqual(TALLER.map((t) => t.ir), ['probar', 'borrador', 'produce', 'efectos']); });
test('cinco pares de base: no se hacen con otras, cada una tiene su par, y todo lo demás se escribe con ellas', () => {
  assert.equal(BASE.length, 10); BASE.forEach((b, i) => { const x = OPERACION[b.k], par = BASE[i % 2 ? i - 1 : i + 1].k; assert.ok(x.base, b.k); assert.equal(x.fam, b.fam); assert.equal(x.contra, par, b.k); });
  for (const x of OPERACIONES) { const h = hechaDe(x.de); assert.ok(h.length && h.every((q) => q.k && q.n), x.k); assert.equal(h.map((q) => q.une + q.s).join(''), x.de, x.k); assert.equal(h[0].une, ''); if (x.base) assert.equal(h.length, 1); }
  assert.deepEqual(hechaDe(OPERACION.demorar.de).map((h) => [h.une, h.k]), [['', 'favorecer'], ['>', 'conservar'], ['>', 'activar']]);
});
test('condicionar va de exigir a impedir: cinco grados, y solo los cinco pares quedan en la base', () => {
  assert.deepEqual(GRADOS.map((g) => g.k), ['exigir', 'favorecer', 'entreabrir', 'restringir', 'impedir']); for (const g of GRADOS) { assert.ok(g.n && g.d); assert.equal(OPERACION[g.k].de, 'K', g.k); assert.equal(OPERACION[g.k].fam, 'con'); assert.ok(!OPERACION[g.k].base); }
  assert.equal(OPERACION.exigir.contra, 'impedir'); assert.equal(OPERACIONES.filter((x) => x.base).length, 10);
});
test('las familias se agrupan por la pregunta que responden, sin que falte ni sobre ninguna', () => { assert.deepEqual(PREGUNTAS.flatMap(([, ks]) => ks), FAM_OPE.map((f) => f.k)); for (const [t] of PREGUNTAS) assert.match(t, /^¿.*\?$/); });
test('nueve familias en el poema, y cada operación con todo lo suyo', () => {
  assert.deepEqual(FAM_OPE.map((f) => f.k), Object.keys(MATRIZ)); for (const f of FAM_OPE) assert.match(f.d, /^¿.*\?$/); assert.equal(new Set(OPERACIONES.map((x) => x.k)).size, OPERACIONES.length); assert.equal(new Set(OPERACIONES.map((x) => x.n)).size, OPERACIONES.length);
  for (const x of OPERACIONES) {
    assert.ok(x.n && x.d && x.antes && x.luego && x.antes !== x.luego, x.k); assert.ok(CLASES_OPE[x.clase], x.k); assert.ok(NOMBRES[x.p], `${x.k}: ${x.p}`); 
    if (x.contra) assert.ok(OPERACION[x.contra] && x.contra !== x.k, `${x.k}: ${x.contra}`); for (const f of x.f) assert.ok(FUNCION[f], `${x.k}: ${f}`); assert.ok(!/usted|\bviol|dispar|explot/i.test(`${x.d} ${x.luego}`), x.k);
  }
  for (const f of FAM_OPE) { assert.ok(f.gs.length >= 3 && f.gs.length <= 6, f.k); for (const g of f.gs) assert.ok(g.n && g.ks.length >= 2 && g.ks.length <= 8, `${f.k}: ${g.n}`); }
});
test('el inventario general entero tiene su lugar: del 1 al 251, sin huecos', () => {
  for (const k of Object.keys(INVENTARIO)) assert.ok(OPERACION[k], k); const hay = new Set(Object.values(INVENTARIO).flat()), faltan = Array.from({ length: 251 }, (_, i) => i + 1).filter((i) => !hay.has(i)); assert.deepEqual(faltan, []); assert.equal(Object.values(INVENTARIO).flat().length, 251);
});
test('cada función del poema tiene su operación, y las flechas, las suyas', () => {
  assert.deepEqual(Object.keys(FUNCION).filter((f) => !DE_FUNCION[f]), []); assert.equal(OPERACIONES.flatMap((x) => x.f).length, Object.keys(FUNCION).length);
  for (const [c, ks] of Object.entries(DE_FLECHA)) { assert.ok(PAREJAS[c], c); for (const k of ks) if (k) assert.ok(OPERACION[k], k); }
});
test('se encuentran por su nombre, por lo que hacen o por la teoría, con o sin acentos', () => {
  assert.equal(buscaOpe('anid')[0].k, 'anidar'); assert.equal(buscaOpe('METAMORFOSIS')[0].k, 'convertir'); assert.equal(buscaOpe('fusion')[0].k, 'fundir'); assert.ok(buscaOpe('tensión').some((x) => x.k === 'tensar')); assert.equal(buscaOpe('metamorfosear')[0].k, 'convertir'); assert.ok(buscaOpe('cataforizar').some((x) => x.k === 'senalar')); assert.deepEqual(buscaOpe('  '), []); assert.deepEqual(buscaOpe('zzz'), []);
});
test('el recuento dice cuáles se usan, dónde y qué familias faltan; la propuesta sale de las que faltan', () => {
  const usos = [{ k: 'repetir', vs: [0] }, { k: 'repetir', vs: [3] }, { k: 'sumar', vs: [1] }, { k: 'nada', vs: [1] }], r = recuento(usos); assert.equal(r.total, 3); assert.equal(r.por.get('repetir').length, 2); assert.deepEqual(r.fams.filter((q) => q.n).map((q) => [q.f.k, q.n]), [['ide', 3]]); assert.equal(r.faltan.length, 8);
  for (const a of [0, 0.3, 0.99]) { const k = proponer(usos, a); assert.notEqual(OPERACION[k].fam, 'ide'); } const todas = OPERACIONES.map((x) => ({ k: x.k, vs: [0] })); assert.ok(OPERACION[proponer(todas, 0.5)]); assert.notEqual(proponer([], 0), proponer([], 0, proponer([], 0)));
});

let n = 0;
const poema = (ts) => ts.map((x, i) => { const ws = palabras(x).map((w) => ({ ...w, id: `p${n++}` })); return { l: `L${i}`, ws, v: verso(ws), estrofa: 0 }; });
const ctx = (d, versos) => { const vs = versos.map((f) => f.v), { abiertos, en, iso } = enPlanos(d, versos, versos.map((f) => f.l)); return { doc: { ...d, iso }, abiertos, en, versos: versos.map((f) => ({ ...f, opes: operacionesVerso({ id: f.l }, f.ws, d) })), usos: d.opes.map((q) => ({ k: q.k, ws: q.u.w || versos.filter((f) => q.u.v.includes(f.l)).flatMap((f) => f.ws.map((w) => w.id)) })), rel: [], laz: [], ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) }; };

test('el carril está completo: nombre, pregunta, signos, teoría y nivel', () => {
  for (const o of [NOMBRES, DICE, SIGNOS, TEORIA, PREGUNTA, VALOR]) assert.ok(o.operaciones); assert.equal(Object.keys(VALOR.operaciones).length, OPERACIONES.length);
  assert.deepEqual(NIVELES.filter(([, , ps]) => ps.includes('operaciones')).map(([k]) => k), ['intermedio', 'avanzado', 'experto']); assert.ok(RECORRIDOS.find((r) => r.k === 'hecho').carriles.includes('operaciones'));
  assert.deepEqual(completar({ lineas: [] }).opes, []);
});
test('en un verso cuentan las suyas y las de sus partes, no las de una estrofa', () => {
  const vs = poema(['La lluvia cose la casa', 'y se va']), d = completar({ lineas: [], opes: [{ id: 1, u: { v: ['L0'] }, k: 'acumular' }, { id: 2, u: { w: [vs[0].ws[1].id] }, k: 'cortar' }, { id: 3, u: { w: [vs[0].ws[1].id] }, k: 'omitir' }, { id: 4, u: { v: ['L0', 'L1'] }, k: 'repetir' }] });
  assert.deepEqual(operacionesVerso({ id: 'L0' }, vs[0].ws, d), ['acumular', 'omitir']); assert.deepEqual(operacionesVerso({ id: 'L1' }, vs[1].ws, d), []);
  const c = ctx({ ...d, opes: d.opes.filter((q) => OPERACION[q.k]) }, vs); assert.deepEqual([...filtrar(c, 'todo', 'ope:omitir')], [vs[0].ws[1].id]); assert.equal(filtrar(c, 'todo', 'ope:repetir').size, vs[0].ws.length + vs[1].ws.length);
  const e = estados(c, ['operaciones']).operaciones; assert.ok(e[0] && !e[1]); assert.ok(firmas(c, ['operaciones'])[0].operaciones && !firmas(c, ['operaciones'])[1].operaciones); assert.ok(cambios(estados(c, ['operaciones'])));
});
test('si casi todo es de una familia, lo hace notar', () => {
  const vs = poema(['Uno dos', 'tres cuatro', 'cinco seis', 'siete ocho']), con = (ks) => notar(ctx(completar({ lineas: [], opes: ks.map((k, i) => ({ id: i, u: { v: [`L${i}`] }, k })) }), vs)).map((x) => x.id);
  assert.ok(con(['omitir', 'silenciar', 'despojar', 'apagar']).includes('unafamilia')); assert.ok(!con(['omitir', 'repetir', 'aislar', 'acumular']).includes('unafamilia')); assert.ok(!con(['omitir', 'silenciar', 'despojar']).includes('unafamilia'));
});
