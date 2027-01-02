// Partitura: el tiempo va de izquierda a derecha (una columna por sílaba) y cada capa es un carril.
// Métrica, sonido y sintaxis los calcula motor.js; las demás capas las escucha y las marca el poeta.
import { $t, LENGUA, elegirLengua, traducirPagina } from './idioma.js';
import { cargarVoces, hayVoces, detectar, pie, atona } from './ingles.js';
import { verso as versoDe, ecos, rimas, palabras, texto, reescribir, frases, historia, acentosDe } from './motor.js';
import { DONDE, CLASES, QUE_CAMBIA, repeticiones, vinculos, camino, islas, nudos, filtrar, estados, cambios, actividad, cruces, acoples, plena, densidades } from './grafo.js';
import { puntos, tramos, lectura, deAltura, plano, ZONAS } from './perfil.js';
import { IMPLICITO, CLASES_PRE, NOMBRE_PRE, conSigno, inductores, tresTextos } from './implicito.js';
import { crearBorrador } from './borrador.js';
import { deLineas, deTexto, aLineas, renglon as filaNueva, comoTexto as textoDe } from './renglones.js';
import { tomarOriginal, guardarAvance, buscar, quitarAvance, volverA, estado, igualA, diferencia, huella, podar } from './avances.js';
import { COMO_CAE, COMO_TERMINA, costumbres, paraProbar, resumen as resumirPoema } from './costumbres.js';
import { PASA, cadenas, cuentaCadenas, decirCorte, paraQue, preguntaCorte } from './cadena.js';
import { MARGEN, cuantaQueda, cuantoPide, lector as quienLee, mirar as dondeMirar } from './quien.js';
import { CREABLES, EFECTO, EFECTOS, ELEGIBLES, FUERZAS, MOVIMIENTOS, TEXTURAS, buscada, completos, deForma, decision, escribir as escribirCurva, evaluar, observar, previa as previaDe, series, situacion, texturas } from './efectos.js';
import { reparto, trazos, versoEn, ventana } from './entero.js';
import { BASE, CLASES_OPE, DE_FLECHA, DE_FUNCION, FAM_OPE, GRADOS, OPERACION, PREGUNTAS, TALLER, buscaOpe, hechaDe, operacionesVerso, proponer, recuento } from './operaciones.js';
import { FAMILIAS, FUNCION, PARES, PAR_PRINCIPALES, funcionesVerso } from './funciones.js';
import { MEDIDAS, partir, entre, versosDe, guardarUnidad, abrirUnidad, conPeso, relVivas, medidaDe } from './unidades.js';
import { planoDe, vaciar, enPlanos, conPartes, rango, tiene, ESCALAS, VERSO } from './planos.js';
import { DOBLES, adoptar, dejar as dejarDos, derecho, distancias, girar, hayBusca, heredar, lecturas as dosLecturas, mostrar } from './busca.js';
import { hacerCopia, leerCopia, sumarCopia } from './copia.js';
import { REVISAR, CONVIVIO, alGrupo, entrada, haciaRevisar, reconocer, haciaConvivio, notasDeVuelta } from './puente.js';
import { ACTOS, formas, indirecto, pausas } from './enunciado.js';
import { comparar, firmas, matriz } from './comparar.js';
import { notar, RECORRIDOS, avanceDe } from './notar.js';
import { BUSCAR, PENSAR } from './probar.js';
import { alinear, palabrasDif, retrato, cambio } from './antes.js';
import { ponerNota, ubicar } from './notas.js';
import { crearRemiendo, renglonesDe } from './remendar.js';
import { PRIMARIAS, EMOCIONES, partesEmo, primaria, compuesta, opuesta, distanciaEmo, nombreEmo, conOtra, alternarEmo } from './emociones.js';
import { GRAMATICA, DE_ENTRADA, valorDe, ofrece, claseProbable, sugiere } from './gramatica.js';
import { hilo, orquestacion, sinCruce, OPERACIONES, formas as formasDe, gemelas, esperas, fluidez, HEBRAS, refuerzo, recorrido } from './trama.js';
import { posiciones, nexo, tonemas, final, extensiones, curvaTension } from './forma.js';
import { MODOS, PASOS, POLOS, ESCALONES, paso as pasoDe, celdas, lugarDe, decir, gradoPuesto, ponerGrado, sinGrado, escalera, lugarEn, peldaño, subirA, ORDEN } from './escala.js';
import { colocar, correr as correrEn, traerJunto, encuentro } from './mesa.js';
import { SIGNOS, TEORIA, VALOR, NEXOS } from './glosas.js';
import { MODO, preguntaDe } from './modos.js';
import { HOJA, hojaDeVuelta } from './hojas.js';
import { FIGURAS, SOLOS, PAREJOS, pasosDe, contraria, espejo, deTantos, nombrar, vuelta, lugares, muestraDe, contorno, margen } from './figuras.js';
import { ZONAS as ZONA, NIVELES, nivelDe, ESTRUCTURA, TENSION, INTENCIONES, ROLES, LECTOR, PERFIL, EJES, GRUPOS, nombreCapa, FASES, NOMBRES, DICE, TODAS, INICIO, TIPOS, PAREJAS, LO_ESPERADO, SABER, HACE_ESPERAR, abiertas, comoLlega, claseComo, rolesDe, alternarRol, CLASES_PER, POR_PALABRA, RITMOS, VOCES, FAM_REL, REL_PRINCIPALES, completar, renglones } from './capas.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Un verso en el idioma de su poema. El diccionario del inglés se trae la primera vez que hace falta y después se vuelve a dibujar. */
function verso(ws, d) { if (d.lengua === 'en' && !hayVoces()) cargarVoces().then(() => { if (M) dibujar(); }); return versoDe(ws, d); }
const idiomaDe = (d) => { d.lengua = d.lenguaF || detectar(comoTexto(d)) || LENGUA; return d; };
const copia = (x) => JSON.parse(JSON.stringify(x));
const id = () => Math.random().toString(36).slice(2, 9);

const COLORES = ['#4a7fc1', '#e08a3c', '#6fae6a', '#8c6bb8', '#d9718f', '#c8443a', '#7d7d7d'];
const FON = { ll: 'll / y', rr: 'rr', r: 'r', j: 'j', ch: 'ch' };

// ---------- documento ----------

/** Un verso guarda sus variantes; la primera es siempre el original. */
const linea = (t, sang = 0) => ({ id: id(), va: [palabras(t)], act: 0, ...(sang ? { sang } : {}) });
/** Texto pegado → versos y blancos; los espacios del comienzo son sangría. reusar(t) puede devolver un verso que ya estaba. */
function lineasDe(tx, reusar = () => null) {
  const ts = tx.replace(/\r/g, '').replace(/\t/g, '    ').split('\n').map((t) => (palabras(t).length ? t.trimEnd() : t.trim() ? null : '')).filter((t) => t != null);
  while (ts.length && !ts[0]) ts.shift(); while (ts.length && !ts.at(-1)) ts.pop();
  return ts.filter((t, i) => t || ts[i - 1]).map((t) => { if (!t) return { id: id(), corte: true }; const n = t.search(/\S/), l = reusar(t.trim()) || linea(t); if (n) l.sang = n; else delete l.sang; return l; });
}
const comoTexto = (d) => d.lineas.map((l) => (l.corte ? '' : ' '.repeat(l.sang || 0) + texto(l.va[l.act]))).join('\n');
const vivosDe = (d) => d.lineas.filter((l) => !l.corte);
/** El mismo poema de muestra en los dos idiomas: cada marca se escribe una vez, sobre la palabra en español, y EN dice cuál le toca en inglés. */
const EN = { y: 'and', lluvia: 'rain', cose: 'sewing', casa: 'house', noche: 'night', puntada: 'stitch', hacer: 'making', ruido: 'sound', madre: 'mother', dobla: 'folding', ropa: 'clothes', frío: 'cold', guarda: 'putting', invierno: 'winter', cajón: 'drawer', Nadie: 'Nobody', pregunta: 'asks', silla: 'chair', sola: 'empty', hilo: 'thread', sigue: 'keeps', aguja: 'needle', se: 'grows', cansa: 'tired', Cuando: 'When', amanece: 'morning', tela: 'cloth', patio: 'yard', tiene: 'taken', color: 'color', pedido: 'asked', Mi: 'My', habíamos: 'we' };
function muestra(len = LENGUA) {
  const ingles = len === 'en', d = {
    titulo: $t('La costurera'), muestra: len, lengua: len, metro: ingles ? 10 : 11, union: {}, tonica: {}, iso: {}, busco: {}, oigo: {},
    isos: [
      { id: 'costura', nombre: $t('costura'), color: COLORES[0], valor: 1, g: 8 },
      { id: 'casa', nombre: $t('casa'), color: COLORES[1], valor: 1, g: 5 },
      { id: 'frio', nombre: $t('intemperie'), color: COLORES[3], valor: -1, g: 8 },
    ],
    lineas: [],
  };
  const T = ingles ? ['The rain is sewing the house to the night,', 'stitch after stitch, without making a sound.', 'My mother is folding the clothes of the cold', 'and putting the winter away in a drawer.', '',
    'Nobody asks about the empty chair.', 'The thread keeps going, the needle grows tired.', 'When morning arrives, the cloth of the yard', 'has taken a color we never asked for.'] : ['La lluvia cose la casa a la noche,', 'puntada a puntada, sin hacer ruido.', 'Mi madre dobla la ropa del frío', 'y guarda el invierno en un cajón.', '',
    'Nadie pregunta por la silla sola.', 'El hilo sigue, la aguja se cansa.', 'Cuando amanece, la tela del patio', 'tiene un color que no habíamos pedido.'];
  d.lineas = T.map((t) => (t ? linea(t) : { id: id(), corte: true }));
  const en = (t) => (ingles ? EN[t] || t : t);
  const campo = { costura: 'cose puntada hilo aguja tela', casa: 'casa ropa cajón silla patio', frio: 'lluvia noche frío invierno sola' };
  const curva = [35, 30, 45, 60, 55, 50, 70, 88], oido = [52, 38, 42, 40, 58, 50, 55, 62];
  d.lineas.filter((l) => !l.corte).forEach((l, n) => {
    const ws = l.va[0];
    ws.forEach((w) => { for (const k in campo) if (campo[k].split(' ').some((t) => en(t) === w.t)) d.iso[w.id] = [k]; });
    d.busco[ws[0].id] = curva[n]; d.oigo[ws[0].id] = oido[n];
    if (n === 7) { d.busco[ws.at(-1).id] = 30; d.oigo[ws.at(-1).id] = 60; }
  });
  completar(d);
  const ws = vivosDe(d).flatMap((l) => l.va[0]), w = (t) => ws.find((x) => x.t === en(t)).id;
  const poner = (k, o) => { for (const v in o) for (const t of o[v].split(' ')) d[k][w(t)] = v; };
  poner('val', { '+': 'cose dobla amanece color', '-': 'frío invierno sola cansa', 0: 'silla' });
  poner('den', { c: 'lluvia ropa cajón silla aguja patio', s: 'hilo tela', a: 'noche invierno color' });
  poner('sor', { i: 'cose color', a: 'aguja amanece silla', e: 'noche sola ruido' });
  poner('des', { n: 'ropa cajón patio', d: 'invierno cansa', s: 'cose' }); poner('ind', { p: 'ropa', v: 'Nadie', a: 'hilo', e: 'color' });
  poner('nec', { n: 'cose silla color', f: 'hilo dobla', p: 'Cuando hacer' });
  poner('fori', { ad: 'Nadie silla Cuando', at: 'hilo se' });
  d.lazos = [['Nadie', 'silla', 'c'], ['Cuando', 'color', 'd'], ['hilo', 'puntada'], ['se', 'aguja']].map(([a, b, esp]) => ({ id: id(), c: 'fori', a: w(a), b: w(b), ...(esp ? { esp } : {}) }));
  for (const [i, j, c, como] of [[0, 6, 'sie', 'nota'], [4, 7, 'pos', 'desvia'], [2, 3, 'pro', 'parte'], [0, 1, 'pre', 2], [0, 5, 'pre', 5], [0, 7, 'pre', 8], [4, 5, 'res', 'esquiva'], [3, 7, 'dis', 'parte'], [1, 6, 'vac', 'llena'], [4, 7, 'rev', 'parte']]) { const v = vivosDe(d), t = (l) => l.va[l.act].findLast((q) => q.t.length > 3)?.id; if (v[i] && v[j]) d.lazos.push({ id: id(), c, ...(c === 'pre' ? { g: como } : { como }), a: t(v[i]), b: t(v[j]), ua: { v: [v[i].id] }, ub: { v: [v[j].id] } }); } d.lazos.find((q) => q.c === 'fori' && q.a === w('hilo')).como = 'cambia';
  { const [a, b] = [5, 7].map((n) => vivosDe(d)[n]); d.lazos.push({ id: id(), c: 'fun', tipo: 'acumula', a: w('hilo'), b: w('color'), ua: { v: [a.id] }, ub: { v: [b.id] } }); }
  poner('pla', { p: 'cose silla color', m: 'madre aguja', f: 'lluvia noche patio' });
  poner('sub', { d: 'ropa', s: 'cansa sola', c: 'silla' });
  poner('fig', { f: 'cose', l: 'ropa cajón', d: 'hilo tela' });
  for (const [k, o] of Object.entries({ val: { cose: 8, dobla: 3, amanece: 6, color: 9, frío: 7, invierno: 5, sola: 8, cansa: 4 }, rec: { cose: 8, invierno: 9, cansa: 3 }, fori: { Cuando: 8, silla: 6 }, des: { cose: 9 }, esc: { noche: 9, invierno: 8, aguja: 9 }, pla: { silla: 10 }, nec: { silla: 10 } })) for (const t in o) ponerGrado(d, k, w(t), o[t]);
  Object.entries({ lluvia: 5, cose: 8, noche: 4, ruido: 3, madre: 9, dobla: 6, frío: 7, invierno: 6, Nadie: 5, pregunta: 3, silla: 10, sola: 6, hilo: 5, aguja: 4, cansa: 7, amanece: 6, tela: 4, color: 9 }).forEach(([t, n]) => { d.imp[w(t)] = n; });
  Object.entries({ cose: 66, noche: 30, frío: 58, Nadie: 40, pregunta: 80, silla: 18, sola: 45, cansa: 72, color: 84 }).forEach(([t, n]) => { d.oigo[w(t)] = n; });
  d.inf = [
    ['lluvia', 'alu', 'Penélope: tejer mientras se espera a alguien que no vuelve'], ['cose', 'imp', 'algo estaba roto'], ['madre', 'pre', 'hay una hija o un hijo que mira'], ['invierno', 'imp', 'guarda también lo que no quiere sentir'],
    ['silla', 'pre', 'alguien se sentaba ahí'], ['Nadie', 'imp', 'todos lo notan y ninguno lo dice'], ['sigue', 'pre', 'venía de antes'], ['cansa', 'imp', 'se cansa la madre, no la aguja'], ['Cuando', 'pre', 'cosió toda la noche'], ['pedido', 'imp', 'habíamos pedido otra cosa'],
  ].map(([t, tipo, x]) => ({ id: id(), w: w(t), tipo, t: $t(x) }));
  poner('sen', { vista: 'color', oido: 'ruido', tacto: 'frío', mov: 'dobla' });
  for (const [t, k, g] of [['noche', 'mie', 2], ['madre', 'ale_con', 8], ['frío', 'tri', 5], ['silla', 'tri', 8], ['cansa', 'tri', 2], ['amanece', 'ale', 2], ['color', 'ale_sor', 8]]) { d.emo[w(t)] = k; ponerGrado(d, 'emo', w(t), g); }
  for (const [t, k, g] of [['silla', 'r', 0], ['invierno', 'r', 8], ['hilo', 'm', 0], ['cansa', 'm', 5]]) { d.ine[w(t)] = k; ponerGrado(d, 'ine', w(t), g); }
  d.rel = [['lluvia', 'hilo', 'semejanza'], ['frío', 'dobla', 'causa'], ['madre', 'silla', 'oposicion'], ['invierno', 'cajón', 'oposicion'], ['tela', 'patio', 'parte'], ['sigue', 'cansa', 'causa'], ['amanece', 'color', 'causa']].map(([a, b, tipo]) => ({ id: id(), a: w(a), b: w(b), tipo }));
  const H = [[2, 'par'], [2, 'lento'], [1, 'par'], [1, 'rapido'], [3, 'detenido'], [3, 'lento'], [4, 'rapido'], [4, 'detenido']], Z = 'el el el el imp el el nos'.split(' ');
  const I = 'mostrar mostrar situacion situacion problema problema solucion postulado'.split(' ');
  const L = { 0: ['curiosidad', '¿Cómo cose la lluvia?'], 3: ['reconocimiento', 'No se guarda el invierno: se guarda una pena'], 4: ['inquietud', '¿Quién se sentaba ahí?'], 6: ['alivio', 'Pasó la noche'], 7: ['conmocion', 'Llegó algo, y no era lo que esperaban'] };
  const TR = { 1: ['lluvia', 'madre'], 2: ['frío', 'invierno'], 3: ['guardar', 'faltar'], 5: ['cansancio', 'amanecer'], 6: ['tela', 'color'] };
  d.mod[w('pedido')] = 'quiere';
  poner('din', { din: 'cose dobla guarda amanece', est: 'sola silla tiene' });
  poner('esc', { M: 'noche invierno', m: 'aguja hilo cajón' }); poner('amb', { ext: 'lluvia patio frío', int: 'casa cajón silla' }); poner('rec', { met: 'cose invierno', per: 'cansa' });
  const FU = 'abre acumula avanza culmina contrasta acumula gira cierra'.split(' '), TE = 'igual igual sube sube sube igual baja igual'.split(' ');
  d.micro = [
    { id: id(), nombre: $t('abrigar la casa'), roles: { [w('madre')]: ['destinador', 'sujeto'], [w('casa')]: ['destinatario'], [w('ropa')]: ['objeto'], [w('hilo')]: ['ayudante'], [w('frío')]: ['oponente'] } },
    { id: id(), nombre: $t('lo que llega'), roles: { [w('lluvia')]: ['destinador'], [w('color')]: ['objeto'], [w('patio')]: ['destinatario'] } },
  ];
  d.pers = [['madre', $t('La madre'), 'persona', 0, 'madre guarda'], ['hablante', $t('Quien habla'), 'voz', 3, 'Mi habíamos'], ['lluvia', $t('La lluvia'), 'naturaleza', 2, 'lluvia'], ['aguja', $t('La aguja'), 'cosa', 1, 'aguja']].map(([i, nombre, tipo, c, ts]) => { for (const t of ts.split(' ')) (d.per[w(t)] ||= []).push(i); return { id: i, nombre, tipo, color: COLORES[c] }; });
  vivosDe(d).forEach((l, n) => { for (const k of ['transfigurar', 'repetir', 'concentrar', 'concentrar contener', 'omitir', 'encadenar gastar', 'convertir', 'desviar'][n].split(' ')) d.opes.push({ id: id(), u: { v: [l.id] }, k }); });
  poner('nuc', { n: 'cose dobla pregunta cansa tiene', c: 'casa ropa silla color', a: 'Cuando', d: 'noche ruido sola pedido', p: 'y' });
  const FA = 'ini ini med med med med fin fin'.split(' '), AC = 'asertivo asertivo asertivo asertivo expresivo asertivo asertivo asertivo'.split(' ');
  vivosDe(d).forEach((l, n) => { l.hist = { m: H[n][0], r: H[n][1] }; l.voz = Z[n]; l.fas = FA[n]; l.mot = I[n]; l.acto = AC[n]; l.fun = FU[n]; l.ten = TE[n]; l.gra = [{}, {}, { ten: 3 }, { ten: 5 }, { ten: 8 }, {}, { ten: 8, fun: 8 }, { fun: 9 }][n]; if (L[n]) l.lec = { e: L[n][0], t: $t(L[n][1]) }; if (TR[n]) l.tra = { de: $t(TR[n][0]), a: $t(TR[n][1]) }; });
  return d;
}

traducirPagina();
const CLAVE = 'pistas-del-poema-1';
let guardado = window.claude?.hot?.data;
if (!guardado?.doc) try { guardado = JSON.parse(localStorage.getItem(CLAVE)); } catch { guardado = null; }
let doc = completar(guardado?.doc || muestra());
/** El poema con sus palabras numeradas en lugar de sus identificadores, para saber si dos son el mismo. */
// Si en pantalla está la muestra sin tocar, sigue el idioma elegido; cualquier otro poema queda como está.
if (doc.muestra ? doc.muestra !== LENGUA : LENGUA === 'en' && doc.titulo === 'La costurera' && doc.lineas.length === 9) doc = muestra();
const ui = Object.assign({ orden: [...INICIO], capas: 20, pagina: false, silueta: false, explica: true, fig: { vs: [], tol: 'medio', n: 3, k: null }, panel: false, fijo: false, grafo: false, pf: ['signo', 'distancia', 'trama', 'causa', 'tam', 'fori'], plano: false, ejeX: 'intensidad', ejeY: 'relevancia', pfDonde: 'todo', pfQue: '', cerradas: [], abiertas: [], micro: null, cmp: { con: '', a: 0, b: 1 }, guia: null, lam: { ps: null, est: '', obs: true }, ex: { tab: 'preguntas', donde: 'extremos', que: '', inv: false, a: null, b: null, tipos: Object.keys(CLASES), marca: null }, mudas: [], escala: 'palabras', medida: 'palabra', niveles: [], tramo: null, solo: null, mesas: [], mesa: null, uniones: true, par: null, U: 44, pulso: 230, sonido: 'consonantes', rel: null, trazo: null, iso: null, sel: null, foco: null }, guardado?.ui);
if (!('guia' in (guardado?.ui || { guia: 1 }))) ui.ex.tab = 'preguntas'; // quien ya la usaba conoce las preguntas la próxima vez que abra Explorar
if (guardado?.ui && (guardado.ui.capas || 1) < 3) { // venía de una versión con menos carriles: se suman solo los que no existían
  const nuevos = guardado.ui.capas === 2 ? ['repeticion', 'sorpresa', 'necesidad'] : INICIO.filter((p) => p !== 'cruces');
  ui.orden = ['cruces', ...ui.orden, ...nuevos.filter((p) => !ui.orden.includes(p) && p !== 'perfil')];
}
ui.U = Math.max(22, Math.min(72, ui.U)); if (ui.silueta === true) ui.silueta = 'estrofa';
const antes = guardado?.ui ? guardado.ui.capas || 1 : 20;
if (antes < 4) ui.orden.unshift('perfil');
if (antes < 5) {
  ui.orden.push(...['foricidad', 'relevancia', 'relieve', 'subtexto', 'figuracion'].filter((p) => !ui.orden.includes(p)));
  ui.pf = [...new Set([...ui.pf, 'tam', 'fori'])]; ui.ex.tipos = [...new Set([...ui.ex.tipos, 'foricidad'])];
}
if (antes < 6) ui.orden.splice(ui.orden.includes('subtexto') ? ui.orden.indexOf('subtexto') + 1 : ui.orden.length, 0, 'implicito'), ui.orden.push(...['transiciones', 'intencion', 'lector', 'modalidad', 'pausas', 'dinamica', 'actantes', 'actos'].filter((p) => !ui.orden.includes(p)));
if (antes < 7) { // los carriles pasaron a tres zonas y se sumaron diez
  const nuevos = ['estructura', 'posicion', 'nexos', 'recursos', 'rima', 'cadencia', 'tension', 'extension', 'escala', 'ambito'];
  ui.orden = TODAS.filter((p) => ui.orden.includes(p) || nuevos.includes(p)); ui.cerradas = GRUPOS.map((g) => g[0]).filter((g) => !['Composición', 'Preparación y compleción', 'Musicalidad', 'Página'].includes(g));
}
if (antes === 7) { // se sumaron cuatro: solo a quien tenía el nivel completo
  const nuevos = ['hilo', 'desvio', 'indeterminacion', 'fluidez'], era = NIVELES.find(([, , ps]) => { const q = ps.filter((p) => !nuevos.includes(p)); return q.length === ui.orden.length && q.every((p) => ui.orden.includes(p)); });
  if (era) ui.orden = era[2].slice();
}
if (antes < 9) { // la gramática, a quien tenía todos los carriles
  if (TODAS.every((p) => ui.orden.includes(p) || GRAMATICA[p])) ui.orden = [...TODAS]; if (ui.cerradas.includes('Construcción') && !ui.cerradas.includes('Gramática')) ui.cerradas.push('Gramática');
}
if (antes < 11) { // las parejas: a quien ya trabajaba con flechas, junto a Relaciones
  const arcos = ['foricidad', 'respuesta', 'resolucion', 'vacio', 'revelacion', 'tension'];
  if (ui.orden.includes('relaciones')) { ui.orden = ui.orden.filter((p) => !arcos.includes(p)); ui.orden.splice(ui.orden.indexOf('relaciones') + 1, 0, ...arcos); }
  ui.ex.tipos = [...new Set([...ui.ex.tipos, 'respuesta', 'resolucion', 'vacio', 'revelacion'])];
}
if (antes < 12 && ui.orden.includes('valencia') && !ui.orden.includes('emocion') && nivelDe(ui.orden) !== 'inicial') ui.orden.splice(ui.orden.indexOf('valencia') + 1, 0, 'emocion');
if (antes < 13 && !ui.orden.includes('presenta')) { // junto a su vecina, si está a la vista
  if (ui.orden.includes('foricidad')) ui.orden.splice(ui.orden.indexOf('foricidad') + 1, 0, 'presenta');
  ui.ex.tipos = [...new Set([...ui.ex.tipos, 'presenta'])];
}
if (antes < 14) { // cada una junto a su vecina, si está a la vista
  for (const [p, v] of [['siembra', 'foricidad'], ['posible', 'resolucion']]) if (!ui.orden.includes(p) && ui.orden.includes(v)) ui.orden.splice(ui.orden.indexOf(v) + 1, 0, p);
  ui.ex.tipos = [...new Set([...ui.ex.tipos, 'siembra', 'posible'])];
}
if (antes < 15) {
  if (!ui.orden.includes('problema') && ui.orden.includes('resolucion')) ui.orden.splice(ui.orden.indexOf('resolucion') + 1, 0, 'problema');
  ui.ex.tipos = [...new Set([...ui.ex.tipos, 'problema'])];
}
if (antes < 16 && !ui.orden.includes('inercia') && ui.orden.includes('actantes')) ui.orden.splice(ui.orden.indexOf('actantes') + 1, 0, 'inercia');
if (antes < 17 && !ui.orden.includes('personajes')) { // arriba de Actantes o, si no está a la vista, a quien tenía el nivel completo
  if (ui.orden.includes('actantes')) ui.orden.splice(ui.orden.indexOf('actantes'), 0, 'personajes');
  else if (nivelDe([...ui.orden, 'personajes'])) { const sig = TODAS.slice(TODAS.indexOf('personajes')).find((p) => ui.orden.includes(p)); ui.orden.splice(sig ? ui.orden.indexOf(sig) : ui.orden.length, 0, 'personajes'); }
}
if (antes < 18) ui.panel = false; // la ventanita de la palabra ya dice lo suyo: el panel se abre cuando se lo pide
if (antes < 20) { // carriles nuevos: solo a quien tenía completo el nivel, cada uno al lado de su vecino
  const nuevos = ['operaciones', ...(antes < 19 ? ['fases', 'nucleo', 'cuanto'] : [])], era = NIVELES.find(([, , ps]) => { const q = ps.filter((p) => !nuevos.includes(p)), hoy = ui.orden.filter((p) => !nuevos.includes(p)); return q.length < ps.length && q.length === hoy.length && q.every((p) => hoy.includes(p)); });
  for (const p of nuevos) if (era?.[2].includes(p) && !ui.orden.includes(p)) { const ant = TODAS.slice(0, TODAS.indexOf(p)).findLast((q) => ui.orden.includes(q)); ui.orden.splice(ui.orden.indexOf(ant) + 1, 0, p); }
}
ui.capas = 20; ui.marca = ui.trazo = ui.dist = null; // el lápiz siempre empieza suelto
let sacando = null; // poema cuyo Quitar espera una segunda pulsación
if (!lineaDe(ui.sel?.l)) ui.sel = { l: vivos()[0]?.id, w: vivos()[0]?.va[0][2]?.id };
let atras = [], adelante = [];

// Lo que se puede deshacer sigue estando si la página se recarga: en iPad, el navegador la recarga solo cuando necesita memoria.
const DESHECHOS = 'partitura-deshacer-1';
function dejarPasos() { if (prestado) return; try { const corta = (l, n) => { const q = []; for (const x of l.slice(-40).reverse()) { if ((n -= x.length) < 0) break; q.unshift(x); } return q; }; sessionStorage.setItem(DESHECHOS, JSON.stringify({ de: serie(doc), atras: corta(atras, 9e5), adelante: corta(adelante, 3e5) })); } catch { try { sessionStorage.removeItem(DESHECHOS); } catch { /* sin almacenamiento */ } } }
function tomarPasos() { try { const p = JSON.parse(sessionStorage.getItem(DESHECHOS)); if (p && p.de === serie(doc) && [p.atras, p.adelante].every((l) => Array.isArray(l) && l.every((x) => typeof x === 'string'))) { atras = p.atras; adelante = p.adelante; } } catch { /* se empieza sin pasos */ } }
window.addEventListener('pagehide', () => dejarPasos()); document.addEventListener('visibilitychange', () => { if (document.hidden) dejarPasos(); });

// ---------- guardar sin perder nada ----------
// Todo se escribe por acá. Si el navegador no deja, lo dice en la pantalla. Con Partitura abierta en dos pestañas, cada una se entera de
// lo que guardó la otra por un turno: un número que cambia con cada cambio. Antes de tocar los poemas guardados, se vuelven a leer.
const TURNO = 'partitura-turno-1', fallan = new Set(), traerDe = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, verTurno = () => { try { return localStorage.getItem(TURNO); } catch { return null; } };
let turno = verTurno(), porTraer = false, seguro = false;
const serie = (d) => derecho(d, (x) => JSON.stringify(x));
let escrito = guardado?.doc ? serie(doc) : ''; // el poema como quedó guardado la última vez
tomarPasos();
function escribir(k, v) {
  let lleno = false, ok = true; try { localStorage.setItem(k, v); } catch (e) { ok = false; lleno = /quota/i.test(e?.name || '') || e?.code === 22; }
  if (ok) { if (fallan.delete(k) && !fallan.size) cerrarFranja('falla'); } else { const era = fallan.size; fallan.add(k); if (!era) abrirFranja('falla', lleno ? $t('No queda lugar en este navegador: lo que cambies ahora no se está guardando. Sacá una copia y después quitá de Mis poemas lo que ya no uses.') : $t('Este navegador no está guardando lo que hacés. Sacá una copia antes de cerrar la página.')); }
  return ok;
}
function pasarTurno() { turno = id(); try { localStorage.setItem(TURNO, turno); } catch { /* ya se avisó */ } }
/** Si otra pestaña guardó algo, los poemas, los avances y las lecturas se vuelven a leer. Lo que acá no se pudo guardar no se pisa. */
function releer() {
  const t = verTurno(); if (t === turno) return; turno = t; porTraer = true;
  if (!fallan.has(CUADERNO)) cuaderno = traerDe(CUADERNO) || []; if (!fallan.has(AVANCES)) avances = traerDe(AVANCES) || {}; if (!fallan.has(LECTURAS)) lecturas = traerDe(LECTURAS) || {};
}
// Mientras el recorrido muestra los carriles sobre el poema de ejemplo, no se guarda nada: lo de quien escribe queda como estaba.
let prestado = null;
function guardar() {
  if (prestado) return;
  const d = serie(doc), nuevo = d !== escrito; releer();
  if (porTraer) { // la otra pestaña cambió algo que acá todavía no se ve
    const g = traerDe(CLAVE)?.doc, otro = g && serie(completar(g)) !== escrito;
    if (otro && !nuevo) return; // acá no hay nada propio que guardar: vale lo de la otra
    porTraer = false; if (otro) cuidar(g);
  }
  if (escribir(CLAVE, `{"doc":${d},"ui":${JSON.stringify({ ...ui, marca: null, trazo: null })}}`) && nuevo) { escrito = d; pasarTurno(); if (!seguro && !doc.muestra && !/Firefox/.test(navigator.userAgent)) { seguro = true; navigator.storage?.persist?.().catch(() => {}); } } // se le pide al navegador que no lo borre por su cuenta
}
/** Cambió en las dos pestañas a la vez: lo de la otra queda en Mis poemas, aparte. */
function cuidar(g) {
  if (g.muestra) return; const x = g; if (x.pid === doc.pid) { delete x.cid; delete x.av; x.pid = id(); x.titulo = $t`${nombreDe(x)} (de la otra pestaña)`; }
  if (anotar(x)) avisar($t('Había cambios en otra pestaña: quedaron en Mis poemas, aparte.'), true);
}
/** Trae a la pantalla lo que se hizo en la otra pestaña. Con algo abierto o a medio escribir, espera. */
let espera = 0;
function alDia() {
  releer(); clearTimeout(espera); if (!porTraer || fallan.has(CLAVE)) return; const g = traerDe(CLAVE)?.doc;
  if (guiando || prestado || document.querySelector('dialog[open]') || !$('lectura').hidden || document.activeElement?.matches?.('input, textarea') || gesto || lleva || valor) { espera = setTimeout(alDia, 700); return; }
  porTraer = false; if (!$('lista').hidden) verPoemas(); if (!g || serie(completar(g)) === escrito) return;
  const mismo = g.pid && g.pid === doc.pid; cerrarFicha(); cerrarAvances(); doc = g; escrito = serie(doc); atras = []; adelante = []; cambiar.ult = null;
  if (!mismo || !lineaDe(ui.sel?.l)) { ui.tramo = null; ui.cmp = { con: '', a: 0, b: 1 }; elegir(vivos()[0].id); } if (!mismo) { ui.grafo = false; $('mesa').scrollTo(0, 0); }
  dibujar(); if (!document.hidden) avisar($t('Al día con lo que hiciste en la otra pestaña.'));
}
window.addEventListener('storage', (e) => { if (e.key === TURNO) alDia(); }); window.addEventListener('pageshow', () => alDia()); window.addEventListener('focus', () => alDia()); document.addEventListener('visibilitychange', () => { if (!document.hidden) alDia(); });
/** Un aviso que espera respuesta, al pie. k: por qué está; uno solo a la vez, y el de que no se guarda va primero. */
let franja = '';
function abrirFranja(k, t) {
  if (franja === 'falla' && k !== 'falla') return; franja = k;
  $('franja').innerHTML = `<p>${esc(t)}</p><div class="grupo"><button type="button" data-f="copia" class="fuerte">${$t('Sacar una copia')}</button><button type="button" data-f="luego">${k === 'falla' ? $t('Cerrar') : $t('Ahora no')}</button></div>`; $('franja').hidden = false;
}
function cerrarFranja(k) { if (k && franja !== k) return; franja = ''; $('franja').hidden = true; }
window.claude?.hot?.snapshot?.(() => prestado || { doc, ui });

// ---------- grado ----------
// Una marca es cualidad y grado. La dirección dice de quién es: 'val' (la palabra elegida), 'l.ten' (el verso), 'rel', 'iso', 'rol.sujeto'.

const enEscala = (g) => decir(g, ui.escala);
const sobre = (g) => ({ palabras: PASOS[pasoDe(g)], tres: $t`${pasoDe(g)} de 3`, diez: $t`${Math.round(g)} de 10` })[ui.escala];
const relDe = (i) => doc.rel.find((x) => x.id === i) || doc.lazos.find((x) => x.id === i), relViva = (i) => M.rel.find((x) => x.id === i) || M.laz.find((x) => x.id === i);
/** El carril donde vive una flecha: las de sentido, las de composición y las que anticipan o retoman. */
const FLECHAS = { rel: 'relaciones', fun: 'estructura', fori: 'foricidad', sie: 'siembra', pos: 'posible', pro: 'problema', pre: 'presenta', res: 'respuesta', dis: 'resolucion', vac: 'vacio', rev: 'revelacion' }, UNEN = new Set(['relaciones', 'siembra', 'posible', 'problema', 'presenta', 'respuesta', 'resolucion', 'vacio', 'revelacion']), clasePar = (p) => Object.keys(FLECHAS).find((k) => FLECHAS[k] === p), carrilDe = (r) => FLECHAS[r.c || 'rel'], conFlechas = Object.values(FLECHAS);
const relElegida = () => relDe(ui.rel), isoElegida = () => doc.isos.find((x) => x.id === ui.iso) || doc.isos[0], microElegido = () => doc.micro.find((x) => x.id === ui.micro) || doc.micro[0];
/** Dónde vive el grado de lo que no es una palabra: [objeto, clave]. */
const casaDe = (k, crear) => (k.startsWith('l.') ? [(parte(crear).gra ||= {}), k.slice(2)] : k === 'rel' ? [relElegida(), 'g'] : k === 'fun' ? casaFun(unidadFun()) : k === 'iso' ? [isoElegida(), 'g'] : k.startsWith('rol.') ? [casaRol(crear), k.slice(4)] : null);
const casaRol = (crear) => { const m = microElegido(), q = llave(ui.sel.w, 'rol'); return crear ? ((m.gra ||= {})[q] ||= {}) : m.gra?.[q] || {}; };
const leerGrado = (k) => { const c = casaDe(k); if (k === 'l.ten' && parte().ten === 'igual') return 0; return c ? c[0][c[1]] ?? null : gradoPuesto(doc, k, llave(ui.sel.w, k)); };
function escribirGrado(k, g) {
  const c = casaDe(k, true), w = ui.sel.w, igual = leerGrado(k) === g;
  if (k === 'l.ten' && g === 0) { delete c[0].ten; parte(true).ten = 'igual'; return; } // sostener es tensión neutra
  if (c) { if (igual && k !== 'iso') delete c[0][c[1]]; else c[0][c[1]] = g; return; }
  for (const x of cada(w, k)) {
    if (igual && k === 'imp') delete doc.imp[x];
    else if (igual && !ESCALONES[k] && g !== 0) sinGrado(doc, k, x);
    else ponerGrado(doc, k, x, g);
  }
}
const elegirEscala = () => $t`<select class="elegirescala" aria-label="Cómo se dice el grado">${MODOS.map(([k, t]) => `<option value="${k}" ${ui.escala === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
/**
 * El mismo control para todo, siempre desde el 0: se ve la escala entera que se eligió. listo: falso si primero hay que elegir la cualidad.
 * Donde el nombre ya dice cuánto (fondo, plano medio, figura), con palabras alcanzan los nombres; con números se ven todos.
 */
function control(k, { listo = true, rot = $t('Grado'), sigue = false } = {}) {
  if (ESCALONES[k] && ui.escala === 'palabras') return `<div class="grado"><div class="fila"><span class="rot">${rot}</span>${elegirEscala()}</div></div>`;
  const g = leerGrado(k), i = g == null ? -1 : lugarDe(g, ui.escala), dice = (c) => (!c && ui.escala === 'palabras' && (POLOS[k] || k === 'l.ten') ? $t('neutro') : enEscala(c));
  return `<div class="grado">${sigue ? '' : `<div class="fila"><span class="rot">${rot}</span>${elegirEscala()}</div>`}<div class="pasos" role="group" aria-label="${rot}">${celdas(ui.escala).map((c, n) => `<button data-a="grado" data-k="${k}" data-g="${c}" aria-pressed="${n === i}" ${listo ? '' : 'disabled'}>${dice(c)}</button>`).join('')}</div>${listo ? '' : `<p class="tenue">${g === 0 ? $t('Neutro: para darle grado, elegí un lado.') : $t('Primero elegí qué es; después, cuánto.')}</p>`}</div>`;
}
/** Raya al pie de una marca: el largo es el grado. Sin grado puesto, no hay raya. */
const raya = (g) => (g == null ? '' : `<u style="--g:${g * 10}%"></u>`);
const gradoVerso = (l, k) => l.gra?.[k] ?? null;

/** Todo cambio del poema pasa por acá, para poder deshacerlo. */
function cambiar(fn, unir) {
  recordar();
  if (!unir || cambiar.ult !== unir) { atras.push(JSON.stringify(doc)); if (atras.length > 200) atras.shift(); }
  cambiar.ult = unir || null; adelante = [];
  const era = doc; fn(); vaciar(doc, CAMPOS); if (doc === era) delete doc.muestra; // una muestra tocada ya es un poema propio
  doc.pid ||= id();
  dibujar();
}
function mover(de, a) { if (!de.length) return; const va = JSON.parse(de.pop()); if (va.pid !== doc.pid && !doc.muestra) anotar(doc); a.push(JSON.stringify(doc)); doc = va; // si se vuelve a otro poema, este queda en Mis poemas
  cambiar.ult = null; if (!lineaDe(ui.sel?.l)) elegir(vivos()[0]?.id); dibujar(); }

// Los avances se guardan aparte del poema: deshacer no los toca.
const AVANCES = 'partitura-avances-1';
let avances = (() => { try { return JSON.parse(localStorage.getItem(AVANCES)) || {}; } catch { return {}; } })();
function escribirAvances() { if (escribir(AVANCES, JSON.stringify(avances))) { pasarTurno(); return true; } avisar($t('Este navegador no permitió guardar el avance.')); return false; }
/** Antes del primer cambio queda guardado el texto del comienzo. */
function recordar() { releer(); doc.pid ||= id(); if (tomarOriginal(avances, doc) && escribir(AVANCES, JSON.stringify(avances))) pasarTurno(); }
/** Un poema con avances que sale de la pantalla queda en el cuaderno, para no perder el camino hecho. */
function alCuaderno() { return !!avances[doc.pid]?.lista.length && anotar(doc); }

function vivos() { return vivosDe(doc); }
function lineaDe(x) { return doc.lineas.find((l) => l.id === x && !l.corte); }
const palabrasDe = (l) => l.va[l.act];
/** Con un toque entre los versos no queda nada elegido a la vista; el lugar se recuerda y vuelve al tocar una palabra. */
let suelta = '';
const claveSel = () => `${ui.sel?.l}/${ui.sel?.w}`, nadaElegido = () => suelta === claveSel(), elegido = () => (nadaElegido() ? {} : ui.sel);
/** Deja de mirar un carril o Explorar. El panel se va con él, salvo que se lo haya abierto con su botón. */
function soltarFoco() { ui.foco = null; if (ui.explica && !ui.fijo) ui.panel = false; }
function soltarSeleccion() { if (nadaElegido()) return; cerrarFicha(); suelta = claveSel(); ui.tramo = varias = null; if (!['explorar', 'comparar', 'perfil', 'union'].includes(ui.foco)) soltarFoco(); dibujar(); }
function elegir(l, w) { suelta = ''; varias = null; const u = w && M?.uni?.find((g) => g.length > 1 && g.includes(w)); if (u) { const pl = conPeso(u, M.c.versos, doc.lengua); if (!pl.includes(w)) { w = pl[0]; l = versoCon(w)?.id || l; } } // en un grupo, la palabra que lo representa tiene peso propio
  ui.sel = { l, w: w || palabrasDe(lineaDe(l) || vivos()[0])?.[0]?.id }; if (ui.tramo && !ui.tramo.includes(ui.sel.w)) ui.tramo = null; cambiar.ult = null; }

// ---------- la unidad que se mira ----------
// La columna mide lo que diga ui.medida (palabra, sintagma, cláusula, oración, verso, estrofa, poema) o el tramo que se estire a mano (ui.tramo).

const idsV = () => M.versos.map((f) => f.l.id);
/** Las palabras de la unidad donde está w. */
const unidadDe = (w) => M.uni.find((g) => g.includes(w)) || [w];
/** Los parámetros que se marcan por unidad. Las flechas de Anticipa y retoma y las dos curvas de intensidad van palabra por palabra. */
const porUnidad = (campo) => !['fori', 'busco', 'oigo'].includes(campo);
// Cada escala es un plano aparte: una palabra puede ser figura dentro de un verso que es fondo. Lo que se marca en una no toca a las otras.
const CAMPOS = ['imp', 'iso', 'per', ...Object.values(POR_PALABRA).map((q) => q.campo)];
/** La escala de una unidad: la de la columna o, si se estiró a mano, la que coincida con ella. */
const escalaU = (ws) => (ui.tramo && ws.join() === ui.tramo.join() ? medidaDe(ws, M.c.versos, doc.lengua) || 'tramo' : ui.medida);
/** La unidad entera: un tramo puede haber cortado a su vecina, que sigue siendo la misma. */
const entera = (ws, m) => (['palabra', 'tramo'].includes(m) ? ws : ((M.partes ||= {})[m] ||= partir(M.c.versos, m, doc.lengua)).find((g) => g.includes(ws[0])) || ws);
/** Con qué nombre se guarda lo que se marca en esas palabras, en esa escala: el de la palabra o el de su plano. Vacío si todavía no hay plano. */
function planoEn(ws, m, crear) {
  if (m === 'palabra') return ws[0];
  const g = entera(ws, m), c = `${m}/${extremos(g)}`, ya = (M.planos ||= {})[c]; if (ya || (ya === '' && !crear)) return ya;
  return (M.planos[c] = planoDe(doc, m, g, M.c.versos, idsV(), crear)?.id || '');
}
const llave = (w, campo, crear) => { if (!porUnidad(campo)) return w; const u = unidadDe(w); return planoEn(u, escalaU(u), crear); };
/** Dónde se escribe una marca puesta en w. */
const cada = (w, campo) => [llave(w, campo, true)];
/** Lo que se dice de una parte entera, nunca de una palabra suelta: tensión, acto, intención, lector, voz. En el verso vive en él; en las demás escalas, en su plano. */
const PROPIA = { tension: 'ten', actos: 'acto', intencion: 'mot', lector: 'lec', enunciacion: 'voz', fases: 'fas' };
const escalaP = (ws) => { const m = escalaU(ws); return m === 'palabra' ? 'verso' : m; };
const objetoDe = (ws, m, crear) => { if (m === 'verso') return versoCon(ws[0]) || {}; const i = planoEn(ws, m, crear); return doc.planos.find((q) => q.id === i) || {}; }; // primero se crea, después se busca
const unidadP = () => { const u = unidadDe(ui.sel.w), m = escalaP(u); return m === 'verso' ? palabrasDe(versoCon(u[0]) || lineaDe(ui.sel.l)).map((w) => w.id) : u; };
const parte = (crear) => { const u = unidadDe(ui.sel.w), m = escalaP(u); return m === 'verso' && !versoCon(u[0]) ? lineaDe(ui.sel.l) : objetoDe(u, m, crear); };
/** Lleva la columna a otra escala, con la unidad donde está w. ws: si es un tramo hecho a mano. */
function aEscala(m, w, ws) { if (m === 'tramo') return elegirU(ws); ui.medida = m; ui.tramo = null; M.uni = partir(M.c.versos, m, doc.lengua); elegir(versoCon(w).id, w); }
const cajaDe = (ws) => { const b = ws.map((w) => M.caja.get(w)).filter(Boolean); return b.length ? [Math.min(...b.map((q) => q[0])), Math.max(...b.map((q) => q[1]))] : null; };
const extremos = (ws) => `${ws[0]},${ws.at(-1)}`, deExtremos = (u) => entre(M.c.versos, ...u.split(','));
// Varias partes elegidas a la vez en la fila de las palabras: cada una es un origen, y de cada una sale su flecha.
let varias = null, enFila = '';
/** Todas las palabras de esas partes, en orden, y las partes a mano. */
const reunir = (ps) => { const van = new Set(ps.flat()), ks = [...M.caja.keys()], u = ks.filter((w) => van.has(w)); if (ps.length > 1) u.partes = [...ps].sort((a, b) => ks.indexOf(a[0]) - ks.indexOf(b[0])); return u; };
const origenesDe = (ws) => ws.partes || [ws], decirPartes = (ws) => yLista(origenesDe(ws).map(decirU)), mismas = (a, b) => a.length === b.length && extremos(a) === extremos(b);
/** La flecha no puede llegar a una parte de la que sale. */
const saleDe = (de, ws) => origenesDe(de).some((q) => mismas(q, ws));
const origenes = () => (varias?.length > 1 && varias.flat().every((w) => M.caja.has(w)) ? reunir(varias) : null);
/** Una parte puede estar hecha de palabras salteadas: acá, cada grupo de palabras seguidas. */
function corridas(ws) { if (ws.length < 2) return [ws]; const ks = [...M.caja.keys()], o = []; let ant = -9; for (const w of ws) { const i = ks.indexOf(w); if (i === ant + 1) o.at(-1).push(w); else o.push([w]); ant = i; } return o; }
/** Cómo se llama una unidad: «palabra», «unas cuantas», verso 3, estrofa 2. */
function decirU(ws) {
  if (!ws.length) return ''; const en = ws.length > 1 && versosDe(ws, M.c.versos);
  if (en) {
    const e = estrofasI(), k = e.findIndex((q) => q.join() === en.join()); if (k >= 0 && en.length > 1) return e.length > 1 ? $t`estrofa ${k + 1}` : $t('todo el poema');
    return en.length > 1 ? $t`versos ${en[0] + 1} a ${en.at(-1) + 1}` : $t`verso ${en[0] + 1}`;
  }
  const rs = corridas(ws); if (rs.length > 1) return yLista(rs.map((r) => $t`«${r.map(palabraDe).join(' ')}»`));
  const t = ws.map(palabraDe); return $t`«${t.length > 7 ? `${t.slice(0, 4).join(' ')} … ${t.slice(-2).join(' ')}` : t.join(' ')}»`;
}
/** Elige una unidad entera: si no es una de la medida en uso, queda como tramo hecho a mano. */
function elegirU(ws) { ui.tramo = null; elegir(versoCon(ws[0]).id, conPeso(ws, M.c.versos, doc.lengua)[0]); if (partir(M.c.versos, ui.medida, doc.lengua).every((g) => g.join() !== ws.join())) ui.tramo = [...ws]; }

/**
 * Las funciones de una parte: a lo sumo una por pregunta (camino, idea, tensión, alcance), porque son independientes: un verso puede abrir y preparar.
 * La primera de un verso vive en el verso (l.fun); las demás, y las de cualquier otra parte, en doc.funs.
 */
const unidadFun = () => (ficha?.p === 'estructura' && ficha.u ? deExtremos(ficha.u) : palabrasDe(lineaDe(ui.sel.l)).map((w) => w.id));
let famOpe = '', famFun = ''; // la pregunta que se está respondiendo: de ella son el grado y los matices a la vista
const ordenFam = (f) => FAMILIAS.findIndex((x) => x.k === f);
function funsDe(ws) {
  const en = versosDe(ws, M.c.versos), l = en?.length === 1 ? M.versos[en[0]].l : null, yo = ws.join();
  return [...(l?.fun ? [{ l, f: l.fun, g: gradoVerso(l, 'fun') }] : []), ...doc.funs.filter((x) => abrirUnidad(x.u, M.c.versos, idsV()).join() === yo).map((q) => ({ q, f: q.f, g: q.g ?? null }))].map((z) => ({ ...z, fam: FUNCION[z.f].fam })).sort((x, y) => ordenFam(x.fam) - ordenFam(y.fam));
}
/** La que se está mirando: la de la pregunta en uso o, si no respondió esa, la primera. */
const funDe = (ws) => { const zs = funsDe(ws); return zs.find((z) => z.fam === famFun) || zs[0] || { f: null, g: null }; };
const casaFun = (ws) => { const z = funDe(ws); return z.l ? [(z.l.gra ||= {}), 'fun'] : [z.q || {}, 'g']; };
/** Responde una pregunta. La misma función otra vez la quita; las respuestas a las otras preguntas no cambian. */
function ponerFun(ws, k) {
  const { fam } = FUNCION[k], z = funsDe(ws).find((x) => x.fam === fam), en = versosDe(ws, M.c.versos), l = en?.length === 1 ? M.versos[en[0]].l : null;
  if (!z) { if (l && !l.fun) { l.fun = k; if (l.gra) delete l.gra.fun; } else doc.funs.push({ id: id(), u: guardarUnidad(ws, M.c.versos, idsV()), f: k }); return; }
  if (z.f !== k) { if (z.q) { z.q.f = k; delete z.q.g; } else { z.l.fun = k; if (z.l.gra) delete z.l.gra.fun; } return; }
  if (z.q) { doc.funs = doc.funs.filter((x) => x !== z.q); return; }
  z.l.fun = null; if (z.l.gra) delete z.l.gra.fun; const otra = funsDe(ws)[0]; // la que sigue pasa a ser la del verso
  if (otra?.q) { z.l.fun = otra.f; if (otra.g != null) (z.l.gra ||= {}).fun = otra.g; doc.funs = doc.funs.filter((x) => x !== otra.q); }
}

// ---------- operaciones: qué se le hizo al material; de una misma parte se pueden marcar varias ----------

const TONO_OPE = { pre: '#317a4d', ide: '#6d4f9c', rel: '#a03d63', fue: '#c8443a', esp: '#356aac', lug: '#1f7480', cap: '#6b7a1f', con: '#8a5a2c', rec: '#4458a8' };
/** La parte sobre la que se marca: la de la ventanita o, si no, la elegida; con la medida en palabra, el verso entero. */
const unidadOpe = () => (ficha?.p === 'operaciones' && ficha.u ? deExtremos(ficha.u) : ui.tramo || ui.medida !== 'palabra' ? unidadDe(ui.sel.w) : palabrasDe(lineaDe(ui.sel.l)).map((w) => w.id));
const opesDe = (ws) => { const yo = ws.join(); return doc.opes.filter((q) => OPERACION[q.k] && abrirUnidad(q.u, M.c.versos, idsV()).join() === yo); };
function alternarOpe(ws, k) { const q = opesDe(ws).find((x) => x.k === k); if (q) doc.opes = doc.opes.filter((x) => x !== q); else doc.opes.push({ id: id(), u: guardarUnidad(ws, M.c.versos, idsV()), k }); }
/** Todas las operaciones a la vista: las marcadas acá y las que ya dicen Función y las flechas. [{ k, ws, p }], en el orden del poema. */
function usosOpe() {
  const out = doc.opes.map((q) => ({ k: q.k, ws: abrirUnidad(q.u, M.c.versos, idsV()), p: 'operaciones' })), mas = (k, ws, p) => { if (k && !out.some((q) => q.k === k && q.ws.join() === ws.join())) out.push({ k, ws, p }); };
  for (const f of M.versos) if (f.l.fun) mas(DE_FUNCION[f.l.fun], palabrasDe(f.l).map((w) => w.id), 'estructura'); for (const q of doc.funs) mas(DE_FUNCION[q.f], abrirUnidad(q.u, M.c.versos, idsV()), 'estructura');
  for (const r of M.laz) if (DE_FLECHA[r.c]) { mas(DE_FLECHA[r.c][0], r.As, carrilDe(r)); mas(DE_FLECHA[r.c][1], r.Bs, carrilDe(r)); }
  const lugar = new Map([...M.caja.keys()].map((w, i) => [w, i])); return out.filter((q) => q.ws.length && OPERACION[q.k]).sort((a, b) => lugar.get(a.ws[0]) - lugar.get(b.ws[0]));
}

// ---------- flechas ----------

/** La que llega más adelante en el poema. */
const haciaAdelante = (r) => { const m = (ws) => { const [a, b] = cajaDe(ws); return a + b; }; return m(r.Bs) >= m(r.As); };
/** Un renglón de flechas por cada superposición. Cada punta es tan larga como el texto que abarca. vs: [{ r, t(der), dir, cls, raya, w, sin }]. */
function flechas(vs, y0 = 0) {
  const F = 36, medio = ([a, b]) => (a + b) / 2, rs = vs.map((v) => {
    const { r } = v, A = cajaDe(r.As), B = v.sin ? null : cajaDe(r.Bs), der = B ? medio(B) >= medio(A) : v.sin > 0, dentro = B && r.As.every((w) => r.Bs.includes(w)), fuera = B && r.Bs.every((w) => r.As.includes(w)), t = v.t(der), largo = t.length * 6.6 + 16;
    const pA = r.As.length > 1 ? A[+(der !== !!fuera)] : medio(A), pB = !B ? (der ? pA + Math.max(84, largo + 20) : Math.max(4, pA - Math.max(84, largo + 20))) : r.Bs.length > 1 ? B[+(der === !!dentro)] : medio(B), s = Math.sign(pB - pA) || 1;
    const c = Math.abs(pB - pA) > largo + 40 ? pA + s * (largo / 2 + 14) : (pA + pB) / 2, bA = r.As.length > 1 ? A : [pA - 6, pA + 6], bB = r.Bs.length > 1 ? B : [pB - 6, pB + 6];
    return { ...v, t, A, B, pA, pB, der, s, c, x0: Math.min(bA[0], bB[0], c - largo / 2), x1: Math.max(bA[1], bB[1], c + largo / 2) };
  });
  const fila = renglones(rs, 12);
  const html = rs.map((q, i) => {
    const { r, s } = q, x = (v) => v - q.x0, an = q.x1 - q.x0, p = carrilDe(r), punta = (ws, b, m) => (ws.length > 1 ? ((cs) => cs.map((c) => { const [m0, m1] = cajaDe(c); return `<rect x="${x(m0) + 2}" y="20" width="${m1 - m0 - 4}" height="8" rx="4" stroke="none"/>`; }).join('') + (cs.length > 1 ? `<path d="M${x(b[0]) + 2} 24H${x(b[1]) - 2}" stroke-dasharray="2 5"/>` : ''))(corridas(ws)) : `<circle cx="${x(m)}" cy="24" r="4.5"/>`);
    return `<button class="rel ${q.cls} ${r.id && ui.rel === r.id && (ficha?.i === r.id || ui.foco === p) ? 'sel' : ''}" ${r.id ? `data-a="${r.c ? 'flecha' : 'rel'}" data-i="${r.id}"` : `data-a="flecha" data-w="${q.w}"`} aria-label="${esc(r.id ? diceRel(r) : `${palabraDe(q.w)}: ${q.t}`)}" style="left:${q.x0}px;width:${an}px;top:${y0 + fila[i] * F + 4}px"><svg width="${an}" height="32"><path style="stroke-width:${r.g == null ? 2 : 1 + r.g * 0.4}" d="M${x(q.pA)} 24H${x(q.pB) - (q.dir ? s * 5 : 0)}" stroke-dasharray="${q.raya || ''}"/>${punta(r.As, q.A, q.pA)}${!q.B || (q.dir && r.Bs.length < 2) ? '' : punta(r.Bs, q.B, q.pB)}${q.dir ? `<path fill="none" d="M${x(q.pB) - s * 9} 18l${s * 8} 6l${-s * 8} 6"/>` : ''}</svg><span style="left:${x(q.c)}px">${q.t}</span></button>`;
  }).join('');
  // de una misma parte salen varias: un tronco une sus comienzos
  const troncos = new Map(); rs.forEach((q, i) => { if (!q.r.id) return; const k = `${extremos(q.r.As)}/${Math.round(q.pA)}`; troncos.set(k, [...(troncos.get(k) || []), [q.pA, fila[i]]]); });
  const tronco = [...troncos.values()].filter((t) => t.length > 1).map((t) => { const f = t.map((z) => z[1]), a = Math.min(...f), b = Math.max(...f); return `<i class="tronco" style="left:${t[0][0] - 1}px;top:${y0 + a * F + 28}px;height:${(b - a) * F}px"></i>`; }).join('');
  return { rs, html: tronco + html, alto: (Math.max(-1, ...fila) + 1) * F };
}
/** El origen de la flecha que se está por trazar, a la vista en su carril. */
function salida(p, y) {
  const vs = ancla ? (anclaP === p && ancla.partes) || null : origenes()?.partes; if (vs) return `<svg class="trazo sale" width="100%" height="100%">${vs.map((q) => { const [a, b] = cajaDe(q); return `<circle cx="${(a + b) / 2}" cy="${y}" r="6"/>`; }).join('')}</svg>`;
  const de = ancla && anclaP === p && cajaDe(ancla); if (!de) return '';
  return `<svg class="trazo sale" width="100%" height="100%"><circle cx="${(de[0] + de[1]) / 2}" cy="${y}" r="6"/><path d="M${de[0] - 4} ${y}h-26M${de[0] - 22} ${y - 8}l-8 8 8 8M${de[1] + 4} ${y}h26M${de[1] + 22} ${y - 8}l8 8-8 8"/></svg>`;
}
/** Quita las funciones que puso una flecha, salvo las que después se cambiaron, se graduaron o comparte con otra. */
function soltarFun(q) {
  const v = relVivas(doc, M.c.versos, idsV(), [q])[0]; if (!v || !q.puso) return;
  const par = { a: q.tipo, b: FUNCION[q.tipo]?.par }, otras = M.laz.filter((o) => o.c === 'fun' && o.id !== q.id);
  for (const x of q.puso) { const ws = x === 'a' ? v.As : v.Bs, k = par[x], z = funsDe(ws).find((q) => q.f === k); if (z && z.g == null && !otras.some((o) => (o.tipo === k && extremos(o.As) === extremos(ws)) || (FUNCION[o.tipo]?.par === k && extremos(o.Bs) === extremos(ws)))) ponerFun(ws, k); }
  q.puso = '';
}
/** Nombrar la flecha dice qué hace cada punta. Si la parte ya respondía esa pregunta de otra manera, la conserva. */
function funcionar(q, tipo = q.tipo) {
  soltarFun(q); q.tipo = tipo; if (!tipo) return; const v = relVivas(doc, M.c.versos, idsV(), [q])[0], par = FUNCION[tipo].par; q.puso = '';
  for (const [x, ws, k] of [['a', v.As, tipo], ['b', v.Bs, par]]) if (!funsDe(ws).some((z) => z.fam === FUNCION[k].fam)) { ponerFun(ws, k); q.puso += x; }
}

// ---------- medir y ubicar ----------

let M; // { versos: [{l, n, v, x, g}], sil: [{x, v, s}], ancho }
/** Un poema listo para analizar: el que está en pantalla o cualquiera del cuaderno. */
const regla = document.createElement('canvas').getContext('2d');
/** Ancho de cada verso tal como se ve en la página, con su sangría (en letra de 20). */
function anchos(versos) { regla.font = '20px "Latin Modern Roman", Georgia, serif'; return versos.map((f) => regla.measureText(' '.repeat(f.sang) + texto(f.ws)).width); }
function contexto(d) {
  let estrofa = 0; const versos = [];
  for (const l of d.lineas) if (l.corte) estrofa++; else { const ws = palabrasDe(l); versos.push({ l: l.id, ws, v: verso(ws, d), estrofa, sang: l.sang || 0, fun: l.fun, funs: funcionesVerso(l, d), opes: operacionesVerso(l, ws, d), ten: l.ten, gten: gradoVerso(l, 'ten'), hist: l.hist, voz: l.voz, mot: l.mot, acto: l.acto, lec: l.lec?.e }); }
  const vs = versos.map((f) => f.v), an = anchos(versos); extensiones(an).forEach((e, i) => { versos[i].ext = e; versos[i].ancho = an[i]; });
  const ids = vivosDe(d).map((l) => l.id), { abiertos, en, iso } = enPlanos(d, versos, ids);
  return { doc: { ...d, iso }, usos: d.opes.map((q) => ({ k: q.k, ws: abrirUnidad(q.u, versos, ids) })), abiertos, en, versos, rel: relVivas(d, versos, ids), laz: relVivas(d, versos, ids, d.lazos), ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) };
}
function medir() {
  const U = ui.U, versos = [], sil = [], L = medir.lugares; // L: dónde va cada verso, cuando comparte la columna con el de otro poema
  let x = 12, n = 0;
  for (const l of doc.lineas) {
    if (l.corte) { x += U * 1.2; continue; }
    if (L) x = L.xs[n]; const v = verso(palabrasDe(l), doc), f = { l, n: ++n, v, x, g: sil.length };
    v.sil.forEach((s, i) => sil.push({ x: x + i * U, s, f }));
    versos.push(f);
    x += Math.max(1, v.sil.length) * U + Math.max(34, U * 1.32);
  }
  M = { versos, sil, ancho: L ? L.ancho : x };
  M.rimas = rimas(versos.map((f) => f.v)); M.ecos = ecos(versos.map((f) => f.v)); M.frases = frases(versos.map((f) => f.v));
  M.hist = historia(versos.map((f) => f.l.hist?.m ?? null));
  M.tx = new Map(vivos().flatMap((l) => l.va.flatMap((v) => v.map((x) => [x.id, x]))));
  M.caja = new Map(); // palabra → [x inicial, x final]
  for (const c of sil) c.s.partes.forEach((p, i, a) => {
    const u = U / a.length, x0 = c.x + i * u, b = M.caja.get(p.w);
    if (b) b[1] = x0 + u; else M.caja.set(p.w, [x0, x0 + u]);
  });
  M.c = contexto(doc); M.rel = M.c.rel; M.laz = M.c.laz; if (ui.tramo && !ui.tramo.every((w) => M.caja.has(w))) ui.tramo = null; M.uni = partir(M.c.versos, ui.medida, doc.lengua, ui.tramo);
  M.pos = posiciones(M.c.versos); M.tono = tonemas(M.frases.frases, M.versos);
  M.vin = vinculos(M.c, (r) => TIPOS[r.tipo].n.toLowerCase());
  M.cam = cambios(estados(M.c, ui.orden)); M.cru = cruces(M.cam, versos.length); // cuentan los carriles a la vista
  M.luz = luz();
}

/** Palabras que ilumina la pregunta activa del explorador; null si no hay ninguna. */
function luz() {
  if (ui.foco !== 'explorar') return null;
  const e = ui.ex, deVersos = (is) => new Set(is.flatMap((i) => M.c.versos[i].ws.map((w) => w.id)));
  if (e.tab === 'filtrar') return filtrar(M.c, e.donde, e.que, e.inv, M.vin);
  if (e.tab === 'caminos') { const c = elCamino(); return c ? new Set(c.map((p) => p.w)) : e.a ? new Set([e.a, e.b].filter(Boolean)) : null; }
  if (e.tab === 'figuras') { const is = indices(ui.fig.vs); return is.length ? deVersos(is) : null; }
  if (!e.marca) return null;
  if (e.tab === 'preguntas') { const o = aparece().find((x) => x.id === e.marca); return o ? (o.ws ? new Set(o.ws) : deVersos(o.vs)) : null; }
  if (e.tab === 'notas') { const q = susNotas().find((x) => x.id === e.marca); return !q || q.ido ? null : q.w ? new Set([q.w]) : q.i == null ? null : deVersos([q.i]); }
  if (e.tab === 'produce') return null;
  if (e.tab === 'efectos') return deVersos(versosEfe(e.marca));
  if (e.tab === 'operaciones') return new Set(usosOpe().filter((q) => q.k === e.marca).flatMap((q) => q.ws));
  if (e.tab === 'nudos') return new Set(islas(M.vin).find((g) => g.includes(e.marca)) || []);
  if (e.tab === 'actividad') return deVersos((M.cam[e.marca] || []).flatMap((x, i) => (x ? [i] : [])));
  if (e.tab === 'cruces') return deVersos([+e.marca.slice(1)].filter((i) => M.c.versos[i]));
  const q = acoples(M.cam).find((x) => `${x.a}/${x.b}` === e.marca);
  return q ? deVersos(q.en.length ? q.en : []) : null;
}
const vinCamino = () => M.vin.filter((v) => ui.ex.tipos.includes(v.tipo));
function elCamino() { const { a, b } = ui.ex; return a && b && M.caja.has(a) && M.caja.has(b) ? camino(vinCamino(), a, b) : null; }

const callada = (p) => (ui.solo ? ui.solo !== p : ui.mudas.includes(p));
const svg = (h, cuerpo) => `<svg width="${M.ancho}" height="${h}" aria-hidden="true">${cuerpo}</svg>`;

const lateral = {
  /** Barras altas donde hay acento. Debajo, en hueco, los acentos del original si el verso cambió. */
  metrica() {
    const h = 96, base = 62, U = ui.U;
    const c = M.versos.map((f) => {
      const fin = f.x + f.v.sil.length * U + 7, fuera = doc.metro && f.v.medida !== doc.metro;
      const barras = f.v.sil.map((s, i) => `<rect x="${f.x + i * U + 2}" y="${s.fuerte ? 14 : 44}" width="${U - 4}" height="${s.fuerte ? base - 14 : base - 44}" rx="3" fill="var(--metrica)" opacity="${s.fuerte ? 1 : 0.4}"/>`).join('');
      const antes = f.l.act ? verso(f.l.va[0], doc).acentos.map((a) => `<circle cx="${f.x + (a - 0.5) * U}" cy="75" r="4.5" fill="none" stroke="var(--metrica)" stroke-width="1.6"/>`).join('') : '';
      return `${barras}${antes}<text x="${fin}" y="58" class="${fuera ? 'fuera' : ''}" style="font-size:20px">${f.v.medida}</text>${fuera ? $t`<text x="${fin}" y="78" class="fuera">busco ${doc.metro}</text>` : ''}`;
    }).join('');
    return { h, html: svg(h, c), nota: (doc.metro ? $t`busco ${doc.metro} sílabas` : $t('medida libre')) + (elPie() ? $t`; sobre todo, ${elPie()}` : '') };
  },
  /** Cada consonante que vuelve es una nota en su renglón; o las vocales tónicas, de aguda (i) a grave (u). */
  sonido() {
    const U = ui.U, voc = ui.sonido === 'vocales', filas = voc ? ['i', 'e', 'a', 'o', 'u'] : M.ecos.map((e) => e.f);
    const h = Math.max(96, filas.length * 20 + 22), y = (i) => 12 + i * 20;
    let c = filas.map((_, i) => `<path d="M0 ${y(i) + 8}H${M.ancho}" stroke="var(--rule)"/>`).join('');
    const nota = (x, i, t, o = 1) => `<rect x="${x + 2}" y="${y(i)}" width="${U - 4}" height="16" rx="4" fill="var(--sonido)" opacity="${o}"/><text x="${x + U / 2}" y="${y(i) + 12.5}" text-anchor="middle" style="fill:var(--carril)">${t}</text>`;
    if (voc) c += M.sil.map(({ x, s }) => (filas.includes(s.v) ? (s.fuerte ? nota(x, filas.indexOf(s.v), s.v) : `<circle cx="${x + U / 2}" cy="${y(filas.indexOf(s.v)) + 8}" r="3" fill="var(--sonido)" opacity=".55"/>`) : '')).join('');
    else c += M.ecos.map((e, i) => {
      const p = e.en.map((g) => M.sil[g]);
      return p.slice(1).map((b, k) => (e.en[k + 1] - e.en[k] <= 7 ? `<path d="M${p[k].x + U - 2} ${y(i) + 8}H${b.x + 2}" stroke="var(--sonido)" stroke-width="2"/>` : '')).join('') + p.map((q) => nota(q.x, i, esc(e.f === 'll' ? 'y' : e.f))).join('');
    }).join('');
    if (!ui.orden.includes('rima')) c += M.versos.map((f, i) => `<text x="${f.x + f.v.sil.length * U + 9}" y="${h / 2 + 6}" style="font-size:19px;${M.rimas[i].letra === '–' ? '' : 'fill:var(--sonido)'}">${M.rimas[i].letra}</text>`).join('');
    return { h, html: svg(h, c), nota: voc ? $t('vocales tónicas') : filas.length ? $t('ecos') : $t('sin ecos') };
  },
  /** En el medio, un bloque por verso. Arriba, las partes más largas (estrofas, grupos de versos); abajo, las más cortas (palabras, grupos). */
  estructura() {
    const solo = new Map(M.versos.map((f) => [extremos(palabrasDe(f.l).map((w) => w.id)), f])), hay = doc.funs.map((q) => ({ q, ws: abrirUnidad(q.u, M.c.versos, idsV()) })).filter((x) => x.ws.length && !solo.has(extremos(x.ws))).sort((x, y) => ordenFam(FUNCION[x.q.f].fam) - ordenFam(FUNCION[y.q.f].fam)), clave = new Set(hay.map((x) => extremos(x.ws)));
    // el lugar vacío de cada unidad de la medida en uso; por palabra, solo el de la elegida, para no llenar el carril
    const vacias = M.uni.filter((ws) => (ui.medida !== 'palabra' || ws.includes(ui.sel.w)) && !clave.has(extremos(ws)) && versosDe(ws, M.c.versos)?.length !== 1).map((ws) => ({ ws }));
    const ts = [...hay, ...vacias].map((x) => { const b = cajaDe(x.ws); return { ...x, x0: b[0], x1: b[1], larga: new Set(x.ws.map((w) => versoCon(w)?.id)).size > 1 }; });
    // si algún verso responde más de una pregunta, cada pregunta tiene su renglón, como las voces de una partitura
    const deV = M.versos.map((f) => funsDe(palabrasDe(f.l).map((w) => w.id))), abre = deV.some((zs) => zs.length > 1), fams = abre ? FAMILIAS.filter((q) => deV.some((zs) => zs.some((z) => z.fam === q.k))) : [null], R = abre ? 30 : 34, alto = fams.length * R + (abre ? 2 : 0);
    const A = ts.filter((t) => t.larga), B = ts.filter((t) => !t.larga), fa = renglones(A, 4), fb = renglones(B, 0), P = 34, na = Math.max(-1, ...fa) + 1, nb = Math.max(-1, ...fb) + 1, y = 14 + na * P;
    const bloque = (t, top) => { const F = FUNCION[t.q?.f]; return `<button class="bloque estructura ${F ? `f-${F.fam} ${F.k}` : 'vacio'} ${ficha?.u === extremos(t.ws) ? 'sel' : ''} ${t.x1 - t.x0 < 70 ? 'corta' : ''}" data-i="${versoCon(t.ws[0]).id}" data-u="${extremos(t.ws)}" ${t.q ? `data-q="${t.q.id}" data-f="${F.fam}"` : ''} aria-label="${esc(decirU(t.ws))}: ${F ? F.n : $t('sin función')}" style="left:${t.x0 + 1}px;width:${t.x1 - t.x0 - 2}px;top:${top}px;height:${P - 6}px"><span>${F ? F.n : '+'}</span>${F ? raya(t.q.g ?? null) : ''}</button>`; };
    const html = M.versos.map((f, i) => (f.v.sil.length ? fams : []).map((q, r) => { const z = q ? deV[i].find((x) => x.fam === q.k) : deV[i][0], F = FUNCION[z?.f], u = extremos(palabrasDe(f.l).map((w) => w.id)); return `<button class="bloque voz estructura ${F ? `f-${F.fam} ${F.k}` : `vacio ${q ? 'libre' : ''}`} ${elegido().l === f.l.id ? 'sel' : ''}" data-a="ververso" data-p="estructura" data-i="${f.l.id}" data-u="${u}" ${z?.q ? `data-q="${z.q.id}"` : ''} ${F || q ? `data-f="${F?.fam || q.k}"` : ''} aria-label="${$t`Verso ${i + 1}`}: ${F ? F.n : $t('sin marcar')}" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * ui.U}px;top:${y + r * R}px;height:${abre ? R - 4 : 34}px"><span>${F ? F.n : q ? q.n : $t('sin marcar')}</span>${F ? raya(z.g) : ''}</button>`; }).join('')).join('');
    const pie = y + alto + (nb ? 6 : 0) + nb * P + 8, fl = flechas(M.laz.filter((q) => q.c === 'fun').map((r) => { const F = FUNCION[r.tipo]; return { r, dir: true, cls: `lazo ${F ? `f-${F.fam}` : ''}`, t: (der) => (!F ? '…' : der ? `${F.n.toLowerCase()} → ${FUNCION[F.par].n.toLowerCase()}` : `${FUNCION[F.par].n.toLowerCase()} ← ${F.n.toLowerCase()}`) }; }), pie), sale = salida('estructura', pie + fl.alto + 14);
    return { h: pie + fl.alto + (sale ? 34 : 8), html: A.map((t, i) => bloque(t, 14 + (na - 1 - fa[i]) * P)).join('') + html + B.map((t, i) => bloque(t, y + alto + 6 + fb[i] * P)).join('') + fl.html + sale, nota: $t('tocá para marcar; sostené y llevá para unir') };
  },
  /** Un renglón por familia que el poema usa; en cada verso, sus operaciones. Arriba, las de partes más largas; abajo, las de una palabra o un grupo. */
  operaciones() {
    const ids = (f) => palabrasDe(f.l).map((w) => w.id), R = 30, P = 32, porU = new Map(); for (const q of doc.opes) { const ws = abrirUnidad(q.u, M.c.versos, idsV()); if (!ws.length || !OPERACION[q.k]) continue; const u = extremos(ws); if (!porU.has(u)) porU.set(u, { ws, ks: [] }); porU.get(u).ks.push(q.k); }
    const V = M.versos.map((f) => porU.get(extremos(ids(f)))?.ks || []), solo = new Set(M.versos.map((f) => extremos(ids(f)))), nom = (ks) => ks.map((k) => OPERACION[k].n).join(' · '), orden = (ks) => FAM_OPE.findIndex((x) => ks.some((k) => OPERACION[k].fam === x.k));
    const otras = [...porU].filter(([u]) => !solo.has(u)).map(([u, x]) => ({ ...x, u })), vacias = M.uni.filter((ws) => (ui.medida !== 'palabra' || ws.includes(ui.sel.w)) && !porU.has(extremos(ws)) && versosDe(ws, M.c.versos)?.length !== 1).map((ws) => ({ ws, ks: [], u: extremos(ws) }));
    const ts = [...otras, ...vacias].map((x) => { const [x0, x1] = cajaDe(x.ws); return { ...x, x0, x1, larga: new Set(x.ws.map((w) => versoCon(w)?.id)).size > 1 }; }), A = ts.filter((t) => t.larga), B = ts.filter((t) => !t.larga), fa = renglones(A, 4), fb = renglones(B, 0), na = Math.max(-1, ...fa) + 1, nb = Math.max(-1, ...fb) + 1;
    const fams = FAM_OPE.filter((f) => V.some((ks) => ks.some((k) => OPERACION[k].fam === f.k))), filas = fams.length ? fams : [null], y = 12 + na * P;
    const bloque = (t, top) => { const F = t.ks.length && FAM_OPE[orden(t.ks)]; return `<button class="bloque operaciones ${F ? `o-${F.k}` : 'vacio'} ${ficha?.u === t.u ? 'sel' : ''} ${t.x1 - t.x0 < 70 ? 'corta' : ''}" data-i="${versoCon(t.ws[0]).id}" data-u="${t.u}" ${F ? `data-g="${F.k}"` : ''} aria-label="${esc(decirU(t.ws))}: ${nom(t.ks) || $t('sin marcar')}" style="left:${t.x0 + 1}px;width:${t.x1 - t.x0 - 2}px;top:${top}px;height:${P - 6}px"><span>${nom(t.ks) || '+'}</span></button>`; };
    const html = M.versos.map((f, i) => (f.v.sil.length ? filas : []).map((F, r) => { const ks = V[i].filter((k) => !F || OPERACION[k].fam === F.k); return `<button class="bloque voz operaciones ${ks.length ? `o-${F.k}` : `vacio ${F ? 'libre' : ''}`} ${elegido().l === f.l.id ? 'sel' : ''}" data-a="ververso" data-p="operaciones" data-i="${f.l.id}" data-u="${extremos(ids(f))}" ${F ? `data-g="${F.k}"` : ''} aria-label="${$t`Verso ${i + 1}`}: ${nom(ks) || $t('sin marcar')}" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * ui.U}px;top:${y + r * R}px;height:${R - 4}px"><span>${nom(ks) || (F ? F.n : $t('sin marcar'))}</span></button>`; }).join('')).join('');
    const pie = y + filas.length * R; return { h: pie + nb * P + 10, html: A.map((t, i) => bloque(t, 12 + (na - 1 - fa[i]) * P)).join('') + html + B.map((t, i) => bloque(t, pie + 2 + fb[i] * P)).join(''), nota: $t('tocá un verso y elegí qué se hizo ahí') };
  },
  /** Altura: cuánto se destaca la palabra solo por su lugar. */
  posicion() {
    const h = 92, c = [...M.caja].map(([w, [a, b]]) => { const { n } = M.pos.get(w) || { n: 0 }, r = pasoDe(doc.imp[w] ?? 0) === 3; return `<rect x="${a + 3}" y="${74 - n * 12}" width="${Math.max(2, b - a - 6)}" height="${n * 12 + 4}" rx="3" fill="var(${r ? '--rela' : '--metrica'})" opacity="${0.25 + n * 0.15}"/>${n >= 4 ? `<text class="poe" x="${(a + b) / 2}" y="${69 - n * 12 + (n > 4 ? 0 : 0)}" text-anchor="middle" style="fill:var(--ink)">${n > 4 ? '' : esc(palabraDe(w))}</text>` : ''}`; }).join('');
    return { h, html: svg(h, c), nota: [...M.caja.keys()].some((w) => pasoDe(doc.imp[w] ?? 0) === 3) ? $t('en color, tus palabras relevantes') : $t('según el lugar en el verso') };
  },
  nexos() {
    const html = [...M.caja].map(([w, [a, b]]) => { const k = nexo(palabraDe(w), doc.lengua); return k ? `<span class="nexo n-${k}" style="left:${a + 1}px;width:${b - a - 2}px" title="${NEXOS[k][0]}">${esc(palabraDe(w))}</span>` : ''; }).join('');
    const n = {}; for (const w of M.caja.keys()) { const k = nexo(palabraDe(w), doc.lengua); if (k) n[k] = (n[k] || 0) + 1; }
    const p = Object.entries(n).sort((x, y) => y[1] - x[1])[0];
    return { h: 64, html, nota: p ? $t`sobre todo, ${{ sub: $t('subordinantes'), coo: $t('coordinantes'), pre: $t('preposiciones'), mar: $t('marcadores') }[p[0]]}` : $t('une sin nexos') };
  },
  recursos: () => casillas('recursos', 64, () => 20, (v) => POR_PALABRA.recursos.v.find((q) => q[0] === v)[1].toLowerCase()),
  /** Arcos entre finales que se responden. */
  rima() {
    const h = 96, U = ui.U, x = (f) => f.x + f.v.sil.length * U - U / 2, ult = {}; let c = '';
    M.versos.forEach((f, i) => {
      const q = M.rimas[i], si = q.grupo != null, son = termina(f.v);
      if (si && ult[q.grupo] != null) { const a = x(M.versos[ult[q.grupo]]), b = x(f); c += `<path d="M${a} 44V${58 + (q.grupo % 3) * 10}H${b}V44" fill="none" stroke="var(--sonido)" stroke-width="2" ${q.clase === 'consonante' ? '' : 'stroke-dasharray="6 5"'}/>`; }
      if (si) ult[q.grupo] = i;
      c += `<text x="${x(f)}" y="36" text-anchor="middle" style="font-size:19px;fill:var(${si ? '--sonido' : '--mute'})">${q.letra}</text><text x="${x(f)}" y="16" text-anchor="middle">${son}</text>`;
    });
    const n = M.rimas.filter((q) => q.grupo != null).length;
    return { h, html: svg(h, c), nota: n ? $t`${n} versos riman` : $t('sin rima') };
  },
  /** La línea de cada frase: baja, sube, o queda en el aire si pasa al verso siguiente. */
  cadencia() {
    const h = 92, U = ui.U, m = 46;
    let c = M.tono.map((f) => {
      let d = ''; const fin = M.sil[f.a], ini = Math.max(f.de, f.a - 1), y = { sube: 16, baja: 74 }[f.tono];
      for (let g = f.de; g < ini; g++) { const q = M.sil[g], sig = M.sil[g + 1]; d += `M${q.x + 4} ${m}H${q.x + U}`; if (sig.f !== q.f) d += `M${q.x + U} ${m}H${sig.x + 4}`; }
      const s = M.sil[ini]; d += `M${s.x + 4} ${m}L${fin.x + U - 6} ${y}`;
      return `<path d="${d}" fill="none" stroke="var(--sintaxis)" stroke-width="3" stroke-linecap="round"/><circle cx="${fin.x + U - 6}" cy="${y}" r="4.5" fill="var(--sintaxis)"/>`;
    }).join('');
    c += M.versos.map((f) => `<text x="${f.x + f.v.sil.length * U + 7}" y="${m - 10}">${$t(final(f.v))}</text>`).join('');
    return { h, html: svg(h, c), nota: $t('la voz al final de cada frase') };
  },
  /** Cada verso tensa, sostiene o relaja; la línea suma. */
  tension() {
    const P0 = partesDe(), ys = curvaTension(P0.map((f) => f.o.ten ?? null), P0.map((f) => gradoVerso(f.o, 'ten'))), hay = ys.filter((y) => y != null), hi = Math.max(0, ...hay), lo = Math.min(0, ...hay), P = Math.min(18, 60 / Math.max(1, hi - lo)), y = (v) => 14 + (hi - v) * P, base = 14 + (hi - lo) * P + 14, h = base + 40;
    let d = '', ant = null, pr = null;
    P0.forEach((f, i) => { if (ys[i] == null) return; const x1 = f.x + f.an, y0 = y(pr ?? 0); d += `${ant ? `L${f.x} ${y0}` : `M${f.x} ${y0}`}L${x1} ${y(ys[i])}`; ant = true; pr = ys[i]; });
    const html = P0.map((f) => { const v = TENSION.find((q) => q[0] === f.o.ten); return bloqueParte(f, 'tension', v ? v[1].replace(/^[↑↓]/, (x) => x.repeat(Math.max(1, pasoDe(gradoVerso(f.o, 'ten') ?? 1)))) : $t('sin marcar'), !v, base, 28); }).join('');
    return { h, html: svg(h, `<path d="${d}" fill="none" stroke="var(--energia)" stroke-width="3" stroke-linejoin="round"/>`) + html, nota: $t('la línea suma') };
  },
  /** La silueta del margen derecho, girada: la altura es el largo del verso en la página. */
  extension() {
    const mx = Math.max(1, ...M.c.versos.map((f) => f.ancho)), figs = doc.figs.map((q) => ({ q, is: indices(q.vs) })).filter((x) => x.is.length).map((x) => { const a = M.versos[x.is[0]], z = M.versos[x.is.at(-1)]; return { ...x, x0: a.x, x1: Math.max(a.x + 150, z.x + Math.max(1, z.v.sil.length) * ui.U) }; }), fila = renglones(figs, 10), h = 112 + (Math.max(-1, ...fila) + 1) * 34;
    const marcas = figs.map((x, k) => { const y = 114 + fila[k] * 34; return x.is.map((i) => { const f = M.versos[i]; return `<i class="tramofig" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * ui.U}px;top:${y}px"></i>`; }).join('') + `<i class="hilofig" style="left:${x.x0}px;width:${x.x1 - x.x0}px;top:${y + 2}px"></i><button class="nomfig" data-a="verfig" data-i="${x.q.id}" aria-pressed="${ui.foco === 'explorar' && ui.ex.tab === 'figuras' && ui.fig.vs.join() === x.q.vs.join()}" style="left:${x.x0}px;top:${y + 5}px">${nombreFig(x.q.vs, x.q.k)}</button>`; }).join('');
    const c = M.versos.map((f, i) => { const q = M.c.versos[i], an = Math.max(1, f.v.sil.length) * ui.U, al = (q.ancho / mx) * 84, sg = q.ancho ? (al * (q.sang * 6.66)) / q.ancho : 0; return `<rect x="${f.x}" y="${104 - al}" width="${an}" height="${al - sg}" rx="3" fill="var(--metrica)" opacity=".32"/><path d="M${f.x} ${104 - al}h${an}" stroke="var(--metrica)" stroke-width="4"/><text x="${f.x + 8}" y="${104 - al + 20}" style="fill:var(--ink)">${$t(q.ext)}</text>`; }).join('');
    return { h, html: svg(h, `<path d="M0 104H${M.ancho}" stroke="var(--rule)"/>${c}`) + marcas, nota: figs.length ? `${figs.length} ${figs.length === 1 ? $t('figura') : $t('figuras')}` : $t('el margen, acostado') };
  },
  escala: () => casillas('escala', 92, (v) => ({ M: 8, 0: 19, m: 30 })[v], (v) => `<svg viewBox="0 0 24 24" class="e-${v}"><circle cx="12" cy="12" r="${{ M: 11, 0: 6, m: 3 }[v]}"/></svg>`),
  ambito: () => casillas('ambito', 64, () => 20, (v) => ({ ext: $t('afuera'), int: $t('adentro'), 0: $t('neutro') })[v]),
  /** Un renglón por isotopía; tocar una casilla la marca o la quita. */
  isos() {
    const h = Math.max(1, doc.isos.length) * 30 + 48;
    const casas = casasDe('iso');
    const html = doc.isos.map((s, i) => casas.map(({ w, k, ws, b: [a, b] }) => {
      const on = doc.iso[k]?.includes(s.id);
      return `<button class="i ${on ? 'on' : ''} ${s.valor < 0 ? 'neg' : ''}" tabindex="-1" data-i="${s.id}" data-w="${w}" aria-pressed="${!!on}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${esc(s.nombre)}" style="left:${a + 1}px;width:${b - a - 2}px;top:${i * 30 + 47}px;height:24px;--c:${s.color};--o:${0.25 + s.g * 0.075}"></button>`;
    }).join('')).join('');
    return { h, html };
  },
  energia() {
    const h = 132, y = (v) => 118 - v * 1.04;
    const pts = (k) => M.versos.flatMap((f) => palabrasDe(f.l)).filter((w) => doc[k][w.id] != null && M.caja.has(w.id)).map((w) => { const [a, b] = M.caja.get(w.id); return [(a + b) / 2, y(doc[k][w.id]), w.id]; });
    const via = (p) => (p.length ? `M${p.map((q) => `${q[0]} ${q[1]}`).join('L')}` : '');
    const sola = ui.marca?.p === 'energia' ? ui.marca.k : null, a = sola === 'oigo' ? [] : pts('busco'), b = sola === 'busco' ? [] : pts('oigo'), lejos = ui.dist === 'energia' ? distancias(doc, 'energia').filter((q) => M.caja.has(q.k)) : [];
    const saltos = lejos.map((q) => { const [x0, x1] = M.caja.get(q.k), x = (x0 + x1) / 2; return `<path d="M${x} ${y(q.busco.g * 10)}V${y(q.oigo.g * 10)}" stroke="var(--ink)" stroke-width="${q.dejada ? 1.5 : 4}" stroke-linecap="round"/>`; }).join('');
    const area = a.length > 1 && b.length > 1 ? `<path d="${via(a)}L${[...b].reverse().map((q) => `${q[0]} ${q[1]}`).join('L')}Z" fill="var(--energia)" opacity=".13"/>` : '';
    const punto = (q, c) => `<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${c}"/>`;
    return { h, nota: $t('busco: cortada; oigo: llena'), html: svg(h, `${b.slice(1).map((q, i) => { const p = b[i], d = p[1] - q[1], n = Math.min(3, Math.floor(Math.abs(d) / 13)); return n && q[0] - p[0] > 40 ? `<text x="${(p[0] + q[0]) / 2}" y="${Math.max(13, (p[1] + q[1]) / 2 - 9)}" text-anchor="middle" style="fill:var(--energia)">${(d > 0 ? '↑' : '↓').repeat(n)}</text>` : ''; }).join('')}<path d="M0 ${y(50)}H${M.ancho}" stroke="var(--rule)"/>${area}<path d="${via(a)}" fill="none" stroke="var(--busco)" stroke-width="2" stroke-dasharray="6 5"/>${a.map((q) => punto(q, 'var(--busco)')).join('')}<path d="${via(b)}" fill="none" stroke="var(--energia)" stroke-width="2.5"/>${b.map((q) => punto(q, 'var(--energia)')).join('')}${saltos}`) };
  },
  /** Una barra por frase, de pausa a pausa. La flecha avisa que la frase pasa al verso siguiente. */
  sintaxis() {
    const h = 78, U = ui.U, F = M.frases;
    let c = F.frases.map((f) => {
      const tramos = []; // una frase puede ocupar varios versos
      for (let g = f.de; g <= f.a; g++) { const q = M.sil[g], t = tramos.at(-1); if (t && t.f === q.f) t.b = q.x + U; else tramos.push({ f: q.f, a: q.x, b: q.x + U }); }
      return tramos.map((t, k) => `<rect x="${t.a + 2}" y="22" width="${t.b - t.a - 4 - (k === tramos.length - 1 && f.pausa ? 5 : 0)}" height="24" rx="4" fill="var(--sintaxis)" opacity=".3"/>${k ? '' : `<text x="${t.a + 9}" y="39" style="fill:var(--ink)">${f.a - f.de + 1}</text>`}`).join('') + (f.pausa ? `<rect x="${tramos.at(-1).b - 5}" y="${f.pausa === 'larga' ? 12 : 26}" width="${f.pausa === 'larga' ? 5 : 3}" height="${f.pausa === 'larga' ? 44 : 20}" rx="1.5" fill="var(--sintaxis)"/>` : '');
    }).join('');
    c += F.sigue.map((n) => { const f = M.versos[n], a = f.x + f.v.sil.length * U, b = M.versos[n + 1].x; return `<path d="M${a} 34H${b - 3}M${b - 9} 28l6 6-6 6" fill="none" stroke="var(--sintaxis)" stroke-width="2"/>`; }).join('');
    return { h, html: svg(h, c), nota: $t`${F.frases.length} frases, ${F.sigue.length} ${F.sigue.length === 1 ? $t('sigue') : $t('siguen')} de largo` };
  },
  /** Vértice, arista, vértice: cada relación une dos palabras en su propio renglón. */
  /** Una flecha por relación: cada punta es tan larga como el texto que abarca. Abajo, las unidades desde las que se puede trazar. */
  relaciones() {
    const fl = flechas(M.rel.map((r) => { const T = TIPOS[r.tipo]; return { r, dir: T.dir, cls: r.tipo, raya: T.dir ? '' : r.tipo === 'oposicion' ? '9 5' : '2 5', t: () => (r.tipo === 'vinculo' ? '…' : r.tipo === 'causa' ? $t('causa') : T.n.toLowerCase()) }; })), rs = fl.rs, base = fl.alto + 8, h = base + 40;
    const uni = filaUni(base);
    const inv = rs.filter((q) => q.r.tipo === 'causa' && !q.der).length;
    return { h, html: uni + fl.html + salida('relaciones', h - 22), nota: rs.length ? `${rs.length} ${rs.length === 1 ? $t('relación') : $t('relaciones')}${inv ? $t`; ${inv} con el efecto antes` : ''}` : $t('tocá dónde empieza, o trazá la flecha') };
  },
  /** Alto = momento de la historia. Si baja, el texto retrocede; si no se mueve, la historia espera. */
  historia() {
    const U = ui.U, ms = [...new Set(M.versos.map((f) => f.l.hist?.m).filter((m) => m != null))].sort((a, b) => a - b), n = Math.max(1, ms.length), h = Math.max(100, n * 27 + 24);
    const y = (m) => h - 12 - (ms.indexOf(m) + 1) * 27;
    let via = '', ant = null;
    const html = M.versos.map((f, i) => {
      const H = f.l.hist, an = Math.max(1, f.v.sil.length) * U, sel = elegido().l === f.l.id ? 'sel' : '';
      if (H?.m == null) return $t`<button class="bloque vacio ${sel}" data-a="histverso" data-i="${f.l.id}" style="left:${f.x}px;width:${an}px;top:${h - 39}px">sin historia</button>`;
      const p = M.hist.pasos[i]; if (ant) via += `M${ant[0]} ${ant[1]}L${f.x} ${y(H.m) + 12}`; ant = [f.x + an, y(H.m) + 12];
      const r = RITMOS.find((q) => q[0] === H.r)?.[1].toLowerCase();
      return `<button class="bloque ${H.r || ''} ${p === 'retrocede' ? 'atras' : ''} ${sel}" data-a="histverso" data-i="${f.l.id}" style="left:${f.x}px;width:${an}px;top:${y(H.m)}px">${H.m}${p === 'abre' ? '' : ` ${{ sigue: $t('mismo momento'), avanza: $t('avanza'), salta: $t('salta'), retrocede: $t('retrocede') }[p]}`}${r ? `, ${r}` : ''}</button>`;
    }).join('');
    return { h, html: svg(h, `<path d="${via}" stroke="var(--historia)" stroke-width="2"/>`) + html, nota: $t(M.hist.orden) || $t('sin momentos') };
  },
  /** Un bloque por tramo con la misma voz. */
  /** Altura de la marca: fuerza de la pausa. Punteada: el verso se corta y la frase sigue. */
  pausas() {
    const h = 84, ps = pausas(M.c.versos), corte = (p) => p.fin && !p.f;
    const c = ps.map((p) => { const x = M.caja.get(p.w)?.[1]; if (x == null) return ''; const a = [0, 16, 30, 48][p.f];
      return `${p.blanco ? `<rect x="${x + 14}" y="22" width="${ui.U * 1.2 + 24}" height="50" rx="4" fill="var(--rule)"/>` : ''}${corte(p) ? `<path d="M${x + 4} 24V72" stroke="var(--rela)" stroke-width="2" stroke-dasharray="3 5"/>` : `<path d="M${x} 72v${-a}" stroke="var(--sintaxis)" stroke-width="5"/><text class="poe" x="${x}" y="${66 - a}" text-anchor="middle" style="font-size:20px;fill:var(--ink)">${esc(p.signo)}</text>`}`; }).join('');
    const n = ps.filter((p) => p.f).length, k = ps.filter(corte).length;
    return { h, html: svg(h, c), nota: $t`${n} ${n === 1 ? $t('pausa') : $t('pausas')}, ${k} ${k === 1 ? $t('corte') : $t('cortes')} sin pausa` };
  },
  dinamica: () => casillas('dinamica', 76, () => 26, (v) => ({ est: $t('describe'), din: $t('narra'), 0: $t('neutro') })[v]),
  /** Dos renglones: la forma de la oración, que se lee sola, y el acto, que se interpreta. */
  actos() {
    const fs = formas(M.versos.map((f) => palabrasDe(f.l)), doc.lengua);
    const html = M.versos.map((f, i) => `<span class="forma" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * ui.U}px">${$t(fs[i])}</span>`).join('') + partesDe().map((f) => { const a = ACTOS.find((q) => q[0] === f.o.acto), ind = f.m === 'verso' && indirecto(fs[f.i], f.o.acto); return bloqueParte(f, 'actos', a ? a[1] + (ind ? $t(', acto indirecto') : '') : $t('sin marcar'), !a, 40, 28); }).join('');
    return { h: 84, html, nota: $t('arriba la forma, abajo el acto') };
  },
  /** Un renglón por personaje: una línea de su primera aparición a la última, y en cada una las palabras que lo nombran. */
  personajes() {
    const F = 50, casas = casasDe('per'), aca = new Set(casas.map((q) => q.k)), ms = marcasDe('personajes'); let c = '', t = '';
    (doc.pers.length ? doc.pers : [null]).forEach((s, i) => {
      const y = 26 + i * F, xs = s ? ms.filter((q) => doc.per[q.k].includes(s.id)).map((q) => ({ q, b: cajaDe(q.ws) })) : [];
      if (xs.length > 1) c += `<path d="M${Math.min(...xs.map((x) => x.b[0])) + 4} ${y + 13}H${Math.max(...xs.map((x) => x.b[1])) - 4}" stroke="${s.color}" stroke-width="3" opacity=".55"/>`;
      c += `<path d="M0 ${y + F - 23}H${M.ancho}" stroke="var(--rule)"/>`;
      t += casas.map(({ w, ws, b: [a, b] }) => `<button class="prc" tabindex="-1" data-a="persen" data-i="${s?.id || ''}" data-w="${w}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${s ? esc(s.nombre) : $t('sin marcar')}" style="left:${a}px;width:${b - a}px;top:${y}px"></button>`).join('');
      t += xs.map(({ q, b: [a, b] }) => { const n = q.ws.map(palabraDe).join(' '); return `<button class="prx ${aca.has(q.k) ? '' : 'otra'}" tabindex="-1" data-a="persen" data-i="${s.id}" data-w="${conPeso(q.ws, M.c.versos, doc.lengua)[0]}" data-m="${q.m}" data-u="${extremos(q.ws)}" aria-label="${esc(n)}: ${esc(s.nombre)}" style="--c:${s.color};left:${a + 2}px;width:${b - a - 4}px;top:${y}px">${esc(n)}</button>`; }).join('');
      if (s) t += `<div class="rotulo" style="top:${y - 21}px"><button data-a="personaje" data-i="${s.id}">${esc(s.nombre)}</button></div>`;
    });
    const n = doc.pers.length; return { h: Math.max(90, 26 + n * F), html: svg(Math.max(90, 26 + n * F), c) + t, nota: n ? `${n} ${n === 1 ? $t('personaje') : $t('personajes')}` : $t('tocá la palabra que lo nombra') };
  },
  /** Una franja por microrrelato. Una parte con varios actantes los lleva uno debajo del otro; la flecha va del sujeto al objeto. */
  actantes() {
    const F = 32, casas = casasDe('rol'), aca = new Set(casas.map((q) => q.k)); let c = '', t = '', y = 28;
    for (const m of doc.micro) {
      const xs = partesRol(m).flatMap((q) => rolesDe(m, q.k).map((r) => { const [a, b] = cajaDe(q.ws), n = papel(r), an = Math.max(n.length * 7.6 + 22, q.ws.length > 1 ? b - a - 4 : 0), x0 = Math.max(2, (a + b - an) / 2); return { q, r, n, an, x0, x1: x0 + an }; })), fila = apilar(xs), n = Math.max(1, ...fila.map((x) => x + 1));
      const s = xs.findIndex((x) => x.r === 'sujeto'), o = xs.findIndex((x) => x.r === 'objeto' && x.q.k !== xs[s]?.q.k);
      if (s >= 0 && o >= 0) { const d = xs[o].x0 > xs[s].x1 ? 1 : xs[o].x1 < xs[s].x0 ? -1 : 0, ys = y + fila[s] * F + 14, yo = y + fila[o] * F + 14, x0 = d > 0 ? xs[s].x1 : xs[s].x0, x1 = d > 0 ? xs[o].x0 : xs[o].x1; if (d) c += `<path d="M${x0} ${ys}H${(x0 + x1) / 2}V${yo}H${x1 - d * 3}M${x1 - d * 12} ${yo - 6}l${d * 9} 6l${-d * 9} 6" fill="none" stroke="var(--mute)" stroke-width="2"/>`; }
      t += casas.map(({ w, ws, b: [a, b] }) => $t`<button class="rolc" tabindex="-1" data-a="rolde" data-i="${m.id}" data-w="${w}" aria-label="${esc(ws.map(palabraDe).join(' '))} en ${esc(m.nombre)}" style="left:${a}px;width:${b - a}px;top:${y}px;height:${n * F - 2}px"></button>`).join('');
      t += xs.map((x, i) => `<button class="rolx ${x.r} ${aca.has(x.q.k) ? '' : 'otra'}" tabindex="-1" data-a="rolde" data-i="${m.id}" data-w="${conPeso(x.q.ws, M.c.versos, doc.lengua)[0]}" data-q="${x.q.k}" data-k="${x.r}" data-m="${x.q.m}" data-u="${extremos(x.q.ws)}" aria-label="${$t`${esc(decirU(x.q.ws))} en ${esc(m.nombre)}`}: ${x.n}" style="left:${x.x0}px;width:${x.an}px;top:${y + fila[i] * F}px">${x.n}${raya(m.gra?.[x.q.k]?.[x.r])}</button>`).join('');
      t += `<div class="rotulo" style="top:${y - 22}px"><button data-a="micro" data-i="${m.id}">${esc(m.nombre)}</button></div>`;
      y += n * F + 28; c += `<path d="M0 ${y - 25}H${M.ancho}" stroke="var(--rule)"/>`;
    }
    const h = Math.max(90, y - 14); return { h, html: svg(h, c) + t, nota: doc.micro.length ? `${doc.micro.length} ${doc.micro.length === 1 ? $t('microrrelato') : $t('microrrelatos')}` : $t('todavía sin microrrelatos') };
  },
  modalidad: () => casillas('modalidad', 76, () => 26, (v) => POR_PALABRA.modalidad.v.find((q) => q[0] === v)[1].toLowerCase()),
  intencion() {
    const html = partesDe().map((f) => { const v = INTENCIONES.find((q) => q[0] === f.o.mot); return bloqueParte(f, 'intencion', v ? v[1] : $t('sin marcar'), !v, 24, 28); }).join('');
    return { h: 76, html, nota: $t('para qué está el verso') };
  },
  /** Una línea por estado y, debajo, lo que piensa un lector posible. */
  lector() {
    const html = partesDe().map((f) => { const q = f.o.lec, e = LECTOR.find((x) => x[0] === q?.e); return bloqueParte(f, 'lector', e || q?.t ? `${e ? `<b>${e[1]}</b>` : ''}${q.t ? `<em>${esc(q.t)}</em>` : ''}` : $t('sin marcar'), !(e || q?.t), 14, 62); }).join('');
    return { h: 92, html, nota: $t('estado y pensamiento') };
  },
  /** Fichas en la juntura de dos versos: a ⇀ b. */
  transiciones() {
    const js = M.versos.slice(0, -1).map((f) => { const m = f.x + f.v.sil.length * ui.U + Math.max(58, ui.U * 1.3) / 2, t = f.l.tra, an = t ? Math.min(300, Math.max(120, (t.de.length + t.a.length) * 8 + 60)) : 44; return { f, m, t, an, x0: m - an / 2, x1: m + an / 2 }; }), fila = renglones(js, 8), h = (Math.max(0, ...fila) + 1) * 42 + 34;
    const html = js.map((j, i) => $t`<button class="tran ${j.t ? '' : 'vacio'}" data-a="ververso" data-p="transiciones" data-i="${j.f.l.id}" aria-pressed="${ui.foco === 'transiciones' && ui.sel.l === j.f.l.id}" aria-label="Transición de v${j.f.n} a v${j.f.n + 1}" style="left:${j.x0}px;width:${j.an}px;top:${20 + fila[i] * 42}px">${j.t ? `${esc(j.t.de)} ⇀ ${esc(j.t.a)}` : '⇀'}</button>`).join('');
    return { h, html: svg(h, js.map((j) => `<path d="M${j.m} 0V${h}" stroke="var(--rule)"/>`).join('')) + html, nota: $t('a ⇀ b, entre versos') };
  },
  enunciacion() {
    const h = 76, P0 = partesDe();
    const html = P0.map((f, i) => { const v = VOCES.find((q) => q[0] === f.o.voz), ant = P0[i - 1]?.o.voz; return bloqueParte(f, 'enunciacion', `${v ? v[1] : $t('sin marcar')}${f.o.voz && ant && ant !== f.o.voz ? $t(', cambia') : ''}`, !v, 24, 24); }).join('');
    return { h, html };
  },
  /** Una franja por tramo: el nombre se oye al comienzo y sigue, más suave, hasta donde empieza otro. */
  fases() {
    const P0 = partesDe(), h = 84, X = FASES.map(([k]) => k), de = (i) => P0[i]?.o.fas, corridas = []; P0.forEach((f, i) => { if (!de(i)) return; const u = corridas.at(-1); if (u && de(i - 1) === de(i)) u.b = f.x + f.an; else corridas.push({ k: de(i), a: f.x, b: f.x + f.an }); });
    const fondo = corridas.map((q) => `<rect x="${q.a}" y="22" width="${q.b - q.a}" height="34" rx="8" fill="var(--metrica)" opacity="${[0.14, 0.3, 0.5][X.indexOf(q.k)]}"/>`).join('');
    return { h, html: svg(h, fondo) + P0.map((f, i) => { const k = de(i), n = k && FASES[X.indexOf(k)][1]; return bloqueParte(f, `fases ${k && de(i - 1) === k ? 'sigue' : ''}`, k ? n : $t('sin marcar'), !k, 22, 34); }).join(''), nota: corridas.length ? FASES.map(([k, n]) => `${n.toLowerCase()} ${P0.filter((f) => f.o.fas === k).length}`).join(', ') : $t('tocá donde empieza cada tramo') };
  },
  /** Arriba lo que sostiene, en el medio lo que completa, abajo lo que acompaña o une. */
  nucleo: () => ({ h: 96, nota: $t('arriba, lo que sostiene'), html: svg(96, [32, 60].map((y) => `<path d="M0 ${y}H${M.ancho}" stroke="var(--rule)"/>`).join('')) + casasDe('nuc').map(({ w, k, ws, b: [a, b] }) => { const x = doc.nuc[k], t = x ? POR_PALABRA.nucleo.v.find((q) => q[0] === x)[1] : ''; return `<button class="cas nucleo ${x ? 'on' : ''}" tabindex="-1" data-a="ciclo" data-p="nucleo" data-w="${w}" data-v="${x ?? ''}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${t || $t('sin marcar')}" title="${t}" style="left:${a}px;width:${b - a}px">${x ? `<span style="top:${{ n: 5, c: 34 }[x] || 63}px">${cortoNuc(x, b - a)}</span>` : ''}</button>`; }).join('') }),
  /** Una pila por verso, con un bloque por cada cosa que nombra. Abajo, qué pasó con la cantidad al llegar desde el verso anterior. */
  cuanto() {
    const D = densidades(M.c), F = 21, hi = Math.max(3, ...D.map((q) => q.cosas.length)), base = 10 + hi * F, h = base + 36; let c = `<path d="M0 ${base + 1.5}H${M.ancho}" stroke="var(--rule)"/>`;
    const html = M.versos.map((f, i) => {
      const W = Math.max(1, f.v.sil.length) * ui.U, an = Math.min(W - 8, 132), x = f.x + (W - an) / 2;
      D[i].cosas.forEach((w, j) => { const s = doc.isos.find((q) => M.c.doc.iso[w.id]?.includes(q.id)) || quePers(w.id)[0], y = base - (D[i].cosas.length - j) * F; c += `<rect x="${x}" y="${y}" width="${an}" height="${F - 3}" rx="4" fill="${s?.color || 'var(--mute)'}" fill-opacity="${s ? 0.3 : 0.16}" stroke="${s?.color || 'var(--mute)'}" stroke-opacity=".7"/><text x="${x + an / 2}" y="${y + 13.5}" text-anchor="middle" style="fill:var(--ink)">${esc(w.t.length * 7.2 > an ? `${w.t.slice(0, Math.max(1, Math.floor(an / 7.2) - 1))}…` : w.t)}</text>`; });
      return `<button class="bloque voz cuanto ${elegido().l === f.l.id ? 'sel' : ''}" data-a="ververso" data-p="cuanto" data-i="${f.l.id}" aria-label="${$t`Verso ${i + 1}`}: ${cosasN(D[i].cosas.length)}. ${pasoCuanto(D, i)}" style="left:${f.x}px;width:${W}px;top:4px;height:${h - 8}px"><span>${cosasN(D[i].cosas.length)}${i ? `, ${pasoCuanto(D, i)}` : ''}</span></button>`;
    }).join('');
    return { h, html: svg(h, c) + html, nota: $t('más alta, más cosas a la vez') };
  },
  valencia: () => casillas('valencia', 84, (v) => ({ '+': 8, 0: 30, '-': 52 })[v], (v) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/>${v === '0' ? '' : `<path d="M7.5 12h9${v === '+' ? 'M12 7.5v9' : ''}"/>`}${v === '0' ? '<path d="M12 8.6c-2.6 0-2.6 6.8 0 6.8s2.6-6.8 0-6.8z"/>' : ''}</svg>`),
  densidad: () => casillas('densidad', 84, (v) => ({ a: 8, s: 30, c: 52 })[v], (v) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" ${v === 'c' ? 'fill="currentColor"' : ''}/>${v === 's' ? '<circle cx="12" cy="12" r="2.6" fill="currentColor"/>' : ''}</svg>`),
  sorpresa: () => casillas('sorpresa', 84, (v, g) => 70 - 6 * g, (v, g) => `<i style="height:${6 * g + 4}px"></i>`),
  necesidad: () => casillas('necesidad', 84, (v, g) => 70 - 6 * g, (v, g) => `<i style="height:${6 * g + 4}px"></i>`),
  /** Un renglón por cosa que vuelve. Llena: igual. Hueca: variada. */
  repeticion() {
    const rs = repeticiones(M.c.versos), h = Math.max(78, rs.length * 26 + 16);
    const c = rs.map((g, i) => {
      const y = 10 + i * 26, q = g.ws.map((w) => M.caja.get(w));
      return `<path d="M${q[0][0] + 4} ${y + 10}H${q.at(-1)[1] - 4}" stroke="var(--repe)" stroke-width="2" ${g.clase === 'variación' ? 'stroke-dasharray="6 4"' : ''}/>${q.map(([a, b], k) => `<rect x="${a + 2}" y="${y}" width="${b - a - 4}" height="20" rx="5" fill="${g.clase === 'variación' && k ? 'var(--carril)' : 'var(--repe)'}" stroke="var(--repe)" stroke-width="2"/>`).join('')}<text x="${q[0][1] + 6}" y="${y + 6}" style="fill:var(--repe);paint-order:stroke;stroke:var(--carril);stroke-width:4px">${g.clase === 'anáfora' ? $t('anáfora') : ''}</text>`;
    }).join('');
    return { h, html: svg(h, c), nota: rs.length ? `${rs.length} ${rs.length === 1 ? $t('vuelve') : $t('vuelven')}` : $t('nada vuelve') };
  },
  /** Cuántos carriles a la vista cambian al entrar en cada verso. */
  cruces() {
    const h = 88, n = Object.keys(M.cam).length, max = Math.max(1, ...M.cru.map((k) => k.length));
    const html = M.versos.map((f, i) => { const k = M.cru[i].length, an = Math.max(1, f.v.sil.length) * ui.U; return i ? $t`<button class="cruce ${k === max && k > 1 ? 'pico' : ''}" data-a="cruce" data-n="${i}" aria-label="Verso ${f.n}: ${k} ${k === 1 ? $t('carril cambia') : $t('carriles cambian')}" style="left:${f.x}px;width:${an}px"><i style="height:${Math.round((k / Math.max(1, n)) * 56) + 2}px"></i><span>${k} de ${n}: ${M.cru[i].slice(0, 9).map((p) => NOMBRES[p].toLowerCase()).join(', ') || $t('nada cambia')}</span></button>` : ''; }).join('');
    return { h, html, nota: $t('carriles que cambian') };
  },
  relieve: () => casillas('relieve', 84, (v, g) => 38 - 3 * g, (v, g) => `<i style="height:${6 * g + 6}px;opacity:${Math.min(1, 0.2 + g * 0.09)}"></i>`),
  subtexto: () => casillas('subtexto', 76, () => 26, (v) => ({ d: $t('dicho'), s: $t('sugerido'), c: $t('callado') })[v]),
  /** El verso en el medio: abajo lo que lo sostiene, arriba lo que se desprende. */
  implicito() {
    const vivas = doc.inf.filter((q) => M.caja.has(q.w)).map((q) => { const [a, b] = M.caja.get(q.w), x = (a + b) / 2, an = Math.min(230, Math.max(96, 34 + (q.t || $t('por escribir')).length * 7)); return { ...q, x, x0: x, x1: x + an, an }; });
    const arr = vivas.filter((q) => q.tipo !== 'pre'), aba = vivas.filter((q) => q.tipo === 'pre'), fa = renglones(arr, 10), fb = renglones(aba, 10), P = 62;
    const na = Math.max(0, ...fa) + 1, nb = Math.max(0, ...fb) + 1, eje = 12 + na * P + 14, h = eje + 22 + nb * P + 12;
    let c = `<path d="M0 ${eje - 15}H${M.ancho}M0 ${eje + 15}H${M.ancho}" stroke="var(--rule)"/>`, t = '';
    const ficha = (q, y, f) => { t += fichaInf(q, `left:${q.x0}px;top:${y}px;width:${q.an}px`); c += `<path d="M${q.x} ${eje + (f < 0 ? -15 : 15)}V${f < 0 ? y : y + 8}" stroke="var(--inf-${q.tipo})" stroke-width="2" ${q.tipo === 'pre' ? '' : 'stroke-dasharray="4 4"'}/>`; };
    arr.forEach((q, i) => ficha(q, eje - 18 - (fa[i] + 1) * P, -1)); aba.forEach((q, i) => ficha(q, eje + 22 + fb[i] * P, 1));
    c += [...new Set(vivas.map((q) => q.w))].map((w) => { const [a, b] = M.caja.get(w); return `<text class="poe" x="${(a + b) / 2}" y="${eje + 5}" text-anchor="middle" style="fill:var(--ink);font-size:16px">${esc(palabraDe(w))}</text>`; }).join('');
    return { h, html: svg(h, c) + t, nota: vivas.length ? $t`${aba.length} debajo, ${arr.length} arriba` : $t('lo que el texto no escribe') };
  },
  desvio: () => casillas('desvio', 84, (v, g) => 70 - 6 * g, (v, g) => `<i style="height:${6 * g + 4}px"></i>`),
  indeterminacion: () => casillas('indeterminacion', 76, () => 26, (v) => ({ p: $t('precisa'), v: $t('vaga'), a: $t('ambigua'), e: $t('enigma') })[v]),
  /** El hilo que sigue quien lee: un renglón por isotopía y una curva por salto. Llena si algo une los dos lados. */
  hilo() {
    const H = hilo(M.c), F = 50, fila = (s) => doc.isos.findIndex((q) => q.id === s), y = (s) => 36 + fila(s) * F, col = (s) => doc.isos[fila(s)].color, m = (w) => { const [a, b] = M.caja.get(w); return (a + b) / 2; }, h = Math.max(1, doc.isos.length) * F + 14;
    let c = doc.isos.map((s) => `<path d="M0 ${y(s.id)}H${M.ancho}" stroke="var(--rule)"/>`).join(''), t = doc.isos.map((s) => `<div class="rotulo" style="top:${y(s.id) - 30}px"><span>${esc(s.nombre)}</span></div>`).join('');
    H.saltos.forEach((s) => {
      const p = H.tramos[s.i], q = H.tramos[s.i + 1], x0 = m(s.desde), x1 = m(s.hasta), y0 = y(p.iso), y1 = y(q.iso), mx = (x0 + x1) / 2, r = s.rel[0];
      c += `<path d="M${x0} ${y0}C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}" fill="none" stroke="var(${r ? '--rela' : '--mute'})" stroke-width="${r ? 3 : 1.6}" ${r ? '' : 'stroke-dasharray="5 5"'}/>`;
      t += `<button class="salto ${r ? 'con' : ''}" data-a="${r ? 'rel' : 'unir'}" ${r ? `data-i="${r.id}"` : `data-w="${s.desde}" data-k="${s.hasta}"`} style="left:${mx - 15}px;top:${(y0 + y1) / 2 - 15}px" title="${r ? esc(diceRel(r)) : $t`Unir «${esc(palabraDe(s.desde))}» con «${esc(palabraDe(s.hasta))}»`}" aria-label="${r ? esc(diceRel(r)) : $t`Salto sin vínculo entre ${esc(palabraDe(s.desde))} y ${esc(palabraDe(s.hasta))}`}">${r ? '' : '?'}</button>`;
    });
    H.tramos.forEach((p) => {
      const Y = y(p.iso); c += `<path d="M${m(p.ws[0])} ${Y}H${m(p.ws.at(-1))}" stroke="${col(p.iso)}" stroke-width="4"/>`;
      p.ws.forEach((w) => { for (const s of M.c.doc.iso[w]) if (s !== p.iso && fila(s) >= 0) c += `<path d="M${m(w)} ${Y}V${y(s)}" stroke="${col(s)}" stroke-width="2"/><circle cx="${m(w)}" cy="${y(s)}" r="6" fill="var(--carril)" stroke="${col(s)}" stroke-width="3"/>`; c += `<circle cx="${m(w)}" cy="${Y}" r="7" fill="${col(p.iso)}"/><text class="poe halo" x="${m(w)}" y="${Y - 12}" text-anchor="middle" style="fill:var(--ink)">${esc(palabraDe(w))}</text>`; });
    });
    return { h, html: svg(h, c) + t, nota: H.graf ? $t`${H.graf} ${H.graf === 1 ? $t('salto') : $t('saltos')}, ${H.sem} con vínculo` : doc.isos.length ? $t('sin saltos') : $t('marcá campos de sentido') };
  },
  /** En cada juntura, cinco hebras: llena si continúa, partida si se corta, punteada si falta el dato. */
  fluidez() {
    const fl = fluidez(M.c), h = 104, y = (k) => 17 + k * 18, COL = HEBRA_COL; let c = '';
    const html = fl.map((q, i) => {
      const f = M.versos[i], g = M.versos[i + 1], a = f.x + f.v.sil.length * ui.U + 6, b = g.x - 6, m = (a + b) / 2;
      HEBRAS.forEach(([k], j) => { c += q[k] == null ? `<path d="M${a} ${y(j)}H${b}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="2 6"/>` : q[k] ? `<path d="M${a} ${y(j)}H${b}" stroke="${COL[k]}" stroke-width="5"/>` : `<path d="M${a} ${y(j)}H${m - 9}M${m + 9} ${y(j)}H${b}" stroke="${COL[k]}" stroke-width="5" opacity=".45"/>`; });
      const an = Math.max(1, g.v.sil.length) * ui.U, si = HEBRAS.filter(([k]) => q[k] === true).map((x) => x[1]), no = HEBRAS.filter(([k]) => q[k] === false).map((x) => x[1]);
      return $t`<button class="junta ${ui.foco === 'fluidez' && elegido().l === f.l.id ? 'sel' : ''}" data-a="ververso" data-p="fluidez" data-i="${f.l.id}" aria-label="De v${f.n} a v${g.n}. Continúa: ${lista(si) || $t('nada')}. Se corta: ${lista(no) || $t('nada')}" style="left:${a - 4}px;width:${b - a + 8}px"></button><p class="hebras" style="left:${g.x + 4}px;width:${an - 8}px"><b>continúa</b> ${lista(si) || $t('nada')}<br><b>se corta</b> ${lista(no) || $t('nada')}</p>`;
    }).join('');
    return { h, html: svg(h, c) + html, nota: $t('cinco hebras entre versos') };
  },
  figuracion: () => casillas('figuracion', 76, () => 26, (v) => ({ l: $t('literal'), f: $t('figurada'), d: $t('doble') })[v]),
  /** Flechas: hacia adelante anticipa, hacia atrás retoma. Sin destino, la flecha queda abierta. */
  /** Arriba, hacia dónde empuja cada palabra; debajo, las flechas. La que empuja sin destino termina en el aire. */
  foricidad() {
    const lz = M.laz.filter((q) => q.c === 'fori').map((r) => ({ r, dir: true, cls: 'lazo', t: (der) => [der ? $t('anticipa') : $t('retoma'), der && { c: $t('se cumple'), d: $t('se desvía') }[r.esp], comoLlega(r).toLowerCase()].filter(Boolean).join(', ') }));
    const sueltas = [...M.caja.keys()].filter((w) => ({ ad: 1, at: 1 })[doc.fori[w]] && !lz.some(({ r }) => r.a === w && haciaAdelante(r) === (doc.fori[w] === 'ad'))).map((w) => ({ r: { As: [w], Bs: [] }, w, sin: doc.fori[w] === 'ad' ? 1 : -1, dir: true, cls: 'lazo', raya: '4 5', t: () => $t('abierta') }));
    const fl = flechas([...lz, ...sueltas], 38), ad = fl.rs.filter((q) => q.der).length, h = Math.max(96, 38 + fl.alto + 14), sale = salida('foricidad', h + 6);
    const base = casillas('foricidad', h, () => 6, (v) => `<svg viewBox="0 0 24 24"><path d="${v === '0' ? 'M7 12h10' : v === 'ex' ? 'M10 5H4v15h15v-6M13 4h7v7M20 4l-9 9' : v === 'ad' ? 'M4 12h15M13 6l6 6-6 6' : 'M20 12H5M11 6l-6 6 6 6'}"/></svg>`).html;
    return { h: h + (sale ? 24 : 0), html: base + fl.html + sale, nota: fl.rs.length ? $t`${ad} hacia adelante, ${fl.rs.length - ad} hacia atrás` : $t('sostené una palabra y llevala a otra') };
  },
  /** Una columna por palabra, de 0 a 10. Se toca a la altura del número. */
  relevancia() {
    const h = 124, y = (n) => 110 - n * 9;
    const html = casasDe('imp').map(({ w, k, ws, b: [a, b] }) => { const n = doc.imp[k]; return `<button class="imp" tabindex="-1" data-w="${w}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${n != null ? $t`relevancia ${enEscala(n)}` : $t('sin marcar')}" style="left:${a}px;width:${b - a}px">${n != null ? `<i style="top:${y(n) - (n ? 0 : 3)}px;opacity:${0.3 + n * 0.07}"></i><span style="top:${y(n) - 18}px">${enEscala(n)}</span>` : ''}</button>`; }).join('');
    return { h, html: svg(h, `<path d="M0 ${y(5)}H${M.ancho}M0 110H${M.ancho}" stroke="var(--rule)"/>`) + html, nota: MODOS.find((q) => q[0] === ui.escala)[1] };
  },
  perfil() {
    const L = lecturaPerfil();
    return { h: 230, html: dibujoPerfil(M.ancho, 230, (x) => x, false), nota: !L ? $t('marcá el ánimo') : ui.pf.includes('signo') ? $t`cruza el eje ${L.cruza} ${L.cruza === 1 ? $t('vez') : $t('veces')}` : $t('solo intensidad') };
  },
  /** El color dice la emoción; la altura, la intensidad. Dos colores: una compuesta. */
  emocion() {
    const html = casasDe('emo').map(({ w, k, ws, b: [a, b] }) => { const x = doc.emo[k], g = gradoPropio('emo', k), t = x ? mayus(dichaEmo(k)) : ''; return `<button class="cas emocion ${x ? 'on' : ''}" tabindex="-1" data-a="ciclo" data-p="emocion" data-w="${w}" data-v="${x ?? ''}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${t || $t('sin marcar')}" title="${t}" style="left:${a}px;width:${b - a}px">${x ? `<span style="top:${8 + (10 - (g ?? 5)) * 5}px;${pintaEmo(x)}">${t}</span>` : ''}</button>`; }).join('');
    return { h: 92, html, nota: $t('más arriba, más intensa') };
  },
  /** Arriba se mueve, abajo está quieto; en la segunda línea, si sigue así o tira a cambiar. */
  inercia: () => ({ h: 92, nota: $t('arriba se mueve, abajo está quieto'), html: svg(92, `<path d="M0 45H${M.ancho}" stroke="var(--rule)"/>`) + casasDe('ine').map(({ w, k, ws, b: [a, b] }) => { const x = doc.ine[k], t = x ? dichaIne(k) : ''; return `<button class="cas inercia ${x ? 'on' : ''}" tabindex="-1" data-a="ciclo" data-p="inercia" data-w="${w}" data-v="${x ?? ''}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${t || $t('sin marcar')}" title="${t}" style="left:${a}px;width:${b - a}px">${x ? `<span style="top:${x === 'm' ? 4 : 46}px">${b - a < 72 ? { m: $t('Mov.'), r: $t('Rep.') }[x] : mayus(estadoIne(x))}<small>${cortaIne(gradoPropio('ine', k), b - a)}</small></span>` : ''}</button>`; }).join('') }),
  sentidos: () => casillas('sentidos', 76, () => 26, (v) => POR_PALABRA.sentidos.v.find((q) => q[0] === v)[1].toLowerCase()),
};
/** Las partes desde las que se puede trazar una flecha, abajo de todo. */
const filaUni = (base) => M.uni.map((ws) => { const [a, b] = cajaDe(ws); return `<span class="uni ${ws.includes(elegido().w) ? 'sel' : ''}" style="left:${a + 2}px;width:${b - a - 4}px;top:${base}px">${esc(ws.length > 1 && versosDe(ws, M.c.versos) ? mayus(decirU(ws)) : ws.map(palabraDe).join(' '))}</span>`; }).join('');
/** Dos partes distintas y una flecha de la primera a la segunda: pregunta y respuesta, discrepancia y conciliación, vacío y saturación, ocultamiento y revelación. */
for (const c of ['sie', 'pos', 'pro', 'pre', 'res', 'dis', 'vac', 'rev']) lateral[PAREJAS[c].p] = () => {
  const { p, va } = PAREJAS[c], fl = flechas(M.laz.filter((q) => q.c === c).map((r) => ({ r, dir: true, cls: 'lazo', t: () => (c === 'sie' && r.como ? [{ nota: $t('siembra a la vista'), oculta: $t('siembra desapercibida') }[r.como]] : [['pre', 'pos', 'pro'].includes(c) && comoLlega(r) ? '' : va, comoLlega(r).toLowerCase()]).filter(Boolean).join(', ') }))), n = fl.rs.length, base = fl.alto + 8, h = base + 40;
  return { h, html: filaUni(base) + fl.html + salida(p, h - 22), nota: n ? `${n} ${n === 1 ? $t('pareja') : $t('parejas')}` : $t('tocá dónde empieza, o trazá la flecha') };
};
/** El papel de una parte, tan largo como entre en su casilla. */
const cortoNuc = (x, an) => ({ n: $t('Núcleo'), c: an < 104 ? $t('Compl.') : $t('Complemento'), a: an < 72 ? $t('Antes') : $t('Antes →'), d: an < 86 ? $t('Desp.') : $t('← Después'), p: $t('Puente') })[x];
const cosasN = (n) => (n === 1 ? $t('una cosa') : $t`${n} cosas`);
/** Qué pasó con la cantidad al llegar a este verso. */
const pasoCuanto = (D, i) => { if (!i) return ''; const n = D[i].cosas.length, x = n - D[i - 1].cosas.length; return x > 0 ? $t`suma ${x}` : !x ? $t('igual') : n === 1 ? $t('deja una sola') : $t`resta ${-x}`; };
for (const p of Object.keys(GRAMATICA)) lateral[p] = () => casillasGram(p);
const HEBRA_COL = { frase: 'var(--sintaxis)', sentido: 'var(--rela)', sonido: 'var(--sonido)', pagina: 'var(--metrica)', relato: 'var(--historia)' };
/** Pista de una casilla por palabra; cada toque pasa al valor siguiente y al final la deja sin marcar. */
/** Un carril abierto: un renglón por valor. Tocar un renglón pone ese valor, sin pasar por los otros. */
const estadoIne = (x) => POR_PALABRA.inercia.v.find((q) => q[0] === x)[1].toLowerCase(), tiraIne = (g) => (g == null ? '' : [$t('inercia'), $t('tendencia baja'), $t('tendencia media'), $t('tendencia alta')][pasoDe(g)]);
/** Lo mismo, donde la palabra es corta y no entra. El título de la casilla lo dice entero. */
const cortaIne = (g, an) => (g == null ? '&nbsp;' : an > 100 || !pasoDe(g) ? tiraIne(g) : an > 71 ? [, $t('tend. baja'), $t('tend. media'), $t('tend. alta')][pasoDe(g)] : PASOS[pasoDe(g)]);
const dichaIne = (k, x = doc.ine[k], g = gradoPropio('ine', k)) => (x ? [estadoIne(x), tiraIne(g)].filter(Boolean).join(', ') : '');
const explicaIne = (k) => { const x = doc.ine[k], g = gradoPropio('ine', k); return `<b>${dichaIne(k)}</b>. ${g == null ? $t('Falta decir si sigue así o tira a cambiar.') : pasoDe(g) ? (x === 'r' ? $t('Está quieto, pero tira a moverse: algo lo contiene.') : $t('Se mueve, pero tira a parar o a cambiar de rumbo.')) : x === 'r' ? $t('Está quieto, y nada lo empuja.') : $t('Se mueve siempre igual, tanto que casi no se siente.')}`; };
const controlDe = (campo, o) => (campo === 'nuc' ? '' : campo === 'ine' ? control(campo, { ...o, rot: $t('Cuánto tira a cambiar') }) + `<p class="tenue">${$t('Nada: inercia, sigue como está. Alto: a punto de cambiar.')}</p>` : control(campo, o));
/** Cómo se dice la emoción marcada: en las simples, el nombre ya lleva el grado. */
const dichaEmo = (k) => (doc.emo[k] ? nombreEmo(doc.emo[k], gradoPropio('emo', k)).toLowerCase() : '');
const pintaEmo = (x) => { const [a, b = a] = partesEmo(x).map((k) => primaria(k).c); return `--a:${a};--b:${b}`; };
/** Abierto, un renglón por primaria: una compuesta ocupa dos. */
function subcarrilesEmo() {
  const F = 44, casas = casasDe('emo');
  return { h: 10 + PRIMARIAS.length * F, nota: $t`${PRIMARIAS.length} subcarriles`, html: PRIMARIAS.map((e, i) => { const y = 8 + i * F; return `<i class="raya" style="top:${y + F - 4}px"></i>${casas.map(({ w, k, ws, b: [a, b] }) => { const on = partesEmo(doc.emo[k]).includes(e.k); return `<button class="subc emo ${on ? 'on' : ''}" tabindex="-1" data-a="emo" data-p="emocion" data-w="${w}" data-k="${e.k}" data-j="1" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${e.n}" aria-pressed="${on}" style="left:${a}px;width:${b - a}px;top:${y + 14}px;--a:${e.c};--b:${e.c}">${on ? esc(mayus(dichaEmo(k))) : ''}</button>`; }).join('')}<div class="rotulo" style="top:${y - 4}px"><span>${e.n}</span></div>`; }).join('') };
}
/** La rueda: ocho gajos, la opuesta enfrente; hacia afuera, más intensa. Un toque elige qué se siente y cuánto. */
function menuEmo(w) {
  const q = llave(w, 'emo'), x = doc.emo[q], ps = partesEmo(x), g = gradoPropio('emo', q), dos = compuesta(x) || ui.emoDos, R = [34, 66, 98, 136], pt = (r, t) => `${(r * Math.sin(t)).toFixed(1)} ${(-r * Math.cos(t)).toFixed(1)}`, G = [2, 5, 8];
  const gajos = PRIMARIAS.map((e, i) => { const t0 = (i - 0.5) * Math.PI / 4, t1 = t0 + Math.PI / 4, on = ps.includes(e.k); return `<g class="${on ? 'on' : ''}" style="--a:${e.c}">${G.map((v, n) => `<path class="n${n} ${on && pasoDe(g ?? 5) === n + 1 ? 'este' : ''}" role="button" tabindex="0" data-a="emo" data-w="${w}" data-k="${e.k}" data-g="${v}" aria-pressed="${on && pasoDe(g ?? 5) === n + 1}" aria-label="${e.grados[n]}" d="M${pt(R[n], t0)}L${pt(R[n + 1], t0)}A${R[n + 1]} ${R[n + 1]} 0 0 1 ${pt(R[n + 1], t1)}L${pt(R[n], t1)}A${R[n]} ${R[n]} 0 0 0 ${pt(R[n], t0)}Z"/>`).join('')}<text x="${(100 * Math.sin((t0 + t1) / 2)).toFixed(1)}" y="${(-100 * Math.cos((t0 + t1) / 2) + 4).toFixed(1)}" text-anchor="middle">${e.n}</text></g>`; }).join('');
  const marco = ps.map((k) => { const i = PRIMARIAS.findIndex((e) => e.k === k), n = pasoDe(g ?? 5) - 1, t0 = (i - 0.5) * Math.PI / 4, t1 = t0 + Math.PI / 4; return n < 0 ? '' : `<path class="marco" d="M${pt(R[n], t0)}L${pt(R[n + 1], t0)}A${R[n + 1]} ${R[n + 1]} 0 0 1 ${pt(R[n + 1], t1)}L${pt(R[n], t1)}A${R[n]} ${R[n]} 0 0 0 ${pt(R[n], t0)}Z"/>`; }).join('');
  const lista = `<div class="listae"><p>${dos ? $t('Todas las compuestas') : $t('Todas las simples, de menos a más')}</p>${dos ? `<ul class="dose">${EMOCIONES.filter(([k]) => compuesta(k)).map(([k, n]) => `<li><button data-a="emok" data-w="${w}" data-k="${k}" aria-pressed="${k === x}"><b>${n}</b> ${partesEmo(k).map((q) => primaria(q).n.toLowerCase()).join(' + ')}</button></li>`).join('')}</ul>` : `<ul>${PRIMARIAS.map((e) => `<li>${e.grados.map((n, i) => `<button data-a="emo" data-w="${w}" data-k="${e.k}" data-g="${G[i]}" aria-pressed="${ps[0] === e.k && pasoDe(g ?? 5) === i + 1}">${n}</button>`).join('')}</li>`).join('')}</ul>`}</div>`;
  const una = !dos && ps.length === 1 ? `<div class="pasos emos" role="group" aria-label="${$t('Grado')}">${primaria(ps[0]).grados.map((n, i) => `<button data-a="emo" data-w="${w}" data-k="${ps[0]}" data-g="${G[i]}" aria-pressed="${g != null && pasoDe(g) === i + 1}">${n}</button>`).join('')}</div>` : '';
  const con = dos && ps.length === 1 ? `<p class="tenue">${$t`${primaria(ps[0]).n} con…`}</p><div class="fila emos">${conOtra(ps[0]).map((c) => `<button data-a="emo" data-w="${w}" data-k="${c.otra}" data-j="1">${primaria(c.otra).n.toLowerCase()}: <b>${c.n.toLowerCase()}</b></button>`).join('')}</div>` : '';
  return `<div class="emocion-menu"><div class="pasos" role="group" aria-label="${$t('Simple o compuesta')}">${[['', $t('Simple')], ['1', $t('Compuesta')]].map(([k, n]) => `<button data-a="emodos" data-w="${w}" data-k="${k}" aria-pressed="${!!k === !!dos}">${n}</button>`).join('')}</div><p class="tenue">${dos ? (ps.length < 2 ? (ps.length ? $t('Tocá la segunda en la rueda, o elegí abajo.') : $t('Tocá dos emociones en la rueda.')) : $t('Tocá otra para reemplazar la segunda, o una de las dos para sacarla.')) : $t('Tocá una emoción: hacia afuera, más intensa. Enfrente está su opuesta.')}</p><svg class="ruedae" viewBox="-140 -140 280 280" role="group" aria-label="${$t('Rueda de las emociones')}">${gajos}${marco}</svg>${una}${con}${x && (dos ? ps.length > 1 : ui.escala !== 'palabras') ? control('emo', { rot: $t('Intensidad') }) : ''}${x ? `<div class="fila"><button data-a="sinemo" data-w="${w}">${$t('Quitar la emoción')}</button></div>` : ''}${lista}</div>`;
}
/** Qué es la emoción marcada, en una o dos oraciones. */
function explicaEmo(k) {
  const x = doc.emo[k], g = gradoPropio('emo', k), ps = partesEmo(x).map(primaria); if (!x) return '';
  if (ps.length > 1) return `<b>${nombreEmo(x).toLowerCase()}</b>${g == null ? '' : `, ${sobre(g)}`}. ${$t`Compuesta: ${ps[0].n.toLowerCase()} y ${ps[1].n.toLowerCase()}`}${[, $t(', vecinas en la rueda.'), $t(', con otra en el medio.'), $t(', bastante alejadas en la rueda.'), $t(', que son opuestas: conviven sin anularse.')][distanciaEmo(x)]}`;
  const e = ps[0], i = g == null ? 1 : Math.max(1, pasoDe(g)) - 1; return `<b>${e.grados[i].toLowerCase()}</b>${g == null || ui.escala === 'palabras' ? '' : `, ${sobre(g)}`}. ${mayus(e.d)}. ${$t`Simple: ${e.grados.map((n, j) => (j === i ? `<b>${n.toLowerCase()}</b>` : n.toLowerCase())).join(' → ')}.`} ${$t`Su opuesta es ${primaria(opuesta(e.k)).n.toLowerCase()}.`}`;
}
function subcarriles(p) {
  if (GRAMATICA[p]) return familias(p); if (p === 'emocion') return subcarrilesEmo();
  const { campo, v } = POR_PALABRA[p], F = 50, h = 10 + v.length * F;
  const html = v.map(([k, n], i) => { const y = 8 + i * F; return `<i class="raya" style="top:${y + F - 4}px"></i>${casasDe(campo).map(({ w, k: q, ws, b: [a, b] }) => `<button class="subc ${doc[campo][q] === k ? 'on' : ''}" tabindex="-1" data-a="fijar" data-p="${p}" data-w="${w}" data-k="${k}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${n}" aria-pressed="${doc[campo][q] === k}" style="left:${a}px;width:${b - a}px;top:${y + 16}px">${doc[campo][q] === k ? esc(ws.map(palabraDe).join(' ')) + raya(gradoPropio(campo, q)) : ''}</button>`).join('')}<div class="rotulo" style="top:${y - 4}px"><span>${n}</span></div>`; }).join('');
  return { h, html, nota: $t`${v.length} subcarriles` };
}
/** El grado que quien marca eligió; en los escalones, solo si es más fino que el nombre. */
const gradoPropio = (campo, w) => (doc.gra[campo]?.[w] == null && doc[campo][w] !== '0' ? null : gradoPuesto(doc, campo, w));
/** Una celda por unidad. w: la palabra que la representa; k: con qué nombre se guarda su marca. */
const casasDe = (campo) => (porUnidad(campo) ? M.uni : [...M.caja.keys()].map((w) => [w])).map((ws) => ({ w: conPeso(ws, M.c.versos, doc.lengua)[0], k: porUnidad(campo) ? planoEn(ws, escalaU(ws)) : ws[0], ws, b: cajaDe(ws) })).filter((q) => q.b);
/** Un bloque por parte, en los carriles que no van palabra por palabra: versos o, con otra medida, sus unidades. */
function partesDe() {
  const m0 = ui.medida === 'palabra' ? 'verso' : ui.medida;
  return partir(M.c.versos, m0, doc.lengua, ui.tramo).map((ws) => {
    const m = ui.tramo && ws.join() === ui.tramo.join() ? escalaP(ws) : m0, i = M.versos.findIndex((f) => palabrasDe(f.l).some((w) => w.id === ws[0])), f = M.versos[i], todo = m === 'verso' && ws.length === palabrasDe(f.l).length, b = todo ? [f.x, f.x + Math.max(1, f.v.sil.length) * ui.U] : cajaDe(ws);
    return b && { ws, m, i, l: f.l.id, o: objetoDe(ws, m), u: m === 'verso' ? '' : extremos(entera(ws, m)), k: m === 'verso' ? f.l.id : planoEn(ws, m), x: b[0], an: b[1] - b[0] };
  }).filter(Boolean);
}
const bloqueParte = (f, p, t, vacio, top, alto) => `<button class="bloque voz ${p} ${vacio ? 'vacio' : ''} ${(f.u ? f.ws.includes(elegido().w) : elegido().l === f.l) ? 'sel' : ''}" data-a="${p === 'enunciacion' ? 'vozverso' : 'ververso'}" data-p="${p.split(' ')[0]}" data-i="${f.l}" data-m="${f.m}" ${f.u ? `data-u="${f.u}"` : ''} style="left:${f.x}px;width:${f.an}px;top:${top}px;height:${alto}px">${t}${vacio || p === 'enunciacion' || p.startsWith('fases') ? '' : raya(gradoVerso(f.o, PROPIA[p]))}</button>`;

// ---------- lo que está marcado en otra escala ----------
const campoDe = (p) => POR_PALABRA[p]?.campo || { relevancia: 'imp', isos: 'iso', personajes: 'per' }[p], conEscala = (p) => !!PROPIA[p] || (!!campoDe(p) && porUnidad(campoDe(p)));
/** Todas las marcas de un carril, con su escala: { m, ws, k, o }. */
const conMedida = (p) => p === 'actantes' || conEscala(p);
function marcasDe(p) {
  const c = campoDe(p), z = PROPIA[p], ab = M.c.abiertos.map(({ p: o, ws }) => ({ m: o.m, ws, k: o.id, o }));
  if (p === 'actantes') return [...[...M.caja.keys()].map((w) => ({ m: 'palabra', ws: [w], k: w })), ...ab].filter((q) => doc.micro.some((m) => rolesDe(m, q.k).length));
  return z ? [...M.versos.map((f) => ({ m: 'verso', ws: palabrasDe(f.l).map((w) => w.id), k: f.l.id, o: f.l })), ...ab].filter((q) => tiene(q.o, z)) : [...[...M.caja.keys()].map((w) => ({ m: 'palabra', ws: [w], k: w })), ...ab].filter((q) => doc[c][q.k] != null);
}
/** El valor de una marca, en una palabra o dos. */
function diceMarca(p, { k, o }) {
  if (p === 'actantes') return doc.micro.filter((m) => rolesDe(m, k).length).map((m) => `${lista(rolesDe(m, k).map(papel))}${doc.micro.length > 1 ? ` (${m.nombre})` : ''}`).join('; ');
  if (p === 'isos') return doc.isos.filter((s) => doc.iso[k].includes(s.id)).map((s) => s.nombre).join(', '); if (p === 'personajes') return doc.pers.filter((s) => doc.per[k].includes(s.id)).map((s) => s.nombre).join(', '); if (p === 'relevancia') return enEscala(doc.imp[k]);
  if (p === 'lector') return [LECTOR.find((x) => x[0] === o.lec.e)?.[1].toLowerCase(), o.lec.t].filter(Boolean).join(': '); if (PROPIA[p]) return DICHO[p][o[PROPIA[p]]];
  if (p === 'emocion') return dichaEmo(k); if (p === 'inercia') return dichaIne(k);
  return POR_PALABRA[p].v.find((x) => x[0] === doc[campoDe(p)][k])?.[1].toLowerCase() || '';
}
const vecesDe = (ws) => new Set(ws.map((w) => versoCon(w)?.id)).size, ALTO_NIDO = 25, ROT_NIDO = 20;
const nombreNivel = (r) => MEDIDAS[r]?.[3] || (r > 2 ? $t('Varios versos') : $t('Varias palabras'));
/** Cuánto pinta una marca, de 0 a 100: más alto, más oscuro. Lo que no tiene orden pinta parejo. */
function tinta(p, k, o) {
  if (p === 'relevancia') return doc.imp[k] * 10; if (p === 'tension') return { baja: 0, igual: 50, sube: 100 }[o.ten];
  const c = campoDe(p), P = POLOS[c], e = ESCALONES[c] || ORDEN[c] || (P && [P[0], '0', P[1]]), i = e ? e.indexOf(doc[c][k]) : -1; return i < 0 ? 30 : (i / (e.length - 1)) * 100;
}
/**
 * El carril como un pentagrama: cada nivel (estrofa, verso, frase, grupo, palabra) tiene su línea, de la parte más larga a la más corta, y en ella
 * un bloque tan largo como la parte que abarca. El nivel que se está marcando va en su lugar, con el dibujo de siempre. Aparecen los niveles que
 * tienen marcas o, con «Niveles», todos: así se marca cualquiera sin cambiar antes la columna. Tocar un bloque o el nombre del nivel lleva la columna ahí.
 */
function nidos(p, h) {
  if (!conEscala(p) || p === 'personajes') return null; const iso = p === 'isos', todos = !iso && ui.niveles.includes(p);
  const aca = new Set((PROPIA[p] ? partesDe() : casasDe(campoDe(p))).map((q) => q.k)), R = PROPIA[p] && ui.medida === 'palabra' ? VERSO : rango(ui.medida), filas = new Map(todos ? MEDIDAS.flatMap((_, r) => (PROPIA[p] && !r ? [] : [[r, []]])) : []);
  for (const q of marcasDe(p)) if (!aca.has(q.k)) { const r = rango(q.m, vecesDe(q.ws)); filas.set(r, [...(filas.get(r) || []), q]); } if (!filas.size) return null;
  const mia = filas.get(R) || []; filas.delete(R); const niveles = [...filas].sort((a, b) => b[0] - a[0]), sobre = iso ? [] : niveles.filter(([r]) => r > R), bajo = iso ? niveles : niveles.filter(([r]) => r < R);
  const caja = (q, y, vacia) => {
    const [a, b] = cajaDe(q.ws), t = vacia ? '' : q.s ? q.s.nombre : diceMarca(p, q), di = `${esc(mayus(decirU(q.ws)))}: ${esc(t || $t('sin marcar'))}`, gm = !vacia && GRAMATICA[p] && valorDe(p, doc[campoDe(p)][q.k]), n = vacia || q.s || gm ? 0 : tinta(p, q.k, q.o), g = vacia || q.s ? null : PROPIA[p] ? gradoVerso(q.o, PROPIA[p]) : p === 'relevancia' ? null : gradoPropio(campoDe(p), q.k);
    return `<button class="nido ${gm ? 'gram' : ''} ${vacia ? 'vacio' : ''} ${n > 55 ? 'osc' : ''}" tabindex="-1" data-a="nido" data-p="${p}" data-m="${q.m}" data-u="${extremos(q.ws)}" ${q.k ? `data-k="${q.k}"` : ''} aria-label="${di}" title="${di}" style="${q.s ? `--c:${q.s.color};` : ''}${gm ? `--e:${tonoG(p, gm.f.i)};` : ''}--t:${Math.round(n)};left:${a + 1}px;width:${b - a - 2}px;top:${y}px"><span>${esc(gm ? rotuloG(p, gm.k, b - a - 6) : t)}</span>${raya(g)}</button>`;
  };
  const dibuja = (qs, r, y) => { // las que se cruzan en un mismo nivel bajan un renglón: ninguna tapa a otra
    const xs = qs.flatMap((q) => (iso ? doc.isos.filter((s) => doc.iso[q.k].includes(s.id)).map((s) => ({ ...q, s })) : [q])), en = renglones(xs.map((q) => { const [x0, x1] = cajaDe(q.ws); return { x0, x1 }; }), 0), con = new Set(qs.map((q) => q.k));
    const libres = todos && Number.isInteger(r) ? partir(M.c.versos, ESCALAS[r], doc.lengua).filter((ws) => !con.has(planoEn(ws, ESCALAS[r])) && !(PROPIA[p] && r === VERSO && con.has(versoCon(ws[0])?.id))) : [];
    return { html: libres.map((ws) => caja({ ws, m: ESCALAS[r] }, y, true)).join('') + xs.map((q, i) => caja(q, y + en[i] * ALTO_NIDO)).join(''), n: Math.max(1, ...en.map((x) => x + 1)) };
  };
  let y = 0, html = '';
  const rotulo = (r, act) => `<div class="rotulo linea ${act ? 'act' : ''}" style="top:${y}px">${Number.isInteger(r) && !act ? `<button data-a="alnivel" data-k="${ESCALAS[r]}">${nombreNivel(r)}</button>` : `<span>${nombreNivel(r)}</span>`}</div>`;
  const fila = ([r, qs]) => { const d = dibuja(qs, r, y + ROT_NIDO); html += rotulo(r) + d.html; y += ROT_NIDO + d.n * ALTO_NIDO + 5; };
  sobre.forEach(fila); if (!iso) { html += rotulo(R, true); y += ROT_NIDO; } const sube = y; y += h; if (mia.length) { const d = dibuja(mia, -0.5, y); html += d.html; y += d.n * ALTO_NIDO; } y += 4; bajo.forEach(fila);
  return { h: y + 4, sube, html };
}
/** Las palabras de una parte sin marca propia que repiten todas la misma: es una sola marca escrita muchas veces. */
function sube(p) {
  const c = campoDe(p), u = unidadDe(ui.sel.w); if (!c || p === 'isos' || PROPIA[p] || escalaU(u) === 'palabra' || doc[c][llave(ui.sel.w, c)] != null) return null;
  const ws = conPeso(u, M.c.versos, doc.lengua), con = u.filter((w) => doc[c][w] != null), v = (w) => `${doc[c][w]}/${gradoPuesto(doc, c, w)}`; return ws.length > 1 && ws.length === con.length && con.every((w) => ws.includes(w) && v(w) === v(ws[0])) ? ws : null;
}
/** La escala de lo que se marca, con un punto en las que ya tienen algo acá; y qué dicen esas otras. */
function escalas(p) {
  if (!conMedida(p)) return ''; const u = PROPIA[p] ? unidadP() : unidadDe(ui.sel.w), m = PROPIA[p] ? escalaP(unidadDe(ui.sel.w)) : escalaU(u), S = new Set(entera(u, m)), k = PROPIA[p] ? (m === 'verso' ? versoCon(u[0])?.id : planoEn(u, m)) : planoEn(u, m);
  const otras = marcasDe(p).filter((q) => q.k !== k && q.ws.some((w) => S.has(w))), con = new Set(otras.map((q) => q.m)), n = otras.length - 6;
  return alcance(MEDIDAS.filter(([x]) => !PROPIA[p] || x !== 'palabra').map(([x, , , t]) => `<button data-a="enescala" data-k="${x}" aria-pressed="${x === m}" class="${con.has(x) ? 'con' : ''}">${t}</button>`), $t('Vale para'))
    + (sube(p) ? `<div class="fila"><button data-a="subir" data-p="${p}">${$t('Sus palabras repiten la misma marca: pasarla a la parte entera')}</button></div>` : '')
    + (otras.length ? `<p class="otras"><b>${$t('En otra escala')}</b> ${otras.slice(0, 6).map((q) => `${esc(decirU(q.ws))}: ${esc(diceMarca(p, q))}`).join('; ')}${n > 0 ? $t`, y ${n} más` : ''}.</p>` : '');
}
// ---------- la gramática de la oración ----------
const TONOS = ['#356aac', '#317a4d', '#77777c', '#1f7480', '#c8443a', '#9a5b00', '#6d4f9c', '#a03d63', '#5f6b1e', '#8a6d3b'], TONO_DE = { funsin: [0, 4, 1, 5, 2, 6], oracional: [0, 7, 5, 4, 1, 2], diatesis: [0, 4, 3, 2], foco: [4, 0, 2, 6] };
/** El color de una familia, el mismo en pantalla y en papel. */
const tonoG = (p, i) => TONOS[(TONO_DE[p]?.[i] ?? i) % TONOS.length];
/** El nombre que entra en ese ancho: entero, abreviado o el de su familia. */
const rotuloG = (p, k, ancho) => { const x = valorDe(p, k); return x ? [x.n, x.a, x.f.a].find((t) => t.length * 7 + 8 <= ancho) || x.f.a.slice(0, Math.max(1, Math.floor((ancho - 8) / 7))) : ''; };
const casillaG = (p, { w, k, ws, b: [a, b] }, que = '') => { const x = doc[campoDe(p)][k], q = valorDe(p, x), t = esc(ws.map(palabraDe).join(' ')); return `<button class="${que || 'cas'} gram ${p} ${q ? 'on' : ''}" tabindex="-1" data-a="ciclo" data-p="${p}" data-w="${w}" data-v="${x ?? ''}" aria-label="${t}: ${q ? esc(q.n) : $t('sin marcar')}" title="${q ? esc(q.n) : ''}" style="left:${a}px;width:${b - a}px${q ? `;--e:${tonoG(p, q.f.i)}` : ''}">${q ? `<span style="top:20px">${esc(rotuloG(p, x, b - a))}</span>` : ''}</button>`; };
function casillasGram(p) {
  const n = marcasDe(p).length; return { h: 64, html: casasDe(campoDe(p)).map((q) => casillaG(p, q)).join(''), nota: n ? (n === 1 ? $t('una marca') : $t`${n} marcas`) : DICE[p] };
}
/** Abierto, un renglón por familia. */
function familias(p) {
  const F = 50, c = campoDe(p), fs = ofrece(p, doc.lengua, ui.medida === 'palabra' && !ui.tramo), casas = casasDe(c);
  const html = fs.map((f, i) => { const y = 8 + i * F; return `<i class="raya" style="top:${y + F - 4}px"></i>${casas.map(({ w, k, ws, b: [a, b] }) => { const x = doc[c][k], on = valorDe(p, x)?.fam === f.k; return `<button class="subc gram ${on ? 'on' : ''}" tabindex="-1" data-a="gram" data-p="${p}" data-w="${w}" data-k="${on ? x : f.xs[0]?.k || ''}" aria-label="${esc(ws.map(palabraDe).join(' '))}: ${f.n}" aria-pressed="${on}" style="left:${a}px;width:${b - a}px;top:${y + 16}px;--e:${tonoG(p, f.i)}">${on ? esc(rotuloG(p, x, b - a)) : ''}</button>`; }).join('')}<div class="rotulo" style="top:${y - 6}px"><span>${f.n}</span></div>`; }).join('');
  return { h: 10 + fs.length * F, html, nota: $t`${fs.length} familias` };
}
/** Las palabras de una parte, con sus signos, y si abre o cierra su oración. */
const conSignos = (ws) => { const s = new Set(ws), g = entera(ws, 'frase'); return [M.c.versos.flatMap((f) => f.ws).filter((w) => s.has(w.id)), { abre: g[0] === ws[0] && ws.length < g.length, cierra: g.at(-1) === ws.at(-1) && ws.length < g.length }]; };
/** El menú: a mano, lo más probable y lo último que se usó; después, las familias, que se despliegan. */
function menuGram(p, w) {
  const ws = unidadDe(w), sola = escalaU(ws) === 'palabra', fs = ofrece(p, doc.lengua, sola), hay = new Set(fs.flatMap((f) => f.xs.map((x) => x.k))), act = doc[campoDe(p)][llave(w, campoDe(p))], [os, sig] = conSignos(ws);
  const cerca = [...new Set([act, ...sugiere(p, os, doc.lengua, { ...sig, sola }), ...(ui.usadas?.[p] || [])])].filter((k) => hay.has(k)).slice(0, 6);
  return `<div class="gramatica">${sola || p === 'oracional' ? '' : `<p class="tenue">${$t('¿El corte no es ese? En la fila de las palabras, deslizá por las justas y volvé acá.')}</p>`}${cerca.length ? `<p class="tenue">${$t('A mano: lo más probable y lo último que usaste.')}</p>` : ''}${arbol(`g-${p}`, fs.map((f) => ({ ...f, d: f.d })), act, cerca, 'gram', `${p}/${w}`).replace(/class="fam f-(\w+)"/g, (_, k) => `class="fam" style="--e:${tonoG(p, fs.find((f) => f.k === k).i)}"`)}</div>`;
}
function casillas(p, h, alto, dibujo) {
  const { campo, v } = POR_PALABRA[p];
  const html = casasDe(campo).map(({ w: wi, k, ws, b: [a, b] }) => {
    const w = { id: wi, t: ws.map(palabraDe).join(' ') }, x = doc[campo][k], g = gradoPuesto(doc, campo, k), propio = gradoPropio(campo, k);
    return `<button class="cas ${p} ${x != null ? 'on' : ''}" tabindex="-1" data-a="ciclo" data-p="${p}" data-w="${w.id}" data-v="${x ?? ''}" aria-label="${esc(w.t)}: ${x == null ? $t('sin marcar') : v.find((q) => q[0] === x)[1] + (g == null ? '' : `, ${enEscala(g)}`)}" style="left:${a}px;width:${b - a}px">${x == null ? '' : `<span style="top:${alto(x, g ?? 5)}px">${dibujo(x, g ?? 5)}</span>${['sorpresa', 'necesidad', 'relieve', 'desvio'].includes(p) ? '' : raya(propio)}`}</button>`;
  }).join('');
  const eje = p !== 'valencia' && p !== 'densidad' ? '' : svg(h, `<path d="M0 41H${M.ancho}" stroke="var(--rule)"/>`);
  return { h, html: eje + html, nota: { escala: $t('lo grande y lo mínimo'), valencia: $t('⊕ arriba, ⊖ abajo'), densidad: $t('○ arriba, ● abajo'), sorpresa: $t('alta: inesperada'), relieve: $t('alta: figura'), necesidad: $t('alta: necesaria'), desvio: $t('alta: singular') }[p] };
}
// ---------- perfil ----------

const PF_ALTO = 0.4; // la curva usa este tramo del alto a cada lado del eje
const bloqueVerso = (f, p, t, vacio, top, alto) => `<button class="bloque voz ${p} ${vacio ? 'vacio' : ''} ${elegido().l === f.l.id ? 'sel' : ''}" data-a="ververso" data-p="${p}" data-i="${f.l.id}" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * ui.U}px;top:${top}px;height:${alto}px">${t}${vacio ? '' : raya(gradoVerso(f.l, { estructura: 'fun', tension: 'ten', lector: 'lec', intencion: 'mot', actos: 'acto' }[p.split(' ')[0]]))}</button>`;
const DICHO = { fases: Object.fromEntries(FASES.map(([k, t]) => [k, t.toLowerCase()])), valencia: { 1: $t('positivo'), 0: $t('neutro'), '-1': $t('negativo') }, densidad: { 1: $t('abstracto'), 0: $t('cargado'), '-1': $t('concreto') }, estructura: Object.fromEntries(ESTRUCTURA.map(([k, t]) => [k, t.toLowerCase()])), tension: { sube: $t('tensa'), igual: $t('sostiene'), baja: $t('relaja') }, rima: { suelto: $t('suelto'), asonante: $t('rima asonante'), consonante: $t('rima consonante') }, cadencia: { sube: $t('la voz sube'), baja: $t('la voz baja'), sigue: $t('queda en el aire') }, escala: { 1: $t('grande'), 0: $t('neutro'), '-1': $t('mínimo') }, ambito: { 1: $t('afuera'), 0: $t('neutro'), '-1': $t('adentro') }, relieve: { 1: $t('figura'), 0: $t('plano medio'), '-1': $t('fondo') }, subtexto: { 1: $t('callado'), 0: $t('sugerido'), '-1': $t('dicho') }, figuracion: { 1: $t('figurado'), 0: $t('doble'), '-1': $t('literal') }, dinamica: { 1: $t('narra'), 0: $t('neutro'), '-1': $t('describe') }, foricidad: { 1: $t('anticipa'), 0: $t('neutro'), '-1': $t('retoma') }, sorpresa: { 1: $t('inesperado'), 0: $t('abierto'), '-1': $t('esperado') }, desvio: { 1: $t('singular'), 0: $t('desvío'), '-1': $t('norma') }, necesidad: { 1: $t('necesario'), 0: $t('favorece'), '-1': $t('prescindible') }, enunciacion: Object.fromEntries(VOCES), intencion: Object.fromEntries(INTENCIONES.map(([k, t]) => [k, t.toLowerCase()])), actos: Object.fromEntries(ACTOS.map(([k, t]) => [k, t.toLowerCase()])), lector: Object.fromEntries(LECTOR.map(([k, t]) => [k, t.toLowerCase()])), historia: Object.fromEntries(RITMOS.map(([k, t]) => [k, t.toLowerCase()])), sintaxis: { larga: $t('cierra con pausa larga'), breve: $t('cierra con pausa breve'), sigue: $t('la frase sigue') } };
/** Qué valores predominantes cambian de un verso al siguiente: propuestas para nombrar la transición. */
function pasos(i) {
  const N = Object.fromEntries(['valencia', 'densidad', 'escala', 'ambito', 'tension', 'dinamica', 'relieve', 'subtexto', 'figuracion', 'enunciacion', 'intencion'].map((k) => [k, DICHO[k]]));
  const e = estados(M.c, Object.keys(N)); return Object.keys(e).filter((p) => e[p][i] != null && e[p][i + 1] != null && e[p][i] !== e[p][i + 1]).map((p) => [N[p][e[p][i]], N[p][e[p][i + 1]]]);
}
/** Una reposición con su signo. */
const fichaInf = (q, estilo) => `<button class="inf t-${q.tipo}" data-a="inf" data-i="${q.id}" aria-pressed="${ui.foco === 'implicito' && ui.inf === q.id}" ${estilo ? `style="${estilo}"` : ''} title="${esc(q.t)}"><span>${esc(conSigno(q, q.t || $t('por escribir')))}</span></button>`;
/** Tres columnas: lo que ya estaba, lo que dice, lo que se desprende. */
function textoInvisible() {
  const filas = tresTextos(M.versos.map((f) => palabrasDe(f.l)), doc.inf), viva = (w) => doc.inf.some((q) => q.w === w);
  return $t`<div class="tres" style="width:${$('mesa').clientWidth}px"><h2>Ya estaba</h2><h2>Dice</h2><h2>Se desprende</h2>${filas.map((r, i) => {
    const f = M.versos[i], otra = i && M.c.versos[i].estrofa !== M.c.versos[i - 1].estrofa ? $t(' otra') : '';
    return `<div class="a${otra}">${r.antes.map((q) => fichaInf(q)).join('')}</div><p class="d${otra}">${r.ws.map((w) => `<span class="ti ${viva(w.id) ? 'con' : ''} ${elegido().w === w.id ? 'sel' : ''} ${M.luz && !M.luz.has(w.id) ? 'lejos' : ''}" data-l="${f.l.id}" data-w="${w.id}">${esc(`${w.pre || ''}${w.t}${w.post || ''}`)}</span>`).join(' ')}</p><div class="p${otra}">${r.despues.map((q) => fichaInf(q)).join('')}</div>`;
  }).join('')}</div>`;
}
const palabrasPerfil = () => M.versos.flatMap((f) => palabrasDe(f.l).filter((w) => M.caja.has(w.id)).map((w) => { const [a, b] = M.caja.get(w.id); return { w: w.id, x: (a + b) / 2, n: f.n }; }));
const capasPerfil = () => Object.fromEntries(PERFIL.map(([k]) => [k, ui.pf.includes(k)]));
/** Los puntos, después del filtro del perfil. */
const puntosPerfil = (curva) => { const pasa = quePasa(), pf = capasPerfil(); return puntos(doc, pf.signo ? conPartes(M.c, 'val', palabrasPerfil(), ui.tramo ? 'tramo' : ui.medida) : palabrasPerfil(), pf, curva).filter((p) => (p.ws || [p.w]).some((w) => pasa.has(w))); };
/** Palabras y partes más largas, para el plano: cada punto cruza dos marcas de una misma escala. */
const puntosPlano = () => { const pasa = quePasa(), solas = [ui.ejeX, ui.ejeY].every((k) => ['lugar', 'intensidad'].includes(k)); return conPartes(M.c, 'val', palabrasPerfil(), 'palabra').filter((p) => (p.ws ? !solas && p.ws.some((w) => pasa.has(w)) : pasa.has(p.w))); };
const planoCon = (k) => M.c.abiertos.find((q) => q.p.id === k), palabraU = (k) => { const q = planoCon(k); return q ? conPeso(q.ws, M.c.versos, doc.lengua)[0] : k; };
const quePasa = () => filtrar(M.c, ui.pfDonde, ui.pfQue, false, M.vin);
const lecturaPerfil = () => lectura(puntosPerfil());

/** El recorrido emocional dicho en una línea: tramos seguidos del mismo tipo se juntan. */
function diceRecorrido() {
  const t = []; for (const q of recorrido(puntosPerfil())) { if (t.at(-1)?.tipo === q.tipo) t.at(-1).a = q.a; else t.push({ ...q }); }
  return t.length ? $t`Recorrido: ${t.map((q) => $t`${$t(q.tipo)} de v${q.de} a v${q.a}`).join(', ')}.` : '';
}
const radio = (w, pf) => (pf.tam ? (doc.imp[w] != null ? 3 + doc.imp[w] * 1.1 : 4) : 6);
/** Sorpresa: una corona alrededor del punto si es inesperada, media si queda abierta. */
const corona = (w, x, y, R, pf) => (pf.punto && 'ia'.includes(doc.sor[w] || '-') ? `<circle cx="${x}" cy="${y}" r="${R + 5}" fill="none" stroke="var(--rela)" stroke-width="2" ${doc.sor[w] === 'a' ? 'stroke-dasharray="3 4"' : ''}/>` : '');
/** Subtexto: borde entero, dicho; cortado, sugerido; punteado, callado. El relleno se aclara para que se vea. */
const borde = (w) => ({ s: 'stroke-dasharray="5 3" fill-opacity=".35"', c: 'stroke-dasharray="1.5 3" fill-opacity=".1"' })[doc.sub[w]] || '';

/** ex: de la posición en los carriles a la del dibujo. nombres: escribir las palabras junto a los puntos. */
function dibujoPerfil(W, H, ex, nombres) {
  const pf = capasPerfil(), pals = palabrasPerfil(), eje = pf.signo ? H / 2 : H - 26, esc1 = pf.signo ? H * PF_ALTO / 100 : (H - 56) / 100, k = nombres ? 'e' : 'c';
  const sitio = (p) => ({ ...p, px: ex(p.x), py: eje - p.y * esc1 }), ps = puntosPerfil().map(sitio);
  const via = (q) => q.slice(1).map((p, i) => { const a = q[i], m = (a.px + p.px) / 2; return $t`C${m} ${a.py} ${m} ${p.py} ${p.px} ${p.py}`; }).join('');
  const tinta = ['var(--metrica)', 'var(--energia)'];
  let c = `<defs>${tinta.map((t, i) => `<pattern id="ray${k}${i}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.4" height="8" fill="${t}"/></pattern>`).join('')}<marker id="fl${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1l8 4-8 4" fill="none" stroke="var(--rela)" stroke-width="1.8"/></marker><marker id="fo${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1l8 4-8 4" fill="none" stroke="var(--fori)" stroke-width="1.8"/></marker>`;
  let area = '';
  if (ps.length > 1) {
    const d = `M${ps[0].px} ${eje}L${ps[0].px} ${ps[0].py}${via(ps)}L${ps.at(-1).px} ${eje}Z`;
    const T = pf.trama ? tramos(ps) : [{ a: ps[0].x, b: ps.at(-1).x, trama: 'c' }];
    T.forEach((t, i) => tinta.forEach((col, s) => {
      if (s && !pf.signo) return;
      const n = `cp${k}${i}-${s}`, x = ex(t.a), an = Math.max(0, ex(t.b) - x);
      c += `<clipPath id="${n}"><rect x="${x}" y="${s ? eje : 0}" width="${an}" height="${s ? H - eje : eje}"/></clipPath>`;
      const capa = (f, o) => `<path d="${d}" fill="${f}" opacity="${o}" clip-path="url(#${n})"/>`;
      if (t.trama === 'c') area += capa(col, 0.42); else if (t.trama === 'a') area += capa(`url(#ray${k}${s})`, 0.8); else if (t.trama === 's') area += capa(col, 0.22) + capa(`url(#ray${k}${s})`, 0.8);
      else area += capa(col, 0.06);
    }));
  }
  c += '</defs>';
  // versos y estrofas, en el fondo
  M.versos.forEach((f, i) => {
    const x = ex(f.x), otra = i && M.c.versos[i].estrofa !== M.c.versos[i - 1].estrofa;
    if (nombres) c += $t`<path d="M${x - 3} 20V${H - 18}" stroke="var(--rule)" stroke-width="${otra ? 3 : 1}"/><text x="${x}" y="${H - 4}">v${f.n}</text>`;
  });
  c += area + `<path d="M0 ${eje}H${W}" stroke="var(--mute)"/>`;
  if (pf.busco) { const b = puntosPerfil('busco').map(sitio); if (b.length > 1) c += `<path d="M${b[0].px} ${b[0].py}${via(b)}" fill="none" stroke="var(--busco)" stroke-width="2" stroke-dasharray="6 5"/>`; }
  if (ps.length > 1) c += `<path d="M${ps[0].px} ${ps[0].py}${via(ps)}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
  // relaciones: van de punto a punto; una palabra sin punto se apoya en el eje
  const en = new Map(ps.map((p) => [p.w, p])), xs = new Map(pals.map((p) => [p.w, ex(p.x)]));
  const cajas = ps.flatMap((p) => { const R = radio(p.w, pf), an = palabraDe(p.w).length * 7.4; return [[p.px - R, p.py - R, 2 * R, 2 * R], [p.px - an / 2, p.y < 0 ? p.py + R + 4 : p.py - R - 22, an, 18]]; }), dichas = new Set();
  /** El nombre de una palabra sin punto, una sola vez y en el primer lugar libre cerca del eje. */
  const nombra = (w, x, y, color) => {
    if (!nombres || dichas.has(w)) return ''; dichas.add(w); const t = palabraDe(w), an = t.length * 7.4, cx = Math.max(an / 2 + 2, Math.min(W - an / 2 - 2, x));
    const b = [-10, 20, -28, 38, -46, 56].map((d) => [cx - an / 2, y + d - 14, an, 18]).find((b) => !cajas.some((q) => q[0] < b[0] + b[2] + 3 && q[0] + q[2] + 3 > b[0] && q[1] < b[1] + b[3] && q[1] + q[3] > b[1])); if (!b) return '';
    cajas.push(b); return `<text class="poe halo" x="${cx}" y="${b[1] + 14}" text-anchor="middle" style="fill:var(--${color})">${esc(t)}</text>`;
  };
  for (const q of M.rel) {
    if (!(q.tipo === 'causa' ? pf.causa : pf.otras) || !xs.has(q.a) || !xs.has(q.b)) continue;
    const [a, b] = [q.a, q.b].map((w) => (en.has(w) ? [en.get(w).px, en.get(w).py] : [xs.get(w), eje])), m = (a[0] + b[0]) / 2, y = Math.max(-H * 0.1, Math.min(a[1], b[1]) - 34 - Math.abs(a[0] - b[0]) * 0.12), t = TIPOS[q.tipo];
    const ang = Math.atan2(b[1] - y, b[0] - m), fx = b[0] - 9 * Math.cos(ang), fy = b[1] - 9 * Math.sin(ang), cy = 0.25 * a[1] + 0.5 * y + 0.25 * b[1];
    for (const [w, z] of [[q.a, a], [q.b, b]]) if (!en.has(w)) c += `<circle cx="${z[0]}" cy="${z[1]}" r="4" fill="var(--carril)" stroke="var(--rela)" stroke-width="2"/>${nombra(w, z[0], z[1], 'rela')}`;
    c += `<path d="M${a[0]} ${a[1]}Q${m} ${y} ${fx} ${fy}" fill="none" stroke="var(--rela)" stroke-width="2" ${t.dir ? `marker-end="url(#fl${k})"` : ''} ${q.tipo === 'causa' ? '' : 'stroke-dasharray="5 4"'}/>`;
    if (Math.abs(a[0] - b[0]) > 90) c += `<text x="${m}" y="${Math.max(12, cy - 5)}" text-anchor="middle" class="halo" style="fill:var(--rela)">${q.tipo === 'causa' ? $t('causa') : t.n.toLowerCase()}</text>`;
  }
  // implícito: raíces hacia abajo (presuposición), brotes hacia arriba (implicatura, alusión)
  if (pf.inf) for (const q of doc.inf) if (xs.has(q.w)) {
    const x = xs.get(q.w) + { pre: 0, imp: 0, alu: 5 }[q.tipo], d = q.tipo === 'pre' ? 1 : -1;
    c += `<g data-a="inf" data-i="${q.id}" style="cursor:pointer"><title>${esc(`${palabraDe(q.w)} ${conSigno(q)}`)}</title><path d="M${x} ${eje}v${d * 26}m-6 ${-d * 7}l6 ${d * 7}l6 ${-d * 7}" fill="none" stroke="var(--inf-${q.tipo})" stroke-width="3"/><rect x="${x - 10}" y="${d > 0 ? eje : eje - 30}" width="20" height="30" fill="transparent"/></g>`;
  }
  // foricidad: por debajo, para no mezclarse con las causas; sin destino, una flecha corta y cortada
  const lz = M.laz.filter((q) => q.c === 'fori'), hacia = lz.map((q) => ({ w: q.a, z0: q.b, d: haciaAdelante(q) ? 1 : -1 }));
  if (pf.fori) for (const { w, z0, d } of [...hacia, ...pals.filter(({ w }) => ({ ad: 1, at: 1 })[doc.fori[w]] && !hacia.some((q) => q.w === w && (q.d > 0) === (doc.fori[w] === 'ad'))).map(({ w }) => ({ w, d: doc.fori[w] === 'ad' ? 1 : -1 }))]) {
    if (!xs.has(w)) continue;
    const a = en.has(w) ? [en.get(w).px, en.get(w).py] : [xs.get(w), eje], z = xs.has(z0) ? z0 : null;
    const b = z ? (en.has(z) ? [en.get(z).px, en.get(z).py] : [xs.get(z), eje]) : [a[0] + d * 44, a[1] + 22], y = Math.min(Math.max(a[1], b[1]) + (z ? 30 + Math.abs(a[0] - b[0]) * 0.1 : 6), 2 * (H - 14) - (a[1] + b[1]) / 2), mx = (a[0] + b[0]) / 2;
    const g = Math.atan2(b[1] - y, b[0] - mx), q = z ? 9 : 0;
    if (!en.has(w)) c += `<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="var(--carril)" stroke="var(--fori)" stroke-width="2"/>${nombra(w, a[0], a[1], 'fori')}`;
    if (z && !en.has(z)) c += nombra(z, b[0], b[1], 'fori');
    c += `<path d="M${a[0]} ${a[1]}Q${mx} ${y} ${b[0] - q * Math.cos(g)} ${b[1] - q * Math.sin(g)}" fill="none" stroke="var(--fori)" stroke-width="2" marker-end="url(#fo${k})" ${z ? '' : 'stroke-dasharray="4 4"'}/>`;
  }
  let ocupado = { 1: -99, '-1': -99 };
  c += ps.map((p) => {
    const iso = pf.color && doc.isos.find((s) => doc.iso[p.w]?.includes(s.id)), R = radio(p.w, pf), pl = pf.plano ? { p: 1, m: 0.65, f: 0.32 }[doc.pla[p.w]] || 0.8 : 1, t = palabraDe(p.w), lado = p.y < 0 ? -1 : 1, an = t.length * 7.4;
    const cabe = nombres && p.px - an / 2 > ocupado[lado] + 6; if (cabe) ocupado[lado] = p.px + an / 2;
    const x = Math.max(an / 2 + 2, Math.min(W - an / 2 - 2, p.px));
    return `<g class="pt" data-w="${p.w}" opacity="${M.luz && !(p.ws || [p.w]).some((w) => M.luz.has(w)) ? 0.25 : pl}"><circle cx="${p.px}" cy="${p.py}" r="20" fill="transparent"/>${corona(p.w, p.px, p.py, R, pf)}<circle cx="${p.px}" cy="${p.py}" r="${R}" fill="${p.y ? (iso ? iso.color : 'var(--ink)') : 'var(--carril)'}" stroke="${ui.sel.w === p.w ? 'var(--sello)' : 'var(--ink)'}" stroke-width="${ui.sel.w === p.w ? 4 : 2}" ${pf.sub ? borde(p.w) : ''}/>${cabe ? `<text class="poe halo" x="${x}" y="${lado > 0 ? p.py - R - 8 : p.py + R + 17}" text-anchor="middle">${esc(t)}</text>` : ''}</g>`;
  }).join('');
  if (nombres && pf.signo) c += $t`<text x="6" y="14">positiva</text><text x="6" y="${H - 22}">negativa</text>`;
  return $t`<svg class="pf" data-eje="${eje}" data-esc="${esc1}" data-ancho="${W}" width="${W}" height="${H}" aria-label="Perfil del poema">${c}</svg>`;
}
/** Palabras en un plano: un parámetro en cada eje. */
function dibujoPlano(W, H) {
  const pf = capasPerfil(), X = EJES.find((q) => q[0] === ui.ejeX), Y = EJES.find((q) => q[0] === ui.ejeY), ps = plano(doc, puntosPlano(), X[0], Y[0]);
  const x0 = 34, x1 = W - 34, y0 = H - 46, y1 = 34, px = (u) => x0 + 30 + u * (x1 - x0 - 60), py = (v) => y0 - 26 - v * (y0 - y1 - 52), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const cruz = X[0] === 'intensidad' && Y[0] === 'relevancia' ? 1 : X[0] === 'relevancia' && Y[0] === 'intensidad' ? -1 : 0;
  let c = `<rect x="${x0}" y="${y1}" width="${x1 - x0}" height="${y0 - y1}" fill="var(--paper)" stroke="var(--rule)"/><path d="M${cx} ${y1}V${y0}M${x0} ${cy}H${x1}" stroke="var(--mute)"/>`;
  if (cruz) for (const [k, t] of Object.entries(ZONAS)) { const [a, b] = cruz > 0 ? k : [k[1], k[0]]; c += `<text x="${a === '1' ? x1 - 10 : x0 + 10}" y="${b === '1' ? y1 - 8 : y0 - 10}" text-anchor="${a === '1' ? 'end' : 'start'}" style="font-size:14px">${t}</text>`; }
  c += `<text x="${x0}" y="${y0 + 20}">${X[2]}</text><text x="${cx}" y="${y0 + 20}" text-anchor="middle" style="fill:var(--ink);font-size:15px">${X[1]}</text><text x="${x1}" y="${y0 + 20}" text-anchor="end">${X[3]}</text>`;
  c += `<text transform="translate(${x0 - 12} ${y0}) rotate(-90)">${Y[2]}</text><text transform="translate(${x0 - 12} ${cy}) rotate(-90)" text-anchor="middle" style="fill:var(--ink);font-size:15px">${Y[1]}</text><text transform="translate(${x0 - 12} ${y1}) rotate(-90)" text-anchor="end">${Y[3]}</text>`;
  // cada nombre busca un lugar libre cerca de su punto
  const cajas = ps.map((p) => ({ x: px(p.u) - 9, y: py(p.v) - 9, w: 18, h: 18 })), puestos = new Map(), libre = (b) => b.x > x0 && b.x + b.w < x1 && b.y > y1 && b.y + b.h < y0 && !cajas.some((q) => q.x < b.x + b.w && q.x + q.w > b.x && q.y < b.y + b.h && q.y + q.h > b.y);
  c += ps.map((p) => {
    // los que coinciden exactamente se abren en abanico
    const k = `${p.u.toFixed(2)}/${p.v.toFixed(2)}`, n = puestos.get(k) || 0; puestos.set(k, n + 1);
    const a = n * 2.4, d = n ? 9 + n * 4 : 0, x = px(p.u) + d * Math.cos(a), y = py(p.v) + d * Math.sin(a), t = palabraDe(p.w), R = radio(p.w, pf), an = t.length * 7.6 + 4;
    const b = [[x + R + 5, y - 9], [x - R - 5 - an, y - 9], [x - an / 2, y - R - 24], [x - an / 2, y + R + 5], [x + R + 5, y - 28], [x + R + 5, y + 10], [x - R - 5 - an, y - 28], [x - R - 5 - an, y + 10]].map(([bx, by]) => ({ x: bx, y: by, w: an, h: 18 })).find(libre);
    if (b) cajas.push(b);
    const iso = pf.color && doc.isos.find((s) => doc.iso[p.w]?.includes(s.id));
    return $t`<g class="pp" data-w="${p.w}" opacity="${pf.plano ? { p: 1, m: 0.65, f: 0.32 }[doc.pla[p.w]] || 0.8 : 1}"><title>${esc(t)}, v${p.n}</title><circle cx="${x}" cy="${y}" r="16" fill="transparent"/>${corona(p.w, x, y, R, pf)}<circle cx="${x}" cy="${y}" r="${R}" fill="${iso ? iso.color : { '+': 'var(--metrica)', '-': 'var(--energia)' }[pf.signo && doc.val[p.w]] || 'var(--ink)'}" stroke="${ui.sel.w === p.w ? 'var(--sello)' : 'var(--ink)'}" stroke-width="${ui.sel.w === p.w ? 4 : 1.5}" ${pf.sub ? borde(p.w) : ''}/>${b ? `<text class="poe halo" x="${b.x + 2}" y="${b.y + 14}" style="stroke:var(--paper)">${esc(t)}</text>` : ''}</g>`;
  }).join('');
  if (!ps.length) c += $t`<text x="${cx}" y="${cy - 14}" text-anchor="middle" style="font-size:16px">Ninguna palabra tiene marcas en los dos ejes.</text>`;
  return $t`<svg width="${W}" height="${H}" role="group" aria-label="Plano de ${X[1]} y ${Y[1]}">${c}</svg>`;
}
/** El poema entero en una pantalla. */
function perfilEntero() {
  const m = $('mesa'), W = m.clientWidth - 24, H = Math.max(280, m.clientHeight - 58), t = capasPerfil().trama;
  if (ui.plano) return `<div class="grafo" style="width:${m.clientWidth}px">${dibujoPlano(W, Math.max(340, m.clientHeight - 20))}</div>`;
  const vacio = lecturaPerfil() ? '' : $t('<p class="tenue">Todavía no hay ánimo marcado. Tocá el dibujo a la altura que quieras para poner el primer punto.</p>');
  return `<div class="grafo" style="width:${m.clientWidth}px">${vacio}${dibujoPerfil(W, H, (x) => 12 + ((W - 24) * x) / M.ancho, true)}${t ? $t('<p class="clave trama"><span class="tc">concreto</span><span class="ta">abstracto</span><span class="ts">cargado, o mezcla</span><span class="tn">sin marcar</span></p>') : ''}</div>`;
}
/** Escribe valencia e intensidad de una palabra según la altura del puntero sobre el dibujo. */
function alturaPerfil(e, w, llave) {
  const s = document.querySelector('.pf'); if (!s) return;
  const y = (s.dataset.eje - (e.clientY - s.getBoundingClientRect().top)) / s.dataset.esc, pf = capasPerfil(), q = deAltura(y);
  cambiar(() => {
    const P = doc.planos.find((x) => x.id === w); if (pf.signo) doc.val[w] = q.val;
    if (P) { if (pf.distancia && q.fuerza != null) (doc.gra.val ||= {})[w] = Math.max(1, Math.round(q.fuerza / 10)); else sinGrado(doc, 'val', w); } else if (pf.distancia && (q.fuerza != null || !pf.signo)) doc.oigo[w] = pf.signo ? q.fuerza : Math.max(0, Math.min(100, Math.round(y)));
    const f = vivos().find((l) => palabrasDe(l).some((x) => x.id === w)); if (f) ui.sel = { l: f.id, w };
  }, llave);
}

const palabraDe = (w) => { const y = M?.tx?.get(w); if (y) return y.t; for (const l of vivos()) for (const v of l.va) { const x = v.find((q) => q.id === w); if (x) return x.t; } const q = M?.c && planoCon(w); return q ? decirU(q.ws).replace(/[«»]/g, '') : ''; };
/** Una relación dicha en una oración. Una palabra se cita; una unidad más larga se nombra. */
function diceRel(r) {
  const v = r.As ? r : relViva(r.id) || { ...r, As: [r.a], Bs: [r.b] }, a = decirU(v.As), b = decirU(v.Bs), t = TIPOS[r.tipo];
  if (r.c === 'fori') return haciaAdelante(v) ? $t`${a} anticipa ${b}` : $t`${a} retoma ${b}`;
  if (r.c === 'pos' && r.como === 'suspenso') return $t`${a} queda en suspenso hasta ${b}`;
  if (PAREJAS[r.c]) return `${b} ${PAREJAS[r.c].v} ${a}`;
  if (r.c === 'fun') { const F = FUNCION[r.tipo]; return F ? $t`${a} ${F.n.toLowerCase()} y ${b} ${FUNCION[F.par].n.toLowerCase()}` : $t`de ${a} a ${b}`; }
  return t.dir ? `${a} ${t.v} ${b}` : $t`${t.n} entre ${a} y ${b}`;
}

const flecha = (d) => `<svg viewBox="0 0 24 24"><path d="M6 ${d < 0 ? 15 : 9}l6 ${d < 0 ? -6 : 6} 6${d < 0 ? ' 6' : ' -6'}"/></svg>`;
const capaDe = (p) => GRUPOS.find((g) => g[1].includes(p));
/** Un orden propio es una lista de carriles, sin capas ni zonas; sin ninguno elegido, rige el de lectura. */
const miMesa = () => (ui.guia ? ui.guia.mesa : ui.mesas.find((m) => m.id === ui.mesa));
/** Los carriles que se ven, de arriba hacia abajo. */
const plana = () => miMesa()?.ps.filter((p) => ui.orden.includes(p)) || GRUPOS.filter((g) => !ui.cerradas.includes(g[0])).flatMap((g) => ui.orden.filter((p) => g[1].includes(p)));
/** Reordena. La primera vez, lo que está a la vista pasa a ser un orden propio y el de lectura queda como estaba. */
function reordenar(fn) {
  const ps = fn(plana()); let m = miMesa();
  if (!m) {
    let n = 1; while (ui.mesas.some((q) => q.nombre === $t`Mi orden ${n}`)) n++;
    m = { id: id(), nombre: $t`Mi orden ${n}` }; ui.mesas.push(m); ui.mesa = m.id;
    avisar($t('Este orden es tuyo y queda guardado. Arriba podés volver al de lectura.'));
  }
  m.ps = ps; for (const p of ps) if (!ui.orden.includes(p)) ui.orden.push(p);
}
/** Cambia el orden sin que la mirada se pierda: el carril queda a la altura y de la pantalla. */
function moverCarril(p, fn, y) {
  const de = (q) => document.querySelector(`.pista[data-pista="${q}"]`)?.getBoundingClientRect().top, y0 = y ?? de(p);
  volar(); reordenar(fn); dibujar(); const y1 = de(p); if (y0 != null && y1 != null) $('mesa').scrollTop += y1 - y0;
}
/** Entre dos carriles de un orden propio: dónde cambian los dos y dónde uno solo. */
function union(p, q) {
  const e = encuentro(M.cam[p], M.cam[q]), par2 = `data-a="union2" data-p="${p}" data-k="${q}"`, sel = ui.foco === 'union' && ui.par?.join() === [p, q].join();
  const html = !e ? '' : M.versos.map((f, i) => { const k = e.v[i]; return k ? `<i class="u-${k}" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * ui.U}px">${k === 'dos' ? $t('<b>cambian los dos</b>') : ''}</i>` : ''; }).join('');
  return $t`<div class="pista union ${sel ? 'sel' : ''}"><div class="cab"><button ${par2} aria-pressed="${sel}" aria-label="Qué pasa entre ${NOMBRES[p]} y ${NOMBRES[q]}">${e ? e.lectura : 'compararlos'}</button></div><div class="carril" style="width:${M.ancho}px">${html}</div></div>`;
}
function mesaPropia(m) {
  const ps = plana(), otros = GRUPOS.map(([g, qs]) => { const f = qs.filter((p) => !ps.includes(p)); return f.length ? `<optgroup label="${nombreCapa(g)}">${f.map((p) => `<option value="${p}">${NOMBRES[p]}</option>`).join('')}</optgroup>` : ''; }).join('');
  const barra = ui.guia ? $t`<div class="pista barra"><div class="cab"><b>${ui.guia.k === 'guiada' ? $t('Vista guiada') : $t('La pregunta')}</b></div><div class="carril"><div class="deorden">${ui.guia.k === 'guiada' ? $t('<button data-a="guiada">Otra pregunta</button>') : `<b>${laPregunta()}</b>`}${ui.foco === 'explorar' || ui.guia.k === 'guiada' ? '' : $t('<button data-a="alapregunta">Lo que aparece</button>')}<button data-a="finguia">${ui.guia.k === 'guiada' ? $t('Ver los demás carriles') : $t('Volver a mis carriles')}</button></div></div></div>` : $t`<div class="pista barra"><div class="cab"><b>Orden propio</b></div><div class="carril"><div class="deorden"><button data-a="lectura">Volver al orden de lectura</button><select id="traer" aria-label="Traer un carril"><option value="">Traer un carril…</option>${otros}</select><button data-a="uniones" aria-pressed="${ui.uniones}">Qué pasa entre carriles</button><input id="mesaNombre" value="${esc(m.nombre)}" maxlength="24" size="13" aria-label="Nombre de este orden"><button data-a="sinmesa">Quitar este orden</button></div></div></div>`;
  return barra + (ps.map((p, i) => pista(p, i, ps.length) + (ui.uniones && i < ps.length - 1 ? union(p, ps[i + 1]) : '')).join('') || $t('<p class="tenue vacia">Este orden no tiene carriles. Traé uno.</p>'));
}
/** Tres niveles: la capa reúne carriles; el carril, subcarriles. Cerrada, la capa muestra cuántos de los suyos cambian en cada verso. */
function carriles() {
  const propia = miMesa();
  if (propia) { if (capaDe(ui.foco) && ui.orden.includes(ui.foco) && !propia.ps.includes(ui.foco)) propia.ps.unshift(ui.foco); return mesaPropia(propia); }
  if (ui.foco && capaDe(ui.foco)) ui.cerradas = ui.cerradas.filter((g) => g !== capaDe(ui.foco)[0]);
  const ps1 = plana(), zona = Object.fromEntries(ZONA.map(([z, q, gs], i) => [gs[0][0], `<div class="pista zona ${i > 2 ? 'aparte' : ''}"><div class="cab"><b>${z}</b></div><div class="carril" style="width:${M.ancho}px"><span>${q}${((n) => (n ? `<button class="mas1" data-a="pistas" data-g="${gs[0][0]}" title="${$t('Elegir qué otros carriles ver')}">${$t`Sumar: ${n} más`}</button>` : ''))(gs.flatMap((g) => g[1]).filter((p) => !ui.orden.includes(p)).length)}</span></div></div>`]));
  return GRUPOS.map(([g, ps]) => (zona[g] || '') + (() => {
    const mios = ui.orden.filter((p) => ps.includes(p)); if (!mios.length) return ''; // los que no están a la vista se suman desde el título de su zona
    const cerrada = ui.cerradas.includes(g), cuentan = mios.filter((p) => M.cam[p]);
    const res = !cerrada || !cuentan.length ? '' : M.versos.map((f, i) => { const si = cuentan.filter((p) => M.cam[p][i] === 1), k = si.length; return `<div class="resumen" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * ui.U}px;--k:${Math.round((k / cuentan.length) * 100)}%"><span>${i ? (k ? $t`cambia ${lista(si.map((p) => NOMBRES[p].toLowerCase()))}` : $t('sin cambios')) : $t('comienza')}</span></div>`; }).join('');
    return `<div class="pista capa ${cerrada ? '' : 'abierta'}"><div class="cab"><button class="nombre" data-a="capa" data-k="${g}" aria-expanded="${!cerrada}"><svg viewBox="0 0 24 24"><path d="${cerrada ? 'M9 6l6 6-6 6' : 'M6 9l6 6 6-6'}"/></svg><span>${nombreCapa(g)}<small>${mios.length}</small></span></button></div><div class="carril" style="width:${M.ancho}px;min-height:${cerrada ? 46 : 38}px">${res}</div></div>${cerrada ? '' : mios.map((p) => pista(p, ps1.indexOf(p), ps1.length)).join('')}`;
  })()).join('');
}
// Primero se dibuja lo que se ve, para que el toque responda enseguida. Los carriles que quedaron fuera de la vista siguen como estaban y se ponen al
// día apenas después, de a pocos y empezando por los más cercanos; si alguien los trae a la vista antes, se dibujan en ese momento.
let fuera = null, pendientes = [], alRato = 0;
/** Los carriles que ya están en la mesa y no se ven, del más cercano al más lejano. */
function noSeVen() {
  const r = $('mesa').getBoundingClientRect(), q = []; if (ui.grafo || !r.height) return q;
  for (const e of document.querySelectorAll('#pistas > .pista[data-pista]')) { const b = e.getBoundingClientRect(), d = Math.max(r.top - b.bottom, b.top - r.bottom); if (d > 120) q.push([d, e.dataset.pista]); }
  return q.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
/** Lo que se está mirando no se corre cuando cambia el alto de algo que quedó más arriba. no: carriles que no sirven de referencia. */
const quienEs = (e) => e.dataset.pista || e.querySelector('[data-a=capa]')?.dataset.k;
function enSuLugar(fn, no = []) {
  const m = $('mesa'); if (ui.grafo || !m.scrollTop) return fn(); const r = m.getBoundingClientRect(), y = r.top + (m.querySelector('.fija')?.offsetHeight || 0) + 4, eran = [];
  for (const e of document.querySelectorAll('#pistas > .pista:not(.fija)')) { const q = e.getBoundingClientRect(), k = quienEs(e); if (q.bottom > y && q.top < r.bottom && k && !no.includes(k)) eran.push([k, q.top]); }
  fn(); if (!eran.length) return; const van = new Map([...document.querySelectorAll('#pistas > .pista:not(.fija)')].map((e) => [quienEs(e), e])), q = eran.find(([k]) => van.has(k)), d = q && van.get(q[0]).getBoundingClientRect().top - q[1];
  if (Math.abs(d) > 1) m.scrollTop += d;
}
function ponerAlDia(ps) { enSuLugar(() => { const todos = plana(); for (const p of ps) { const i = todos.indexOf(p); if (i >= 0) remendar.uno(p, pista(p, i, todos.length)); } }, ps); pendientes = pendientes.filter((p) => !ps.includes(p)); }
function seguirDibujando() {
  clearTimeout(alRato); if (!pendientes.length) return; if (aplaza || lleva || valor?.anda || dedos.size) { alRato = setTimeout(seguirDibujando, 120); return; }
  const t = performance.now(); do ponerAlDia([pendientes[0]]); while (pendientes.length && performance.now() - t < 9);
  if (pendientes.length) alRato = setTimeout(seguirDibujando, 12); else if (ui.altoP) altoPanel(ui.altoP);
}
/** Al recorrer la mesa: lo que entra a la vista no puede llegar viejo. */
function alEntrar() { if (!pendientes.length) return; const no = new Set(noSeVen()), ya = pendientes.filter((p) => !no.has(p)); if (ya.length) ponerAlDia(ya); }
function pista(p, i, cuantas) {
  if (fuera?.has(p)) return `<div class="pista ${p}" data-queda="${p}" data-pista="${p}"></div>`;
  const abierto = POR_PALABRA[p] && ui.abiertas.includes(p), L = conSombra(p, abierto ? subcarriles(p) : lateral[p](), abierto), aca = ui.marca?.p === p, nota = aca ? diceMarcando() : L.nota, N = nidos(p, L.h), h = N ? N.h : L.h, html = N ? `<div class="cuerpo" style="top:${N.sube}px;height:${L.h}px">${L.html}</div>${N.html}` : L.html, b = (a, t, on, l) => `<button data-a="${a}" data-p="${p}" aria-pressed="${on}" aria-label="${l} ${NOMBRES[p]}" title="${l}">${t}</button>`;
  const cuerpo = p === 'isos' ? `<div style="height:4px"></div>${doc.isos.map((s) => `<button class="iso" data-a="iso" data-i="${s.id}" aria-pressed="${ui.foco === 'isos' && ui.iso === s.id}" style="--c:${s.color}"><i></i>${esc(s.nombre)}</button>`).join('')}` : '';
  const lapiz = p === 'implicito' ? $t('<div class="mandos"><button data-a="invisible">Tres textos</button></div>') : '';
  const nivs = conEscala(p) && p !== 'isos' && p !== 'personajes' ? `<button class="nivs" data-a="niveles" data-p="${p}" aria-pressed="${ui.niveles.includes(p)}" title="${$t('Una línea para cada medida, de la palabra al poema entero')}">${$t('Niveles')}</button>` : '', fijan = botonesMarca(p), dis = !aca && botonDistancia(p);
  const orden = $t`<button class="des" data-a="sube" data-p="${p}" ${i ? '' : 'disabled'} aria-label="Subir ${NOMBRES[p]}">${flecha(-1)}</button><button class="des" data-a="baja" data-p="${p}" ${i < cuantas - 1 ? '' : 'disabled'} aria-label="Bajar ${NOMBRES[p]}">${flecha(1)}</button>`;
  const hojita = b('informe', '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4V20.5H7zM14 3.5v4h4M10 12h5M10 15.5h5"/></svg>', null, $t('Informe de')).replace(' aria-pressed="null"', ' class="hojita"');
  const mandos = `<div class="mandos">${b('solo', $t('Solo'), ui.solo === p, $t('Solo'))}${b('muda', $t('Callar'), ui.mudas.includes(p), $t('Callar'))}</div><div class="mandos">${orden}${hojita}</div>`;
  const nom = `<button class="nombre${/\S{9}|.{12}/.test(NOMBRES[p]) ? ' ancho' : ''}" data-a="foco" data-p="${p}" aria-pressed="${ui.foco === p}">${NOMBRES[p].replace(/(\S{10})(\S{4,})/, '$1\u00AD$2')}</button>`;
  const mano = ui.mano === p, cab = `<div class="mandos junto">${nom}<button class="mano" data-a="mano" data-p="${p}" aria-expanded="${mano}" aria-label="${$t`Mandos de ${NOMBRES[p]}`}" title="${$t('Mandos')}"><svg viewBox="0 0 24 24"><path d="${mano ? 'M6 15l6-6 6 6' : 'M6 12h.01M12 12h.01M18 12h.01'}"/></svg></button></div>`;
  const sub = POR_PALABRA[p] ? `<button class="nivs" data-a="abrir" data-p="${p}" aria-expanded="${!!abierto}" aria-pressed="${!!abierto}" title="${$t('Un renglón para cada valor')}">${$t('Subcarriles')}</button>` : '';
  const todos = !mano ? (aca ? `<div class="mandos lapiz">${fijan}</div>` : callada(p) || ui.solo === p ? `<div class="mandos">${ui.solo === p ? b('solo', $t('Solo'), true, $t('Solo')) : ui.mudas.includes(p) ? b('muda', $t('Callar'), true, $t('Callar')) : ''}</div>` : '') : `${fijan ? `<div class="mandos lapiz">${fijan}</div>` : ''}${nivs || sub ? `<div class="mandos lapiz">${nivs}${sub}</div>` : ''}${mandos}`;
  return $t`<div class="pista ${p} ${callada(p) ? 'muda' : ''} ${p === 'energia' && ui.trazo ? 'traza' : ''} ${aca ? 'fijada' : ''} ${ui.dist === p ? 'dist' : ''}" data-pista="${p}"><div class="cab ${mano ? 'conmandos' : ''}"><span class="asa" title="Arrastrar para mover" aria-hidden="true"></span>${cab}${p === 'isos' ? (doc.isos.length ? cuerpo : '') : dis || (nota ? `<small title="${String(nota).replace(/<[^>]*>/g, '').replace(/"/g, '&quot;')}">${nota}</small>` : '')}${mano || ui.grafo === 'invisible' ? lapiz : ''}${todos}</div><div class="carril" style="width:${M.ancho}px;min-height:${p === 'isos' ? h + 20 : h}px">${html}</div></div>`;
}

const LEJOS = 32, ZOOM = [22, 72]; // por debajo de LEJOS se lee por palabras enteras; por encima, por sílabas
/** El cuerpo de la letra sigue al zoom, igual que la casilla que la contiene. */
const cuerpo = () => (ui.U < LEJOS ? Math.max(12, Math.min(15, ui.U * 0.62)) : Math.min(30, (ui.U * 19) / 44));
const pincel = document.createElement('canvas').getContext('2d');
/** Un texto que no entra en su casilla se angosta: nunca sale de ella. */
function calzar(t, ancho) {
  const px = cuerpo(); pincel.font = `${px}px "Latin Modern Roman", Georgia, serif`;
  const k = (ancho - 2) / Math.max(1, pincel.measureText(t).width);
  return k < 1 ? `<span style="transform:scaleX(${k.toFixed(3)})">${esc(t)}</span>` : esc(t);
}
/** La fila de los versos, palabra por palabra. */
function filaVersos() {
  const U = ui.U, lejos = U < LEJOS, muchas = !nadaElegido() && origenes(), uni = unidadDe(ui.sel.w), llenos = !muchas && uni.length > 1 && versosDe(uni, M.c.versos), suyas = new Set(muchas || (llenos || nadaElegido() ? [] : uni)), caja = !muchas && !M.luz && !nadaElegido() && cajaDe(uni);
  const connota = new Set(doc.notas.filter((n) => n.w && !n.ok).map((n) => n.w)), casilla = (f, w, t, x, an, ini, fuerte) => `<button class="s ${ini ? 'ini' : ''} ${ini && connota.has(w) ? 'anotada' : ''} ${fuerte ? 't' : ''} ${suyas.has(w) && !M.luz ? 'sel' : ''} ${M.luz && !M.luz.has(w) ? 'apagada' : ''}" tabindex="${ini ? 0 : -1}" data-l="${f.l.id}" data-w="${w}" style="left:${x}px;width:${an}px">${calzar(t, an)}</button>`;
  /** De lejos, cada palabra entera en el lugar que ocupan sus sílabas. */
  const enteras = (f) => { const t = new Map(); for (const s of f.v.sil) for (const p of s.partes) t.set(p.w, (t.get(p.w) || '') + p.t); return [...t].map(([w, q]) => { const [a, b] = M.caja.get(w); return casilla(f, w, q, a - f.x, b - a, true, false); }).join(''); };
  return { caja, html: M.versos.map((f) => $t`<button class="numv" data-l="${f.l.id}" style="left:${f.x}px">v${f.n}${f.l.va.length > 1 ? ` · ${nombreVar(f.l, f.l.act).toLowerCase()}` : ''}${doc.notas.some((n) => n.l === f.l.id && !n.ok) ? ` · ${$t('nota')}` : ''}</button><div class="verso ${!nadaElegido() && (ui.sel.l === f.l.id || (llenos || []).includes(f.n - 1)) ? 'elegido' : ''}" style="left:${f.x}px;width:${Math.max(1, f.v.sil.length) * U}px;font-size:${cuerpo().toFixed(1)}px">${lejos ? enteras(f) : f.v.sil.map((s, i) => s.partes.map((p, k, a) => {
    const u = U / a.length;
    return casilla(f, p.w, p.t, i * U + k * u, u, p.k === 0, s.datos[k].fuerte);
  }).join('')).join('')}</div>`).join('') };
}
function voz() {
  const { caja, html } = filaVersos();
  return $t`<div class="pista fija"><div class="cab"><button class="nombre" data-a="borrador">Palabras</button><select id="medida" aria-label="Medida de la columna" title="Medida de la columna">${MEDIDAS.map(([k, n]) => `<option value="${k}" ${ui.medida === k && !ui.tramo ? 'selected' : ''}>${n}</option>`).join('')}${ui.tramo ? $t('<option value="" selected>A mano</option>') : ''}</select>${ui.mesas.length ? $t`<select id="orden" aria-label="Orden de los carriles"><option value="">De lectura</option>${ui.mesas.map((m) => `<option value="${m.id}" ${m.id === ui.mesa ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select>` : ''}<select id="nivel" aria-label="Nivel">${NIVELES.map(([k, n]) => `<option value="${k}" ${nivelDe(ui.orden) === k ? 'selected' : ''}>${n}</option>`).join('')}${nivelDe(ui.orden) ? '' : $t('<option value="" selected>A medida</option>')}</select></div><div class="carril" style="width:${M.ancho}px;height:78px">${html}${caja ? $t`<i class="tirador" data-t="0" title="Estirar la columna" style="left:${caja[0]}px"></i><i class="tirador" data-t="1" title="Estirar la columna" style="left:${caja[1]}px"></i>` : ''}</div></div>`;
}

// ---------- panel ----------

const nombreVar = (l, i) => (i ? $t`Variante ${i}` : $t('Original'));
/** Con qué sonido termina un verso: en español, sus vocales; en inglés, sus letras desde la última vocal con acento. */
const termina = (v) => esc(v.fin.ver ?? v.fin.son.split('').join('-'));
/** En qué renglón va cada etiqueta: las de una misma parte, juntas y en su orden; ninguna tapa a otra. */
function apilar(xs) {
  const out = [], hay = []; // hay: por renglón, los tramos ocupados
  for (const k of new Set(xs.map((x) => x.q.k))) {
    const is = xs.flatMap((x, i) => (x.q.k === k ? [i] : [])), libre = (r) => is.every((i, j) => !(hay[r + j] || []).some((o) => o.x0 < xs[i].x1 + 4 && xs[i].x0 < o.x1 + 4)); let r = 0; while (!libre(r)) r++;
    is.forEach((i, j) => { out[i] = r + j; (hay[r + j] ||= []).push(xs[i]); });
  }
  return out;
}
/** Las partes que cumplen un actante en un microrrelato, cada una con sus palabras. */
const partesRol = (m) => [...[...M.caja.keys()].map((w) => ({ m: 'palabra', ws: [w], k: w })), ...M.c.abiertos.map(({ p: o, ws }) => ({ m: o.m, ws, k: o.id }))].filter((q) => rolesDe(m, q.k).length);
const quienes = (m, r) => partesRol(m).filter((q) => rolesDe(m, q.k).includes(r)).map((q) => q.ws);
/** Los seis, de a pares; se eligen todos los que hagan falta, y cada elegido lleva su intensidad. */
function menuAct() {
  const m = microElegido(); if (!m) return `<div class="fila"><button data-a="masmicro">${$t('Nuevo microrrelato')}</button></div>`; const ks = rolesDe(m, llave(ui.sel.w, 'rol'));
  return `<ul class="valores actantes seis">${ROLES.map(([k, n]) => `<li><button data-a="rol" data-i="${m.id}" data-k="${k}" aria-pressed="${ks.includes(k)}" class="v-${k}">${n}</button><span>${VALOR.actantes[k]}</span>${ks.includes(k) ? control(`rol.${k}`, { rot: $t`Intensidad del ${papel(k)}`, sigue: k !== ks[0] }) : ''}</li>`).join('')}</ul>`;
}
// ---------- personajes ----------
const quePers = (k) => doc.pers.filter((s) => doc.per[k]?.includes(s.id)), persElegido = () => { const ks = quePers(llave(ui.sel.w, 'per')); return ks.find((s) => s.id === ui.per) || ks[0]; };
const alternarPers = (k, i, on) => { const a = new Set(doc.per[k] || []); (on ?? !a.has(i)) ? a.add(i) : a.delete(i); if (a.size) doc.per[k] = [...a]; else delete doc.per[k]; };
/** Qué funciones cumple en cada microrrelato: las de las partes que lo nombran, con artículo o sin él. */
function funcionesPers(s) {
  const nucleo = (ws) => conPeso(ws, M.c.versos, doc.lengua).join(), suyas = new Set(marcasDe('personajes').filter((q) => doc.per[q.k].includes(s.id)).map((q) => nucleo(q.ws)));
  return doc.micro.map((m) => { const rs = new Set(partesRol(m).filter((q) => suyas.has(nucleo(q.ws))).flatMap((q) => rolesDe(m, q.k))); return rs.size ? $t`En «${esc(m.nombre)}» es <b>${yLista(ROLES.filter((r) => rs.has(r[0])).map((r) => r[1].toLowerCase()))}</b>.` : ''; }).filter(Boolean).join(' ');
}
const datosPers = (s) => (s ? $t`<div class="fila"><label>Nombre <input data-pers="${s.id}" value="${esc(s.nombre)}" maxlength="36" size="16"></label></div>` + opciones('persclase', CLASES_PER, s.tipo) + `<p>${funcionesPers(s) || $t('Todavía no cumple ninguna función en un relato: eso se marca en Actantes.')}</p>` : '');
const menuPers = () => { const ks = quePers(llave(ui.sel.w, 'per')); return `<div class="chips">${doc.pers.map((s) => `<button class="chip" data-a="pers" data-i="${s.id}" aria-pressed="${ks.includes(s)}" style="--c:${s.color}"><i></i>${esc(s.nombre)}</button>`).join('')}<button data-a="maspers">${$t('Nuevo personaje')}</button></div>`; };
const papel = (k) => ROLES.find((q) => q[0] === k)?.[1].toLowerCase() || '';
const lista = (a) => a.join(', ');

/** Qué se movió en cada pista entre el original y la variante activa: [carril, lo que pasó, cómo era]. */
function movido(l) {
  const con = (i) => {
    const ls = vivos(), k = ls.indexOf(l), vs = ls.map((x) => verso(x === l ? l.va[i] : palabrasDe(x), doc));
    const g0 = vs.slice(0, k).reduce((s, v) => s + v.sil.length, 0), g1 = g0 + vs[k].sil.length, r = rimas(vs)[k];
    return {
      n: vs[k].medida, ac: vs[k].acentos.join('.') || '–', rima: r.letra === '–' ? $t('verso suelto') : $t`rima ${$t(r.clase)}`,
      ecos: ecos(vs).filter((x) => x.en.some((g) => g >= g0 && g < g1)).map((x) => FON[x.f] || x.f),
    };
  };
  const a = con(0), b = con(l.act), out = [];
  const menos = (x, y) => x.filter((e) => !y.includes(e));
  const igual = a.n === b.n && a.ac === b.ac;
  out.push([$t('Métrica'), $t`${b.n} sílabas, acentos ${b.ac}`, igual ? '' : $t`antes ${a.n}, ${a.ac}`, !igual]);
  const van = menos(a.ecos, b.ecos), vienen = menos(b.ecos, a.ecos), son = [];
  if (van.length) son.push($t`se pierde el eco de ${lista(van)}`);
  if (vienen.length) son.push($t`aparece el eco de ${lista(vienen)}`);
  if (a.rima !== b.rima) son.push($t`${a.rima} pasa a ${b.rima}`);
  out.push([$t('Sonido'), son.join('; ') || $t('igual'), '', !!son.length]);
  const en = (i, s) => l.va[i].filter((w) => doc.iso[w.id]?.includes(s.id)), iso = [];
  for (const s of doc.isos) {
    const x = en(0, s), y = en(l.act, s), dif = (p, q) => p.filter((w) => !q.some((o) => o.id === w.id)).map((w) => $t`«${w.t}»`);
    if (dif(x, y).length) iso.push($t`${s.nombre} pierde ${lista(dif(x, y))}`);
    if (dif(y, x).length) iso.push($t`${s.nombre} suma ${lista(dif(y, x))}`);
  }
  out.push([$t('Campos de sentido'), iso.join('; ') || $t('igual'), '', !!iso.length]);
  const corta = doc.rel.filter((r) => !r.ua && !r.ub && l.va[0].some((w) => w.id === r.a || w.id === r.b) && [r.a, r.b].some((x) => l.va[0].some((w) => w.id === x) && !l.va[l.act].some((w) => w.id === x)));
  const suma = doc.rel.filter((r) => !r.ua && !r.ub && [r.a, r.b].some((x) => l.va[l.act].some((w) => w.id === x) && !l.va[0].some((w) => w.id === x)));
  const rel = (q) => q.map((r) => $t`${TIPOS[r.tipo].n.toLowerCase()} («${palabraDe(r.a)}», «${palabraDe(r.b)}»)`);
  const tr = [corta.length ? $t`se corta ${lista(rel(corta))}` : '', suma.length ? $t`se suma ${lista(rel(suma))}` : ''].filter(Boolean).join('; ');
  out.push([$t('Relaciones'), tr || $t('igual'), '', !!tr]);
  const hay = new Set(palabrasDe(l).map((w) => w.id)), ido = doc.inf.filter((q) => q.t && !hay.has(q.w) && l.va[0].some((w) => w.id === q.w)).map((q) => $t`se pierde «${q.t}»`);
  if (ido.length) out.push([$t('Implícito'), ido.join('; '), '', true]);
  const nuevas = l.va[l.act].filter((w) => !l.va[0].some((o) => o.id === w.id)).map((w) => $t`«${w.t}»`);
  out.push([$t('Por escuchar'), nuevas.length ? $t`${lista(nuevas)}: todavía sin marcar` : $t('nada nuevo'), '', !!nuevas.length]);
  return out;
}

/** Un parámetro de la palabra como lista corta; vacío es sin marcar. */
const selPalabra = (n, campo, v, w0) => { const w = llave(w0, campo); if (campo === 'emo') v = v.map(([k, t]) => [k, k === doc.emo[w] ? mayus(dichaEmo(w)) : t]); const una = ([k, t]) => `<option value="${k}" ${String(doc[campo][w]) === String(k) ? 'selected' : ''}>${t}</option>`, p = Object.keys(GRAMATICA).find((x) => POR_PALABRA[x].campo === campo), ops = p ? ofrece(p, doc.lengua, w === w0).map((f) => `<optgroup label="${f.n}">${f.xs.map((x) => una([x.k, x.n])).join('')}</optgroup>`).join('') : v.map(una).join(''); return $t`<label><span>${n}</span><select data-campo="${campo}" id="s-${campo}" class="${doc[campo][w] != null ? 'puesto' : ''}"><option value="">sin marcar</option>${ops}</select></label>`; };
/** La espera llega a su destino: ahí se cumple o se desvía. */
const cumple = (i) => [['c', $t('Se cumple')], ['d', $t('Se desvía')]].map(([k, n]) => `<button data-a="esp" data-i="${i}" data-k="${k}" aria-pressed="${relDe(i)?.esp === k}">${n}</button>`).join('');
const POR_PALABRA_VISTA = () => ui.orden.filter((p) => POR_PALABRA[p]);
function panelVerso() {
  if (nadaElegido()) return $t('<p class="tenue">No hay nada elegido. Tocá una palabra, o el número de un verso.</p>');
  const l = lineaDe(ui.sel.l); if (!l) return '';
  const n = vivos().indexOf(l) + 1, w = palabrasDe(l).find((x) => x.id === ui.sel.w), f = M.versos[n - 1];
  const cab = $t`<div class="fila"><h2>Verso ${n}</h2>${leyendo() ? `<span class="tenue">${esc(doc.autor || MODO[doc.modo].d)}</span>` : ''}${leyendo() ? '' : l.va.map((_, i) => `<button data-a="var" data-n="${i}" aria-pressed="${i === l.act}">${nombreVar(l, i)}</button>`).join('')}${l.va.length > 1 && !leyendo() ? $t('<button data-a="otra">Otra variante</button>') : ''}</div><div class="fila"><input id="campo" ${leyendo() ? 'readonly' : ''} aria-label="Texto del verso ${n}" autocomplete="off" spellcheck="true"></div>`;
  const E = ui.ensayo?.l === l.id && ui.ensayo.act === l.act && !leyendo() && OPERACION[ui.ensayo.k], ws0 = palabrasDe(l).map((q) => q.id), ensayo = E ? $t`<div class="ensayo o-${E.fam}"><p><b>${E.n}</b>: ${E.d}. <span class="antes">${esc(E.antes)}</span> <span class="luego">${esc(E.luego)}</span></p><div class="fila"><button data-a="ope" data-k="${E.k}" data-u="${extremos(ws0)}" aria-pressed="${opesDe(ws0).some((q) => q.k === E.k)}">Marcarla</button><button data-a="opever" data-k="${E.k}" data-ir="1">Volver al menú</button><button data-a="sinensayo">Listo</button></div></div>` : '';
  const mov = l.act ? `<ul class="cambios">${movido(l).map(([k, t, era, si]) => `<li class="${si ? '' : 'igual'}"><b>${k}</b><span>${esc(t)}${era ? ` <span class="tenue">(${esc(era)})</span>` : ''}</span></li>`).join('')}</ul>` : `<p class="tenue">${leyendo() ? $t('El texto queda fijo: acá se marca y se pregunta. Tocá el nombre de un carril para ver qué buscar.') : $t('Cambiá una palabra y mirá qué se mueve en los otros carriles. El original se conserva.')}</p>`;
  let der = $t('<p class="tenue">Tocá una palabra para entrar en sus parámetros.</p>');
  if (w) {
    const ton = f.v.sil.some((s) => s.datos.some((d) => d.w === w.id && d.fuerte)), j = f.v.juntas[w.id];
    const sig = palabrasDe(l)[palabrasDe(l).indexOf(w) + 1];
    const rango = (k, t) => { const v = doc[k][w.id]; return `<label>${t} <input type="range" id="r-${k}" data-r="${k}" min="0" max="${celdas(ui.escala).length - 1}" value="${v == null ? lugarDe(5, ui.escala) : lugarDe(v / 10, ui.escala)}"> <output>${v == null ? '–' : enEscala(v / 10)}</output></label>`; };
    const uni = unidadDe(w.id);
    der = $t`${escalaU(uni) !== 'palabra' ? $t`<p class="tenue">Estás marcando una parte entera. Lo de cada palabra no cambia.</p>` : ''}<div class="fila"><span class="pal">${escalaU(uni) === 'palabra' ? esc(w.t) : esc(mayus(decirU(uni)))}</span>${escalaU(uni) === 'palabra' ? $t`<button data-a="tonica" aria-pressed="${ton}">Con acento</button>` : ''}${j != null && escalaU(uni) === 'palabra' ? $t`<button data-a="union" aria-pressed="${j}">${doc.lengua === 'en' ? $t('Con una sílaba menos') : $t`Sinalefa con «${esc(sig.t)}»`}</button>` : ''}</div>
      <div class="fila">${doc.isos.map((s) => `<button class="chip" data-a="marca" data-i="${s.id}" aria-pressed="${!!doc.iso[llave(w.id, 'iso')]?.includes(s.id)}" style="--c:${s.color}"><i></i>${esc(s.nombre)}</button>`).join('')}<button data-a="nueva">Nuevo campo</button></div>
      <div class="grilla">${POR_PALABRA_VISTA().map((p) => selPalabra(NOMBRES[p], POR_PALABRA[p].campo, POR_PALABRA[p].v, w.id)).join('')}${ui.orden.includes('relevancia') ? selPalabra($t('Relevancia'), 'imp', ((n) => celdas(ui.escala).map((c, i) => [n != null && lugarDe(n, ui.escala) === i ? n : c, enEscala(c)]).reverse())(doc.imp[llave(w.id, 'imp')]), w.id) : ''}</div>
      ${ui.orden.includes('foricidad') ? $t`<div class="fila"><span class="rot">Anticipo y retoma</span>${M.laz.filter((q) => q.c === 'fori' && (q.As.includes(w.id) || q.Bs.includes(w.id))).map((q) => `<button data-a="flecha" data-i="${q.id}">${esc(mayus(diceRel(q)))}</button>${q.a === w.id && haciaAdelante(q) ? cumple(q.id) : ''}`).join('')}<button data-a="apuntar">Trazar una flecha</button></div>` : ''}
      ${ui.orden.includes('implicito') ? $t`<div class="fila"><span class="rot">Implícito</span>${doc.inf.filter((q) => q.w === w.id).map((q) => fichaInf(q)).join('')}${Object.entries(IMPLICITO).map(([k, q]) => $t`<button data-a="masinf" data-w="${w.id}" data-k="${k}">Reponer ${q.n.toLowerCase()}</button>`).join('')}</div>` : ''}
      ${ui.orden.includes('relaciones') ? $t`<div class="fila"><span class="rot">Relaciones</span>${M.rel.filter((r) => r.As.includes(w.id) || r.Bs.includes(w.id)).map((r) => `<button data-a="rel" data-i="${r.id}">${TIPOS[r.tipo].n}: ${esc(decirU(r.As.includes(w.id) ? r.Bs : r.As))}</button>`).join('')}<button data-a="enlazar">Relacionar con otra palabra</button></div>` : ''}
      ${ui.orden.includes('energia') ? $t`<div class="fila"><span class="rot">Intensidad</span>${rango('busco', $t('busco'))}${rango('oigo', $t('oigo'))}${doc.busco[w.id] != null || doc.oigo[w.id] != null ? $t('<button data-a="sinenergia">Quitar</button>') : ''}</div>` : ''}`;
  }
  const mas = doc.modo === 'leer' ? $t`<div class="fila"><button data-a="molde" class="fuerte">Escribir uno con esta forma</button><button data-a="hojas">${nombreHoja()}</button></div>` : leyendo() ? $t`<div class="fila"><button data-a="anotarla" data-k="verso" class="fuerte">Dejar una nota en este verso</button><button data-a="hojas">${nombreHoja()}</button><button data-a="molde">Escribir uno con esta forma</button></div>` : $t`<div class="fila"><button data-a="molde">Escribir otro con esta forma</button><button data-a="agregar">Agregar verso</button><button data-a="quitar">Quitar verso</button><button data-a="antes" ${n > 1 ? '' : 'disabled'}>Mover antes</button><button data-a="despues" ${n < vivos().length ? '' : 'disabled'}>Mover después</button></div>`;
  return `<div>${cab}<div id="ens">${ensayo}</div><div id="mov">${mov}</div><div id="masv">${mas}</div></div><div>${der}</div>`;
}

// Un menú de familias: arriba, lo que más se usa; debajo, cada familia se abre y muestra lo suyo, de a pares.
let famAbierta = '';
function arbol(p, fams, act, usadas, a, u = '') {
  const boton = (x, corto) => `<button data-a="${a}" data-k="${x.k}" data-u="${u}" aria-pressed="${act === x.k}">${corto ? x.n : `<b>${x.n}</b><small>${x.d}</small>`}</button>`, todas = fams.flatMap((f) => f.xs);
  return `<div class="chips usadas">${usadas.map((k) => boton(todas.find((x) => x.k === k), true)).join('')}</div><div class="arbol">${fams.map((f) => { const mia = f.xs.find((x) => x.k === act); return `<details class="fam f-${f.k}" data-fam="${p}/${f.k}" ${famAbierta === `${p}/${f.k}` ? 'open' : ''}><summary><b>${f.n}</b><span>${mia ? `<mark>${mia.n}</mark>` : f.d}</span></summary><div class="pares">${f.xs.map((x) => boton(x)).join('')}</div></details>`; }).join('')}</div>`;
}
/** Las operaciones, familia por familia y grupo por grupo. a: qué hace cada botón; si: las que están puestas; cuenta: cuántas veces aparece cada una. */
const botonOpe = (k, { a, u = '', si, cuenta }) => { const x = OPERACION[k], n = cuenta?.get(k)?.length; return `<button data-a="${a}" data-k="${k}" ${u ? `data-u="${u}"` : ''} aria-pressed="${si.has(k)}"><b>${x.n}${n ? ` <i>${n}</i>` : ''}</b><small>${x.d}</small></button>`; };
const menuOpe = (o) => `<div class="arbol opes">${PREGUNTAS.map(([t, ks]) => `<p class="mayor">${t}</p>${ks.map((k) => cajonOpe(FAM_OPE.find((f) => f.k === k), o)).join('')}`).join('')}</div>`;
const cajonOpe = (f, o) => { const mias = f.gs.flatMap((g) => g.ks).filter((k) => o.si.has(k)), n = o.cuenta ? f.gs.flatMap((g) => g.ks).reduce((s, k) => s + (o.cuenta.get(k)?.length || 0), 0) : 0; return `<details class="fam o-${f.k}" data-fam="ope/${f.k}" ${famAbierta === `ope/${f.k}` ? 'open' : ''}><summary><b>${f.n}${n ? ` <i>${n}</i>` : ''}</b><span>${mias.length ? mias.map((k) => `<mark>${OPERACION[k].n}</mark>`).join(' ') : f.d}</span></summary>${f.gs.map((g) => `<p class="grupo">${g.n}</p><div class="pares">${g.ks.map((k) => botonOpe(k, o)).join('')}</div>`).join('')}</details>`; };
/** En la ventanita: las puestas, que un toque quita; el menú de familias, y la puerta al menú grande. */
const fichaOpe = (ws) => { const u = extremos(ws), si = new Set(opesDe(ws).map((q) => q.k)); return `${si.size ? `<div class="chips usadas">${[...si].map((k) => `<button data-a="ope" data-k="${k}" data-u="${u}" aria-pressed="true">${OPERACION[k].n}</button>`).join('')}</div>` : ''}${menuOpe({ a: 'ope', u, si })}<div class="fila"><button data-a="menuope">${$t('Menú completo')}</button></div>`; };
const FAM_TIPOS = FAM_REL.map((f) => ({ ...f, xs: f.ks.map((k) => ({ k, n: TIPOS[k].n, d: TIPOS[k].dir ? `${TIPOS[k].a} → ${TIPOS[k].b}` : TIPOS[k].d })) }));
/** Las veinte esenciales a la vista, una fila por pregunta y a lo sumo una respuesta en cada fila. Al elegir una aparecen sus matices y su equivalente en una fuga y en la retórica. */
function arbolFun(ws) {
  const u = extremos(ws), act = FUNCION[funDe(ws).f], E = act && FUNCION[act.es], si = funsDe(ws).map((z) => FUNCION[z.f]), bt = (x) => `<button data-a="funcion" data-k="${x.k}" data-u="${u}" class="${si.some((z) => z !== x && z.es === x.k) ? 'en' : ''}" aria-pressed="${si.includes(x)}">${x.n}</button>`;
  return `<div class="esen">${si.length === 1 ? $t('<p class="varias">Podés elegir una de cada fila.</p>') : ''}${FAMILIAS.map((f) => `<div class="f-${f.k}"><p><b>${f.n}</b> ${f.d}</p><div>${f.xs.map((e) => bt(FUNCION[e.x[0]])).join('')}</div></div>${E?.fam === f.k ? `<div class="mati"><p>${$t`Matices de «${E.n.toLowerCase()}»`}</p><div class="chips">${E.mat.map((k) => bt(FUNCION[k])).join('')}</div><p class="musi">${$t`En una fuga: ${E.m}.`}</p></div>` : ''}`).join('')}</div>`;
}
const gradoFun = (ws) => { const zs = funsDe(ws), x = FUNCION[funDe(ws).f]; return control('fun', { listo: !!x, ...(zs.length > 1 ? { rot: $t`Grado de «${x.n.toLowerCase()}»` } : {}) }); };
const arbolRel = (r) => arbol('rel', FAM_TIPOS, r.tipo, REL_PRINCIPALES, 'tipo');
document.addEventListener('toggle', (e) => { const f = e.target.dataset?.fam; if (!f) return; if (e.target.open) { famAbierta = f; for (const x of document.querySelectorAll('.fam[open]')) if (x.dataset.fam !== f) x.open = false; if (e.target.closest('#ficha')) e.target.scrollIntoView({ block: 'nearest' }); } else if (famAbierta === f) famAbierta = ''; }, true);
/** Cuánto abarca cada punta de una flecha: se cambia sin volver a trazarla. */
function punta(r, x) {
  const una = (x, ws, rot) => { const m = medidaDe(ws, M.c.versos, doc.lengua, ficha?.i === r.id && ficha.med?.[x]); return alcance(MEDIDAS.map(([k, , , n]) => `<button class="punta" data-a="punta" data-x="${x}" data-k="${k}" aria-pressed="${k === m}">${n}</button>`), `${rot} <b>${esc(decirU(ws))}</b>`, `<span class="otras2"><button class="otra" data-a="reelegir" data-x="${x}">${$t('Otra parte')}</button><button class="otra mas1" data-a="reelegir" data-x="${x}" data-k="suma">${$t('Sumar otra')}</button></span>`); };
  return x === 'b' ? una('b', r.Bs, $t('Llega a')) : una('a', r.As, $t('Sale de'));
}
const finFlecha = (r) => `<div class="fila">${r.c === 'fun' || PAREJAS[r.c]?.v || (!r.c && TIPOS[r.tipo].dir) ? $t('<button data-a="invertir">Invertir</button>') : ''}<button data-a="borrarel">${r.c ? $t('Quitar flecha') : $t('Quitar relación')}</button></div>`;
/** Los pares de funciones: el de la izquierda es la parte de donde sale la flecha. Si va hacia atrás, sale de la que completa. */
function arbolPar(r) {
  const der = haciaAdelante(r), P = (ks) => { const [a, b] = ks.includes(r.tipo) ? [r.tipo, FUNCION[r.tipo].par] : der ? ks : [ks[1], ks[0]]; return { k: a, n: `${FUNCION[a].n} → ${FUNCION[b].n.toLowerCase()}`, d: $t`${FUNCION[a].d}; ${FUNCION[b].d}` }; };
  const fams = FAMILIAS.map((f) => ({ ...f, xs: PARES.filter(([a]) => FUNCION[a].fam === f.k).map(P) })), xs = fams.flatMap((f) => f.xs); return arbol('par', fams, r.tipo, PAR_PRINCIPALES.map((k) => xs.find((x) => x.k === k || FUNCION[x.k].par === k).k), 'lazo');
}
/** Todo lo que se decide sobre una flecha, en la ventanita o en el panel. */
/** Lo que quedó abierto en el verso elegido. */
const dicenAbiertas = (l = ui.sel.l) => {
  const n = M.versos.findIndex((f) => f.l.id === l), v = (ws) => M.versos.flatMap((f, i) => (palabrasDe(f.l).some((w) => ws.includes(w.id)) ? [i] : [])), des = M.laz.filter((r) => PAREJAS[r.c] && r.c !== 'pre' && (r.c !== 'sie' || r.como === 'nota') && haciaAdelante(r)).map((r) => ({ r, de: Math.max(...v(r.As)), a: ['suspenso', 'falsa'].includes(r.como) ? Infinity : Math.min(...v(r.Bs)) })), xs = n < 0 ? [] : abiertas(des, n);
  return `<p class="tenue">${!des.length ? $t('Tensar prepara y relajar completa. El grado dice con cuánta fuerza: se puede atenuar sin llegar a relajar.') : xs.length ? $t`En el verso ${n + 1} sigue abierto: ${lista(xs.map((q) => q.a === Infinity ? $t`${NOMBRES[carrilDe(q.r)].toLowerCase()} (sin decidir)` : $t`${NOMBRES[carrilDe(q.r)].toLowerCase()} (hasta ${esc(decirU(q.r.Bs))})`))}.` : $t`En el verso ${n + 1} no queda nada abierto.`}</p>`;
};
const mandosComo = (r) => `<div class="fila"><span>${PAREJAS[r.c].rot}</span>${PAREJAS[r.c].como.map(([k, n]) => `<button data-a="como" data-k="${k}" aria-pressed="${r.como === k}">${n}</button>`).join('')}</div>`;
/** Lo que se espera y quién lo sabe: plegado, porque no siempre hace falta. */
const esEspera = (r) => HACE_ESPERAR.has(r.c) || (r.c === 'fori' && haciaAdelante(r)), diceEspera = (r) => Object.entries(LO_ESPERADO).flatMap(([p, [rot, xs]]) => { const x = xs.find((y) => y[0] === r[p]); return x ? [`${rot} ${x[1].toLowerCase()}`] : []; }).join('. ');
const mandosEspera = (r) => (esEspera(r) ? `<details class="fam espera" data-fam="espera" ${famAbierta === 'espera' ? 'open' : ''}><summary><b>${$t('La espera')}</b><span>${diceEspera(r) || $t('¿qué se espera, y quién lo sabe?')}</span></summary>${Object.entries(LO_ESPERADO).map(([p, [rot, xs]]) => `<div class="fila"><span>${rot}</span>${xs.map(([k, n]) => `<button data-a="espera" data-p="${p}" data-k="${k}" aria-pressed="${r[p] === k}">${n}</button>`).join('')}</div>`).join('')}${r.sabe ? `<p class="tenue">${SABER[r.sabe]}</p>` : ''}</details>` : '');
const mandosFlecha = (r) => `${ramas(r)}${punta(r, 'b')}${r.c in PAREJAS && !PAREJAS[r.c].porGrado ? mandosComo(r) : ''}${mandosEspera(r)}${r.c === 'fun' ? arbolPar(r) : r.c === 'fori' ? (haciaAdelante(r) ? $t`<div class="fila"><span>Al llegar, la espera:</span>${cumple(r.id)}</div>` : '') : r.c ? '' : arbolRel(r)}${control('rel', { rot: r.c === 'pre' ? $t('Cuánto se transforma') : $t('Fuerza del vínculo') })}${r.c === 'pre' ? `<p class="tenue">${$t('Nada: vuelve igual. Bajo: apenas varía. Medio: se desarrolla. Alto: ya es otra cosa.')}</p>` : ''}${punta(r, 'a')}${finFlecha(r)}`;
function ponerPunta(r, x, ws, w) { r[x] = w || conPeso(ws, M.c.versos, doc.lengua)[0]; if (ws.length > 1) r[`u${x}`] = guardarUnidad(ws, M.c.versos, idsV()); else delete r[`u${x}`]; }

/** El texto es de otra persona: queda fijo y se marca solo lo que se oye. */
const leyendo = () => doc.modo !== 'revisar', laPreguntaDe = (p) => preguntaDe(p, doc.modo);
const glosaDe = (p) => `<p class="glosa">${DICE[p][0].toUpperCase() === '¿' ? DICE[p].slice(0) : DICE[p][0].toUpperCase() + DICE[p].slice(1)}${/[?…]$/.test(DICE[p]) ? '' : '.'} <b>${laPreguntaDe(p)}</b></p>${TEORIA[p] ? $t`<p class="teoria">En teoría se llama <b>${TEORIA[p][0]}</b>: ${TEORIA[p][1]}.</p>` : ''}`;
/** Cada valor con su glosa: el botón marca, el renglón enseña. */
const valores = (p, items, act, attrs) => `<ul class="valores ${p}">${items.map(([k, n]) => `<li><button data-a="${attrs.a}" data-p="${p}" data-w="${attrs.w || ''}" data-k="${k}" aria-pressed="${act === k}" class="v-${k === '+' ? 'mas' : k === '-' ? 'menos' : k}">${n}</button><span>${VALOR[p]?.[k] || ''}</span></li>`).join('')}</ul>`;
/** Las esperas del poema, y el resultado de la elegida. */
function panelEsperas() {
  const e = esperas(M.c), n = (k) => e.lista.filter((q) => q.estado === k), w = ui.sel.w, mia = e.lista.find((q) => q.w === w && q.z), cita = (qs) => esc(lista(qs.map((q) => $t`«${palabraDe(q.w ?? q)}»`)));
  if (!e.lista.length && !e.viudas.length) return '';
  const partes = [['cumplida', $t('se cumplen')], ['desviada', $t('se desvían')], ['llega', $t('llegan, y falta decir cómo')], ['abierta', $t('quedan abiertas')]].filter(([k]) => n(k).length).map(([k, t]) => `${t}: ${cita(n(k))}`).join('; ');
  const modo = [e.anidadas && $t('una espera dentro de otra'), e.paralelas && $t('esperas que se solapan'), e.consecutivas && $t('esperas una tras otra')].filter(Boolean);
  return `${mia ? $t`<div class="fila"><span>La espera de «${esc(palabraDe(w))}» llega a «${esc(palabraDe(mia.z))}»</span>${cumple(mia.id)}</div>` : ''}${e.lista.length ? `<p>${partes[0].toUpperCase()}${partes.slice(1)}.${modo.length ? $t` Hay ${lista(modo)}.` : ''}</p>` : ''}${e.viudas.length ? $t`<p>Retoman algo que no está señalado: ${cita(e.viudas)}.</p>` : ''}`;
}
function panelHilo(cab) {
  if (doc.isos.length < 2) return $t`<div>${cab}</div><p class="tenue">Hacen falta dos campos de sentido marcados para que haya un salto.</p>`;
  const H = hilo(M.c), O = orquestacion(M.c), sc = sinCruce(M.c), nom = (s) => doc.isos.find((q) => q.id === s)?.nombre, sin = H.saltos.filter((s) => !s.rel.length), otra = O.filter((o, i) => O.findIndex((x) => x.tipo === o.tipo) === i);
  const ej = (tipo) => O.filter((o) => o.tipo === tipo).slice(0, 3).map((o) => (tipo === 'superposicion' ? lista(o.ws.map((w) => $t`«${palabraDe(w)}»`)) : tipo === 'recurrencia' ? $t`${nom(o.isos[0])}, de «${palabraDe(o.ws[0])}» a «${palabraDe(o.ws[1])}»${o.cambia ? $t(', y vuelve con otro signo') : ''}` : `${nom(o.isos[0])} ${/^h?i/i.test(nom(o.isos[1])) ? 'e' : 'y'} ${nom(o.isos[1])}`)).join('; ');
  return $t`<div>${cab}<p>${H.graf ? $t`La lectura cambia de campo <b>${H.graf}</b> ${H.graf === 1 ? $t('vez') : $t('veces')}. En <b>${H.sem}</b> hay una relación marcada que une los dos lados.` : $t('La lectura no cambia de campo.')}</p>${sin.length ? $t`<div class="fila"><span class="rot">Qué une a…</span>${sin.slice(0, 14).map((s) => $t`<button data-a="unir" data-w="${s.desde}" data-k="${s.hasta}">${esc(palabraDe(s.desde))} y ${esc(palabraDe(s.hasta))}</button>`).join('')}${sin.length > 14 ? $t`<span class="tenue">y ${sin.length - 14} más</span>` : ''}</div>` : ''}<p class="tenue">Tocá uno para nombrar qué los une: causa, semejanza, oposición. Muchos saltos no hacen mejor un poema, ni pocos peor: quedarse en un campo insiste; saltar sin vínculo dispersa, o deja un misterio.</p></div>
    <div>${otra.length ? `<ul class="valores ops">${otra.map((o) => `<li><b>${OPERACIONES[o.tipo][0]}</b><span>${OPERACIONES[o.tipo][1]}. <em>${esc(ej(o.tipo))}</em></span></li>`).join('')}</ul>` : $t('<p>Todavía no aparece ninguna de las cinco operaciones: alternancia, recurrencia, superposición, contrapunto, transformación recíproca.</p>')}${sc.length ? $t`<p>Sin relación marcada con los otros campos: ${esc(lista(sc.map(nom)))}.</p>` : ''}<p class="tenue">El contrapunto se lee en las relaciones de oposición; la transformación recíproca, en dos de transformación, una en cada sentido.</p></div>`;
}
function panelFluidez(cab) {
  const l = lineaDe(ui.sel.l), i = vivos().indexOf(l), sig = vivos()[i + 1], fl = fluidez(M.c);
  if (!fl.length) return $t`<div>${cab}</div><p class="tenue">Hacen falta dos versos.</p>`;
  const total = HEBRAS.map(([k, n]) => { const q = fl.filter((x) => x[k] != null); return q.length ? $t`${n}, ${q.filter((x) => x[k]).length} de ${q.length}` : ''; }).filter(Boolean);
  const q = fl[i], dice = { frase: [$t('la frase pasa de largo'), $t('hay una pausa')], sentido: [$t('comparten campo, relación o palabra'), $t('nada marcado los une')], sonido: [$t('hay rima o eco'), $t('no hay rima ni eco')], pagina: [$t('misma estrofa y largo parecido'), $t('cambia la estrofa o el largo')], relato: [$t('mismo momento, o el que sigue'), $t('el tiempo salta o retrocede')] };
  return $t`<div>${cab}${q ? `<p class="pal verso-t">${esc(texto(palabrasDe(l)))}</p><p class="pal verso-t">${esc(texto(palabrasDe(sig)))}</p>` : $t('<p class="tenue">El último verso no pasa a otro.</p>')}<p class="tenue">En todo el poema continúan: ${lista(total)}.</p></div><div>${q ? `<ul class="valores hb">${HEBRAS.map(([k, n]) => `<li><b style="--c:${HEBRA_COL[k]}" class="${q[k] == null ? 'nada' : q[k] ? '' : 'corta'}">${n[0].toUpperCase()}${n.slice(1)}</b><span>${q[k] == null ? $t('faltan marcas') : `${q[k] ? $t('continúa') : $t('se corta')}: ${dice[k][q[k] ? 0 : 1]}`}</span></li>`).join('')}</ul>` : ''}<p class="tenue">La fluidez no es un número: es el dibujo que hacen las cinco. Si todas se cortan a la vez, hay un abismo; si una sigue mientras las otras se cortan, esa sostiene el paso.</p></div>`;
}
/** Los dos carriles, dichos verso por verso. */
function panelUnion() {
  const [p, q] = ui.par, e = encuentro(M.cam[p], M.cam[q]), en = (k) => lista(e.v.flatMap((x, i) => (x === k ? [$t`v${i + 1}`] : [])));
  const cab = $t`<div class="fila"><h2>${par(p, q)}</h2></div><p class="glosa">Dos carriles juntos. <b>${leyendo() ? $t('¿Se acompañan, se contradicen o se turnan? ¿Qué logra con eso?') : $t('¿Se acompañan, se contradicen o se turnan? ¿Es lo que buscabas?')}</b></p>`;
  if (!e) return $t`<div>${cab}</div><p class="tenue">Falta ${[p, q].filter((x) => !M.cam[x]).map((x) => NOMBRES[x]).join($t(' y ')) || $t('información')} verso por verso, así que no puedo contar los cambios. Se pueden comparar a la vista: mirá qué dibujo hace cada uno en la misma palabra.</p>`;
  const F = firmas(M.c, [p, q]), dice = (x, v) => (v == null && ['repeticion', 'posicion'].includes(x) ? '–' : esc(decirFirma(x, v)));
  const frases = [en('dos') && $t`Cambian a la vez al entrar en ${en('dos')}.`, en('arriba') && $t`Solo ${NOMBRES[p]}: ${en('arriba')}.`, en('abajo') && $t`Solo ${NOMBRES[q]}: ${en('abajo')}.`].filter(Boolean);
  return $t`<div>${cab}<p>${frases.join(' ') || $t('Ninguno de los dos cambia.')}</p><p class="tenue">Ir juntos refuerza; ir por separado hace contrapunto. Ninguno de los dos es mejor.</p></div><table class="dospor"><thead><tr><th></th><th>${NOMBRES[p]}</th><th>${NOMBRES[q]}</th></tr></thead><tbody>${F.map((f, i) => $t`<tr class="${e.v[i] ? $t`c-${e.v[i]}` : ''}"><th><button data-a="irpar" data-i="${M.versos[i].l.id}">v${i + 1}</button></th><td>${dice(p, f[p])}</td><td>${dice(q, f[q])}</td></tr>`).join('')}</tbody></table>`;
}
/** Las palabras de la parte elegida. */
const textoP = () => `<p class="pal verso-t">${esc(unidadP().map(palabraDe).join(' '))}</p>`;
function panelPista(p) {
  const mios = plana(), i = mios.indexOf(p), junto = $t`<select id="juntoA" data-p="${p}" aria-label="Poner otro carril al lado"><option value="">Comparar con…</option>${GRUPOS.map(([g, qs]) => `<optgroup label="${nombreCapa(g)}">${qs.filter((q) => q !== p).map((q) => `<option value="${q}">${NOMBRES[q]}</option>`).join('')}</optgroup>`).join('')}</select>`;
  const cab = $t`<div class="fila"><h2>${NOMBRES[p]}</h2><button data-a="sube" data-p="${p}" ${i ? '' : 'disabled'}>Subir</button><button data-a="baja" data-p="${p}" ${i < mios.length - 1 ? '' : 'disabled'}>Bajar</button>${junto}<button data-a="sacar" data-p="${p}">Quitar carril</button></div>${glosaDe(p)}${panelDoble(p)}`;
  if (p === 'hilo') return panelHilo(cab);
  if (p === 'fluidez') return panelFluidez(cab);
  if (p === 'operaciones') { const ws = unidadOpe(); return `<div>${cab}<p class="pal verso-t">${esc(ws.map(palabraDe).join(' '))}</p><p class="tenue">${esc(mayus(decirU(ws)))}. ${$t('Para elegir otra parte, cambiá la medida de la columna o estirá sus bordes en la fila del poema.')}</p></div><div>${fichaOpe(ws)}</div>`; }
  if (p === 'estructura') { const ws = unidadFun(); return `<div>${cab}<p class="pal verso-t">${esc(ws.map(palabraDe).join(' '))}</p><p class="tenue">${esc(mayus(decirU(ws)))}. ${$t('Para elegir otra parte, cambiá la medida de la columna o estirá sus bordes en la fila del poema.')}</p>${gradoFun(ws)}</div><div>${arbolFun(ws)}</div>`; }
  if (p === 'tension') {
    const l = parte();
    return `<div>${cab}${textoP()}${escalas(p)}${dicenAbiertas()}</div><div>${valores(p, TENSION, l.ten, { a: 'deverso' })}${control('l.ten', { listo: !!l.ten && l.ten !== 'igual' })}</div>`;
  }
  if (p === 'posicion') {
    const q = M.pos.get(ui.sel.w), ws = [...M.caja.keys()].filter((w) => doc.imp[w] != null), deb = ws.filter((w) => pasoDe(doc.imp[w]) === 3 && M.pos.get(w).n <= 1), fue = [...M.caja.keys()].filter((w) => M.pos.get(w).n >= 3 && ((doc.imp[w] != null && pasoDe(doc.imp[w]) <= 1) || doc.nec[w] === 'p')), cita = (a) => esc(lista(a.map((w) => $t`«${palabraDe(w)}»`)));
    return $t`<div>${cab}${q ? `<p><span class="pal">${esc(palabraDe(ui.sel.w))}</span> ${q.por.length ? $t`${q.por.join(', ')}: lugar ${sobre(q.n * 2)}` : $t('no ocupa ningún lugar destacado')}.</p>` : ''}</div><div>${!ws.length ? $t('<p>Marcá la relevancia de algunas palabras y acá aparecen las que importan mucho y están en un lugar débil.</p>') : `${deb.length ? $t`<p>Importan mucho y ocupan un lugar débil: ${cita(deb)}.</p>` : $t('<p>Todas tus palabras más relevantes ocupan lugares con algún peso.</p>')}${fue.length ? $t`<p>Importan poco y ocupan un lugar fuerte: ${cita(fue)}.</p>` : ''}`}<p class="tenue">Suma puntos por llevar acento, abrir o cerrar el verso, abrir o cerrar la estrofa y estar junto a una pausa. Cada punto vale dos grados, y el final de verso cuenta doble. Es una convención, no una ley.</p></div>`;
  }
  if (p === 'fases') return `<div>${cab}${textoP()}${escalas(p)}</div><div>${valores(p, FASES, parte().fas, { a: 'fase' })}<p class="tenue">${$t('Tres toques alcanzan: en el primer verso, Inicio; donde algo se pone en marcha, Medio; donde empieza a despedirse, Final. Con otra escala marcás los de una estrofa o los de una oración: cada parte tiene los suyos.')}</p></div>`;
  if (p === 'cuanto') {
    const D = densidades(M.c), i = Math.max(0, vivos().indexOf(lineaDe(ui.sel.l))), q = D[i], van = [[$t('Entra'), q.entran], [$t('Sigue'), q.siguen], [$t('Calla'), q.callan]].filter((z) => z[1].length);
    return $t`<div>${cab}<p class="pal verso-t">${esc(texto(palabrasDe(vivos()[i])))}</p><p>${diceCuanto(D, i)}</p>${van.length ? `<p>${van.map(([n, xs]) => `${n}: ${esc(lista(xs.map((x) => x.toLowerCase())))}`).join('. ')}.</p>` : ''}</div><div><p>Para sumar: agregar, acoplar, superponer. Para aligerar: restar, silenciar, aislar, desacoplar.</p><div class="fila"><button data-a="vercarril" data-p="estructura">Marcar qué hace el verso, en Función</button></div><p class="tenue">Cantidad no es fuerza: una sola palabra puede ser lo más intenso del poema. Tampoco es movimiento: seis cosas quietas siguen quietas. Marcá campos de sentido o personajes y acá aparece también cuál entra, cuál sigue y cuál calla. La cuenta se hace sola: toma las palabras que nombran algo, y la que se repite en el verso cuenta una vez.</p></div>`;
  }
  if (p === 'nexos') return $t`<div>${cab}<ul class="valores nx">${Object.entries(NEXOS).map(([k, [n, q]]) => `<li><span class="nexo n-${k}">${n}</span><span>${q}</span></li>`).join('')}</ul></div><p class="tenue">Se calcula con una lista de palabras: no distingue, por ejemplo, el «como» que compara del «como» de comer. Donde no hay nexo y sí un corte o una coma, las partes se tocan sin explicación (yuxtaposición), y la unión la hace quien lee.</p>`;
  if (p === 'rima') return $t`<div>${cab}<p>${M.versos.map((f, i) => $t`v${f.n} ${M.rimas[i].letra}`).join(', ')}</p></div><p class="tenue">Se compara desde la última vocal con acento. Línea llena, rima consonante: coinciden vocales y consonantes. Línea cortada, asonante: ${doc.lengua === 'en' ? $t('la misma vocal y una consonante de la misma familia (night, side)') : $t('solo las vocales')}. La raya es verso suelto. Mayúscula, verso de más de ocho sílabas.</p>`;
  if (p === 'cadencia') return $t`<div>${cab}</div><p class="tenue">Se calcula con la puntuación: antes de un punto la voz baja (cadencia); antes de una coma sube (anticadencia); una pregunta con «quién» o «dónde» baja, y las otras suben. Cuando la frase pasa al verso siguiente, la línea cruza el blanco. Al lado, cómo termina el verso: agudo, llano o esdrújulo. Es la entonación más probable: la tuya puede ser otra.</p>`;
  if (p === 'extension') {
    const l = lineaDe(ui.sel.l), n = vivos().indexOf(l), s = l.sang || 0;
    return $t`<div>${cab}<p class="pal verso-t">${esc(texto(palabrasDe(l)))}</p><div class="fila"><span>v${n + 1}: ${$t(M.c.versos[n].ext)}</span>${leyendo() ? '' : $t`<span class="rot">Sangría</span><button data-a="sangria" data-n="-2" ${s ? '' : 'disabled'} aria-label="Menos sangría">−</button><b>${s}</b><button data-a="sangria" data-n="2" aria-label="Más sangría">+</button>`}</div></div><div><div class="fila"><button data-a="figuras">Figuras del margen</button><button data-a="verpagina">Ver la página</button></div><p class="tenue">Es el margen derecho del poema, girado: si inclinás la cabeza hacia la izquierda, ves la silueta. Breve y largo se miden contra el promedio de este poema. No es lo mismo que la métrica: once sílabas pueden ocupar poco o mucho lugar.</p></div>`;
  }
  if (p === 'metrica') return $t`<div>${cab}<div class="fila"><label>Medida que busco <select id="metro">${[0, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((n) => `<option value="${n}" ${n === doc.metro ? 'selected' : ''}>${n || $t('Libre')}</option>`).join('')}</select></label></div></div><p class="tenue">Las barras altas son sílabas con acento. Los círculos huecos marcan dónde estaban los acentos del original. ${doc.lengua === 'en' ? $t('El cómputo es automático, con la pronunciación norteamericana: si oís un acento distinto o una sílaba menos, tocá la palabra y corregilo.') : $t('El cómputo es automático: si oís un hiato o un acento distinto, tocá la palabra y corregilo.')}</p>${elPie() ? $t`<p>Pie que predomina: <b>${elPie()}</b>, ${PIES[elPie()]}.</p>` : ''}`;
  if (p === 'sonido') return $t`<div>${cab}<div class="fila"><button data-a="son" data-k="consonantes" aria-pressed="${ui.sonido === 'consonantes'}">Ecos de consonantes</button><button data-a="son" data-k="vocales" aria-pressed="${ui.sonido === 'vocales'}">Vocales tónicas</button></div><div class="fila"><button id="leer" data-a="leer">${son ? $t('Detener') : $t('Escuchar el ritmo')}</button><label class="pulso">Pulso <input type="range" id="pulso" min="100" max="420" step="10" value="${ui.pulso}"></label><span class="tenue">Un golpe por acento y un tono por vocal, sin palabras.</span></div></div><p class="tenue">Un eco es una consonante que abre sílaba con acento o palabra y vuelve antes de ocho sílabas. ${doc.lengua === 'en' ? $t('Se oye en pronunciación norteamericana: cuenta el sonido y no la letra, así que «knight» y «night» empiezan igual. Las vocales se agrupan en cinco renglones: i (see, sit), e (day, set, her), a (cat, father, cup, now, my), o (law, go, boy), u (moon, book).') : $t('Se oye en pronunciación rioplatense: c, s y z suenan igual, ll e y también.')} La rima tiene su propio carril.</p>`;
  if (p === 'energia') return $t`<div>${cab}<div class="fila"><button data-a="trazo" data-k="busco" aria-pressed="${ui.trazo === 'busco'}">Dibujar lo que busco</button><button data-a="trazo" data-k="oigo" aria-pressed="${ui.trazo === 'oigo'}">Dibujar lo que oigo</button></div></div><p class="tenue">Ninguna de las dos curvas es automática: la intensidad emocional se escucha. La zona entre ambas es la distancia entre tu intención y lo que el borrador produce hoy. Con un lápiz activo, arrastrá sobre el carril; para desplazarte desde ahí, tocá el lápiz otra vez.</p>`;
  if (p === 'sintaxis') return $t`<div>${cab}</div><p class="tenue">Cada barra es una frase, de pausa a pausa, con su cantidad de sílabas. La marca corta es una coma; la larga, un punto o una pausa equivalente. La flecha indica que el verso termina y la frase sigue: ahí puede haber un encabalgamiento. Se calcula con la puntuación, así que un poema sin puntuar se ve como una sola frase.</p>`;
  if (GRAMATICA[p]) return `<div>${cab}<p class="pal">${esc(decirU(unidadDe(ui.sel.w)))}</p><p class="tenue">${{
    clase: $t('Elegí la familia y, si querés, el tipo. La misma palabra puede cambiar de clase según el poema: «alto» es adjetivo en «un muro alto» y adverbio en «hablar alto».'),
    funsin: $t('Primero buscá el verbo; después, quién concuerda con él. Los menús dan también el lugar en la gramática formal: núcleo, especificador, complemento, adjunto. En verso, el orden no alcanza para saberlo: probá decir la oración en prosa.'),
    oracional: $t('Es la forma en que se dice la oración. Lo que hace al decirla va en Actos: «¿me pasás la sal?» es una pregunta por su forma y un pedido por lo que hace.'),
    diatesis: $t('Preguntate si el sujeto hace la acción, la recibe o le ocurre. Una pasiva puede callar quién lo hizo, y ese silencio también dice algo.'),
    foco: $t('No todo lo que va adelante es foco. Con pausa, y si después lo retoma un pronombre, es tema: «la casa, la cose la lluvia». Sin pausa, y si niega otra posibilidad, es foco: «a vos te busco». Lo nuevo, sin énfasis, suele quedar al final.'),
  }[p]}</p><div class="fila">${p === 'clase' ? `<button data-a="completar">${$t('Completar las palabras gramaticales')}</button>` : ''}<button data-a="analisis" data-p="${p}">${$t('Análisis sintáctico')}</button></div></div><div>${escalas(p)}${menuGram(p, ui.sel.w)}</div>`;
  if (p === 'emocion') return `<div>${cab}<p class="pal">${esc(decirU(unidadDe(ui.sel.w)))}</p><p>${explicaEmo(llave(ui.sel.w, 'emo'))}</p><p class="tenue">${$t('Hay ocho emociones simples, cada una con tres grados; dos juntas dan una compuesta. El ánimo dice si algo atrae o pesa; la emoción dice qué se siente. Conviene que la palabra no la nombre: si el verso dice «tristeza», casi siempre se siente menos que con una silla sola.')}</p></div><div>${menuEmo(ui.sel.w)}${escalas(p)}</div>`;
  if (POR_PALABRA[p]) return `<div>${cab}<p class="pal">${esc(palabraDe(ui.sel.w))}</p><p class="tenue">${{
    escala: $t('Lo grande nos excede; lo mínimo obliga a acercarse. Cuando se tocan, los dos se vuelven más visibles.'),
    ambito: $t('Marcá dónde está cada cosa. El paso de afuera hacia adentro suele ser el recorrido secreto de un poema.'),
    recursos: $t('Nombrar el recurso es el primer paso. El segundo es preguntar qué hace ahí: qué se perdería si dijeras lo mismo sin él.'),
    valencia: $t('Tocá una palabra en el carril: positiva, si atrae, alivia o abre; negativa, si pesa, inquieta o cierra. Neutra es una decisión: la escuchaste y no se inclina. Sin marcar quiere decir que todavía no la escuchaste. El grado dice cuánto se inclina; la intensidad, que va aparte, con qué fuerza se siente.'),
    densidad: $t('Tocá una palabra en el carril: ● concreta, lo que se puede tocar o señalar; ⊙ cargada, una cosa concreta llena de sentido; ○ abstracta, una idea. Lo concreto pesa y queda abajo; lo abstracto sube.'),
    foricidad: $t('Una misma cosa repartida en el poema: una imagen, una idea o un sonido asoma y más adelante vuelve, igual o cambiado. Tocá una palabra: → anticipa, crea una espera; ← retoma, hace volver a algo ya dicho. Para unir los dos momentos, mantené apretada la marca y llevá la flecha hasta el otro. Una flecha abierta es una espera sin completar: puede ser un olvido o el misterio del poema. Fuera del texto señala algo que el poema no contiene: «aquí», «ese día».'),
    relieve: $t('Es la relación entre figura y fondo: qué se recorta y qué lo sostiene. Figura, acá, es lo que se percibe adelante: no es una imagen ni una figura retórica. Si todo está adelante, nada se destaca.'),
    subtexto: $t('Tocá una palabra: dicho, lo que el texto afirma; sugerido, lo que deja entender; callado, el lugar donde algo importante falta y se siente que falta. Este carril dice cuánto se oculta; Implícito, qué es lo que se oculta.'),
    dinamica: $t('Describe: el tiempo se detiene y se mira. Narra: algo cambia. Un poema que solo describe es una foto; uno que solo narra, un informe. Mirá dónde pasa de una cosa a la otra.'),
    modalidad: $t('Desde dónde se dice: saber, creer, querer, poder, deber. Un poema que pasa del no poder al deber cambió de actitud ante el mundo, aunque hable de lo mismo.'),
    figuracion: $t('Tocá una palabra: literal; figurada, cuando dice una cosa por otra; doble, cuando funciona a la vez en los dos sentidos.'),
    sorpresa: $t('Tocá una palabra en el carril: inesperada, nadie la veía venir; abierta, una entre varias posibles; esperada, el lector la completa solo. Una esperada puede ser un descanso necesario; muchas seguidas suelen señalar un lugar común.'),
    necesidad: $t('Tocá una palabra en el carril y hacé la prueba de leer sin ella. Necesaria: el verso se cae. Favorece: el verso pierde algo. Prescindible: no se nota. En Explorar podés leer el poema sin las prescindibles.'),
    desvio: $t('Desvío es lo que se aparta de la norma. «Sol» trae amarillo, caliente, grande: «sol brillante» es norma y casi no informa; «sol negro» es singular y obliga a leer de nuevo. No es lo mismo que Sorpresa: una palabra corriente puede sorprender en un lugar, y un desvío muy usado ya no sorprende.'),
    indeterminacion: $t('Es lo que el poema deja sin precisar. Un poco de vaguedad invita a completar; si todo es vago, no hay qué completar. Preguntate si quien lee tiene con qué.'),
    inercia: $t('Son dos preguntas aparte. Algo puede estar quieto y tenso, como un resorte apretado, o moverse y sentirse quieto, como la Tierra. Lo que tira a cambiar abre una posibilidad; lo que pasa después va en «Posibilidad y resultado». Qué empuja y qué sostiene, en «Actantes».'),
    nucleo: $t('Probá sacar cada parte. Si no queda nada, era el núcleo. Si queda algo incompleto, era un complemento. Si solo se pierde preparación o eco, era un adjunto. Y puente es lo que une dos partes. Con otra escala, lo mismo vale para versos y estrofas: qué verso sostiene a los demás.'),
    sentidos: $t('Tocá una palabra en el carril para pasar por vista, oído, tacto, olfato, gusto y movimiento. Dos sentidos distintos en palabras vecinas pueden indicar una sinestesia.'),
  }[p]}</p>${p === 'foricidad' ? panelEsperas() : ''}</div><div>${escalas(p)}${valores(p, POR_PALABRA[p].v, doc[POR_PALABRA[p].campo][llave(ui.sel.w, POR_PALABRA[p].campo)], { a: 'fijar', w: ui.sel.w })}${(() => { const c = POR_PALABRA[p].campo, k = doc[c][llave(ui.sel.w, c)]; return controlDe(c, { listo: !!ESCALONES[c] || (k != null && k !== '0') }); })()}</div>`;
  if (p === 'perfil') {
    const L = lecturaPerfil(), pf = capasPerfil(), w = llave(ui.sel.w, 'val') || ui.sel.w, P = puntosPerfil().find((q) => q.w === w), dec = (c, k) => POR_PALABRA[c].v.find((q) => q[0] === k)?.[1].toLowerCase();
    const una = P ? `<p><span class="pal">${esc(palabraDe(w))}</span> ${[pf.signo && dec('valencia', doc.val[w]), pf.distancia && $t`intensidad ${sobre(Math.abs(P.y) / 10)}`, pf.tam && doc.imp[w] != null && $t`relevancia ${sobre(doc.imp[w])}`, pf.trama && (doc.den[w] ? dec('densidad', doc.den[w]) : P.trama ? $t('trama tomada del verso') : '')].filter(Boolean).join(', ')} ${pf.signo ? $t('<button data-a="sinpunto">Quitar punto</button>') : ''}</p>` : '';
    const res = L && pf.signo ? $t`<p>Lo más alto: ${L.alto.y > 0 ? $t`«${esc(palabraDe(L.alto.w))}» (v${L.alto.n})` : $t('nada positivo')}. Lo más bajo: ${L.bajo.y < 0 ? $t`«${esc(palabraDe(L.bajo.w))}» (v${L.bajo.n})` : $t('nada negativo')}. La curva pasa de un lado al otro ${L.cruza} ${L.cruza === 1 ? $t('vez') : $t('veces')}. ${diceRecorrido()}</p>` : '';
    const eje = (i, n) => `<label>${n} <select id="${i}">${EJES.map(([k, t]) => `<option value="${k}" ${ui[i] === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    const modo = $t`<div class="fila"><button data-a="ejes" data-k="recorrido" aria-pressed="${ui.grafo === 'perfil' && !ui.plano}">Recorrido</button><button data-a="ejes" data-k="plano" aria-pressed="${ui.grafo === 'perfil' && ui.plano}">Plano</button>${ui.plano ? $t`${eje('ejeX', $t('Horizontal'))}${eje('ejeY', $t('Vertical'))}<button data-a="girar">Girar</button>` : ''}</div>`;
    const filtro = $t`<div class="fila"><label>Dónde <select id="pfDonde">${Object.entries(DONDE).map(([k, n]) => `<option value="${k}" ${k === ui.pfDonde ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Qué <select id="pfQue">${opcionesQue(ui.pfQue)}</select></label></div>`;
    const usa = PERFIL.filter(([k]) => !ui.plano || ['signo', 'tam', 'plano', 'punto', 'sub', 'color'].includes(k)), dice = ui.plano ? { signo: $t('color del punto') } : {};
    const ayuda = ui.plano ? $t('Cada punto es una palabra con marcas en los dos ejes. Tocá una para elegirla. La intensidad entre dos marcas se supone por cercanía.') : $t('Arrastrá un punto para cambiar a la vez ánimo e intensidad; tocá un lugar vacío para sumar una palabra. Los puntos se unen para ver el recorrido: entre uno y otro, la curva es una suposición.');
    return `<div>${cab}${modo}${filtro}</div><div><div class="fila">${usa.map(([k, n, q]) => `<button class="doble" data-a="pf" data-k="${k}" aria-pressed="${pf[k]}">${n}<small>${dice[k] || q}</small></button>`).join('')}</div></div><div class="ancho">${ui.plano ? '' : una + res}<p class="tenue">${ayuda}</p></div>`;
  }
  if (p === 'implicito') {
    const q = doc.inf.find((x) => x.id === ui.inf && M.caja.has(x.w)), ver = $t`<button data-a="invisible" aria-pressed="${ui.grafo === 'invisible'}">Tres textos</button>`;
    const ya = new Set(doc.inf.filter((x) => x.tipo === 'pre').map((x) => x.w)), todos = inductores(M.versos.map((f) => palabrasDe(f.l)), doc.lengua).filter((x) => { const f = M.versos.find((v) => palabrasDe(v.l).some((w) => w.id === x.w)), ws = palabrasDe(f.l), i = ws.findIndex((w) => w.id === x.w); return !ws.slice(i, i + x.frase.split(' ').length).some((w) => ya.has(w.id)); });
    const boton = (x) => $t`<button data-a="masinf" data-w="${x.w}" data-k="pre" data-t="${esc(x.da)}" title="${esc(CLASES_PRE[x.clase])}">«${esc(x.frase)}»: ${esc(x.da)}<small>${NOMBRE_PRE[x.clase]}</small></button>`, fuertes = todos.filter((x) => !x.articulo), arts = todos.filter((x) => x.articulo);
    const edita = q ? $t`<div class="fila"><span class="pal">${esc(palabraDe(q.w))}</span>${Object.entries(IMPLICITO).map(([k, t]) => `<button data-a="tipoinf" data-k="${k}" aria-pressed="${q.tipo === k}">${esc(t.s)} ${t.n}</button>`).join('')}</div><div class="fila"><textarea id="infT" rows="2" maxlength="240" aria-label="Lo que se repone" placeholder="${esc(IMPLICITO[q.tipo].d)}">${esc(q.t)}</textarea></div><div class="fila"><button data-a="sininf">Quitar</button></div><p class="tenue">${IMPLICITO[q.tipo].prueba}</p>` : $t`<p class="tenue">Abajo, entre ⟦ ⟧, lo que el verso da por cierto y lo sostiene. Arriba, con →, lo que el lector infiere (el sobrentendido), y con cf., los textos o mitos que trae. Tocá una ficha para editarla, o elegí una palabra del poema y reponé.</p>`;
    return $t`<div>${cab}<div class="fila">${ver}</div>${edita}</div><div>${fuertes.length ? $t`<div class="fila"><span class="rot">Posibles inductores</span>${fuertes.map(boton).join('')}</div>` : ''}${arts.length ? $t`<details ${ui.arts ? 'open' : ''}><summary>Artículos definidos: ${arts.length}</summary><div class="fila">${arts.map(boton).join('')}</div></details>` : ''}<p class="tenue">Son indicios de lo que el poema da por sabido, cada uno con su clase: tocá uno y ajustá lo repuesto. Lo que se deja entender y las alusiones dependen de la lectura: ninguna se propone sola.</p></div>`;
  }
  if (p === 'relevancia') return $t`<div>${cab}<p class="pal">${esc(palabraDe(ui.sel.w))}</p>${control('imp')}</div><p class="tenue">Tocá una palabra a la altura que corresponda; tocar el mismo grado la deja sin marcar. La relevancia es el peso que tiene en el sentido del poema y en la cultura de quien lee; la intensidad, la fuerza con que se siente. Un grito puede no decir nada; una mirada furtiva puede cambiarlo todo. En Perfil, el Plano cruza las dos.</p>`;
  if (p === 'repeticion') return $t`<div>${cab}</div><p class="tenue">Se calcula solo. Reconoce palabras plenas que vuelven iguales (línea llena) o variadas (línea cortada), y la anáfora: versos seguidos que empiezan igual. La variación compara raíces aproximadas, así que puede unir palabras ajenas, como caso y casa.</p>`;
  if (p === 'cruces') return $t`<div>${cab}</div><p class="tenue">Cuenta, al entrar en cada verso, cuántos de los carriles que tenés a la vista cambian. Una barra alta señala un punto de giro. No es una nota de calidad: el contrapunto, donde algo se mueve y lo demás queda quieto, también construye. Tocá una barra para ver el verso en Explorar.</p>`;
  if (UNEN.has(p) && p !== 'relaciones') {
    const c = clasePar(p), P = PAREJAS[c], r = M.laz.find((x) => x.id === ui.rel && x.c === c), que = { sie: $t('Algo se pone, a veces como un detalle más, y después resulta necesario. La prueba: sacá la primera parte. Si la segunda deja de funcionar, era una siembra; si solo pierde un eco, va en «Anticipo y retoma».'), pro: $t('Alguien necesita algo, o algo se interpone, y hace falta actuar. En «Discrepancia y conciliación» algo no encaja, y es quien lee el que lo siente; acá el problema lo tiene alguien dentro del texto. La solución puede fallar, o traer otro problema: así avanza un relato.'), pos: $t('Una situación deja ver otra que todavía no ocurre: un vaso al borde de la mesa, una gota en la punta de la hoja. Después pasa, se evita o se desvía. Si nunca se decide, llevá la flecha hasta el último verso y elegí «Queda en suspenso».'), pre: $t('Algo aparece por primera vez: una imagen, una idea, un ritmo. Después vuelve transformado, poco o mucho: cuánto lo dice el grado. Desde una misma presentación pueden salir varias flechas. Si lo primero promete que va a volver, va en «Anticipo y retoma»; a veces son las dos.'), res: $t('Son dos cosas distintas: una queda en suspenso y la otra le contesta, como dos voces o dos frases de una melodía. No hace falta un signo de pregunta. Si es lo mismo que vuelve, va en «Anticipo y retoma».'), dis: $t('Algo no encaja: dos ideas que chocan, un ritmo que se corta, un tono fuera de lugar. Más adelante algo lo acomoda. Mientras no llega, el poema tira hacia adelante. Para la curva entera, verso por verso, está «Tensión y relajación».'), rev: $t('Lo que falta es saber: el poema guarda un dato, se nota que lo guarda, y después lo muestra. En «Pregunta y respuesta» contesta otra voz; acá, lo mismo estaba tapado y se descubre.'), vac: $t('Una transformación: algo estaba vacío y ahora está lleno, o al revés. Una casa sin nadie a la ida y con gente a la vuelta. No es lo mismo que retomar: lo que importa es la diferencia entre el antes y el después. Vale para lugares y objetos, y también para el texto: un verso casi en blanco y otro cargado de imágenes.') }[c];
    if (!r) return `<div>${cab}<div class="fila"><button data-a="desde" data-c="${p}" data-w="${ui.sel.w}">${$t('Trazar una flecha')}</button></div></div><div><p class="tenue">${que}</p><p class="tenue">${$t('Tocá en el carril la parte donde empieza y después la parte donde llega, o llevá la flecha de una vez.')}</p></div>`;
    return `<div>${cab}<p>${esc(mayus(diceRel(r)))}.</p>${mandosFlecha(r)}</div><div><p class="tenue">${que}</p></div>`;
  }
  if (p === 'relaciones') {
    const r = M.rel.find((x) => x.id === ui.rel), como = $t('Para unir dos partes, tocá en el carril la parte donde empieza la flecha y después la parte donde llega, ahí mismo o en el poema que se abre. También se traza de una vez, con el lápiz, el dedo o el mouse. La medida de la columna dice si va de palabra a palabra, de verso a verso o de estrofa a estrofa.');
    if (!r) return $t`<div>${cab}<div class="fila"><button data-a="enlazar">Relacionar «${esc(palabraDe(ui.sel.w))}» con otra palabra</button></div></div><p class="tenue">${como}</p>`;
    const t = TIPOS[r.tipo], al = cajaDe(r.As)[0] > cajaDe(r.Bs)[0];
    return $t`<div>${cab}<p>${esc(mayus(diceRel(r)))}.</p>${punta(r, 'b')}${punta(r, 'a')}${finFlecha(r)}${t.dir && r.tipo !== 'vinculo' ? `<p class="tenue">${al ? $t`En el texto aparece primero ${t.b} y después ${t.a}${r.tipo === 'causa' ? $t(': el lector encuentra lo que ocurrió antes de saber por qué') : ''}.` : $t`En el texto aparece primero ${t.a} y después ${t.b}.`}</p>` : ''}${control('rel', { rot: $t('Fuerza del vínculo') })}</div><div>${arbolRel(r)}</div>`;
  }
  if (p === 'pausas') return $t`<div>${cab}</div><p class="tenue">Se lee sola, de la puntuación y del corte de verso. Cuanto más alta la marca, más larga la pausa: coma; punto y coma, dos puntos o raya; punto. La línea punteada es un corte sin pausa: el verso termina y la frase sigue (encabalgamiento). El bloque gris es el blanco de estrofa, que también se oye.</p>`;
  if (p === 'personajes') {
    const s = doc.pers.find((x) => x.id === ui.per) || persElegido() || doc.pers[0]; if (s) ui.per = s.id;
    return $t`<div>${cab}${datosPers(s)}${s ? $t('<div class="fila"><button data-a="sinpers">Quitar este personaje</button></div>') : ''}</div><div><div class="fila"><span class="pal">${esc(decirU(unidadDe(ui.sel.w)))}</span></div>${escalas(p)}${menuPers()}<p class="tenue">Puede ser una persona, una cosa que actúa o una voz. Si cambia de nombre o queda sobreentendido en un verbo, marcalo igual: es el mismo.</p></div>`;
  }
  if (p === 'actantes') {
    const m = doc.micro.find((x) => x.id === ui.micro) || doc.micro[0], w = decirU(unidadDe(ui.sel.w)); if (m) ui.micro = m.id;
    if (!m) return $t`<div>${cab}<button data-a="masmicro">Nuevo microrrelato</button></div><p class="tenue">Un microrrelato es una historia mínima dentro del poema: alguien o algo lleva una situación a otra. Un mismo poema puede tener varios, y una misma parte cumple funciones distintas en cada uno, o varias en el mismo.</p>`;
    return $t`<div>${cab}<div class="fila"><label>Nombre <input id="microNombre" value="${esc(m.nombre)}" maxlength="36" size="20"></label><button data-a="masmicro">Nuevo microrrelato</button><button data-a="sinmicro">Quitar este</button></div><p class="tenue">${ROLES.map(([k, n]) => { const q = quienes(m, k).map(decirU); return q.length ? `${n}: ${esc(lista(q))}` : ''; }).filter(Boolean).join('. ')}</p></div><div><div class="fila"><span class="pal">${esc(w)}</span></div>${escalas(p)}${menuAct()}<p class="tenue">No hace falta que sea una persona: también una cosa, una idea o una frase entera cumple funciones en el relato.</p></div>`;
  }
  if (p === 'actos') {
    const l = parte(), i = vivos().indexOf(l), f = formas(vivos().map(palabrasDe), doc.lengua)[i];
    return $t`<div>${cab}${textoP()}${escalas(p)}<p>${f ? $t`Forma de la oración: ${$t(f)}.` : ''}${f && indirecto(f, l.acto) ? $t(' El acto es indirecto: pregunta en la forma, pero hace otra cosa.') : ''}</p></div><div>${valores('actos', ACTOS, l.acto, { a: 'acto' })}${control('l.acto', { listo: !!l.acto })}<p class="tenue">La forma de la frase (afirma, pregunta, exclama) se lee en los signos; acá se marca lo que se hace al decirla. Son dos subcapas porque pueden no coincidir: la pregunta retórica pregunta en la forma y afirma en el acto.</p></div>`;
  }
  if (['transiciones', 'intencion', 'lector'].includes(p)) {
    const l = lineaDe(ui.sel.l), i = vivos().indexOf(l), sig = vivos()[i + 1], v = (x) => `<p class="pal verso-t">${esc(texto(palabrasDe(x)))}</p>`;
    const o = parte(), U = esc(decirU(unidadP()));
    if (p === 'intencion') return $t`<div>${cab}${textoP()}${escalas(p)}</div><div><div class="fila">${INTENCIONES.map(([k, t]) => `<button data-a="mot" data-k="${k}" aria-pressed="${o.mot === k}">${t}</button>`).join('')}</div>${control('l.mot', { listo: !!o.mot })}<p class="tenue">Para qué está, en ${U}: qué quiere lograr quien compone. Si no aparece ninguna razón, quizás todavía la busca.</p></div>`;
    if (p === 'lector') return $t`<div>${cab}${textoP()}${escalas(p)}<div class="fila">${LECTOR.map(([k, t]) => `<button data-a="lec" data-k="${k}" aria-pressed="${o.lec?.e === k}">${t}</button>`).join('')}</div>${control('l.lec', { listo: !!o.lec?.e })}</div><div><div class="fila"><textarea id="lecT" rows="2" maxlength="160" aria-label="Lo que piensa el lector" placeholder="Lo que pensaría un lector posible: ¿quién habla?">${esc(o.lec?.t || '')}</textarea></div><p class="tenue">Intención dice qué quiso el autor; Lector, qué le pasa a quien lee. Conviene completarlo con lo que diga un lector real: la distancia entre los dos carriles es material de reescritura.</p></div>`;
    if (!sig) return $t`<div>${cab}</div><p class="tenue">El último verso no pasa a otro. Elegí un verso anterior.</p>`;
    const ps = pasos(i);
    return $t`<div>${cab}${v(l)}${v(sig)}<div class="fila"><input id="traDe" size="14" maxlength="40" value="${esc(l.tra?.de || '')}" aria-label="Pasa de" placeholder="de"><span>⇀</span><input id="traA" size="14" maxlength="40" value="${esc(l.tra?.a || '')}" aria-label="A" placeholder="a">${l.tra ? $t('<button data-a="sintra">Quitar</button>') : ''}</div></div><div>${ps.length ? $t`<div class="fila"><span class="rot">Según tus marcas</span>${ps.map(([a, b]) => `<button data-a="tra" data-k="${esc(a)}" data-n="${esc(b)}">${esc(a)} ⇀ ${esc(b)}</button>`).join('')}</div>` : ''}<p class="tenue">Nombrá qué pasa a qué entre v${i + 1} y v${i + 2}: unidad ⇀ multiplicidad, grande ⇀ pequeño. Los versos son estaciones; la transición es el viaje.</p></div>`;
  }
  if (p === 'historia' || p === 'enunciacion') {
    const l = lineaDe(ui.sel.l), n = vivos().indexOf(l) + 1, H = l.hist, tx = `<p class="pal verso-t">${esc(texto(palabrasDe(l)))}</p>`;
    if (p === 'enunciacion') return $t`<div>${cab}${textoP()}${escalas(p)}</div><div><div class="fila"><span class="rot">Habla en ${esc(decirU(unidadP()))}</span>${VOCES.map(([k, t]) => `<button data-a="voz" data-k="${k}" aria-pressed="${parte().voz === k}">${t}</button>`).join('')}</div><p class="tenue">Marcá la persona gramatical que sostiene cada parte. Un cambio de voz es un cambio de distancia.</p></div>`;
    return $t`<div>${cab}${tx}<div class="fila"><span class="rot">Momento de v${n}</span><button data-a="momento" data-n="-1" aria-label="Momento anterior">Antes</button><b>${H?.m ?? '–'}</b><button data-a="momento" data-n="1" aria-label="Momento posterior">Después</button>${H?.m != null ? $t('<button data-a="sinhist">Sin historia</button>') : ''}</div><div class="fila"><span class="rot">Velocidad</span>${RITMOS.map(([k, t]) => `<button data-a="ritmo" data-k="${k}" aria-pressed="${H?.r === k}">${t}</button>`).join('')}</div></div>
      <p class="tenue">El texto va de izquierda a derecha; la historia, de abajo hacia arriba. El número dice qué lugar ocupa el verso en los hechos: si el verso siguiente baja, el texto retrocede (analepsis); si saltea un momento, hay elipsis o anticipación. Detenido es pausa: se describe o se piensa y la historia espera. A la par es escena; acelerado, resumen.</p>`;
  }
  const s = doc.isos.find((x) => x.id === ui.iso) || doc.isos[0];
  if (!s) return $t`<div>${cab}<button data-a="nueva">Nuevo campo</button></div>`;
  const n = new Set(vivos().flatMap(palabrasDe).filter((w) => M.c.doc.iso[w.id]?.includes(s.id)).map((w) => w.t.toLowerCase()));
  return $t`<div>${cab}<div class="fila"><label>Nombre <input id="isoNombre" value="${esc(s.nombre)}" maxlength="24" size="14"></label><button data-a="nueva">Nuevo campo</button><button data-a="borraiso">Quitar este</button><button data-a="${ui.orden.includes('hilo') ? 'foco' : 'sumar'}" data-p="hilo">Cómo se cruzan</button></div><p class="tenue">${n.size ? esc(lista([...n])) : $t('Todavía sin palabras: tocá las casillas de su renglón.')}</p></div>
    <div><div class="fila">Valor ${[[1, $t('Positivo')], [-1, $t('Negativo')]].map(([v, t]) => `<button data-a="valor" data-n="${v}" aria-pressed="${s.valor === v}">${t}</button>`).join('')}</div>${control('iso', { rot: $t('Fuerza') })}</div>`;
}

/** Cuántas cosas nombra un verso, en cuántas sílabas, cuáles son y qué cambió desde el anterior. */
const diceCuanto = (D, i) => {
  const xs = D[i].cosas.map((w) => esc(w.t.toLowerCase())), n = xs.length, t = pasoCuanto(D, i), s = M.versos[i].v.sil.length;
  return `${!n ? $t`El verso ${i + 1} no nombra ninguna cosa` : n === 1 ? $t`El verso ${i + 1} nombra una sola cosa en ${s} sílabas: ${xs[0]}` : $t`El verso ${i + 1} nombra ${n} cosas en ${s} sílabas: ${yLista(xs)}`}.${t ? ` ${$t`Respecto del anterior, ${t}.`}` : ''}`;
};

// ---------- cuaderno y comparación ----------

const CUADERNO = 'partitura-cuaderno-1';
let cuaderno = (() => { try { return JSON.parse(localStorage.getItem(CUADERNO)) || []; } catch { return []; } })();
podar(avances, new Set([doc.pid, ...cuaderno.map((q) => q.doc.pid)]));
function anotar(d) {
  releer(); d.cid ||= id(); const x = { id: d.cid, doc: copia(d) }, i = cuaderno.findIndex((q) => q.id === d.cid);
  if (i < 0) cuaderno.push(x); else cuaderno[i] = x;
  return escribirCuaderno();
}
function escribirCuaderno() { if (escribir(CUADERNO, JSON.stringify(cuaderno))) { pasarTurno(); return true; } avisar($t('Este navegador no permitió guardar en el cuaderno.')); return false; }
const nombreDe = (d) => d.titulo || $t('Sin título');
const otros = () => cuaderno.filter((q) => q.id !== doc.cid);
let costurera = null;
/** El poema con el que se compara: este mismo, la muestra o uno del cuaderno. */
function otroPoema() { const k = ui.cmp.con; return !k ? null : k.startsWith('av:') ? ((d) => d && completar(d))(volverA(avances, doc, k.slice(3))) : k === 'muestra' ? (costurera ||= muestra()) : otros().find((q) => q.id === k)?.doc || null; }
const curvaDe = (c) => { const pals0 = c.versos.flatMap((f, n) => f.ws.map((w) => ({ w: w.id, n }))).map((p, i, a) => ({ ...p, x: a.length > 1 ? i / (a.length - 1) : 0 })); const pals = conPartes(c, 'val', pals0, 'palabra'); return puntos(c.doc, pals, { signo: true, distancia: true }); };
function decirFirma(p, v) {
  if (v == null) return $t('sin marcar');
  if (p === 'metrica') return $t`${v.n} sílabas, acentos ${v.ac.join('.') || '–'}`;
  if (p === 'energia' || p === 'relevancia') return enEscala(p === 'energia' ? v / 10 : v);
  if (p === 'cuanto') return cosasN(v);
  if (p === 'pausas') return `${v} ${v === '1' ? $t('pausa interior') : $t('pausas interiores')}`;
  if (Array.isArray(v)) return lista(v.map((x) => (p === 'estructura' ? FUNCION[x]?.n || x : p === 'operaciones' ? OPERACION[x]?.n || x : PAREJAS[clasePar(p)]?.a ? PAREJAS[clasePar(p)][x === 'sale' ? 'a' : 'b'] : p === 'relaciones' ? TIPOS[x].n : p === 'nexos' ? NEXOS[x][0] : p === 'implicito' ? IMPLICITO[x].n : p === 'actantes' ? papel(x) || x : POR_PALABRA[p]?.v.find((q) => q[0] === x)?.[1] ?? x).toLowerCase()));
  return DICHO[p]?.[v] || $t(String(v));
}
/** Dos avances del mismo poema: a la izquierda el de antes, a la derecha el de ahora. */
function vistaAntes(B) {
  const W = $('mesa').clientWidth, ang = W < 700, i = ui.cmp.con.slice(3), solo = i === 'o', nom = solo ? $t('Original') : nombreAv(buscar(avances, doc.pid, i)), cA = contexto(B), cB = M.c, lA = vivosDe(B), lB = vivos(), pal = (l) => palabrasDe(l).map((w) => `${w.pre || ''}${w.t}${w.post || ''}`);
  const fs = alinear(lA.map((l) => ({ id: l.id, ws: palabrasDe(l) })), lB.map((l) => ({ id: l.id, ws: palabrasDe(l) }))), n = (k) => fs.filter((f) => f.k === k).length, ROT = { nuevo: $t('nuevo'), quitado: $t('ya no está'), movido: $t('cambió de lugar') };
  const filas = fs.map((f) => {
    const a = f.a == null ? null : pal(lA[f.a]), b = f.b == null ? null : pal(lB[f.b]), q = f.k === 'cambia' ? palabrasDif(a, b) : null, junta = (xs, k) => (q ? q.filter((x) => x.k !== k).map((x) => (x.k === '=' ? esc(x.t) : `<mark>${esc(x.t)}</mark>`)).join(' ') : esc(xs.join(' ')));
    return `<li class="${f.k}"><div class="de">${a ? `<small>${f.a + 1}</small><span>${junta(a, '+')}</span>` : ''}</div>${b ? `<button class="aho" data-a="averso" data-l="${lB[f.b].id}"><small>${f.b + 1}</small><span>${junta(b, '-')}</span>${ROT[f.k] ? `<em>${ROT[f.k]}</em>` : ''}</button>` : `<div class="aho"><em>${ROT[f.k] || ''}</em></div>`}</li>`;
  }).join('');
  const a = retrato(cA), b = retrato(cB), v = (k) => (k == null ? $t('sin marcar') : $t`verso ${k + 1}`), an = (r) => (r.de == null ? $t('sin marcar') : r.de === r.a ? DICHO.valencia[r.a] : $t`de ${DICHO.valencia[r.de]} a ${DICHO.valencia[r.a]}`), l = (xs) => xs.map(esc).join(', ') || $t('ninguno'), va = (x, y) => { const c = cambio(x, y); return !c.van.length && !c.vienen.length ? ['', ''] : [c.van.length ? $t`se va ${l(c.van)}` : $t('nada se va'), c.vienen.length ? $t`llega ${l(c.vienen)}` : $t('nada llega')]; };
  const todo = [[$t('Largo'), $t`${a.versos} versos, ${a.palabras} palabras`, $t`${b.versos} versos, ${b.palabras} palabras`], [NOMBRES.metrica, a.medidas.join(' '), b.medidas.join(' ')], [$t('Ecos'), ...va(a.ecos.map((f) => FON[f] || f), b.ecos.map((f) => FON[f] || f))], [NOMBRES.repeticion, ...va(a.vuelven, b.vuelven)],
    ...(solo ? [] : [[$t('Más tenso en'), v(a.cima), v(b.cima)], [NOMBRES.valencia, an(a), an(b)], [$t('Figuras'), ...va(a.figuras, b.figuras)], [NOMBRES.isos, ...va(a.campos, b.campos)]])].filter(([, x, y]) => !(x === y && x === $t('sin marcar'))), quieto = todo.filter(([, x, y]) => x === y).map(([k]) => k.toLowerCase());
  const rs = todo.filter(([, x, y]) => x !== y).map(([k, x, y]) => `<li class="lejos"><span class="va">${x}</span><span class="cn"><b>${k}</b></span><span class="vb">${y}</span></li>`).join('');
  const cw = Math.min(W - 24, 760), ten = (xs) => { const ps = xs.flatMap((y, i) => (y == null ? [] : [[i / Math.max(1, xs.length - 1), y]])); return ps; }, tA = ten(a.tension), tB = ten(b.tension), hi = Math.max(1, ...[...tA, ...tB].map((p) => Math.abs(p[1]))), kA = curvaDe(cA).map((p) => [p.x, p.y / 100]), kB = curvaDe(cB).map((p) => [p.x, p.y / 100]);
  const par2 = (t, A, B2, nota) => (solo || A.length < 2 || B2.length < 2 || JSON.stringify(A) === JSON.stringify(B2) ? '' : `<section><h2>${t}</h2><svg width="${cw}" height="150"><path d="M0 75H${cw}" stroke="var(--rule)"/>${[[A, 'var(--ca)', 'stroke-dasharray="7 5"'], [B2, 'var(--cb)', '']].map(([ps, c, d]) => `<path d="${ps.map(([x, y], i) => `${i ? 'L' : 'M'}${8 + x * (cw - 16)} ${75 - y * 62}`).join('')}" fill="none" stroke="${c}" stroke-width="3" ${d}/>${ps.map(([x, y]) => `<circle cx="${8 + x * (cw - 16)}" cy="${75 - y * 62}" r="4" fill="${c}"/>`).join('')}`).join('')}</svg><p class="tenue">${nota}</p></section>`);
  const dicen = [n('cambia') && (n('cambia') === 1 ? $t('un verso reescrito') : $t`${n('cambia')} versos reescritos`), n('nuevo') && (n('nuevo') === 1 ? $t('uno nuevo') : $t`${n('nuevo')} nuevos`), n('quitado') && (n('quitado') === 1 ? $t('uno que ya no está') : $t`${n('quitado')} que ya no están`), n('movido') && $t('otro orden')].filter(Boolean);
  return $t`<div class="cmp antes ${ang ? 'ang' : ''}" style="width:${W}px"><section class="ancha"><h2><span class="qa">Antes: ${esc(nom)}</span> <span class="qb">Ahora</span></h2><p class="tenue">${dicen.length ? `${mayus(yLista(dicen))}.` : $t('El texto es el mismo.')} ${solo ? $t('Del original se guarda solo el texto: se compara lo que se lee solo.') : ''}</p><ol class="lado">${filas}</ol></section><section class="sup"><h2>Qué se movió</h2>${rs ? `<ul class="firmas">${rs}</ul>` : ''}${quieto.length ? $t`<p class="tenue">Sin cambios: ${yLista(quieto)}.</p>` : ''}</section>${par2(NOMBRES.tension, tA.map(([x, y]) => [x, y / hi]), tB.map(([x, y]) => [x, y / hi]), $t('Cortada, antes; entera, ahora. Los dos poemas llevados al mismo ancho.'))}${par2($t`${NOMBRES.valencia} e intensidad`, kA, kB, $t('Arriba, lo positivo; abajo, lo que pesa.'))}</div>`;
}
function vistaComparar() {
  if (ui.cmp.con.startsWith('av:')) { const B = otroPoema(); if (B) return vistaAntes(B); ui.cmp.con = ''; }
  const W = $('mesa').clientWidth, B = otroPoema(), cA = M.c, cB = B ? contexto(B) : cA, fA = firmas(cA, ui.orden), fB = B ? firmas(cB, ui.orden) : fA;
  const x = ui.cmp, nA = fA.length, nB = fB.length; if (x.a >= nA) x.a = 0; if (x.b >= nB) x.b = nB - 1;
  const T = matriz(fA, fB), util = T.flatMap((r, i) => r.map((s, j) => ({ i, j, s }))).filter((q) => q.s != null && (B || q.i < q.j)).sort((p, q) => q.s - p.s), pc = (s) => `${Math.round(s * 100)}%`, L = B ? ['A', 'B'] : ['v', 'v'];
  const C = Math.max(22, Math.min(40, (Math.min(W, 480) - 60) / nB)), lo = Math.min(...util.map((q) => q.s), 1), hi = Math.max(...util.map((q) => q.s), 0);
  let m = '';
  for (let j = 0; j < nB; j++) m += `<text x="${44 + j * C + C / 2}" y="18" text-anchor="middle">${L[1]}${j + 1}</text>`;
  for (let i = 0; i < nA; i++) {
    m += `<text x="36" y="${26 + i * C + C / 2 + 5}" text-anchor="end">${L[0]}${i + 1}</text>`;
    for (let j = 0; j < nB; j++) { const s = T[i][j], mismo = !B && i === j; m += $t`<rect class="celda" data-i="${i}" data-j="${j}" x="${44 + j * C}" y="${26 + i * C}" width="${C - 2}" height="${C - 2}" rx="3" fill="${mismo ? 'none' : 'var(--ink)'}" fill-opacity="${mismo || s == null ? 0.04 : 0.06 + 0.86 * (hi > lo ? (s - lo) / (hi - lo) : 1) ** 1.6}" stroke="${x.a === i && x.b === j ? 'var(--sello)' : 'var(--rule)'}" stroke-width="${x.a === i && x.b === j ? 4 : 1}"><title>${L[0]}${i + 1} y ${L[1]}${j + 1}: ${s == null ? $t('sin datos') : pc(s)}</title></rect>`; }
  }
  // superposición de los dos versos, sílaba sobre sílaba
  const a = cA.versos[x.a], b = cB.versos[x.b], n = Math.max(a.v.sil.length, b.v.sil.length), an = Math.max(300, Math.min(760, W > 900 ? W - (56 + nB * C) - 60 : W - 24)), U = (an - 8) / n;
  let g = '';
  const fila = (f, y) => f.v.sil.map((s, i) => `<rect x="${4 + i * U}" y="${y}" width="${U - 1}" height="34" rx="3" fill="var(--sello)"/><text class="poe" x="${4 + i * U + U / 2}" y="${y + 23}" text-anchor="middle" textLength="${s.partes.map((q) => q.t).join('').length * 9 > U - 6 ? U - 6 : ''}" lengthAdjust="spacingAndGlyphs" style="fill:#1d1d1f;font-size:18px">${esc(s.partes.map((q) => q.t).join(' ').trim())}</text>`).join('').replaceAll(' textLength="" lengthAdjust="spacingAndGlyphs"', '');
  g += fila(a, 2) + fila(b, 140);
  for (let i = 0; i < n; i++) {
    const p = a.v.acentos.includes(i + 1), q = b.v.acentos.includes(i + 1), cx = 4 + i * U + U / 2, an2 = Math.min(26, U - 10), hayA = i < a.v.sil.length, hayB = i < b.v.sil.length;
    if (p && q) g += `<rect x="${cx - an2 / 2}" y="44" width="${an2}" height="88" rx="4" fill="var(--ink)"/>`;
    else g += `${hayA ? `<rect x="${cx - an2 / 2}" y="${p ? 44 : 76}" width="${an2}" height="${p ? 43 : 11}" rx="3" fill="var(--ca)" opacity="${p ? 1 : 0.35}"/>` : ''}${hayB ? `<rect x="${cx - an2 / 2}" y="89" width="${an2}" height="${q ? 43 : 11}" rx="3" fill="var(--cb)" opacity="${q ? 1 : 0.35}"/>` : ''}`;
  }
  const r = comparar(fA[x.a], fB[x.b]), orden = TODAS.filter((p) => r.filas.some((q) => q.p === p)).map((p) => r.filas.find((q) => q.p === p));
  const li = orden.map((q) => { const cl = q.s == null ? 'falta' : q.s > 0.99 ? 'igual' : q.s >= 0.5 ? 'cerca' : 'lejos'; return `<li class="${cl}"><span class="va">${esc(decirFirma(q.p, q.a))}</span><span class="cn"><b>${NOMBRES[q.p]}</b><i style="--s:${q.s == null ? 0 : Math.round(q.s * 100)}%"></i></span><span class="vb">${esc(decirFirma(q.p, q.b))}</span></li>`; }).join('');
  const kA = B ? curvaDe(cA) : [], kB = B ? curvaDe(cB) : [], cw = Math.min(W - 24, 1240);
  const curva = (ps, col, da) => `<path d="${ps.map((p, i) => `${i ? 'L' : 'M'}${8 + p.x * (cw - 16)} ${80 - p.y * 0.68}`).join('')}" fill="none" stroke="${col}" stroke-width="3" ${da}/>${ps.map((p) => `<circle cx="${8 + p.x * (cw - 16)}" cy="${80 - p.y * 0.68}" r="4" fill="${col}"/>`).join('')}`;
  const poemas = kA.length > 1 && kB.length > 1 ? $t`<section class="ancha"><h2>Los dos perfiles, uno sobre otro</h2><svg width="${cw}" height="160"><path d="M0 80H${cw}" stroke="var(--mute)"/>${curva(kA, 'var(--ca)', '')}${curva(kB, 'var(--cb)', 'stroke-dasharray="7 5"')}</svg><p class="tenue">Ánimo e intensidad, del comienzo al final de cada poema, llevados al mismo ancho.</p></section>` : '';
  const alto = util[0], lej = util.at(-1);
  return $t`<div class="cmp" style="width:${W}px"><section><h2>Parecido entre versos</h2><svg width="${50 + nB * C}" height="${30 + nA * C}">${m}</svg><p class="tenue">Más oscuro, más parecido. Tocá una casilla.${alto ? $t` Los más cercanos: ${L[0]}${alto.i + 1} y ${L[1]}${alto.j + 1} (${pc(alto.s)}). Los más distintos: ${L[0]}${lej.i + 1} y ${L[1]}${lej.j + 1} (${pc(lej.s)}).` : ''}</p></section>
    <section class="sup"><h2><span class="qa">${B ? $t`A${x.a + 1}, ${esc(nombreDe(doc))}` : $t`v${x.a + 1}`}</span> y <span class="qb">${B ? $t`B${x.b + 1}, ${esc(nombreDe(B))}` : $t`v${x.b + 1}`}</span>${r.total == null ? '' : $t`: ${pc(r.total)} en ${r.n} ${r.n === 1 ? $t('carril') : $t('carriles')}`}</h2><svg width="${an}" height="178" aria-label="Acentos superpuestos">${g}</svg><p class="tenue">Columna negra: acento en la misma sílaba. De un solo color: acento en uno de los dos.</p><ul class="firmas">${li}</ul></section>${poemas}</div>`;
}
function panelComparar() {
  const o = otros(), ops = [['', $t('este mismo poema')], ...(doc.titulo === $t('La costurera') ? [] : [['muestra', $t('La costurera (muestra)')]]), ...o.map((q) => [q.id, nombreDe(q.doc)])], op = ([k, n]) => `<option value="${k}" ${k === ui.cmp.con ? 'selected' : ''}>${esc(n)}</option>`, avs = avances[doc.pid]?.lista || [];
  return $t`<div><div class="fila"><h2>Comparar</h2><label>con <select id="cmpCon">${ops.map(op).join('')}<optgroup label="${$t('Avances de este poema')}">${[['av:o', $t('Original')], ...avs.map((a) => [`av:${a.id}`, nombreAv(a)])].map(op).join('')}</optgroup></select></label></div><p class="tenue">Cuentan los carriles a la vista que tengan datos en los dos versos. Un poema recién pegado solo tiene los que se leen solos: métrica, sonido, sintaxis y pausas. Para comparar el sentido, abrilo y marcalo.</p></div>
    <div><div class="fila"><h2>Cuaderno</h2><button data-a="anota">${doc.cid && cuaderno.some((q) => q.id === doc.cid) ? $t('Actualizar') : $t('Guardar')} «${esc(nombreDe(doc))}»</button></div>${o.map((q) => $t`<div class="fila"><span class="pal">${esc(nombreDe(q.doc))}</span><button data-a="abrepoema" data-i="${q.id}">Abrir</button><button data-a="sacapoema" data-i="${q.id}">Quitar</button></div>`).join('')}<div class="fila"><input id="cmpTit" placeholder="Título" size="16" aria-label="Título del otro poema"></div><div class="fila"><textarea id="cmpTx" rows="3" placeholder="Pegá otro poema, un verso por renglón" aria-label="Otro poema"></textarea></div><div class="fila"><button data-a="pega">Agregar y comparar</button></div></div>`;
}

// ---------- explorar ----------

const TABS = { preguntas: $t('Preguntas'), operaciones: $t('Operaciones'), efectos: $t('Efectos'), produce: $t('Qué produce'), probar: $t('Probar'), notas: $t('Notas'), filtrar: $t('Filtrar'), caminos: $t('Caminos'), nudos: $t('Nudos e islas'), actividad: $t('Actividad'), cruces: $t('Cruces'), acoples: $t('Van juntos'), formas: $t('Formas'), figuras: $t('Figuras del margen'), refuerzo: $t('Refuerzo'), costumbres: $t('Tus costumbres') };
const par = (a, b) => (/ (o|y|or|and) /.test(NOMBRES[a] + NOMBRES[b]) ? $t`${NOMBRES[a]} junto a ${NOMBRES[b]}` : `${NOMBRES[a]} ${LENGUA === 'en' ? 'and' : /^h?i/i.test(NOMBRES[b]) ? 'e' : 'y'} ${NOMBRES[b]}`);
/** Los carriles que comparten el primer (0) o el último (-1) puesto. */
const empate = (act, k) => { const t = act.at(k); return act.filter((q) => q.n / q.de === t.n / t.de).map((q) => $t`${NOMBRES[q.p]} (${q.n} de ${q.de})`).join(', '); };
const nombreW = (w) => $t`«${esc(palabraDe(w))}»`;
function opcionesQue(actual) {
  const g = [['', [['', $t('sin condición')]]], [$t('Campos de sentido'), doc.isos.map((s) => [`iso:${s.id}`, s.nombre])], [$t('Vínculos'), Object.entries(CLASES).filter(([k]) => k !== 'isos').map(([k, n]) => [`vin:${k}`, $t`con ${n.toLowerCase()}`])],
    [$t('Voz'), VOCES.map(([k, t]) => [`voz:${k}`, t])], [NOMBRES.fases, FASES.map(([k, t]) => [`fas:${k}`, t.toLowerCase()])], [$t('Qué hace al decir'), ACTOS.map(([k, t]) => [`acto:${k}`, t.toLowerCase()])], [$t('Personajes'), doc.pers.map((s) => [`per:${s.id}`, s.nombre])], [$t('Actantes'), ROLES.map(([k, t]) => [`rol:${k}`, t.toLowerCase()])], [$t('Intención'), INTENCIONES.map(([k, t]) => [`mot:${k}`, t.toLowerCase()])], [$t('Lector'), LECTOR.map(([k, t]) => [`lec:${k}`, t.toLowerCase()])],
    [NOMBRES.operaciones, [...new Set(doc.opes.map((q) => q.k))].filter((k) => OPERACION[k]).map((k) => [`ope:${k}`, OPERACION[k].n.toLowerCase()])],
    [$t('Implícito'), Object.entries(IMPLICITO).map(([k, q]) => [`inf:${k}`, $t`con ${q.n.toLowerCase()}`])],
    [$t('Relevancia'), [['imp:alta', $t('alta (7 a 10)')], ['imp:media', $t('media (4 a 6)')], ['imp:baja', $t('baja (1 a 3)')], ['imp:neutra', $t('nada (0)')]]],
    [$t('Grado, en cualquier carril'), [['gra:3', $t('algo alto')], ['gra:2', $t('algo medio')], ['gra:1', $t('algo bajo')]]],
    ...Object.entries(POR_PALABRA).map(([p, q]) => [NOMBRES[p], q.v.map(([v, n]) => [`${q.campo}:${v}`, n.toLowerCase()])])];
  return g.map(([n, os]) => { const o = os.map(([v, t]) => `<option value="${esc(v)}" ${v === actual ? 'selected' : ''}>${esc(t)}</option>`).join(''); return n ? `<optgroup label="${n}">${o}</optgroup>` : o; }).join('');
}
// ---------- preguntas: un recorrido abre los carriles que ayudan y la lectura devuelve lo que aparece ----------

const laGuia = () => ui.guia && (ui.guia.k === 'guiada' ? { k: 'guiada', p: $t('Lo que respondiste'), pl: $t('Lo que respondiste'), carriles: ui.guia.mesa.ps, pasos: ui.guia.mesa.ps.map((p) => ({ p, t: laPreguntaDe(p) })) } : RECORRIDOS.find((r) => r.k === ui.guia.k)), laPregunta = () => { const r = laGuia(); return r ? (leyendo() ? r.pl : r.p) : ''; };
/** Lo que aparece en las marcas: con un recorrido abierto, solo lo que toca a su pregunta. */
const aparece = () => notar(M.c, { leyendo: leyendo(), funcion: (k) => FUNCION[k]?.n.toLowerCase() || k, carriles: laGuia()?.carriles });
function panelPreguntas() {
  const r = laGuia(), q = aparece(), tope = ui.ex.todo ? q.length : 3, u = (i) => avanceDe(M.c, i);
  const izq = r ? $t`<div class="fila"><h3>${laPregunta()}</h3><button data-a="finguia">Otra pregunta</button></div><ol class="gpasos">${r.pasos.map((s) => { const n = u(s.p); return `<li class="${n && n.n ? 'algo' : ''}"><button data-a="paso" data-p="${s.p}">${NOMBRES[s.p]}</button><p>${s.t}${n ? ` <small>${n.n ? $t`${n.n} de ${n.de} versos` : $t('sin marcar')}</small>` : ''}</p></li>`; }).join('')}</ol>`
    : $t`<h3>¿Qué querés saber del poema?</h3><p class="tenue">Elegí una pregunta y quedan a la vista solo los carriles que ayudan a responderla. Con la cruz vas directo a todos los carriles.</p><div class="pregs"><button data-a="guiada"><b>Mirar el poema entero, de a una pregunta</b><small>Doce preguntas cortas en la vista guiada, sin carriles</small></button>${RECORRIDOS.map((x) => `<button data-a="guia" data-k="${x.k}"><b>${leyendo() ? x.pl : x.p}</b><small>${x.carriles.map((p) => NOMBRES[p]).join(', ')}</small></button>`).join('')}</div>`;
  const li = q.slice(0, tope).map((o) => `<li><button data-a="marcaex" data-k="${esc(o.id)}" aria-pressed="${ui.ex.marca === o.id}"><span>${esc(o.t)}</span><b>${esc(o.q)}</b></button></li>`).join('');
  return $t`<div>${izq}</div><div><h3>Lo que aparece</h3>${li ? $t`<ul class="obs">${li}</ul>${q.length > 3 ? `<button data-a="masobs">${ui.ex.todo ? $t('Ver menos') : $t`Ver ${q.length - 3} más`}</button>` : ''}<p class="tenue">Sale de tus marcas y de lo que se lee solo. Señala dónde mirar; no dice si está bien o mal. Tocá una para verla en el poema.</p>` : r ? $t('<p class="tenue">Todavía no hay marcas suficientes. Abrí un paso, marcá lo que pide y volvé: acá aparece lo que se junta, lo que choca y lo que falta.</p>') : $t('<p class="tenue">Todavía no hay marcas suficientes. Elegí una pregunta y marcá lo que pide.</p>')}</div>`;
}
/** Arriba del panel de un carril, mientras dura el recorrido: qué se pregunta y qué hacer acá. */
function guiaDe(p) {
  const r = laGuia(), i = r ? r.pasos.findIndex((s) => s.p === p) : -1; if (i < 0) return ''; const sig = r.pasos[i + 1];
  return $t`<div class="guion ancho"><p><b>${i + 1} de ${r.pasos.length}.</b> ${r.pasos[i].t}</p><div class="fila">${sig ? $t`<button data-a="paso" data-p="${sig.p}">Seguir: ${NOMBRES[sig.p].toLowerCase()}</button>` : ''}<button data-a="alapregunta" class="${sig ? '' : 'fuerte'}">Ver lo que aparece</button></div></div>`;
}
function abrirGuia(k) {
  dejarGuia(); const r = RECORRIDOS.find((x) => x.k === k); if (!r) return;
  ui.guia = { k, antes: { orden: ui.orden, medida: ui.medida, mudas: ui.mudas, solo: ui.solo }, mesa: { id: 'guia', nombre: '', ps: [...r.carriles] } };
  ui.orden = TODAS.filter((p) => r.carriles.includes(p)); ui.mudas = []; ui.solo = null; ui.tramo = null; ui.uniones = false; ui.ex.marca = null; ui.grafo = false;
}
/** Devuelve los carriles como estaban, con los que se hayan sumado en el camino. */
function dejarGuia() {
  const g = ui.guia; if (!g) return; const r = laGuia(), mas = ui.orden.filter((p) => !r?.carriles.includes(p)); ui.guia = null; ui.ex.marca = null; ui.tramo = null;
  Object.assign(ui, { medida: g.antes.medida, mudas: g.antes.mudas, solo: g.antes.solo, orden: TODAS.filter((p) => g.antes.orden.includes(p) || mas.includes(p)) }); if (ui.foco && NOMBRES[ui.foco] && !ui.orden.includes(ui.foco)) ui.foco = null;
}

/** La hoja que corresponde a cada manera de leer lo ajeno. */
const nombreHoja = () => HOJA[doc.modo].n;
// ---------- notas al margen ----------

const FIRMA = 'partitura-firma'; let firma = ''; try { firma = localStorage.getItem(FIRMA) || ''; } catch { /* sin almacenamiento */ }
const susNotas = () => ubicar(doc.notas, M.versos.map((f) => ({ l: f.l.id, ws: palabrasDe(f.l) })));
const notasDe = (q) => doc.notas.filter((n) => (q.w ? n.w === q.w : n.l === q.l));
const unaNota = (n) => `<p class="nota ${n.ok ? 'ok' : ''}"><span>${esc(n.t)}</span><small>${[n.firma && esc(n.firma), cuando(n.fecha), n.ok && $t('resuelta')].filter(Boolean).join(' · ')}</small></p>`;
function panelNotas() {
  const l = lineaDe(ui.sel.l), w = palabrasDe(l).find((x) => x.id === ui.sel.w), i = vivos().indexOf(l) + 1, k = ui.ex.sobre || 'palabra', cs = susNotas();
  const li = cs.map((n) => $t`<li class="${n.ok ? 'ok' : ''}"><button data-a="marcaex" data-k="${esc(n.id)}" aria-pressed="${ui.ex.marca === n.id}"><b>${n.ido ? $t`«${esc(n.cita)}», que ya no está` : n.w ? $t`«${esc(n.cita)}», verso ${n.i + 1}` : n.l ? $t`Verso ${n.i + 1}` : $t('El poema')}</b></button>${unaNota(n)}<div class="ops"><button data-a="notaok" data-i="${esc(n.id)}" aria-pressed="${!!n.ok}">Resuelta</button><button data-a="notano" data-i="${esc(n.id)}">Quitar</button></div></li>`).join('');
  return $t`<div><h3>Dejar una nota</h3><div class="fila"><button data-a="sobre" data-k="palabra" aria-pressed="${k === 'palabra'}">Sobre «${esc(w?.t || '')}»</button><button data-a="sobre" data-k="verso" aria-pressed="${k === 'verso'}">Sobre el verso ${i}</button><button data-a="sobre" data-k="poema" aria-pressed="${k === 'poema'}">Sobre el poema</button></div><textarea id="notaTx" rows="3" aria-label="Nota" placeholder="Una pregunta suele ayudar más que una corrección"></textarea><div class="fila"><label>Firma <input id="notaFi" size="14" maxlength="40" value="${esc(firma)}" autocomplete="off"></label><button data-a="notasi" class="fuerte">Dejar la nota</button></div><p class="tenue">Las notas viajan en la copia. Quien la recibe la abre desde Mis poemas y, si el poema no cambió, se suman al suyo.</p></div><div><div class="fila"><h3>Notas del poema</h3>${cs.length ? $t('<button data-a="mandarnotas">Copiar el poema con sus notas</button>') : ''}</div>${li ? `<ul class="notas">${li}</ul>` : $t('<p class="tenue">Todavía no hay ninguna. Tocá una palabra del poema y escribí.</p>')}</div>`;
}

/** Una prueba por vez: qué se busca, tres operaciones con su antes y su después, y qué cuidar. */
function panelProbar() {
  const x = BUSCAR.find((q) => q.k === ui.ex.busco), va = (p) => `<button data-a="vercarril" data-p="${p}">${NOMBRES[p]}</button>`, verso = (t) => esc(t).replaceAll(' / ', '<br>');
  const lado = x ? $t`<h3 class="prueba">${x.n}: ${x.d}</h3><ol class="pruebas">${x.ops.map((o) => `<li><b>${o.t}</b><p><span class="antes">${verso(o.antes)}</span><span class="luego">${verso(o.despues)}</span></p>${va(o.p)}</li>`).join('')}</ol><p class="tenue"><b>Cuidado.</b> ${x.ojo}</p>`
    : `<h3>${$t('Preguntas para pensar mientras escribís')}</h3><ul class="pensar">${PENSAR.map(([t, p]) => `<li><span>${t}</span>${va(p)}</li>`).join('')}</ul>`;
  return $t`<div><h3>${doc.modo === 'leer' ? $t('¿Qué querés lograr en un texto tuyo?') : leyendo() ? $t('¿Qué podría tener más este texto?') : $t('¿Qué querés que tenga más tu texto?')}</h3><div class="pregs breves">${BUSCAR.map((q) => `<button data-a="buscar" data-k="${q.k}" aria-pressed="${q === x}"><b>${q.n}</b><small>${q.d}</small></button>`).join('')}</div></div><div>${lado}</div>`;
}
/**
 * El menú completo de operaciones, para las dos cosas: componer (elegir una, ver su antes y su después, y probarla en un verso)
 * y analizar (tocar las que se reconocen en una parte, y ver con qué familias está hecho el poema y cuáles no usa).
 */
function panelOperaciones() {
  const e = ui.ex, comp = e.opm !== 'analizar', usos = usosOpe(), R = recuento(usos), nada = nadaElegido(), ws = nada ? [] : unidadOpe(), aca = new Set(ws.length ? opesDe(ws).map((q) => q.k) : []), u = ws.length ? extremos(ws) : '', x = comp && OPERACION[e.ope];
  const o = comp ? { a: 'opever', si: new Set(x ? [e.ope] : []), cuenta: null } : { a: ws.length ? 'ope' : 'opesin', u, si: aca, cuenta: R.por }; OPE_AHORA = o;
  const modo = `<div class="fila modos">${[['componer', $t('Para componer')], ['analizar', $t('Para analizar')]].map(([k, n]) => `<button data-a="opemodo" data-k="${k}" aria-pressed="${(k === 'componer') === comp}">${n}</button>`).join('')}${comp ? `<button data-a="opeazar">${$t('Proponeme una')}</button>` : ''}</div>`;
  const dice = comp ? $t('Elegí una familia y tocá una operación: vas a ver su antes y su después.') : ws.length ? $t`<b>${esc(mayus(decirU(ws)))}</b>: «${esc(ws.map(palabraDe).join(' '))}». Tocá las que reconozcas.` : $t('Tocá un verso del poema y después las operaciones que reconozcas en él.');
  const menu = `<div>${modo}<p class="tenue">${dice}</p><input id="opeBusca" type="search" value="${esc(e.opq || '')}" placeholder="${$t('Buscar: espejo, frenar, fusión…')}" aria-label="${$t('Buscar una operación')}" autocomplete="off"><div id="opeLista">${listaOpe()}</div>${comp && !leyendo() ? menuTaller() : ''}</div>`;
  return menu + `<div class="alado">${comp ? (x ? tarjetaOpe(x, ws, aca) : introOpe(R)) : cuentaOpe(R, usos)}</div>`;
}
let OPE_AHORA = null;
const listaOpe = () => { const q = (ui.ex.opq || '').trim(), xs = q && buscaOpe(q); return !q ? menuOpe(OPE_AHORA) : xs.length ? `<div class="pares opes">${xs.slice(0, 24).map((x) => botonOpe(x.k, OPE_AHORA)).join('')}</div>` : `<p class="tenue">${$t('Ninguna se llama así. Probá con otra palabra.')}</p>`; };
const chipFam = (k) => { const f = FAM_OPE.find((q) => q.k === k); return `<button class="o-${k} chipo" data-a="opefam" data-k="${k}"><i></i>${f.n}</button>`; }, chipOpe = (k, n) => `<button class="o-${OPERACION[k].fam} chipo" data-a="opever" data-k="${k}" data-ir="1"><i></i>${n ? mayus(n) : OPERACION[k].n}</button>`;
/** Cómo se encadenan dos: [en palabras, signo]. */
const UNE = { '>': [$t('luego'), '⊳'], '|': [$t('a la vez'), '∥'] };
/** La familia que no se marca en el poema: el trabajo con el borrador. Cada una lleva a donde se hace. */
const menuTaller = () => `<details class="fam taller" data-fam="ope/taller" ${famAbierta === 'ope/taller' ? 'open' : ''}><summary><b>${$t('Proceso')}</b><span>${$t('¿cómo trabajo el borrador?')}</span></summary><div class="pares">${TALLER.map((t) => `<button data-a="${t.ir === 'borrador' ? 'borrador' : 'tab'}" data-k="${t.ir}"><b>${t.n}</b><small>${t.d}</small></button>`).join('')}</div></details>`;
function introOpe(R) {
  const par = ([a, b]) => `<li>${chipOpe(a.k)}<span>${chipOpe(b.k)}</span></li>`, pares = BASE.flatMap((b, i) => (i % 2 ? [] : [[b, BASE[i + 1]]]));
  return $t`<h3>Cinco pares de base</h3><p>Todo lo demás se hace con ellos, uno después de otro o a la vez. Demorar, por ejemplo, es favorecer algo, mantenerlo en espera y recién entonces activarlo.</p><ul class="seis">${pares.map(par).join('')}</ul><p class="tenue">Condicionar tiene cinco grados:</p>${pendiente()}${R.total && R.faltan.length ? $t`<p class="tenue">Las que tu poema todavía no usa:</p><div class="chips">${R.faltan.map((f) => chipFam(f.k)).join('')}</div>` : ''}<p class="tenue">Si no sabés por dónde empezar, tocá «Proponeme una».</p>`;
}
/** Los grados de condicionar, de inevitable a imposible: cada escalón baja un poco. k: el que se está mirando. */
const pendiente = (k) => `<div class="pend"><ol class="grados o-con">${GRADOS.map((g) => `<li><button data-a="opever" data-k="${g.k}" data-ir="1" aria-pressed="${g.k === k}"><b>${mayus(g.n)}</b></button><small>${g.d}</small></li>`).join('')}</ol></div>`;
/** Una operación: qué se hace, un antes y un después, de qué está hecha y qué hacer con ella. */
function tarjetaOpe(x, ws, aca) {
  const f = FAM_OPE.find((q) => q.k === x.fam), n = M.versos.findIndex((q) => q.l.id === ui.sel.l) + 1, hay = ws.length && n > 0;
  return $t`<h3 class="prueba o-${x.fam} ficho"><span>${x.n}</span><small>${f.n}</small></h3><p>${mayus(x.d)}.</p><p class="cambio"><span class="antes">${esc(x.antes)}</span><span class="luego">${esc(x.luego)}</span></p>
    <div class="fila">${hay && !leyendo() ? $t`<button class="fuerte" data-a="opeprobar" data-k="${x.k}">Probarla en el verso ${n}</button>` : ''}${hay ? `<button data-a="ope" data-k="${x.k}" data-u="${extremos(ws)}" aria-pressed="${aca.has(x.k)}">${aca.has(x.k) ? $t`Marcada: ${esc(decirU(ws))}` : $t`Marcarla: ${esc(decirU(ws))}`}</button>` : ''}</div>${hay ? '' : $t('<p class="tenue">Tocá un verso del poema para probarla ahí.</p>')}
    <dl class="hechade">${x.base ? '' : $t`<dt>Se hace con</dt><dd class="chips">${hechaDe(x.de).map((h) => `${h.une ? `<span>${UNE[h.une][0]}</span>` : ''}${chipOpe(h.k, h.n)}`).join('')}</dd>`}${x.contra ? $t`<dt>${x.base ? $t('Su par') : $t('La contraria')}</dt><dd class="chips">${chipOpe(x.contra)}</dd>` : ''}<dt>${$t('Se ve en')}</dt><dd class="chips"><button data-a="vercarril" data-p="${x.p}">${NOMBRES[x.p]}</button></dd></dl>${x.k === 'condicionar' || GRADOS.some((g) => g.k === x.k) ? pendiente(x.k) : ''}
    <details class="teo"><summary>${$t('En teoría')}</summary><p class="tenue">${x.t ? `${mayus(x.t)}. ` : ''}${CLASES_OPE[x.clase]} ${$t`Familia: ${f.t}.`}${x.base ? ` ${$t('Es una de las diez que no se definen con otras.')}` : /[>|]/.test(x.de) ? $t` Fórmula: <span class="formula">${hechaDe(x.de).map((h) => `${h.une ? ` ${UNE[h.une][1]} ` : ''}${h.n}`).join('')}</span>. ${x.de.includes('>') ? $t('El signo ⊳ es «luego»: al revés, es otra operación.') : $t('El signo ∥ es «a la vez».')}` : ''}${x.otros ? ` ${$t`También se dice: ${x.otros}.`}` : ''}</p></details>${x.artes || x.obra ? `<details class="teo"><summary>${$t('En otras artes')}</summary><p class="tenue">${[x.artes, x.obra].filter(Boolean).join(' ')}</p></details>` : ''}`;
}
/** Con qué está hecho el poema: cada familia con las suyas, las que faltan y el recorrido verso por verso. */
function cuentaOpe(R, usos) {
  if (!R.total) return $t`<h3>Con qué está hecho</h3><p class="tenue">Todavía no hay nada marcado. Elegí un verso y preguntate qué se le hizo a lo que ya había: ¿se sumó algo, se sacó, se cambió, se dio vuelta? También cuentan las marcas de Función y las flechas.</p>`;
  const max = Math.max(...R.fams.map((q) => q.n)), vs = (q) => versosDe(q.ws, M.c.versos) || [...new Set(q.ws.map((w) => M.versos.findIndex((f) => f.l.id === versoCon(w)?.id)))], marca = ui.ex.marca, otras = [...new Set(usos.filter((q) => q.p !== 'operaciones').map((q) => NOMBRES[q.p]))];
  const por = M.versos.map((f, i) => ({ i, ks: [...new Set(usos.filter((q) => vs(q)[0] === i).map((q) => q.k))] })).filter((q) => q.ks.length);
  return $t`<h3>Con qué está hecho</h3><ul class="cuentao">${R.fams.filter((q) => q.n).map(({ f, ks, n }) => `<li class="o-${f.k}"><p><b>${f.n}</b><i style="width:${Math.round((100 * n) / max)}%"></i><span>${n}</span></p><div class="chips">${ks.map((k) => `<button data-a="marcaex" data-k="${k}" aria-pressed="${marca === k}">${OPERACION[k].n}${R.por.get(k).length > 1 ? ` ×${R.por.get(k).length}` : ''}</button>`).join('')}</div></li>`).join('')}</ul>${marca && OPERACION[marca] ? $t`<p><b>${OPERACION[marca].n}</b>: ${OPERACION[marca].d}. Por ejemplo: <em>${esc(OPERACION[marca].luego)}</em></p>` : ''}
    ${R.faltan.length ? $t`<p class="tenue">No aparecen: ${lista(R.faltan.map((f) => f.n.toLowerCase()))}. ${leyendo() ? $t('¿Qué gana el poema al dejarlas afuera?') : $t('¿Hace falta alguna, o el poema se sostiene sin ella?')}</p>` : $t('<p class="tenue">Están todas las familias.</p>')}
    <h3>Verso por verso</h3><ol class="pasoo">${por.map((q) => `<li><button data-a="averso2" data-l="${M.versos[q.i].l.id}">${$t`v${q.i + 1}`}</button><span>${q.ks.map((k) => `<span class="o-${OPERACION[k].fam}"><i></i>${OPERACION[k].n.toLowerCase()}</span>`).join('')}</span></li>`).join('')}</ol>${otras.length ? $t`<p class="tenue">Cuenta también lo marcado en ${yLista(otras)}.</p>` : ''}`;
}
// ---------- efectos: observar, evaluar, decidir y crear ----------

/** Los versos que se miran: el poema o la estrofa de lo elegido. Con menos de dos no hay movimiento, y se mira el poema. */
function zonaEfe() { const todo = M.c.versos.map((_, i) => i); if (ui.ex.efz !== 'estrofa' || nadaElegido()) return todo; const f = M.c.versos.find((q) => q.l === ui.sel.l), is = todo.filter((i) => M.c.versos[i].estrofa === f?.estrofa); return is.length > 1 ? is : todo; }
const situEfe = () => (M.sit ||= situacion(M.c, zonaEfe(), usosOpe())), claveEfe = (k) => { const S = situEfe(); return `${S.is.length < M.c.versos.length ? M.c.versos[S.ini].l : ''}/${k}`; };
const nomSerie = (p) => (p === 'abierto' ? $t('Lo que quedó abierto') : NOMBRES[p]), enVs = (en) => (en.length === 1 ? $t`verso ${en[0] + 1}` : en.length > 6 ? $t`${en.length} versos` : $t`versos ${yLista(en.map((i) => String(i + 1)))}`);
/** Qué versos se iluminan: los de un carril donde cambia, los de una configuración o los de una condición. */
function versosEfe(marca) {
  const S = situEfe(), [t, ...r] = marca.split(':'), id = r.join(':'); if (t === 'p') { const o = S.ob.find((q) => q.p === id); return !o ? [] : o.en.length ? o.en : S.is; }
  if (t === 'q') return [+id]; if (t === 'm') return dondeMirar(quienLee(M.c, S.is)).find((x) => x.k === id)?.en || [];
  if (t === 't') return texturas(S.ob, S.is, M.c).find((q) => q.id === id)?.en || []; const q = ui.ex.efe && evaluar(S, ui.ex.efe).cs[+id]; return q?.en || [];
}
/** Una sucesión de valores, dibujada en chico. */
function chispa(v, W = 92, H = 28, um = 0) {
  const hay = v.filter((y) => y != null), lo = Math.min(...hay), hi = Math.max(...hay), R = Math.max(hi - lo, um * 3), a = (lo + hi - R) / 2, b = a + R, ps = /* lo que apenas se mueve se dibuja casi quieto */ v.flatMap((y, i) => (y == null ? [] : [[v.length < 2 ? W / 2 : 5 + (i * (W - 10)) / (v.length - 1), b - a < 0.01 ? H / 2 : H - 5 - ((y - a) * (H - 10)) / (b - a)]])), n = (x) => x.toFixed(1);
  return `<svg class="chispa" style="width:${W}px;height:${H}px" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${ps.map((q) => `${n(q[0])} ${n(q[1])}`).join('L')}"/>${v.length < 13 ? ps.map((q) => `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="2.4"/>`).join('') : ''}</svg>`;
}
function panelEfectos() {
  const e = ui.ex, S = situEfe(), m = leyendo() && e.efm === 'crear' ? 'observar' : e.efm || 'observar', bt = (a, k, n, si) => `<button data-a="${a}" data-k="${k}" aria-pressed="${si}">${n}</button>`, varias = new Set(M.c.versos.map((f) => f.estrofa)).size > 1;
  const cab = `<div class="fila modos ancho">${bt('efmodo', 'observar', $t('Observar'), m === 'observar')}${bt('efmodo', 'quien', $t('Quien lee'), m === 'quien')}${bt('efmodo', 'evaluar', $t('Evaluar y decidir'), m === 'evaluar')}${leyendo() ? '' : bt('efmodo', 'crear', $t('Crear una forma'), m === 'crear')}${varias ? `<span class="sepa">${bt('efzona', 'poema', $t('El poema'), e.efz !== 'estrofa')}${bt('efzona', 'estrofa', $t('Esta estrofa'), e.efz === 'estrofa')}</span>` : ''}</div>`;
  if (S.is.length < 2) return `${cab}<p class="tenue ancho">${$t('Hacen falta al menos dos versos: un solo verso no se mueve.')}</p>`;
  return cab + (m === 'evaluar' ? efeEvaluar(S) : m === 'crear' ? efeCrear(S) : m === 'quien' ? panelQuien(S) : efeObservar(S));
}
/** Lo que se busca y lo que se oye en un carril, dicho en una oración; '' si no se buscaba nada. */
function decirBusca(p, B, S) { const b = B.find((o) => o.p === p), o = S.ob.find((q) => q.p === p); return !b ? '' : `${$t('Buscás')}: <b>${MOVIMIENTOS[b.k][0].toLowerCase()}</b>. ${o ? `${$t('Oís')}: <b>${MOVIMIENTOS[o.k][0].toLowerCase()}</b>.` : $t('Todavía no marcaste lo que oís.')}`; }
const buscadas = (S) => (M.bus ||= observar(series(buscada(M.c)).filter((s) => CREABLES.includes(s.p)), S.is));
function efeObservar(S) {
  const T = texturas(S.ob, S.is, M.c), B = buscadas(S), marca = ui.ex.marca, hechos = completos(S), fila = (id, cont, mas) => `<li class="${marca === id ? 'si' : ''}"><button data-a="marcaex" data-k="${id}" aria-pressed="${marca === id}">${cont}</button>${marca === id && mas ? `<div class="mas">${mas}</div>` : ''}</li>`, ws = (en) => extremos([M.c.versos[en[0]].ws[0].id, M.c.versos[en.at(-1)].ws.at(-1).id]);
  const mueve = S.ob.map((o) => fila(`p:${o.p}`, `${chispa(o.v, 92, 28, o.um)}<span><b>${nomSerie(o.p)}</b><small>${MOVIMIENTOS[o.k][0]}${o.en.length && o.en.length < 7 && o.k !== 'sube' && o.k !== 'baja' ? `: ${enVs(o.en)}` : ''}</small></span>`, `${decirBusca(o.p, B, S)}${o.p === 'abierto' ? `<span>${$t('Cuántas esperas siguen sin cerrar en cada verso.')}</span>` : `<button data-a="vercarril" data-p="${o.p}">${$t('Ver el carril')}</button>`}`)).join('');
  const dice = (t) => (t.k === 'fija' ? t.con.length > 3 ? $t`${yLista(t.ps.map(nomSerie))}, mientras se mueven otros ${t.con.length}` : t.con.length > 1 ? $t`${yLista(t.ps.map(nomSerie))}, mientras se mueven ${yLista(t.con.map(nomSerie))}` : $t`${yLista(t.ps.map(nomSerie))}, mientras se mueve ${nomSerie(t.con[0])}` : t.k === 'eco' ? $t`primero ${nomSerie(t.ps[0])}, después ${nomSerie(t.ps[1])}` : yLista(t.ps.map(nomSerie)));
  const van = T.slice(0, 7).map((t) => { const [n, d, op] = TEXTURAS[t.k], u = ws(t.en); return fila(`t:${t.id}`, `<span><b>${n}</b>${t.ps.length ? `<small>${dice(t)}</small>` : ''}<small class="tenue">${mayus(enVs(t.en))}</small></span>`, `<span>${mayus(d)}.</span><span class="fila">${chipOpe(op)}<button data-a="ope" data-k="${op}" data-u="${u}" aria-pressed="${opesDe(deExtremos(u)).some((q) => q.k === op)}">${$t('Marcarla en esos versos')}</button></span>`); }).join('');
  return `<div><h3>${$t('Cómo se mueve cada carril')}</h3><ul class="mueve">${mueve}</ul>${S.ob.every((o) => o.cuenta) ? `<p class="tenue">${$t('Esto sale del texto solo. Marcá Tensión, Intensidad o cualquier otro carril en dos versos o más, y aparece acá.')}</p>` : ''}</div><div><h3>${$t('Cómo van juntos')}</h3>${van ? `<ul class="mueve">${van}</ul>` : `<p class="tenue">${$t('Todavía no hay dos carriles que se muevan y se puedan comparar.')}</p>`}<h3>${$t('Qué podría sentirse')}</h3>${hechos.length ? `<ul class="mueve">${hechos.slice(0, ui.ex.todo ? 16 : 5).map(({ k, en }) => `<li><button data-a="efecto" data-k="${k}"><span><b>${EFECTO[k].n}</b><small>${mayus(en[0] === en[1] ? enVs([en[0]]) : $t`del verso ${en[0] + 1} al ${en[1] + 1}`)}</small></span></button></li>`).join('')}</ul>${hechos.length > 5 ? `<div class="fila"><button data-a="masobs">${ui.ex.todo ? $t('Ver menos') : $t`Ver los ${hechos.length}`}</button></div>` : ''}<p class="tenue">${$t('Son los que tienen acá todas sus condiciones. Si se sienten, lo decidís vos al leer.')}</p>` : `<p class="tenue">${$t('Ninguno de los dieciséis efectos tiene todavía todas sus condiciones.')}</p>`}<div class="fila"><button data-a="efmodo" data-k="evaluar">${$t('Buscar un efecto')}</button></div></div>`;
}
/**
 * Quien lee, verso por verso. La barra es la atención que queda; el punto, lo que el verso pide. Debajo, lo que hay que recordar, lo que se espera,
 * quién sabe más y si lo que pesa llega: una línea es «sigue»; un punto, «pasa acá».
 */
const RASGOS = [['memoria', $t('Memoria'), $t('qué hay que recordar, y dónde vuelve')], ['espera', $t('Esperas'), $t('qué falta que llegue, y dónde llega')], ['sabe', $t('Quién sabe'), $t('quién sabe más')], ['llega', $t('Llega'), $t('si lo que pesa llega')]];
function panelQuien(S) {
  const xs = quienLee(M.c, S.is), ms = dondeMirar(xs), marca = ui.ex.marca, sel = marca?.[0] === 'q' ? xs.find((x) => `q:${x.i}` === marca) : null, pc = (v) => `${Math.round(v * 100)}%`;
  const celda = { memoria: (x) => x.memoria, espera: (x) => x.espera, sabe: (x) => ({ lee: 'pasa', poema: 'hueco' })[x.sabe] || '', llega: (x) => (x.llega == null ? '' : x.llega ? 'pasa' : 'hueco') }, hay = (r) => xs.some((x) => celda[r](x));
  const col = (x) => `<button data-a="quienv" data-k="${x.i}" aria-pressed="${sel === x}" aria-label="${$t`Verso ${x.i + 1}. ${cuantoPide(x.pide)}, y ${cuantaQueda(x.da)}.`}"><span class="aten"><i style="height:${pc(x.da)}"></i><u class="${x.pide > x.da + MARGEN ? 'pasado' : ''}" style="bottom:${pc(x.pide)}"></u></span>${RASGOS.map(([r]) => `<span class="ras ${celda[r](x)}"></span>`).join('')}<b>${x.i + 1}</b></button>`;
  const izq = `<div><div class="lee" style="--n:${xs.length}"><div class="rot"><span class="aten">${$t('Atención')}</span>${RASGOS.map(([r, n, d]) => `<span class="ras${hay(r) ? '' : ' sin'}" title="${d}">${n}</span>`).join('')}<b>${$t('Verso')}</b></div>${xs.map(col).join('')}</div><p class="tenue">${$t('La barra es la atención que queda; el punto, lo que pide el verso. Abajo, una línea es algo que dura; un punto, algo que pasa en ese verso. Un punto vacío avisa: el verso pide de más, lo que pesa puede no llegar, o en el poema saben algo que quien lee no.')}</p>${hay('llega') ? '' : `<p class="tenue">${$t('Para saber si lo importante llega, marcá Relevancia o Intensidad.')} <button class="enlace" data-a="vercarril" data-p="relevancia">${$t('Ver el carril')}</button></p>`}</div>`;
  const cita = (q) => `«${esc(palabraDe(q.w))}»`, QUE = Object.fromEntries(LO_ESPERADO.que[1]), SABE = Object.fromEntries(LO_ESPERADO.sabe[1]), dice = (x) => [
    $t`${cuantoPide(x.pide)}, y ${cuantaQueda(x.da)}.`, x.vuelven.length && $t`Vuelve ${yLista(x.vuelven.map((h) => $t`«${esc(h.t)}», del verso ${h.a + 1}`))}.`, x.guarda.length && $t`Hay que recordar ${yLista([...new Set(x.guarda.map((h) => `«${esc(h.t.toLowerCase())}»`))].slice(0, 4))}.`,
    x.abren.length && $t`Acá se abre ${yLista(x.abren.map((q) => `${cita(q)}${q.que ? ` (${QUE[q.que].toLowerCase()})` : ''}`))}.`, x.siguen.length && $t`Se sigue esperando desde ${yLista(x.siguen.map(cita))}.`, x.cierran.length && $t`Se cierra lo que abrió ${yLista(x.cierran.map(cita))}.`, x.sabe && $t`Ya lo sabe: ${SABE[x.sabe].toLowerCase()}.`, x.llega === false && $t('Lo que pesa acá puede no llegar.')].filter(Boolean);
  const acc = sel && (sel.llega === false || sel.pide > sel.da + MARGEN ? ['airear', 'aligerar', 'reservar'] : sel.pide < 0.3 && sel.da > 0.8 ? ['intensificar', 'renovar', 'enfocar'] : !sel.espera ? ['preguntar', 'insinuar', 'sembrar'] : ['confiar', 'demorar', 'responder']);
  const uno = sel ? `<h3 class="prueba">${$t`Verso ${sel.i + 1}`}</h3><p class="pal verso-t">${esc(texto(palabrasDe(M.versos[sel.i].l)))}</p><p>${dice(sel).join(' ')}</p><p class="tenue">${leyendo() ? $t('Operaciones que tienen que ver con esto:') : $t('Podrías probar acá:')}</p><div class="chips">${acc.map((k) => chipOpe(k)).join('')}</div>` : '';
  const lista2 = ms.length ? `<h3>${$t('Dónde mirar')}</h3><ul class="mueve">${ms.slice(0, 4).map((m) => `<li class="${marca === `m:${m.k}` ? 'si' : ''}"><button data-a="marcaex" data-k="m:${m.k}" aria-pressed="${marca === `m:${m.k}`}"><span>${esc(m.t)}</span></button>${marca === `m:${m.k}` ? `<div class="mas">${m.ks.map((k) => chipOpe(k)).join('')}<button data-a="quienv" data-k="${m.i}">${$t`Ver el verso ${m.i + 1}`}</button></div>` : ''}</li>`).join('')}</ul>` : `<p class="tenue">${$t('Nada que señalar: lo que el poema pide y lo que queda para dar van parejos.')}</p>`;
  return `${izq}<div class="alado">${uno}${sel ? '' : `<p class="tenue">${$t('Tocá un verso para ver qué le pasa ahí a quien lee.')}</p>`}${lista2}<details class="teo"><summary>${$t('En teoría')}</summary><p class="tenue">${$t('Receptor: atención, huella, expectativa, reparto del saber y umbral. La carga de un verso es cuánto pide ser atendido o continuado. Es una estimación hecha con lo que dice el texto y lo que marcaste: la atención baja con los versos cargados, y vuelve con los llanos y los blancos.')}</p></details></div>`;
}
/** Al volver a dibujar, las columnas siguen donde estaban, con el verso elegido a la vista. */
function mostrarColumna(x = 0) { const e = $('panel').querySelector('.lee'); if (!e) return; e.scrollLeft = x; const q = e.querySelector('[aria-pressed=true]'), cab = e.firstElementChild.offsetWidth; if (q && (q.offsetLeft - cab < e.scrollLeft || q.offsetLeft + q.offsetWidth > e.scrollLeft + e.clientWidth)) e.scrollLeft = q.offsetLeft - (cab + e.clientWidth - q.offsetWidth) / 2; }
/** Qué dice la cuenta frente a lo que se busca y lo que se siente. */
function juicio(r, q) {
  const todo = r.si === r.cs.length; if (q.b && q.o) return todo ? $t('Lo buscás, están las condiciones y lo sentís.') : $t('Lo buscás y lo sentís, aunque acá no aparezcan todas las condiciones: puede faltar marcar algo, o el poema lo logra de otro modo.');
  if (q.b) return todo ? $t('Están las condiciones y todavía no decís que lo sentís. Si no llega, probá con más fuerza o en otro verso.') : $t('Todavía falta algo para lo que buscás.');
  if (q.o) return todo ? $t('Lo sentís, y se ve de qué está hecho.') : $t('Lo sentís y acá no se ve de dónde viene. Vale la pena buscarlo.');
  return todo ? $t('Están todas las condiciones. Leelo en voz alta: ¿lo sentís?') : '';
}
function efeEvaluar(S) {
  const k = ui.ex.efe, E = EFECTO[k], puntos = (r) => `<i class="puntos" aria-label="${$t`${r.si} de ${r.cs.length} condiciones`}">${r.cs.map((q) => `<u class="${q.r ? 'si' : q.r === null ? 'nose' : ''}"></u>`).join('')}</i>`, de = (x) => doc.efe[claveEfe(x)] || {};
  const izq = `<div><p class="tenue">${leyendo() ? $t('¿Qué sentís al leerlo? Elegí un efecto y mirá de qué está hecho acá.') : $t('¿Qué querés que sienta quien lee? Cada punto lleno es una condición que ya está en el poema.')}</p><div class="pregs breves efes">${EFECTOS.map((x) => { const q = de(x.k); return `<button data-a="efecto" data-k="${x.k}" aria-pressed="${x.k === k}"><b>${x.n}</b>${puntos(evaluar(S, x.k))}${q.b || q.o ? `<small>${[q.b && $t('lo busco'), q.o && $t('lo siento')].filter(Boolean).join(', ')}</small>` : ''}</button>`; }).join('')}</div></div>`;
  if (!E) return `${izq}<div><p class="tenue">${$t('Tocá un efecto: vas a ver qué lo produce, qué de eso ya está y qué podés hacer.')}</p></div>`;
  const r = evaluar(S, k), q = de(k), D = ui.ex.dec, dic = juicio(r, q), sel = nadaElegido() ? -1 : M.versos.findIndex((f) => f.l.id === ui.sel.l), cond = (c, j) => `<li class="${c.r ? 'esta' : c.r === null ? 'nose' : 'no'}"><button data-a="marcaex" data-k="c:${j}" aria-pressed="${ui.ex.marca === `c:${j}`}" ${c.en.length ? '' : 'disabled'}><span>${c.t}</span><small>${c.r ? $t`Está: ${enVs(c.en)}` : c.r === null ? $t('Falta marcarlo para saber') : $t('No aparece')}</small></button>${c.r ? '' : `<div class="chips">${c.r === null ? `<button data-a="vercarril" data-p="${c.p}">${$t`Marcar en ${NOMBRES[c.p]}`}</button>` : ''}${c.ks.map((o) => `<button class="o-${OPERACION[o].fam} chipo" data-a="efeop" data-k="${o}" data-i="${c.i}" aria-pressed="${D?.ope === o}"><i></i>${OPERACION[o].n}</button>`).join('')}</div>`}</li>`;
  const x = D && OPERACION[D.ope], decide = !x ? (r.si < r.cs.length ? `<p class="tenue">${leyendo() ? $t('Las operaciones muestran qué se podría hacer para que aparezca.') : $t('Tocá una operación para decidir dónde y con cuánta fuerza.')}</p>` : '') : `<div class="decide o-${x.fam}"><p class="frase">${decision({ ope: D.ope, i: Math.min(D.i, M.versos.length - 1), fuerza: D.f, k })}</p><p class="cambio"><span class="antes">${esc(x.antes)}</span><span class="luego">${esc(x.luego)}</span></p><div class="fila">${FUERZAS.map(([f, n]) => `<button data-a="efefuerza" data-k="${f}" aria-pressed="${D.f === f}">${mayus(n)}</button>`).join('')}${sel >= 0 && sel !== D.i ? `<button data-a="efedonde" data-i="${sel}">${$t`Mejor en el verso ${sel + 1}`}</button>` : ''}</div><div class="fila">${leyendo() ? '' : `<button class="fuerte" data-a="efeprobar">${$t`Probarla en el verso ${D.i + 1}`}</button>`}<button data-a="efeanotar">${$t('Anotar la decisión')}</button><button data-a="opever" data-k="${D.ope}" data-ir="1">${$t('Ver la operación')}</button></div></div>`;
  return `${izq}<div class="alado"><h3 class="prueba">${E.n}</h3><p>${E.d}</p><p class="ejefe">${esc(E.ej).replaceAll(' / ', '<br>')}</p><ol class="conds">${r.cs.map(cond).join('')}</ol>${decide}<div class="fila">${leyendo() ? '' : `<button data-a="efesi" data-k="b" aria-pressed="${!!q.b}">${$t('Lo busco')}</button>`}<button data-a="efesi" data-k="o" aria-pressed="${!!q.o}">${$t('Lo siento al leerlo')}</button>${leyendo() ? '' : `<button data-a="formade" data-k="${k}">${$t('Crear con su forma')}</button>`}</div>${dic ? `<p><b>${dic}</b></p>` : ''}<details class="teo"><summary>${$t('En teoría')}</summary><p class="tenue">${$t`Estado previo de quien lee: ${E.antes}.`} ${E.artes} ${$t('Las condiciones son un indicio, no una regla: un efecto depende también de quien lee.')}</p></details></div>`;
}
/** Elegir cómo se mueve cada carril antes de escribir: queda como lo que se busca, y después se compara con lo que se oye. */
function efeCrear(S) {
  const F = (ui.ex.forma ||= {}), n = S.is.length, B = buscadas(S), hay = Object.values(F).some(Boolean), T = hay ? previaDe(F, Math.max(n, 3)) : [], es = deForma(F);
  const filas = CREABLES.map((p) => `<li><p><b>${NOMBRES[p]}</b> <span class="tenue">${F[p] ? MOVIMIENTOS[F[p]][0].toLowerCase() : $t('sin elegir')}</span></p><div class="curvas">${ELEGIBLES.map((k) => `<button data-a="formael" data-p="${p}" data-k="${k}" aria-pressed="${F[p] === k}" aria-label="${NOMBRES[p]}: ${MOVIMIENTOS[k][0]}" title="${MOVIMIENTOS[k][0]}">${chispa(MOVIMIENTOS[k][1], 38, 24)}</button>`).join('')}</div></li>`).join('');
  const dice = T.map((t) => (t.k === 'fija' ? $t`${yLista(t.ps.map(nomSerie))} queda quieto mientras lo demás se mueve.` : t.k === 'eco' ? $t`${nomSerie(t.ps[1])} sigue a ${nomSerie(t.ps[0])}, un verso después.` : t.k === 'contra' ? $t`${yLista(t.ps.map(nomSerie))} van al revés: cuando uno sube, el otro baja.` : t.k === 'juntas' ? $t`${yLista(t.ps.map(nomSerie))} van juntos.` : $t`${yLista(t.ps.map(nomSerie))} van cada uno por su lado.`));
  const ya = CREABLES.map((p) => [p, decirBusca(p, B, S)]).filter((q) => q[1]);
  return `<div><p class="tenue">${$t('Elegí cómo querés que se mueva cada carril, o partí de la forma que suele tener un efecto.')}</p><div class="chips">${EFECTOS.map((e) => `<button data-a="formade" data-k="${e.k}" aria-pressed="${es.includes(e.k) && Object.keys(e.forma).every((p) => F[p] === e.forma[p])}">${e.n}</button>`).join('')}</div><ul class="moldes">${filas}</ul></div><div class="alado"><h3>${$t('Qué dibuja')}</h3>${hay ? `<p>${dice.join(' ') || $t('Un solo carril en movimiento. Sumá otro y vas a ver cómo van juntos.')}</p>${es.length ? `<p>${$t`Es la forma que suele tener: ${yLista(es.map((k) => EFECTO[k].n.toLowerCase()))}.`}</p>` : ''}<div class="fila"><button class="fuerte" data-a="formacrea">${n === M.c.versos.length ? $t`Ponerla como lo que busco, en los ${n} versos` : $t`Ponerla como lo que busco, en los ${n} versos de la estrofa`}</button><button data-a="formano">${$t('Vaciar')}</button></div><p class="tenue">${$t('Queda en línea cortada en cada carril, y no toca lo que oís. Después escribí, marcá lo que oís y mirá dónde se separan.')}</p>` : `<p class="tenue">${$t('Todavía no elegiste ninguna curva.')}</p>`}${ya.length ? `<h3>${$t('Lo que buscás y lo que oís')}</h3><ul class="vaya">${ya.map(([p, t]) => `<li><button data-a="vercarril" data-p="${p}">${NOMBRES[p]}</button><span>${t}</span></li>`).join('')}</ul>` : ''}</div>`;
}
/** Escribe la forma elegida como lo que se busca, un valor por verso: lo que se oye queda como estaba. */
function escribirForma() {
  const S = situEfe(), F = ui.ex.forma, vs = S.is.map((i) => M.c.versos[i]); derecho(doc, () => { for (const p of CREABLES.filter((q) => F[q])) {
    const xs = escribirCurva(p, F[p], vs.length); if (p === 'energia') { vs.forEach((f, j) => { for (const w of f.ws) delete doc.busco[w.id]; doc.busco[conPeso(f.ws.map((w) => w.id), M.c.versos, doc.lengua).at(-1)] = xs[j] * 10; }); continue; }
    girar(doc, p); try { vs.forEach((f, j) => {
      if (p === 'tension') { const l = lineaDe(f.l); l.ten = xs[j].v; if (l.gra) delete l.gra.ten; if (xs[j].g != null) (l.gra ||= {}).ten = xs[j].g; return; }
      const c = DOBLES[p], ws = f.ws.map((w) => w.id), y = xs[j], k = planoEn(ws, 'verso', true); for (const w of ws) { sinGrado(doc, c, w); delete doc[c][w]; } sinGrado(doc, c, k);
      if (c === 'val') doc.val[k] = y > 0 ? '+' : y < 0 ? '-' : '0'; if (c !== 'val' || y) ponerGrado(doc, c, k, Math.abs(y));
    }); } finally { girar(doc, p); }
  } });
}
// ---------- qué se hizo, para qué y qué produjo ----------

const SUBE = { sube: 'M4 17L14 7M7 7h7v7', igual: 'M3 12h14M12 7l5 5-5 5', baja: 'M4 7l10 10M14 10v7H7' }, flechaTen = (t) => `<svg class="ften t-${t}" viewBox="0 0 20 24" aria-hidden="true"><path d="${SUBE[t]}"/></svg>`;
const PASA2 = { sube: $t('sube'), igual: $t('se sostiene'), baja: $t('baja') }, unaCadena = (l) => cadenas(M.c).find((q) => q.l === l);
/** Los tres eslabones de un verso, dichos en corto. Lo que falta se pregunta. */
const eslabones = (q) => [
  ['hace', q.ops.length ? q.ops.map((o) => `<span class="o-${OPERACION[o.k].fam}"><i></i>${OPERACION[o.k].n}</span>`).join('') : `<em>${$t('¿qué se hizo?')}</em>`],
  ['para', q.funs.length ? q.funs.map((k) => `<span>${FUNCION[k].n}</span>`).join('') : `<em>${$t('¿para qué?')}</em>`],
  ['pasa', q.ten ? `<span>${flechaTen(q.ten)}${PASA2[q.ten]}</span>` : `<em>${$t('¿qué pasó?')}</em>`],
].map(([k, h]) => `<span class="esl ${k}">${h}</span>`).join('');
function panelCadena() {
  const xs = cadenas(M.c), n = cuentaCadenas(xs), abierta = nadaElegido() ? null : ui.sel.l, dice = [n.enteras && $t`${n.enteras} enteras`, n.cortes && $t`${n.cortes} para mirar`, n.faltan && $t`${n.faltan} a medio marcar`].filter(Boolean);
  const fila = (q) => {
    const f = M.versos[q.i], si = q.l === abierta, ws = palabrasDe(f.l).map((w) => w.id), u = extremos(ws), ya = new Set(q.funs), pr = paraQue(q.ops.map((o) => o.k)).filter((k) => !ya.has(k));
    const pide = q.corte && !q.dejada ? `<p class="pide">${decirCorte(q)} <b>${preguntaCorte(leyendo())}</b></p>` : '';
    return `<li class="cad e-${q.dejada ? 'entera' : q.estado} ${si ? 'abierta' : ''}"><button class="fila1" data-a="cadena" data-l="${q.l}" aria-expanded="${si}"><small>${$t`v${q.i + 1}`}</small><span class="vt">${esc(texto(palabrasDe(f.l)))}</span>${eslabones(q)}</button>${pide || q.dejada ? `<div class="corte">${pide}<button data-a="aproposito" data-l="${q.l}" aria-pressed="${q.dejada}">${$t('Es a propósito')}</button></div>` : ''}${si ? `<div class="edita">
      <p><b>${$t('Qué se hizo')}</b><span class="chips">${q.ops.map((o) => (o.propia ? `<button class="o-${OPERACION[o.k].fam} chipo" data-a="opever" data-k="${o.k}" data-ir="1"><i></i>${OPERACION[o.k].n}</button>` : `<button class="o-${OPERACION[o.k].fam} chipo" data-a="opever" data-k="${o.k}" data-ir="1" title="${$t('Ya lo dice Función')}"><i></i>${OPERACION[o.k].n}</button>`)).join('')}<button data-a="menuope">${q.ops.length ? $t('Sumar otra') : $t('Elegir la operación')}</button></span></p>
      <p><b>${$t('Para qué')}</b><span class="chips">${q.funs.map((k) => `<button data-a="funcion" data-u="${u}" data-k="${k}" aria-pressed="true">${FUNCION[k].n}</button>`).join('')}${pr.map((k) => `<button class="prop" data-a="funcion" data-u="${u}" data-k="${k}" aria-pressed="false" title="${esc(FUNCION[k].d)}">${FUNCION[k].n}</button>`).join('')}<button data-a="vercarril" data-p="estructura">${$t('Ver todas')}</button></span></p>
      <p><b>${$t('Qué pasó con la tensión')}</b><span class="chips">${['baja', 'igual', 'sube'].map((k) => `<button data-a="tension1" data-l="${q.l}" data-k="${k}" aria-pressed="${q.ten === k}">${flechaTen(k)}${mayus(PASA2[k])}</button>`).join('')}</span></p></div>` : ''}</li>`;
  };
  return `<div class="ancho"><p class="tenue">${leyendo() ? $t('Cada verso es una cadena: qué se le hizo al material, para qué está y qué pasa con la tensión.') : $t('Cada verso es una cadena: qué hiciste, para qué está y qué pasó con la tensión.')}${dice.length ? ` <b>${lista(dice)}.</b>` : ` ${$t('Tocá un verso y empezá por lo que te resulte más claro.')}`}</p><ol class="cadenas"><li class="titulos" aria-hidden="true"><span></span><span></span><span>${leyendo() ? $t('Qué se hizo') : $t('Qué hice')}</span><span>${$t('Para qué')}</span><span>${$t('La tensión')}</span></li>${xs.map(fila).join('')}</ol></div>`;
}
/** En la ventanita de Operaciones, Función y Tensión: la cadena de ese verso, con las otras dos. */
const enCadena = (f) => { if (!['operaciones', 'estructura', 'tension'].includes(f.p) || esFlecha(f)) return ''; const l = f.l || (f.w && versoCon(f.w)?.id) || ui.sel.l, q = unaCadena(l); return !q || q.estado === 'vacia' ? '' : `<button class="micadena e-${q.dejada ? 'entera' : q.estado}" data-a="vercadena" data-l="${l}" title="${$t('Ver qué produce cada verso')}">${eslabones(q)}</button>`; };
// ---------- tus costumbres: todos los poemas guardados, leídos juntos ----------

const resumidos = new WeakMap(); // los del cuaderno no cambian mientras no se los abre
/** El que está en pantalla y los del cuaderno, sin la muestra. */
function misPoemas() {
  const uno = (d, k) => { try { return resumirPoema(k, nombreDe(d), contexto(d), d.modo === 'revisar'); } catch { return null; } }, guardados = otros().filter((q) => !q.doc.muestra).map((q) => { if (!resumidos.has(q.doc)) resumidos.set(q.doc, uno(completar(copia(q.doc)), q.id)); return resumidos.get(q.doc); });
  return [...(doc.muestra ? [] : [uno(doc, '')]), ...guardados].filter(Boolean);
}
function panelCostumbres() {
  const rs = misPoemas(), h = costumbres(rs), mios = rs.filter((r) => r.mio && r.n);
  if (h.n < 2) return `<div><h3>${$t('Tus costumbres')}</h3><p>${h.n ? $t('Hay un solo poema tuyo guardado. Con dos o más se empieza a ver qué hacés casi siempre, qué no probaste y cómo terminás.') : $t('Acá se miran juntos todos tus poemas: qué hacés casi siempre, qué no probaste y cómo terminás. Hacen falta al menos dos.')}</p><p class="tenue">${$t('Los textos que no son tuyos cuentan aparte.')}</p><button data-a="mispoemas">${$t('Mis poemas')}</button></div>`;
  const pr = paraProbar(h), P = (t) => `<p>${t}</p>`, de = (q) => $t`${q.n} de ${q.de}`, puntas = (q, cual) => [q.tension && `${cual === 'fin' ? COMO_TERMINA[q.tension.v] : { sube: $t('con la tensión subiendo'), igual: $t('con la tensión quieta'), baja: $t('aflojando') }[q.tension.v]} (${de(q.tension)})`, q.funcion && $t`con un verso que ${FUNCION[q.funcion.v].n.toLowerCase()} (${de(q.funcion)})`, cual === 'fin' && q.cae && `${COMO_CAE[q.cae.v]} (${de(q.cae)})`].filter(Boolean);
  const F = puntas(h.finales, 'fin'), I = puntas(h.principios, 'ini'), pasos = (r) => { const n = (f) => [...r.opes].filter(([k]) => OPERACION[k].fam === f.k).reduce((s, [, x]) => s + x, 0), xs = FAM_OPE.map(n), M1 = Math.max(1, ...xs); return xs.map((x, i) => `<i class="o-${FAM_OPE[i].k}" style="--r:${x ? Math.round(7 + (11 * Math.sqrt(x / M1))) : 0}px" title="${esc(FAM_OPE[i].n)}: ${x}"></i>`).join(''); };
  const tabla = `<div class="tablac"><div class="tc cabc" aria-hidden="true"><span></span>${FAM_OPE.map((f) => `<b class="o-${f.k}"><span>${f.n}</span></b>`).join('')}<b><span>${$t('El final')}</span></b></div>${mios.map((r) => `<div class="tc"><button ${r.id ? `data-a="abrepoema" data-i="${r.id}"` : 'disabled'}>${esc(r.nombre)}</button>${pasos(r)}<em>${r.fin.ten ? flechaTen(r.fin.ten) : ''}</em></div>`).join('')}</div>`;
  const auto = [h.largos && (h.largos[0] === h.largos[1] ? $t`Tus poemas tienen ${h.largos[0]} versos.` : $t`Tus poemas tienen entre ${h.largos[0]} y ${h.largos[1]} versos.`), h.medida && $t`La medida a la que más volvés es la de ${h.medida.v} sílabas: ${h.medida.n} de ${h.medida.de} versos.`, h.rima ? $t`Riman ${h.rima} de ${h.n}.` : $t('Ninguno rima en la mitad de sus versos o más.')].filter(Boolean).join(' ');
  return $t`<div><h3>Tus costumbres</h3><p class="tenue">${h.n} poemas tuyos, leídos juntos. Una costumbre no es un defecto: se mira para poder elegirla.</p>
    <h4>Cómo terminás</h4>${F.length ? P($t`Casi siempre ${lista(F)}.`) + `<p class="pide"><b>${$t('¿Cómo sería el próximo si terminara de otra manera?')}</b></p>` : `<p class="tenue">${h.finales.hay ? $t('Tus finales son distintos entre sí: no hay uno que se repita.') : $t('Marcá la tensión y la función del último verso en cada poema, y acá se va a ver.')}</p>`}
    ${I.length ? `<h4>${$t('Cómo empezás')}</h4>${P($t`Casi siempre ${lista(I)}.`)}` : ''}
    <h4>Cómo suena y cuánto dura</h4><p>${auto}</p>
    ${h.palabras.length ? `<h4>${$t('Palabras que vuelven')}</h4><p class="vuelven">${h.palabras.map((q) => `<span>${esc(q.t)}<small>${q.en}</small></span>`).join('')}</p><p class="tenue">${$t('El número dice en cuántos poemas está.')}</p>` : ''}</div>
    <div>${h.marcados ? `<h4>${$t('Con qué está hecho cada uno')}</h4>${tabla}` : ''}
    ${h.siempre.length ? $t`<h4>Lo que hacés casi siempre</h4><div class="chips">${h.siempre.map((q) => `<button class="o-${OPERACION[q.k].fam} chipo" data-a="opever" data-k="${q.k}" data-ir="1"><i></i>${OPERACION[q.k].n}<small>${q.en}</small></button>`).join('')}</div>` : ''}
    ${h.marcados ? `<h4>${$t('Lo que todavía no probaste')}</h4>${h.nunca.length ? P($t`En ninguno aparece ${lista(h.nunca.map((f) => `<b>${f.n.toLowerCase()}</b>`))}.`) : P($t('Usaste todas las familias.'))}${pr ? `<div class="fila"><button class="fuerte" data-a="opever" data-k="${pr}" data-ir="1">${$t`Probar con «${OPERACION[pr].n}»`}</button></div>` : ''}` : `<p class="tenue">${$t('Marcá en Operaciones o en Función qué se hizo en cada verso, y acá se va a ver qué repetís y qué no probaste.')}</p>`}
    ${h.ajenas.length ? $t`<h4>En lo que leés, y no en lo tuyo</h4><div class="chips">${h.ajenas.map((k) => `<button class="o-${OPERACION[k].fam} chipo" data-a="opever" data-k="${k}" data-ir="1"><i></i>${OPERACION[k].n}</button>`).join('')}</div>` : ''}</div>`;
}
function panelExplorar() {
  const e = ui.ex, ks = Object.keys(TABS), todas = e.mas || ks.indexOf(e.tab) > 5, tabs = (l) => l.map((k) => `<button data-a="tab" data-k="${k}" aria-pressed="${e.tab === k}">${TABS[k]}${k === 'notas' && doc.notas.length ? ` (${doc.notas.length})` : ''}</button>`).join('');
  const cab = $t`<div class="fila ancho"><h2>Explorar</h2>${tabs(ks.slice(0, 6))}${todas ? tabs(ks.slice(6)) : $t('<button data-a="mastabs">Más herramientas</button>')}${$t('<button data-a="gestos">Gestos</button>')}</div>`;
  const fila = (marca, izq, der, prop) => `<li><button data-a="marcaex" data-k="${esc(marca)}" aria-pressed="${e.marca === marca}"><span>${izq}</span><span>${der}</span>${prop == null ? '' : `<i style="width:${Math.round(prop * 100)}%"></i>`}</button></li>`;
  const v = (i) => $t`v${i + 1}`;
  if (e.tab === 'preguntas') return cab + panelPreguntas();
  if (e.tab === 'operaciones') return cab + panelOperaciones();
  if (e.tab === 'efectos') return cab + panelEfectos();
  if (e.tab === 'produce') return cab + panelCadena();
  if (e.tab === 'costumbres') return cab + panelCostumbres();
  if (e.tab === 'probar') return cab + panelProbar();
  if (e.tab === 'notas') return cab + panelNotas();
  if (e.tab === 'filtrar') {
    const hay = M.luz.size, tx = M.versos.map((f) => palabrasDe(f.l).filter((w) => M.luz.has(w.id)).map((w) => w.t).join(' ')).map((t, i, a) => (t ? `<span>${esc(t)}</span>` : '')).filter(Boolean).join('');
    return $t`${cab}<div><div class="fila"><label>Dónde <select id="exDonde">${Object.entries(DONDE).map(([k, n]) => `<option value="${k}" ${k === e.donde ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div><div class="fila"><label>Qué <select id="exQue">${opcionesQue(e.que)}</select></label><button data-a="inv" aria-pressed="${e.inv}">Todo menos eso</button></div><div class="fila"><button id="leer" data-a="leer">${son ? $t('Detener') : $t('Escuchar lo filtrado')}</button><span class="tenue">Un golpe por acento y un tono por vocal.</span></div></div><div><p class="tenue">${hay} ${hay === 1 ? $t('palabra') : $t('palabras')} de ${M.caja.size}</p><p class="leido">${tx || $t('Ninguna palabra cumple las dos condiciones.')}</p></div>`;
  }
  if (e.tab === 'caminos') {
    const a = M.caja.has(e.a) ? e.a : null, b = M.caja.has(e.b) ? e.b : null, c = elCamino();
    const res = !a ? $t('Tocá una palabra del poema: será el punto de partida.') : !b ? $t`Desde ${nombreW(a)}. Ahora tocá la palabra de llegada.` : !c ? $t`No hay camino entre ${nombreW(a)} y ${nombreW(b)}: están en islas distintas. Un vínculo nuevo podría unirlas.` : `${c.length - 1} ${c.length === 2 ? $t('paso') : $t('pasos')}`;
    return $t`${cab}<div><p class="tenue">${res}</p>${c ? `<p class="ruta">${c.map((p) => `${p.por ? `<em>${esc(p.por.nombre)}</em>` : ''}<b>${esc(palabraDe(p.w))}</b>`).join(' ')}</p>` : ''}${a ? $t('<div class="fila"><button data-a="otrocamino">Otro camino</button></div>') : ''}</div><div><div class="fila">Pasar por ${Object.entries(CLASES).map(([k, n]) => `<button data-a="tipoex" data-k="${k}" aria-pressed="${e.tipos.includes(k)}">${n}</button>`).join('')}</div><p class="tenue">Es el camino con menos pasos. Dos palabras lejanas en el texto pueden ser vecinas en el sentido.</p></div>`;
  }
  if (e.tab === 'nudos') {
    const n = nudos(M.vin), is = islas(M.vin), en = new Set(n.map((x) => x.w)), solas = M.c.versos.flatMap((f) => f.ws).filter((w) => plena(w, doc.lengua) && !/^un[oa]?s?$/i.test(w.t) && !en.has(w.id)), pu = n.filter((x) => x.puente);
    return $t`${cab}<div><p class="tenue">Palabras que sostienen más vínculos</p><ul class="lista">${n.slice(0, 6).map((x) => fila(x.w, nombreW(x.w), `${x.grado} ${x.grado === 1 ? $t('vínculo') : $t('vínculos')}${x.puente ? $t(', puente') : ''}`, x.grado / n[0].grado)).join('') || $t('<li>Todavía no hay vínculos.</li>')}</ul></div><div><p>${is.length} ${is.length === 1 ? $t('isla') : $t('islas')}: ${is.map((g) => `${g.length} (${esc(palabraDe(g[0]))}…)`).join(', ') || '–'}</p><p>Puentes: ${pu.length ? pu.map((x) => nombreW(x.w)).join(', ') : $t('ninguno')}. <span class="tenue">Si se quita un puente, su isla se parte.</span></p><p>Sueltas: ${solas.length ? solas.map((w) => $t`«${esc(w.t)}»`).join(', ') : $t('ninguna')}. <span class="tenue">Sin ningún vínculo marcado: o falta escucharlas, o piden una razón para estar.</span></p></div>`;
  }
  if (e.tab === 'formas') return cab + panelFormas(fila);
  if (e.tab === 'refuerzo') return cab + panelRefuerzo();
  if (e.tab === 'figuras') return cab + panelFiguras();
  const act = actividad(M.cam), sin = ui.orden.filter((p) => !['cruces', 'perfil', 'hilo', 'fluidez'].includes(p) && !act.some((x) => x.p === p)), nota = $t`<p class="tenue">Cuentan los carriles a la vista${sin.length ? $t`; sin datos suficientes: ${sin.map((p) => NOMBRES[p].toLowerCase()).join(', ')}` : ''}. En un poema breve esto es un indicio, no una ley.</p>`;
  if (!act.length) return $t`${cab}<p>Hacen falta al menos dos versos con datos para comparar.</p>`;
  if (e.tab === 'actividad') { const x = e.marca && M.cam[e.marca] ? e.marca : null; return `${cab}<ul class="lista dos ancho">${act.map((q) => fila(q.p, NOMBRES[q.p], $t`${q.n} de ${q.de}`, q.n / q.de)).join('')}</ul><div class="ancho"><p>${x ? $t`${NOMBRES[x]} cambia cuando cambia ${QUE_CAMBIA[x]}.` : $t`Más varía: ${empate(act, 0)}. Menos varía: ${empate(act, -1)}. Tocá uno para ver en qué versos cambia.`}</p>${nota}</div>`; }
  if (e.tab === 'cruces') {
    const o = M.cru.map((k, i) => ({ i, k })).slice(1).sort((a, b) => b.k.length - a.k.length || a.i - b.i), n = Object.keys(M.cam).length;
    const x = e.marca ? +e.marca.slice(1) : null, quietos = x == null ? [] : Object.keys(M.cam).filter((p) => M.cam[p][x] === 0);
    return `${cab}<ul class="lista dos ancho">${o.map(({ i, k }) => fila($t`v${i}`, v(i), $t`${k.length} de ${n}`, k.length / n)).join('')}</ul><div class="ancho"><p>${x == null || !M.cru[x] ? $t`El mayor giro: al entrar en ${o.filter((q) => q.k.length === o[0].k.length).map((q) => v(q.i)).join($t(' y '))}. Lo más quieto: al entrar en ${o.filter((q) => q.k.length === o.at(-1).k.length).map((q) => v(q.i)).join($t(' y '))}.` : $t`Al entrar en ${v(x)} cambian: ${M.cru[x].map((p) => NOMBRES[p].toLowerCase()).join(', ') || $t('ninguno')}. Quedan quietos: ${quietos.map((p) => NOMBRES[p].toLowerCase()).join(', ') || $t('ninguno')}.`}</p>${nota}</div>`;
  }
  const q = acoples(M.cam).filter((x) => x.a !== x.b), jun = q.filter((x) => x.juntos >= 2).slice(0, 5), sep = q.filter((x) => !x.juntos && x.alguno >= 3).sort((a, b) => b.alguno - a.alguno).slice(0, 5);
  const mar = q.find((x) => `${x.a}/${x.b}` === e.marca), ver = mar ? $t`<div class="fila ancho"><button data-a="juntos" data-p="${mar.a}" data-k="${mar.b}">Poner juntos ${par(mar.a, mar.b)}</button></div>` : '';
  const ext = act.length > 1 && q.find((x) => [x.a, x.b].includes(act[0].p) && [x.a, x.b].includes(act.at(-1).p));
  const li = (x) => fila(`${x.a}/${x.b}`, par(x.a, x.b), x.juntos ? $t`juntos ${x.juntos} de ${x.alguno}` : $t`se alternan, ${x.alguno} cambios`, x.juntos ? x.r : null);
  return $t`${cab}${ver}<div><p class="tenue">Se mueven juntos</p><ul class="lista">${jun.map(li).join('') || $t('<li>Ningún par coincide dos veces o más.</li>')}</ul></div><div><p class="tenue">Contrapunto: cuando uno cambia, el otro espera</p><ul class="lista">${sep.map(li).join('') || $t('<li>Ningún par se alterna siempre.</li>')}</ul><p>Entre los extremos, ${par(act[0].p, act.at(-1).p)}: ${!ext ? $t('no hay cómo comparar, porque el menos activo no cambia') : ext.juntos ? $t`coinciden en ${ext.juntos} de ${ext.alguno} versos con cambio` : $t('nunca cambian a la vez')}.</p>${nota}</div>`;
}

const PASO_DICHO = { repetición: $t('se repite'), neutralización: $t('se apaga'), aparición: $t('aparece'), aumentación: $t('crece'), disminución: $t('baja'), inversión: $t('se da vuelta'), diversión: $t('cambia') };
/** Cada carril como una sucesión de letras, por estrofa. */
function panelFormas(fila) {
  const fs = formasDe(M.c, estados(M.c, ui.orden)), x = fs.find((f) => f.p === ui.ex.marca), gem = gemelas(fs), usa = (c) => new Set([...M.caja.keys()].map((w) => doc[c][w]).filter((v) => v != null));
  if (!fs.length) return $t('<p>Ningún carril a la vista tiene datos todavía.</p>');
  const nombre = (f) => (f.estrofas.length > 1 ? f.estrofas.map((e) => $t(e.n) || '–').join(' / ') : $t(f.n)) || $t('sin dibujo fijo');
  const libres = ui.orden.filter((p) => POR_PALABRA[p]).map((p) => { const u = usa(POR_PALABRA[p].campo); return u.size ? [p, POR_PALABRA[p].v.filter(([k]) => k !== '0' && !k.includes('_') && ![...u].some((x) => partesEmo(String(x)).includes(k))).map((q) => q[1].toLowerCase())] : [p, []]; }).filter((q) => q[1].length && q[0] !== 'recursos');
  const det = x ? `<p><b>${NOMBRES[x.p]}</b>, ${x.ls.join('')}${x.n ? $t`, forma ${$t(x.n)}` : ''}: ${x.pasos.map((r, i) => $t`de v${i + 1} a v${i + 2} ${PASO_DICHO[r] || $t('falta la marca')}`).join(', ')}.</p>` : $t('<p class="tenue">Una letra por verso: la misma letra, el mismo valor; 0, nada o neutro; un punto, sin marcar. La raya separa estrofas. Tocá un carril para ver qué pasa entre un verso y el siguiente.</p>');
  return `<div class="ancho">${det}${gem.map((g) => $t`<p>Dibujan la misma forma, ${$t(g.forma)}: ${g.ps.map((p) => NOMBRES[p]).join(', ')}.</p>`).join('')}</div><ul class="lista ancho letras">${fs.map((f) => fila(f.p, `${NOMBRES[f.p]} <em>${f.estrofas.map((e) => e.ls.join('')).join(' / ')}</em>`, nombre(f), null)).join('')}</ul><div class="ancho">${libres.length ? $t`<details><summary>Valores que este poema no usa</summary><p>${libres.map(([p, v]) => `${NOMBRES[p]}: ${lista(v)}`).join('. ')}.</p><p class="tenue">No es una falta: es un lugar donde todavía se puede elegir.</p></details>` : ''}</div>`;
}
function panelRefuerzo() {
  const rs = refuerzo(M.c), con = rs.filter((r) => r.ten).length;
  const li = rs.map((r, i) => (r.ten ? $t`<li><button data-a="irverso" data-i="${M.versos[i].l.id}"><span>v${i + 1} ${r.ten > 0 ? $t('tensa') : $t('relaja')}</span><span>${[r.refuerzan.length ? $t`refuerza: ${lista(r.refuerzan.map((x) => $t(x)))}` : '', r.contrastan.length ? $t`contrasta: ${lista(r.contrastan.map((x) => $t(x)))}` : ''].filter(Boolean).join('; ')}</span></button></li>` : '')).join('');
  return $t`<div>${con ? `<ul class="lista">${li}</ul>` : $t('<p>Marcá la tensión de algún verso: es la variable con la que se comparan las otras dos.</p>')}</div><div><p>Breve y cortado aprietan; largo y continuo aflojan. Un verso que tensa y es breve se refuerza; uno que tensa y es largo hace contraste.</p><p class="tenue">Ninguno es mejor. El refuerzo hace más claro lo que se siente; el contraste lo vuelve más extraño. Verso cortado: tiene una pausa adentro. El de largo mediano no inclina para ningún lado.</p></div>`;
}

/** El poema fuera de la línea: palabras en círculo, en el orden del texto, y sus vínculos como cuerdas. */
function grafo() {
  const m = $('mesa'), en = new Set(M.vin.flatMap((v) => v.ws)), ws = M.versos.flatMap((f) => palabrasDe(f.l).filter((w) => plena(w, doc.lengua) || en.has(w.id)).map((w) => ({ w, f })));
  const T = Math.max(330, Math.min(m.clientWidth - 16, Math.max(m.clientHeight - 88, 370))), c = T / 2, R = c - 84, cam = ui.foco === 'explorar' && ui.ex.tab === 'caminos' ? elCamino() : null;
  const huecos = ws.map((x, i) => (i && ws[i - 1].f !== x.f ? 0.8 : 0)), total = ws.length + huecos.reduce((a, b) => a + b, 0) + 0.8;
  let q = 0; const pos = new Map(ws.map((x, i) => { q += huecos[i]; const a = (q++ / total) * Math.PI * 2 - Math.PI / 2; return [x.w.id, { a, x: c + R * Math.cos(a), y: c + R * Math.sin(a) }]; }));
  const buscando = ui.foco === 'explorar' && ui.ex.tab === 'caminos' && !cam, visto = (w) => !M.luz || M.luz.has(w), COL = { relaciones: 'var(--rela)', funcion: 'var(--historia)', foricidad: 'var(--fori)', siembra: 'var(--siem)', posible: 'var(--posi)', problema: 'var(--prob)', presenta: 'var(--pres)', respuesta: 'var(--resp)', resolucion: 'var(--reso)', vacio: 'var(--vaci)', revelacion: 'var(--reve)', repeticion: 'var(--repe)', rima: 'var(--sonido)', eco: 'var(--sonido)' };
  const cuerda = (a, b, col, k, o) => { const p = pos.get(a), z = pos.get(b); return p && z ? `<path d="M${p.x} ${p.y}Q${c} ${c} ${z.x} ${z.y}" fill="none" stroke="${col}" stroke-width="${k}" opacity="${o}"/>` : ''; };
  const col = (v) => (v.tipo === 'isos' ? doc.isos.find((s) => s.id === v.id).color : COL[v.tipo]);
  const vs = ui.foco === 'explorar' && ui.ex.tab === 'caminos' ? vinCamino() : M.vin;
  // con una palabra elegida, adelante van sus vínculos; los demás quedan de fondo
  const ella = !cam && !buscando && !M.luz && !nadaElegido() && en.has(ui.sel.w) ? ui.sel.w : null, cerca = new Set([ella]), pares = vs.flatMap((v) => v.ws.slice(1).map((b, i) => [v.ws[i], b, v])), suyo = ([a, b]) => a === ella || b === ella; if (ella) for (const q of pares) if (suyo(q)) { cerca.add(q[0]); cerca.add(q[1]); }
  const lineas = (ella ? [...pares].sort((a, b) => suyo(a) - suyo(b)) : pares).map((q) => { const [a, b, v] = q, k = v.tipo === 'relaciones' ? 2.5 : 1.6; return cuerda(a, b, col(v), ella && suyo(q) ? k + 0.8 : k, cam ? 0.13 : buscando ? 0.45 : ella ? (suyo(q) ? 1 : 0.16) : visto(a) && visto(b) ? 0.7 : 0.1); }).join('');
  const hay = (t, i) => vs.some((v) => v.tipo === t && (i == null || v.id === i)); // en la clave, solo lo que se ve
  const ruta = cam ? cam.slice(1).map((p, i) => cuerda(cam[i].w, p.w, 'var(--ink)', 4, 1)).join('') : '';
  const nombres = ws.map(({ w, f }) => { const p = pos.get(w.id), g = (p.a * 180) / Math.PI, izq = Math.cos(p.a) < -0.001, sel = ui.sel.w === w.id; return $t`<g class="gn ${en.has(w.id) ? '' : 'suelta'}" tabindex="0" role="button" aria-label="${esc(w.t)}, verso ${f.n}" data-l="${f.l.id}" data-w="${w.id}" opacity="${!visto(w.id) ? (buscando ? 0.6 : 0.22) : ella && !cerca.has(w.id) ? 0.6 : 1}"><circle cx="${p.x}" cy="${p.y}" r="${sel ? 7 : 5}"/><text class="poe" transform="translate(${c + (R + 12) * Math.cos(p.a)} ${c + (R + 12) * Math.sin(p.a)}) rotate(${izq ? g + 180 : g})" text-anchor="${izq ? 'end' : 'start'}" dy="5">${esc(w.t)}</text></g>`; }).join('');
  return $t`<div class="grafo" style="width:${m.clientWidth}px"><svg width="${T}" height="${T}" role="group" aria-label="Red de vínculos entre palabras">${lineas}${ruta}${nombres}</svg><p class="clave">${doc.isos.filter((s) => hay('isos', s.id)).map((s) => `<span style="--c:${s.color}">${esc(s.nombre)}</span>`).join('')}${[['relaciones', $t('relaciones')], ['foricidad', $t('anticipo y retoma')], ['siembra', $t('siembra y cosecha')], ['problema', $t('problema y solución')], ['posible', $t('posibilidad y resultado')], ['presenta', $t('presentación y transformación')], ['respuesta', $t('pregunta y respuesta')], ['resolucion', $t('discrepancia y conciliación')], ['vacio', $t('vacío y saturación')], ['revelacion', $t('ocultamiento y revelación')], ['repeticion', $t('repetición')], ['rima', $t('rima y ecos')]].filter(([k]) => hay(k) || (k === 'rima' && hay('eco'))).map(([k, n]) => `<span style="--c:${COL[k]}">${n}</span>`).join('')}</p></div>`;
}

/** La palabra elegida, marcada de arriba abajo: el mismo instante en todos los carriles. */
function columna() { if (ancla && !cajaDe(ancla)) ancla = null; const m = !M.luz && (ancla ? ancla.partes : !nadaElegido() && origenes()?.partes); if (m) return m.map((q) => { const [a, z] = cajaDe(q); return `<div class="columna ${ancla ? 'banda' : ''}" style="left:calc(var(--cab) + ${a}px);width:${z - a}px"></div>`; }).join(''); const b = !M.luz && (ancla || !nadaElegido()) && cajaDe(ancla || unidadDe(ui.sel.w)); return b ? `<div class="columna ${ancla ? 'banda' : ''}" style="left:calc(var(--cab) + ${b[0]}px);width:${b[1] - b[0]}px"></div>` : ''; }
/** Vela lo que la pregunta no ilumina, en todos los carriles a la vez. */
function velos() {
  if (!M.luz) return '';
  const on = [...M.caja].filter(([w]) => M.luz.has(w)).map(([, b]) => b).sort((a, b) => a[0] - b[0]), out = []; let x = 0;
  for (const [a, b] of on) { if (a - x > 1) out.push([x, a]); x = Math.max(x, b); }
  if (M.ancho - x > 1) out.push([x, M.ancho]);
  return out.map(([a, b]) => `<div class="velo" style="left:calc(var(--cab) + ${a}px);width:${b - a}px"></div>`).join('');
}

// ---------- figuras del margen ----------

const enFiguras = () => ui.foco === 'explorar' && ui.ex.tab === 'figuras';
const enFigura = (l) => enFiguras() && ui.fig.vs.includes(l);
/** Los versos elegidos que siguen en el poema, en el orden del poema. */
function indices(vs) { return M.versos.flatMap((f, i) => (vs.includes(f.l.id) ? [i] : [])); }
const estrofasI = () => { const out = []; M.c.versos.forEach((f, i) => { (out[f.estrofa] ||= []).push(i); }); return out.filter(Boolean); };
const versosDeEstrofa = (i) => (estrofasI().find((e) => e.includes(i)) || []).map((j) => M.versos[j].l.id);
const largoDe = (i) => M.c.versos[i].ancho, elMasLargo = () => Math.max(1, ...M.c.versos.map((f) => f.ancho)), tolFig = () => PAREJOS[ui.fig.tol][1];
const claveFig = (is) => pasosDe(is.map(largoDe), tolFig(), elMasLargo());
const NOMBRES_LARGOS = ['Bloque', 'Escalera que sube', 'Escalera que baja', 'Colina', 'Valle', 'Serrucho'];
const nombreDeK = (k) => FIGURAS[k]?.[0] || SOLOS[k]?.[0] || k;
const nombreFig = (vs, k) => { if (k) return nombreDeK(k); const is = indices(vs); return is.length === 1 ? SOLOS[M.c.versos[is[0]].ext][0] : nombrar(claveFig(is))?.n || ''; };
const juntoV = (is) => is.every((x, k) => !k || x === is[k - 1] + 1);
const yLista = (a) => (a.length < 2 ? a.join('') : LENGUA === 'es' && /^h?i(?![aeou])/i.test(a.at(-1)) ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : $t`${a.slice(0, -1).join(', ')} y ${a.at(-1)}`);
const dondeFig = (is) => (is.length > 2 && juntoV(is) ? $t`v${is[0] + 1} a v${is.at(-1) + 1}` : yLista(is.map((i) => $t`v${i + 1}`)));
/** Una figura de muestra, chica, a partir de sus pasos. */
const miniatura = (k, W = 58, alto = 9) => { const fs = muestraDe(k).map((v) => [1, 1 + v * (W - 2)]); return `<svg class="mini" width="${W}" height="${fs.length * alto + 2}" aria-hidden="true"><path d="${contorno(fs, alto, 1)}"/><path class="mg" d="${margen(fs, alto, 1)}"/></svg>`; };
/** Los versos elegidos, uno pegado al otro aunque en el poema estén lejos. Una raya cortada marca el salto. */
function juntosFig(is, W, alto, con) {
  const e = (W - 34) / elMasLargo(), fs = is.map((i) => { const q = M.c.versos[i], a = q.sang * 6.66 * e; return [30 + a, 30 + Math.max(a + 4, q.ancho * e)]; });
  const salto = is.map((i, k) => (k && i !== is[k - 1] + 1 ? `<path class="salta" d="M0 ${k * alto + 1}H${W}"/>` : '')).join('');
  const tx = is.map((i, k) => $t`<text x="0" y="${(k + 0.5) * alto + 5}">v${i + 1}</text>${con ? `<text class="poe" x="${fs[k][0] + 3}" y="${(k + 0.5) * alto + 6}" style="font-size:${(20 * e).toFixed(1)}px">${esc(texto(palabrasDe(M.versos[i].l)))}</text>` : ''}`).join('');
  return `<svg class="mini" width="${W}" height="${is.length * alto + 2}" aria-hidden="true"><path d="${contorno(fs, alto, 1)}"/>${salto}${tx}<path class="mg" d="${margen(fs, alto, 1)}"/></svg>`;
}
/** Cuánto se parecen dos figuras seguidas. */
const parentesco = (a, b) => (!a || !b || a.length !== b.length ? '' : a === b ? $t('igual que la anterior') : b === contraria(a) ? $t('la contraria de la anterior') : b === espejo(a) ? $t('la anterior, en espejo') : '');
function panelFiguras() {
  const is = indices(ui.fig.vs), n = is.length, k = claveFig(is), ref = elMasLargo(), ids = is.map((i) => M.versos[i].l.id), E = estrofasI();
  const ap = (t, js) => (js.length ? `<button data-a="figset" data-k="${js.join()}" aria-pressed="${js.join() === is.join()}">${t}</button>` : ''), ult = M.versos.length - 1;
  const fila = M.c.versos.map((f, i) => { const on = is.includes(i), otra = i && f.estrofa !== M.c.versos[i - 1].estrofa; return $t`<button class="${otra ? 'otra' : ''}" data-a="figv" data-i="${M.versos[i].l.id}" aria-pressed="${on}" aria-label="Verso ${i + 1}, ${$t(f.ext)}"><small>${i + 1}</small><i style="margin-left:${((f.sang * 6.66) / ref) * 100}%;width:${((f.ancho - f.sang * 6.66) / ref) * 100}%"></i></button>`; }).join('');
  const elegir1 = $t`<div><p class="tenue">Tocá los versos que querés mirar juntos: acá, en la página o en la fila de palabras.</p><div class="margenes">${fila}</div><div class="fila">${ap($t('Primero y último'), ult ? [0, ult] : [])}${E.length > 1 ? ap($t('Primeros de cada estrofa'), E.map((e) => e[0])) + ap($t('Últimos de cada estrofa'), E.map((e) => e.at(-1))) : ''}${ap($t('Todos'), M.versos.map((_, i) => i))}${n ? $t('<button data-a="figset">Ninguno</button>') : ''}</div></div>`;
  const guardada = doc.figs.find((q) => q.vs.join() === ids.join()), prop = guardada ? guardada.k : ui.fig.propia, medida = n === 1 ? SOLOS[M.c.versos[is[0]].ext] : n ? nombrar(k) : null, nom = n === 1 ? medida[0] : medida?.n, des = n === 1 ? medida[1] : medida?.d;
  const ops = n === 1 ? Object.keys(SOLOS) : n <= 4 ? deTantos(n) : NOMBRES_LARGOS;
  const W = Math.max(230, Math.min(420, $('panel').clientWidth - 40)), al = n > 8 ? 18 : 28;
  const partes = medida?.partes?.length ? $t`<p class="tenue">Está hecha de: ${medida.partes.map((p) => `${FIGURAS[p.k][0].toLowerCase()} (${dondeFig(is.slice(p.de, p.a + 1))})`).join('; ')}. El verso de la juntura pertenece a las dos.</p>` : '';
  const res = !n ? $t('<div><p>Elegí al menos dos versos y acá aparecen uno junto al otro, con el nombre de la figura que dibujan.</p></div>') : $t`<div><p class="grande"><b>${prop ? nombreDeK(prop) : nom}</b> <span>${dondeFig(is)}</span></p>${juntosFig(is, W, al, true)}
    <p>${prop && nombreDeK(prop) !== nom ? $t`Vos la leés como ${nombreDeK(prop).toLowerCase()}; por los largos, es ${nom.toLowerCase()}: ${des}.` : `${des[0].toUpperCase()}${des.slice(1)}.`}${n > 2 && vuelta(is.map(largoDe), tolFig(), ref) ? ` ${mayus(vuelta(is.map(largoDe), tolFig(), ref))}.` : ''}${n > 1 && !juntoV(is) ? $t(' Son versos a distancia: en el poema no se tocan.') : ''}</p>${partes}
    <div class="fila"><label>Forma <select id="figPropia"><option value="">${nom} (medida)</option>${ops.filter((q) => nombreDeK(q) !== nom).map((q) => `<option value="${q}" ${q === prop ? 'selected' : ''}>${nombreDeK(q)}</option>`).join('')}</select></label>${guardada ? $t`<button data-a="sinfig" data-i="${guardada.id}">Quitar figura</button>` : $t('<button class="fuerte" data-a="guardafig">Guardar figura</button>')}</div>
    <div class="fila"><label>Son parejos si miden <select id="figTol">${Object.entries(PAREJOS).map(([q, [t]]) => `<option value="${q}" ${q === ui.fig.tol ? 'selected' : ''}>${{ fino: $t('casi lo mismo'), medio: $t('parecido'), grueso: $t('más o menos lo mismo') }[q]}</option>`).join('')}</select></label></div></div>`;
  const menor = Math.min(...M.c.versos.map((f) => f.ancho)), corta = (js) => { const al = Math.max(5, Math.min(12, 72 / js.length)), fs = js.map((j) => [1, ref - menor < 1 ? 84 : 40 + ((largoDe(j) - menor) / (ref - menor)) * 70]); return `<svg class="mini" width="116" height="${js.length * al + 2}" aria-hidden="true"><path d="${contorno(fs, al, 1)}"/><path class="mg" d="${margen(fs, al, 1)}"/></svg>`; }; // recorta lo que todos tienen en común, para que se vea la diferencia
  const tarjeta = (js, nombre, pie, attrs, on) => `<button class="tarjeta" ${attrs} aria-pressed="${on}">${corta(js)}<b>${nombre}</b><small>${pie}</small></button>`;
  const gu = doc.figs.map((q) => [q, indices(q.vs)]).filter((q) => q[1].length), claves = E.map(claveFig);
  const guardadas = gu.length ? $t`<section class="ancho"><h3>Guardadas</h3><div class="tarjetas">${gu.map(([q, js]) => tarjeta(js, nombreFig(q.vs, q.k), dondeFig(js), `data-a="verfig" data-i="${q.id}"`, guardada === q)).join('')}</div></section>` : '';
  const porE = E.length > 1 ? $t`<section class="ancho"><h3>Estrofa por estrofa</h3><div class="tarjetas">${E.map((js, i) => tarjeta(js, nombreFig(js.map((j) => M.versos[j].l.id)), `${dondeFig(js)}${parentesco(claves[i - 1], claves[i]) ? `, ${parentesco(claves[i - 1], claves[i])}` : ''}`, `data-a="figset" data-k="${js.join()}"`, js.join() === is.join())).join('')}</div></section>` : '';
  const N = ui.fig.n, todos = M.c.versos.map((f) => f.ancho), esta = ui.fig.k?.length === N - 1 ? ui.fig.k : null, en = esta ? lugares(todos, esta, tolFig()) : [];
  const menu = $t`<section class="ancho"><h3>Menú de figuras</h3><div class="fila">${[2, 3, 4].map((q) => $t`<button data-a="fign" data-n="${q}" aria-pressed="${q === N}">${q} versos</button>`).join('')}<span class="tenue">Tocá una y te digo dónde aparece. El número cuenta cuántas veces está en este poema.</span></div>
    ${esta ? `<p><b>${FIGURAS[esta][0]}</b>: ${FIGURAS[esta][1]}. ${en.length ? $t('Aparece en') : $t('No aparece en versos seguidos: ¿te serviría probarla?')} ${en.map((js) => `<button data-a="figset" data-k="${js.join()}" aria-pressed="${js.join() === is.join()}">${dondeFig(js)}</button>`).join(' ')} <span class="tenue">${/^=+$/.test(esta) ? '' : $t`La contraria es ${FIGURAS[contraria(esta)][0].toLowerCase()}${espejo(esta) === esta ? $t('; en espejo queda igual') : $t`; en espejo, ${FIGURAS[espejo(esta)][0].toLowerCase()}`}.`}</span></p>` : ''}
    <div class="tarjetas menu">${deTantos(N).map((q) => { const c = lugares(todos, q, tolFig()).length; return `<button class="tarjeta ${c ? '' : 'sin'}" data-a="figk" data-k="${q}" aria-pressed="${q === esta}">${miniatura(q)}<b>${FIGURAS[q][0]}</b><small>${c || $t('ninguna')}</small></button>`; }).join('')}</div></section>`;
  return `${elegir1}${res}${guardadas}${porE}${menu}`;
}

// ---------- ventanita: qué es lo que toqué ----------

let ancla = null, anclaP = 'relaciones', rehace = null; // las palabras desde las que sale la flecha que se está por trazar, su carril, y la punta que se vuelve a elegir: { i, x }
const esFlecha = (f) => !!f.i && conFlechas.includes(f.p);
let ficha = null, reciente = ''; // {p, w, l, i, s, k, t, x, y}: carril, palabra, verso, lo que se tocó y dónde
const claveF = (f) => [f.p, f.w, f.l, f.i, f.s, f.k, f.u].join();
const conMenu = () => !enFiguras() && !(ui.foco === 'explorar' && ui.ex.tab === 'caminos'), explicando = () => ui.explica && conMenu();
const versoCon = (w) => vivos().find((l) => palabrasDe(l).some((q) => q.id === w));
/** Tocar otra vez lo mismo la cierra. */
// Cada capa de la gramática tiene su medida: la clase va por palabra; la función, por sintagma; la modalidad, por oración. Al entrar en una se pone la
// suya y al salir vuelve la que estaba. Si después se elige otra a mano, queda la elegida.
let ultimaP = '', previa = null;
function medirComo(p, w) {
  if (p === ultimaP || ui.tramo || !(DE_ENTRADA[p] || conMedida(p) || p === 'palabra')) return; const era = DE_ENTRADA[ultimaP]; ultimaP = p;
  const va = DE_ENTRADA[p]; if (va && !era) previa = ui.medida; const m = va || (era && ui.medida === era ? previa : null); if (m && m !== ui.medida) aEscala(m, w || ui.sel.w);
}
function abrirFicha(f, e) {
  suelta = ''; if (f.w && !f.nivel) medirComo(f.p, f.w); if (f.w) f.l = versoCon(f.w)?.id;
  if (claveF(f) === reciente) { reciente = ''; return dibujar(); }
  if (f.p !== ficha?.p) famAbierta = ''; if (f.p === 'operaciones' && famOpe) famAbierta = `ope/${famOpe}`; if (esFlecha(f)) ui.rel = f.i;
  const U = f.u && deExtremos(f.u); if (PROPIA[f.p] && ui.tramo?.join() !== U?.join?.()) ui.tramo = null; if (U && versosDe(U, M.c.versos)?.length !== 1) elegirU(U); else if (f.w) { elegir(f.l, f.w); } else if (f.l) elegir(f.l, palabrasDe(lineaDe(f.l)).some((q) => q.id === ui.sel.w) ? ui.sel.w : undefined);
  let { clientX: x, clientY: y } = e; if (!x && !y) { const r = (e.target || document.activeElement).getBoundingClientRect(); x = r.left + r.width / 2; y = r.bottom; }
  if (!ui.grafo && ['palabra', 'verso'].includes(f.p)) y = document.querySelector('.pista.fija').getBoundingClientRect().bottom - 16; // debajo de las palabras, sin taparlas
  const q = e.target?.closest?.('button, .rel')?.getBoundingClientRect(), W = window.innerWidth; ficha = { ...f, x, y, gesto: gestoNuevo(f, e), ...(q && q.right > 0 && q.left < W ? { r: { left: Math.max(0, q.left), right: Math.min(W, q.right), medio: q.height / 2 } } : {}) }; dibujar(); if (teclado) $('ficha').querySelector('button')?.focus();
}
// ---------- cada gesto, cuando hace falta ----------
// La primera vez que se entra a un carril, una línea dice qué se puede hacer ahí con el dedo. Se muestra en dos carriles como mucho, y no vuelve más
// cuando el gesto ya salió.
const GESTOS = {
  valor: [$t('Mantené apretada la marca y subí o bajá: cambia cuánto vale, sin abrir nada.'), $t('Arrastrá la marca hacia arriba o hacia abajo: cambia cuánto vale, sin abrir nada.'), 'M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4'],
  flecha: [$t('Mantené apretado y llevá el dedo hasta otra parte: quedan unidas por una flecha.'), $t('Arrastrá hasta otra parte: quedan unidas por una flecha.'), 'M4 16C8 7 15 7 20 13M20 7v6h-6'],
  suma: [$t('Mantené apretada una palabra de arriba y seguí con las de al lado: las elige juntas.'), $t('Arrastrá sobre las palabras de arriba: las elige juntas.'), 'M4 8h6v8H4zM14 8h6v8h-6zM10 12h4'],
};
let conMouse = false; window.addEventListener('pointerdown', (e) => { conMouse = e.pointerType === 'mouse'; }, true);
const gestoDe = (f) => (f.p === 'palabra' ? 'suma' : f.p === 'destino' || esFlecha(f) || f.p === 'verso' ? '' : conFlechas.includes(f.p) ? 'flecha' : (conEscala(f.p) && !GRAMATICA[f.p] && !['isos', 'personajes', 'nucleo'].includes(f.p)) || f.p === 'energia' ? 'valor' : '');
/** Anota que se mostró en este carril; devuelve cuál decir, o nada. */
function gestoNuevo(f, e) { const g = gestoDe(f); if (g === 'valor' && f.p !== 'energia' && !(e.target?.closest && marcada(e))) return ''; /* sin marca no hay qué subir */ const ya = ((ui.gestos ||= {})[g] ||= []); if (!g || ya === true || ya.length > 1 || ya.includes(f.p)) return ''; ya.push(f.p); return g; }
const aprendido = (g) => { (ui.gestos ||= {})[g] = true; };
const decirGesto = (g) => (GESTOS[g] ? `<p class="gesto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GESTOS[g][2]}"/></svg>${GESTOS[g][conMouse ? 1 : 0]}</p>` : '');
/** Lo que sigue o precede en el poema a lo que muestra la ventanita, en el mismo carril y en la misma escala; así se marca de corrido, sin cerrarla. */
function vecina(f, s) {
  if (!f || f.i || f.s != null || f.k != null || f.t || ['destino', 'pausas'].includes(f.p)) return null;
  const al = (l, i) => (i < 0 ? null : l[i + s] || null), nada = { p: f.p };
  if (PROPIA[f.p]) { const P = partesDe(), q = al(P, P.findIndex((x) => (f.u ? x.u === f.u : x.l === f.l && !x.u))); return q && { ...nada, l: q.l, ...(q.u ? { u: q.u } : {}) }; }
  if (['estructura', 'operaciones'].includes(f.p) && f.u) { const m = medidaDe(deExtremos(f.u), M.c.versos, doc.lengua, ui.medida); if (!m) return null; const P = partir(M.c.versos, m, doc.lengua), q = al(P, P.findIndex((x) => extremos(x) === f.u)); return q && { ...nada, l: versoCon(q[0]).id, u: extremos(q) }; }
  if (f.w) { const c = campoDe(f.p), P = (f.p === 'palabra' || (c && porUnidad(c))) && ui.medida !== 'palabra' ? M.uni.map((ws) => conPeso(ws, M.c.versos, doc.lengua)[0]) : [...M.caja.keys()].filter((w) => w === f.w || plena({ t: palabraDe(w) }, doc.lengua) || (c && doc[c][w] != null)), w = al(P, P.indexOf(f.w)); return w ? { ...nada, w } : null; }
  const q = al(M.versos, M.versos.findIndex((x) => x.l.id === f.l)); return q && { ...nada, l: q.l.id };
}
function pasar(s) {
  const q = vecina(ficha, s); if (!q) return; const d = $('ficha'), { x, y } = ficha, fija = { left: d.style.left, top: d.style.top };
  abrirFicha(q, { clientX: x, clientY: y }); ficha.y = y; ficha.fija = fija; dibujarFicha(); if (ui.grafo) return;
  // la ventanita queda quieta bajo el dedo; el poema se corre para mostrar la parte nueva al lado
  const m = $('mesa'), b = cajaDe(ficha.u ? deExtremos(ficha.u) : ficha.w ? unidadDe(ficha.w) : palabrasDe(lineaDe(ficha.l)).map((w) => w.id)), cab = m.querySelector('.cab').offsetWidth; if (!b) return;
  const ve = m.clientWidth - cab, medio = Math.min((b[0] + b[1]) / 2, b[0] + ve / 2); if (b[0] < m.scrollLeft + 8 || Math.min(b[1], b[0] + ve - 20) > m.scrollLeft + ve - 8) m.scrollTo({ left: medio - ve / 2, behavior: QUIETO.matches ? 'auto' : 'smooth' });
}
function cerrarFicha() { ficha = null; $('ficha').hidden = true; $('ficha').innerHTML = ''; }
const silaba = (q) => q.s.partes.map((p) => p.t).join('').trim();
const palabrasEntre = (de, a) => [...new Set(M.sil.slice(de, a + 1).flatMap((q) => q.s.partes.map((p) => p.w)))].map(palabraDe).join(' ');
const mayus = (t) => t[0].toUpperCase() + t.slice(1);
const veces = (n) => `${n} ${n === 1 ? $t('vez') : $t('veces')}`;
const FINAL = { agudo: $t('Termina en palabra aguda: al contar se suma una sílaba.'), 'esdrújulo': $t('Termina en palabra esdrújula: al contar se resta una sílaba.'), llano: $t('Termina en palabra llana: se cuentan las sílabas tal como están.') };
const FINAL_EN = { agudo: $t('Termina en sílaba con acento (final masculino).'), llano: $t('Termina en una sílaba sin acento después del último acento (final femenino).'), 'esdrújulo': $t('Termina en dos sílabas sin acento después del último acento.') };
const PAUSA = [$t('ninguna'), $t('breve'), $t('media'), $t('larga')];
/** Pie que predomina, solo en poemas en inglés. */
const elPie = () => (doc.lengua === 'en' ? $t(pie(M.versos.map((f) => f.v))) : '');
const PIES = { [$t('yámbico')]: $t('una sílaba sin acento y una con acento, como un latido'), [$t('trocaico')]: $t('una sílaba con acento y una sin acento'), [$t('anapéstico')]: $t('dos sílabas sin acento y una con acento, como un galope'), [$t('dactílico')]: $t('una sílaba con acento y dos sin acento, como un vals') };
/** Lo que dice el signo tocado, en una o dos oraciones. */
function explica(f) {
  const { p } = f, i = Math.max(0, M.versos.findIndex((q) => q.l.id === f.l)), F = M.versos[i], q = f.s == null ? null : M.sil[f.s], n = $t`El verso ${i + 1}`, u = conMedida(p) && (PROPIA[p] ? unidadP() : f.w && escalaU(unidadDe(f.w)) !== 'palabra' && unidadDe(f.w)), W = u && f.w && !PROPIA[p] ? esc(mayus(decirU(u))) : f.w ? $t`«${esc(palabraDe(f.w))}»` : '';
  if (f.t) return `${esc(f.t)}.`;
  if (f.i && (p === 'foricidad' || p === 'estructura' || PAREJAS[clasePar(p)])) {
    const r = relViva(f.i), P = PAREJAS[r.c]; if (P?.v) return `${esc(mayus(diceRel(r)))}. ${r.como === 'suspenso' ? $t('Puede pasar, y el poema no lo decide.') : $t`Primero, ${P.a}; después, ${P.b}.`}`; const a = esc(decirU(r.As)), b = esc(decirU(r.Bs)), X = FUNCION[r.tipo], Y = X && FUNCION[X.par]; if (p === 'foricidad') return haciaAdelante(r) ? $t`${mayus(a)} <b>anticipa</b> ${b}: ${VALOR.foricidad.ad}.` : $t`${mayus(a)} <b>retoma</b> ${b}: ${VALOR.foricidad.at}.`;
    const queda = [[r.As, X], [r.Bs, Y]].flatMap(([ws, F]) => { const z = FUNCION[funsDe(ws).find((q) => q.fam === F?.fam)?.f]; return F && z && z !== F ? [`${esc(decirU(ws))} ${z.n.toLowerCase()}`] : []; });
    return X ? $t`${mayus(a)} <b>${X.n.toLowerCase()}</b>: ${X.d}. ${mayus(b)} <b>${Y.n.toLowerCase()}</b>: ${Y.d}.${queda.length ? $t` <span class="tenue">Los bloques no cambian: ${yLista(queda)}.</span>` : ''}` : $t`De ${a} a ${b}: ¿qué hace una parte con la otra?`;
  }
  switch (p) {
    case 'metrica': if (f.k === 'fin' || !q) return $t`${n} mide ${F.v.medida} sílabas, con acento en ${F.v.acentos.length > 1 ? $t('las sílabas') : $t('la sílaba')} ${yLista(F.v.acentos.map(String)) || '–'}. ${(doc.lengua === 'en' ? FINAL_EN : FINAL)[final(F.v)] || ''}`; return $t`«${esc(silaba(q))}», sílaba ${F.v.sil.indexOf(q.s) + 1} de ${F.v.sil.length}. ${q.s.fuerte ? $t('Lleva acento: por eso la barra es alta.') : $t('No lleva acento: por eso la barra es baja.')}`;
    case 'sonido': {
      if (f.k === 'fin') return $t`${n} termina con el sonido «${termina(F.v)}», rima ${M.rimas[i].letra}.`;
      if (ui.sonido === 'vocales') return q ? $t`Vocal «${q.s.v}» de «${esc(silaba(q))}», ${q.s.fuerte ? $t('con acento: es una de las que más se oyen') : $t('sin acento: suena de fondo')}.` : SIGNOS.sonido;
      const e = M.ecos[f.k]; return e ? $t`El sonido «${esc(e.f === 'll' ? 'y' : e.f)}» se oye ${veces(e.en.length)}: ${esc(yLista([...new Set(e.en.map((g) => palabraDe(M.sil[g].s.partes[0].w)))]))}.` : SIGNOS.sonido;
    }
    case 'rima': { const r = M.rimas[i], son = termina(F.v); if (r.grupo == null) return $t`${n} queda suelto: ninguno cercano termina con el mismo sonido, «${son}».`; const con = M.rimas.flatMap((x, j) => (x.grupo === r.grupo && j !== i ? [$t`v${j + 1}`] : [])); return $t`${n} rima con ${yLista(con)}. Es rima ${$t(r.clase)}: ${r.clase === 'consonante' ? $t('coinciden vocales y consonantes') : doc.lengua === 'en' ? $t('coincide la vocal y las consonantes son parecidas') : $t('coinciden solo las vocales')}, «${son}».`; }
    case 'cadencia': { if (f.k === 'fin') return $t`${n} termina ${{ agudo: $t('agudo: el acento cae en la última sílaba y el corte es seco'), llano: $t('llano: después del acento queda una sílaba suave'), 'esdrújulo': $t('esdrújulo: después del acento quedan dos sílabas y la voz se apaga de a poco') }[final(F.v)] || ''}.`; const t = M.tono.find((x) => f.s >= x.de && f.s <= x.a); return t ? $t`«${esc(palabrasEntre(t.de, t.a))}»: la voz ${t.tono === 'sube' ? $t('sube al final y deja algo pendiente') : $t('baja al final, como quien termina de decir')}.` : SIGNOS.cadencia; }
    case 'sintaxis': { if (f.k === 'fin' && M.frases.sigue.includes(i)) return $t`La flecha: ${n.toLowerCase()} termina y la frase sigue en el ${i + 2}. Ahí puede haber un encabalgamiento.`; const t = M.frases.frases.find((x) => (f.s ?? M.sil.indexOf(M.sil.find((z) => z.f === F))) >= x.de && (f.s ?? 0) <= x.a); return t ? $t`Una frase de ${t.a - t.de + 1} sílabas: «${esc(palabrasEntre(t.de, t.a))}». ${t.pausa ? $t`Termina en una pausa ${$t(t.pausa)}.` : $t('Termina sin pausa marcada.')}` : SIGNOS.sintaxis; }
    case 'pausas': { const t = pausas(M.c.versos).find((x) => x.w === f.w); return !t ? SIGNOS.pausas : t.f ? $t`Después de ${W} hay una pausa ${PAUSA[t.f]}${t.signo ? $t`, por el signo «${esc(t.signo)}»` : ''}.${t.blanco ? $t(' Además viene el blanco entre estrofas.') : ''}` : $t`Después de ${W} el verso termina sin ningún signo: se corta la línea, no la frase.`; }
    case 'extension': { const x = [i - 1, i, i + 1].filter((j) => M.versos[j]), nn = x.length > 1 ? nombreFig(x.map((j) => M.versos[j].l.id)) : ''; return $t`${n} es ${$t(M.c.versos[i].ext)}: ocupa el ${Math.round((largoDe(i) / elMasLargo()) * 100)} % del más largo.${nn ? $t` Con ${x.length > 2 ? $t('sus dos vecinos') : $t('su vecino')} dibuja: ${nn.toLowerCase()}.` : ''}`; }
    case 'posicion': { const t = M.pos.get(f.w); return t?.por.length ? $t`${W} se destaca porque ${yLista(t.por)}.` : $t`${W} no ocupa ningún lugar destacado.`; }
    case 'cuanto': return diceCuanto(densidades(M.c), i);
    case 'transiciones': { const t = F.l.tra; return t ? $t`Del verso ${i + 1} al ${i + 2} se pasa de «${esc(t.de)}» a «${esc(t.a)}».` : SIGNOS.transiciones; }
    case 'historia': { const h = F.l.hist, paso = M.hist.pasos[i], ri = RITMOS.find((x) => x[0] === h?.r)?.[1].toLowerCase(); return h?.m == null ? $t`${n} está fuera de la historia: no cuenta nada que ocurra.` : $t`${n} es el momento ${h.m} de la historia. ${{ abre: $t('Es donde empieza el relato.'), sigue: $t('Es el mismo momento que el verso anterior.'), avanza: $t('La historia avanza.'), salta: $t('La historia da un salto.'), retrocede: $t('La historia vuelve atrás.') }[paso] || ''}${ri ? $t` Velocidad: ${ri}.` : ''}`; }
    case 'hilo': { const cs = doc.isos.filter((s) => M.c.doc.iso[f.w]?.includes(s.id)).map((s) => $t`«${esc(s.nombre)}»`); return cs.length ? $t`En ${W}, la lectura va por ${cs.length > 1 ? $t('los campos') : $t('el campo')} ${yLista(cs)}.` : $t`${W} no pertenece a ningún campo de sentido: la línea pasa de largo.`; }
    case 'nexos': { const k = nexo(palabraDe(f.w), doc.lengua); return k ? $t`${W} es ${NEXOS[k][0].toLowerCase()}: ${NEXOS[k][1]}.` : SIGNOS.nexos; }
    case 'repeticion': { const g = repeticiones(M.c.versos)[f.k]; return g ? $t`${esc(g.nombre)}: aparece ${veces(g.ws.length)}. ${{ variación: $t('Vuelve cambiada.') }[g.clase] || $t('Vuelve igual.')}` : SIGNOS.repeticion; }
    case 'energia': { const a = doc.busco[f.w], b = doc.oigo[f.w]; return a == null && b == null ? $t`${W}: todavía sin intensidad.` : `${W}: ${[a != null && $t`buscás intensidad ${sobre(a / 10)}`, b != null && $t`oís intensidad ${sobre(b / 10)}`].filter(Boolean).join('; ')}.${a != null && b != null ? ` ${Math.abs(a - b) < 10 ? $t('Coinciden.') : a > b ? $t('Al texto le falta fuerza ahí.') : $t('El texto tiene ahí más fuerza de la que buscabas.')}` : ''}`; }
    case 'relevancia': { const x = doc.imp[llave(f.w, 'imp')]; return x == null ? $t`${W}: todavía sin marcar.` : $t`${W} importa: ${sobre(x)}.`; }
    case 'isos': { const s = doc.isos.find((x) => x.id === f.i); return s ? $t`${W} pertenece al campo «${esc(s.nombre)}», junto con ${esc(yLista(Object.keys(doc.iso).filter((w) => w !== f.w && M.caja.has(w) && doc.iso[w].includes(s.id)).map(palabraDe))) || $t('ninguna otra todavía')}.` : SIGNOS.isos; }
    case 'relaciones': { const r = M.rel.find((x) => x.id === f.i); if (!r) return SIGNOS.relaciones; const t = TIPOS[r.tipo]; const rs = f.tanda ? M.rel.filter((q) => f.tanda.includes(q.id)) : [r], dicen = (k) => esc(yLista([...new Set(rs.map((q) => decirU(q[k])))])); return r.tipo === 'vinculo' ? $t`De ${dicen('As')} a ${dicen('Bs')}. ¿Qué las une?` : `${esc(mayus(diceRel(r)))}. ${t.dir ? $t`La primera es ${t.a}; la segunda, ${t.b}.` : `${mayus(t.d)}.`}`; }
    case 'operaciones': { const ws = f.u ? deExtremos(f.u) : palabrasDe(F.l).map((w) => w.id), xs = opesDe(ws).map((q) => OPERACION[q.k]), z = esc(mayus(decirU(ws))), x = xs.at(-1); return x ? $t`${z}: ${yLista(xs.map((q) => `<b>${q.n.toLowerCase()}</b>`))}. ${x.n}: ${x.d}. Por ejemplo: <em>${x.luego}</em>` : $t`${z}: ¿qué se hizo acá con lo que ya había?`; }
    case 'estructura': { const ws = f.u ? deExtremos(f.u) : palabrasDe(F.l).map((w) => w.id), x = FUNCION[funDe(ws).f], z = esc(mayus(decirU(ws))), dos = yLista(funsDe(ws).map((q) => `<b>${FUNCION[q.f].n.toLowerCase()}</b>`)); return x ? $t`${z}: ${dos}.${funsDe(ws).length > 1 ? ` ${x.n} ${x.d}` : ` ${mayus(x.d)}`}. Por ejemplo: <em>${x.ej}</em>${x.par ? $t` Su par es ${FUNCION[x.par].n.toLowerCase()}.` : ''}` : $t`${z}: ¿qué hace en el poema?`; }
    case 'implicito': { const x = doc.inf.find((z) => z.id === f.i); return x ? `${IMPLICITO[x.tipo].n}: ${IMPLICITO[x.tipo].d}. ${x.t ? $t`Acá, «${esc(x.t)}».` : ''} ${IMPLICITO[x.tipo].prueba}` : SIGNOS.implicito; }
    case 'personajes': { const ss = quePers(llave(f.w, 'per')); return ss.length ? $t`${W} nombra a ${yLista(ss.map((s) => $t`«${esc(s.nombre)}»`))}.` : $t`${W}: elegí a quién nombra, o sumá un personaje nuevo.`; }
    case 'actantes': { const m = doc.micro.find((x) => x.id === f.i) || microElegido(); if (!m) return SIGNOS.actantes; const ks = rolesDe(m, llave(f.w, 'rol')); return ks.length ? $t`En «${esc(m.nombre)}», ${W} es <b>${yLista(ks.map(papel))}</b>.` : $t`En «${esc(m.nombre)}», ${W} todavía no cumple ninguna función.`; }
    case 'perfil': { const v = POR_PALABRA.valencia.v.find((x) => x[0] === doc.val[f.w])?.[1].toLowerCase(), z = doc.oigo[f.w] ?? doc.busco[f.w]; return `${W}: ${[v ? $t`ánimo ${v.replace(/a$/, 'o')}` : $t('sin ánimo marcado'), z != null && $t`intensidad ${sobre(z / 10)}`, doc.imp[f.w] != null && $t`relevancia ${sobre(doc.imp[f.w])}`].filter(Boolean).join(', ')}.`; }
    default:
  }
  if (p === 'inercia' && doc.ine[llave(f.w, 'ine')]) return `${W}: ${explicaIne(llave(f.w, 'ine'))}`;
  if (p === 'emocion' && doc.emo[llave(f.w, 'emo')]) return `${W}: ${explicaEmo(llave(f.w, 'emo'))}`;
  if (POR_PALABRA[p]) { const { campo, v } = POR_PALABRA[p], q0 = llave(f.w, campo), x = doc[campo][q0], g = gradoPropio(campo, q0); return x == null ? (u ? $t`${W}: todavía sin marcar en esta escala.` : GRAMATICA[p] ? $t`${W}: todavía sin marcar.` : $t`${W} todavía no está marcada. Elegí cómo la oís:`) : `${W}: <b>${v.find((z) => z[0] === x)[1].toLowerCase()}${g == null || x === '0' ? '' : `, ${sobre(g)}`}</b>. ${VALOR[p]?.[x] ? `${mayus(VALOR[p][x])}.` : ''}`; }
  const o = PROPIA[p] && parte(), crudo = o && (p === 'lector' ? o.lec?.e : o[PROPIA[p]]), dicho = decirFirma(p, PROPIA[p] ? crudo : firmas(M.c, [p])[i][p]);
  return `${u ? esc(mayus(decirU(u))) : n}: <b>${esc(dicho)}</b>.${crudo && VALOR[p]?.[crudo] ? ` ${mayus(VALOR[p][crudo])}.` : ''}`;
}
/** Lo que se sabe de una palabra, carril por carril. Cada renglón lleva a su explicación. */
const leyendaRel = (w) => $t`<div class="fila"><span class="tenue">Trazar una flecha desde acá:</span>${[['relaciones', $t('de sentido')], ['estructura', $t('de función')], ['foricidad', $t('de lo que anticipa o retoma')], ['siembra', $t('de la siembra a la cosecha')], ['problema', $t('del problema a la solución')], ['posible', $t('de lo posible al resultado')], ['presenta', $t('de lo presentado a lo transformado')], ['respuesta', $t('de pregunta a respuesta')], ['resolucion', $t('de discrepancia a conciliación')], ['vacio', $t('del antes al después')], ['revelacion', $t('de lo oculto a lo revelado')]].map(([p, n]) => `<button data-a="desde" data-c="${p}" data-w="${w}">${n}</button>`).join('')}</div>`;
const renglon = (p, t, i, u, m) => `<li><button data-a="otraficha" data-p="${p}" ${m ? `data-m="${m}"` : ''} ${i ? `data-i="${i}"` : ''} ${u ? `data-u="${u}"` : ''}><b>${NOMBRES[p]}</b><span>${t}</span></button></li>`;
/** De qué se quiere la ficha: de la palabra o de una parte más larga. Con un punto, las que ya tienen algo marcado. */
function deQue(ws, m, dentro) {
  const con = new Set(ui.orden.filter(conEscala).flatMap((p) => marcasDe(p).filter((q) => q.ws.some((w) => ws.includes(w))).map((q) => q.m)));
  return alcance(MEDIDAS.map(([x, , , t]) => `<button data-a="enescala" data-k="${x}" aria-pressed="${x === m}" class="${con.has(x) ? 'con' : ''}">${t}</button>`), $t('Ficha de'), dentro);
}
/**
 * La ficha de una parte: sintagma, cláusula, oración, verso, estrofa, poema o las palabras seguidas que se eligieron. Primero, lo que se dice de ella
 * como unidad, y al lado lo que dicen sus palabras y sus partes en la misma capa: el entero puede no coincidir con lo que lleva adentro.
 */
function fichaParte(ws, m) {
  const S = new Set(ws), u = extremos(ws), i = m === 'verso' ? M.versos.findIndex((f) => palabrasDe(f.l).some((w) => w.id === ws[0])) : -1, corta = (xs, n = 4) => `${xs.slice(0, n).join('; ')}${xs.length > n ? $t`, y ${xs.length - n} más` : ''}`, dicen = (p, qs) => corta(qs.map((q) => `${esc(decirU(q.ws))}: ${esc(diceMarca(p, q))}`));
  const suyo = [], adentro = [], faltan = [], sil = M.versos.flatMap((f) => f.v.sil).filter((s) => s.partes.some((x) => S.has(x.w))).length;
  for (const p of ui.orden.filter(conEscala)) {
    const k = PROPIA[p] && m === 'verso' ? versoCon(ws[0])?.id : planoEn(ws, m), ms = marcasDe(p).filter((q) => diceMarca(p, q)), es = ms.find((q) => q.k === k), g = es && campoDe(p) && p !== 'relevancia' && p !== 'isos' ? gradoPropio(campoDe(p), k) : null;
    const menores = ms.filter((q) => q !== es && q.ws.length < ws.length && q.ws.every((w) => S.has(w))), mayores = ms.filter((q) => q !== es && q.ws.length > ws.length && ws.every((w) => q.ws.includes(w)));
    const otras = `${menores.length ? `<small><i>${$t('Adentro')}</i> ${dicen(p, menores)}</small>` : ''}${mayores.length ? `<small><i>${$t('En lo que la abarca')}</i> ${dicen(p, mayores)}</small>` : ''}`;
    if (es) suyo.push(renglon(p, `${esc(diceMarca(p, es))}${g == null ? '' : `, ${enEscala(g)}`}${otras}`, null, u, m)); else if (otras) adentro.push(renglon(p, otras, null, u, m)); else faltan.push(p);
  }
  const fs = funsDe(ws).map((z) => FUNCION[z.f].n.toLowerCase()); if (fs.length) suyo.push(renglon('estructura', fs.join(', '), null, u)); const os = opesDe(ws).map((q) => OPERACION[q.k].n.toLowerCase()); if (os.length) suyo.push(renglon('operaciones', os.join(', '), null, u));
  const rs = [...M.rel, ...M.laz].filter((r) => [r.As, r.Bs].some((q) => q.length && q.every((w) => S.has(w)))), ns = [...(i >= 0 ? notasDe({ l: M.versos[i].l.id }) : []), ...ws.flatMap((w) => notasDe({ w }))];
  return `${deQue(ws, m)}<p class="tenue">${ws.length === 1 ? $t('Una palabra') : $t`${ws.length} palabras`}, ${sil === 1 ? $t('una sílaba') : $t`${sil} sílabas`}.</p>${ns.map(unaNota).join('')}${i >= 0 ? datosVerso(i) : ''}${suyo.length ? `<ul class="sabe">${suyo.join('')}</ul>` : `<p class="tenue">${$t('Como unidad, todavía no tiene nada marcado.')}</p>`}${adentro.length ? `<p class="tenue">${$t('Marcado en sus palabras o en otra escala, pero no en ella como unidad:')}</p><ul class="sabe">${adentro.join('')}</ul>` : ''}${rs.length ? `<ul class="sabe">${rs.slice(0, 6).map((r) => renglon(carrilDe(r), esc(diceRel(r)), r.id)).join('')}</ul>${rs.length > 6 ? `<p class="tenue">${$t`Y ${rs.length - 6} flechas más.`}</p>` : ''}` : ''}${leyendaRel(ui.sel.w)}${faltan.length ? $t`<p class="tenue">Sin marcar todavía. Tocá para elegir:</p><div class="chips">${faltan.map((p) => `<button data-a="otraficha" data-p="${p}" data-m="${m}" data-u="${u}">${NOMBRES[p]}</button>`).join('')}</div>` : ''}`;
}
/** La parte de la que habla la ficha general: null si es una sola palabra. */
const parteFicha = (f) => { if (f?.p === 'verso') return { ws: palabrasDe(lineaDe(f.l)).map((w) => w.id), m: 'verso' }; if (f?.p !== 'palabra') return null; const ws = unidadDe(f.w), m = escalaU(ws); return m === 'palabra' ? null : { ws, m }; };
function fichaPalabra(f) {
  const U = parteFicha(f); if (U) return fichaParte(U.ws, U.m);
  const w = f.w, ir = renglon, pos = M.pos.get(w), k = nexo(palabraDe(w), doc.lengua), vis = ui.orden.filter((p) => POR_PALABRA[p]), li = [];
  if (pos?.por.length) li.push(ir('posicion', yLista(pos.por))); if (k) li.push(ir('nexos', NEXOS[k][0].toLowerCase()));
  for (const s of doc.isos) if (doc.iso[w]?.includes(s.id)) li.push(ir('isos', esc(s.nombre), s.id, null, 'palabra'));
  for (const s of quePers(w)) li.push(ir('personajes', esc(s.nombre), null, null, 'palabra')); for (const m of doc.micro) if (rolesDe(m, w).length) li.push(ir('actantes', `${yLista(rolesDe(m, w).map(papel))} (${esc(m.nombre)})`, null, null, 'palabra'));
  for (const p of vis) { const { campo, v } = POR_PALABRA[p], x = doc[campo][w], g = gradoPropio(campo, w); if (x != null) li.push(ir(p, p === 'emocion' ? dichaEmo(w) : p === 'inercia' ? dichaIne(w) : `${v.find((z) => z[0] === x)[1].toLowerCase()}${g == null || x === '0' ? '' : `, ${enEscala(g)}`}`, null, null, 'palabra')); }
  if (doc.imp[w] != null) li.push(ir('relevancia', enEscala(doc.imp[w]), null, null, 'palabra'));
  for (const p of ui.orden.filter(conEscala)) for (const q of marcasDe(p)) if (q.m !== 'palabra' && q.ws.includes(w)) li.push(ir(p, `${esc(diceMarca(p, q))} (${esc(decirU(q.ws))})`, null, PROPIA[p] || q.m === 'tramo' ? extremos(q.ws) : null, q.m));
  if (doc.busco[w] != null || doc.oigo[w] != null) li.push(ir('energia', [doc.busco[w] != null && $t`busco ${enEscala(doc.busco[w] / 10)}`, doc.oigo[w] != null && $t`oigo ${enEscala(doc.oigo[w] / 10)}`].filter(Boolean).join(', ')));
  for (const q of doc.opes) { const ws = abrirUnidad(q.u, M.c.versos, idsV()); if (ws.includes(w) && OPERACION[q.k]) li.push(ir('operaciones', `${OPERACION[q.k].n.toLowerCase()} (${esc(decirU(ws))})`, null, extremos(ws))); }
  for (const q of doc.funs) { const ws = abrirUnidad(q.u, M.c.versos, idsV()); if (ws.includes(w)) li.push(ir('estructura', `${FUNCION[q.f].n.toLowerCase()} (${esc(decirU(ws))})`, null, extremos(ws))); }
  for (const r of M.rel) if (r.As.includes(w) || r.Bs.includes(w)) li.push(ir('relaciones', esc(diceRel(r)), r.id));
  for (const r of M.laz) if (r.As.includes(w) || r.Bs.includes(w)) li.push(ir(carrilDe(r), esc(diceRel(r)), r.id));
  const faltan = vis.filter((p) => doc[POR_PALABRA[p].campo][w] == null);
  return `${deQue([w], 'palabra')}${notasDe({ w }).map(unaNota).join('')}<ul class="sabe">${li.join('')}</ul>${leyendaRel(w)}${faltan.length ? $t`<p class="tenue">Sin marcar todavía. Tocá para elegir:</p><div class="chips">${faltan.map((p) => `<button data-a="otraficha" data-p="${p}">${NOMBRES[p]}</button>`).join('')}</div>` : ''}`;
}
/**
 * El poema entero, para elegir adónde llega la flecha. Un toque suma una parte de la medida elegida; deslizar suma exactamente las palabras por
 * donde se pasa, también de un verso a otro. Cada parte elegida será una flecha: de un mismo lugar salen tantas ramas como partes.
 */
function fichaDestino(f) {
  const toca = (r) => (ancla.some((w) => r.As.includes(w)) ? r.Bs : ancla.some((w) => r.Bs.includes(w)) ? r.As : []), con = new Set([...M.rel, ...M.laz].filter((r) => carrilDe(r) === anclaP).flatMap(toca)), S = (f.sel ||= []), va = new Set(S.flatMap((q) => q.ws));
  const n = S.length, pide = rehace?.x === 'a' ? $t('¿Desde dónde sale?') : $t('¿Hasta dónde llega?'), qs = [MEDIDAS[0], VARIAS, ...MEDIDAS.slice(1)], q0 = qs.find(([k]) => k === f.m); let i = 0;
  return $t`<p class="dice"><b>${pide}</b> Tocá una parte, o deslizá por las palabras justas. Podés elegir varias.</p>${alcance(qs.map(([k, , , t]) => `<button data-a="medidaf" data-k="${k}" aria-pressed="${k === f.m}">${t}</button>`), $t('Cada toque abarca'))}<p class="quees"><b>${q0[3]}</b>: ${q0[4]}.</p><div class="enpoema">${doc.lineas.map((l) => (l.corte ? '<div class="blanco"></div>' : `<p><button class="nv" data-a="hastav" data-l="${l.id}" aria-label="${$t`Verso ${++i}`}">${i}</button><span>${palabrasDe(l).map((w) => `<button data-a="hasta" data-w="${w.id}" class="${ancla.includes(w.id) ? 'de' : con.has(w.id) ? 'con' : ''} ${va.has(w.id) ? 'va' : ''}">${esc((w.pre || '') + w.t + (w.post || ''))}</button>`).join(' ')}</span></p>`)).join('')}</div>
    <div class="piedest"><p>${n ? S.map((q) => esc(decirU(q.ws))).join('; ') : $t('Para recorrer el poema, deslizá desde los números o el blanco.')}</p><div class="fila"><button data-a="unirsel" class="fuerte" ${n ? '' : 'disabled'}>${n > 1 ? $t`Unir con ${n} partes` : $t('Unir')}</button>${n ? `<button data-a="nadasel">${$t('Borrar lo elegido')}</button>` : rehace ? '' : $t('<button data-a="enlafila">Elegirla en la fila</button>')}</div></div>`;
}
/** Palabras elegidas de a una, seguidas o salteadas: todas juntas son una sola parte. */
const VARIAS = ['palabras', '', '', $t('Varias'), $t('las palabras que vos elijas, seguidas o salteadas; juntas son una sola parte')];
function sumarSuelta(ws) {
  const S = ficha.sel ||= [], era = S.find((q) => q.sueltas)?.ws || [], van = ws.length === 1 && era.includes(ws[0]) ? era.filter((w) => w !== ws[0]) : [...M.caja.keys()].filter((w) => era.includes(w) || ws.includes(w));
  ficha.sel = [...S.filter((q) => !q.sueltas && !q.ws.some((w) => van.includes(w))), ...(van.length ? [{ ws: van, w: van[0], sueltas: true }] : [])];
}
/** Suma una parte a las elegidas. Lo que ya estaba adentro queda absorbido; tocar una elegida la saca. */
function sumarParte(ws, w, m, toque) {
  const S = ficha.sel, esta = toque && S.filter((q) => q.ws.includes(w)); if (esta?.length) { ficha.sel = S.filter((q) => !esta.includes(q)); return; }
  if (saleDe(ancla, ws)) return avisar($t('De ahí sale la flecha: elegí otra parte.'));
  ficha.sel = [...S.filter((q) => !q.ws.some((x) => ws.includes(x))), { ws, w, m }];
}
const alcance = (bs, rot, otra = '') => `<div class="alcance"><p><span>${rot}</span>${otra}</p><div>${bs.join('')}</div></div>`;
/** Las partes enteras que van de una palabra a otra, con la medida elegida. */
const desdeHasta = (a, b, m) => { const us = partir(M.c.versos, m, doc.lengua), u = [a, b].map((w) => us.find((g) => g.includes(w))), i = us.indexOf(u[0]), j = us.indexOf(u[1]); return us.slice(Math.min(i, j), Math.max(i, j) + 1).flat(); };
/** La llegada empieza abarcando lo mismo que la salida. */
const medidaInicial = (ws) => medidaDe(ws, M.c.versos, doc.lengua, ui.tramo ? null : ui.medida) || 'palabra';
/** Fija el origen de una flecha y muestra el poema para elegir el destino. re: la punta que se vuelve a elegir. */
function anclar(ws, e, p = 'relaciones', re = null) {
  ancla = ws; anclaP = p; rehace = re; if (!ui.orden.includes(p)) { const era = ui.panel; ACC.sumar({ p }); ui.panel = era; } reciente = '';
  abrirFicha({ p: 'destino', m: medidaInicial(ws) }, e);
}
/** Cierra la flecha en ws. w: la palabra justa donde cayó; m: con qué medida se eligió. */
const unirCon = (ws, e, w, m) => ws && unirVarias([{ ws, w, m }], e);
/** Una flecha por parte elegida. Si se rehace una punta, la primera parte la reemplaza y las demás son ramas con el mismo nombre; con suma, todas son ramas. */
function unirVarias(sel, e) {
  const de = ancla, p = anclaP, re = rehace; if (!de) return; ancla = rehace = null; cerrarFicha(); const van = sel.filter((q) => !saleDe(de, q.ws)); if (!van.length) return dibujar(); varias = null;
  const x = re?.x || 'b', otra = x === 'a' ? 'b' : 'a', era = re && relDe(re.i), ids = [];
  cambiar(() => origenesDe(de).forEach((de) => van.forEach(({ ws, w }, k) => {
    if (re && !re.suma && !k) { cambiarPunta(era, x, ws, ws.length > 1 ? null : w); ids.push(era.id); return; }
    const r = { id: id(), ...(era ? { ...(era.c ? { c: era.c } : {}), ...(era.tipo ? { tipo: era.tipo } : {}), ...(era.g != null ? { g: era.g } : {}) } : p === 'relaciones' ? { tipo: 'vinculo' } : { c: clasePar(p) }) };
    ponerPunta(r, otra, de); ponerPunta(r, x, ws, ws.length > 1 ? null : w); (r.c ? doc.lazos : doc.rel).push(r); ids.push(r.id); if (r.c === 'fun' && r.tipo) funcionar(r);
    const A = x === 'b' ? de : ws, B = x === 'b' ? ws : de; if (r.c === 'fori' && A.length === 1 && doc.fori[r.a] == null) { doc.fori[r.a] = haciaAdelante({ As: A, Bs: B }) ? 'ad' : 'at'; r.puso = 'a'; }
  })));
  ui.rel = ids[0]; abrirFicha({ p, i: ids[0], donde: { [x]: van[0].w }, med: { [x]: van[0].m }, ...(ids.length > 1 ? { tanda: ids } : {}) }, e);
}
/** Las flechas a las que vale lo que se elige en la ventanita: la abierta o, recién trazadas juntas, todas sus ramas. */
const tanda = () => (ficha?.tanda || [ui.rel]).filter((i) => relDe(i));
/** Las otras ramas: flechas del mismo carril que salen de la misma parte, o que llegan a la misma. */
function ramas(r) {
  const v = [...M.rel, ...M.laz].filter((q) => carrilDe(q) === carrilDe(r) && q.id !== r.id), fila = (xs, t, k) => (xs.length ? `<div class="fila ramasf"><span class="rot">${t}</span>${xs.map((q) => `<button data-a="flecha" data-i="${q.id}">${esc(decirU(q[k]))}</button>`).join('')}</div>` : '');
  return (tanda().length > 1 ? $t`<p class="otras">Son ${tanda().length} ramas: lo que elijas vale para todas. <button data-a="soloesta">Solo para esta</button></p>` : '') + fila(v.filter((q) => extremos(q.As) === extremos(r.As)), $t('También va a'), 'Bs') + fila(v.filter((q) => extremos(q.Bs) === extremos(r.Bs)), $t('También llega desde'), 'As');
}
/** Una punta pasa a otra parte; si la flecha es de función, las funciones que puso van con ella. */
function cambiarPunta(r, x, ws, w) { if (r.c === 'fun') soltarFun(r); ponerPunta(r, x, ws, w); if (r.c === 'fun') funcionar(r); }
function datosVerso(i) {
  const f = M.versos[i], uno = (p) => explica({ p, l: f.l.id, k: 'fin' });
  return `<p>${uno('metrica')}</p><p>${uno('rima')}</p><p>${uno('extension')}</p>${M.frases.sigue.includes(i) ? `<p>${uno('sintaxis')}</p>` : ''}`;
}
const opciones = (a, xs, act) => `<div class="chips elige">${xs.map(([k, n]) => `<button data-a="${a}" data-k="${k}" aria-pressed="${act === k}">${n}</button>`).join('')}</div>`;
function dibujarFicha() {
  const d = $('ficha'), f = ficha; if (!f || (f.p === 'destino' && !ancla) || (f.w && !M.caja.has(f.w)) || (esFlecha(f) && !relViva(f.i)) || (f.u && !deExtremos(f.u).length)) return f ? cerrarFicha() : undefined;
  const i = M.versos.findIndex((q) => q.l.id === f.l), p = f.p, ancha = f.w && conMedida(p) && !PROPIA[p] && escalaU(unidadDe(f.w)) !== 'palabra', quien = PROPIA[p] ? esc(mayus(decirU(unidadP()))) : f.u ? '' : ancha ? esc(mayus(decirU(unidadDe(f.w)))) : f.w ? $t`«${esc(palabraDe(f.w))}», verso ${i + 1}` : i >= 0 ? $t`Verso ${i + 1}` : '', y0 = d.scrollTop, misma = d.dataset.clave === claveF(f);
  let c;
  if (p === 'destino') c = fichaDestino(f); else if (p === 'palabra') c = fichaPalabra(f); else if (p === 'verso') { const U = parteFicha(f); c = fichaParte(U.ws, U.m); }
  else {
    const { campo, v } = POR_PALABRA[p] || {}, x = campo && doc[campo][llave(f.w, campo)], o = PROPIA[p] && parte();
    const elige = esFlecha(f) ? mandosFlecha(relViva(f.i)) : GRAMATICA[p] && f.w ? menuGram(p, f.w) : p === 'emocion' ? menuEmo(f.w) : p === 'personajes' && f.w ? menuPers() + datosPers(persElegido()) : p === 'actantes' && f.w ? menuAct() : campo && f.w ? valores(p, v, x, { a: 'fijar', w: f.w }) + controlDe(campo, { listo: !!ESCALONES[campo] || (x != null && x !== '0') }) : p === 'operaciones' ? fichaOpe(unidadOpe()) : p === 'estructura' ? ((ws) => arbolFun(ws) + gradoFun(ws) + $t`<div class="fila"><button data-a="desde" data-c="estructura" data-u="${extremos(ws)}">Trazar una flecha desde acá</button></div>`)(unidadFun()) : p === 'tension' ? valores(p, TENSION, o.ten, { a: 'deverso' }) + control('l.ten', { listo: !!o.ten && o.ten !== 'igual' }) : p === 'intencion' ? opciones('mot', INTENCIONES, o.mot) : p === 'lector' ? opciones('lec', LECTOR, o.lec?.e) + control('l.lec', { listo: !!o.lec?.e }) + $t`<textarea data-lect rows="2" maxlength="160" aria-label="Lo que piensa el lector" placeholder="Lo que pensaría un lector posible: ¿quién habla?">${esc(o.lec?.t || '')}</textarea>` : p === 'actos' ? opciones('acto', ACTOS, o.acto) : p === 'enunciacion' ? opciones('voz', VOCES, o.voz) : p === 'fases' ? opciones('fase', FASES, o.fas) : p === 'relevancia' && f.w ? control('imp') : p === 'isos' && f.i ? $t`<div class="fila"><button data-a="sincampo" data-w="${f.w}" data-i="${f.i}">Quitar de este campo</button></div>` : '';
    c = `<p class="dice">${explica(f)}</p>${p === 'tension' ? dicenAbiertas(f.l) : ''}${esFlecha(f) || p === 'emocion' ? '' : escalas(p)}${elige}${p === 'emocion' ? escalas(p) : ''}`; if (ui.explica) c += $t`<p class="lee"><b>Cómo se lee.</b> ${SIGNOS[p]}</p><p class="lee">${laPreguntaDe(p)}</p>${TEORIA[p] ? $t`<p class="tenue">En teoría se llama <b>${TEORIA[p][0]}</b>: ${TEORIA[p][1]}.</p>` : ''}`;
  }
  const G = parteFicha(f), propia = PROPIA[p] && unidadP(), volver = p === 'palabra' || p === 'verso' || p === 'destino' || !(f.w || propia) ? '' : propia ? `<button data-a="otraficha" data-p="palabra" data-m="${escalaP(unidadDe(ui.sel.w))}" data-u="${extremos(propia)}">${$t('Todo sobre esta parte')}</button>` : `<button data-a="otraficha" data-p="palabra">${escalaU(unidadDe(f.w)) === 'palabra' || !conMedida(p) ? $t('Todo sobre la palabra') : $t('Todo sobre esta parte')}</button>`, abrir = NOMBRES[p] ? $t`<button data-a="vercarril" data-p="${p}">Abrir el carril</button>` : '', nota = p === 'palabra' || p === 'verso' ? $t`<button data-a="anotarla" data-k="${G ? 'verso' : 'palabra'}">Dejar una nota</button>${leyendo() || (ui.panel && !ui.foco) ? '' : $t('<button data-a="alverso">Cambiar el verso</button>')}` : '', fig = p === 'extension' ? $t('<button data-a="figuras">Figuras del margen</button>') : '';
  d.innerHTML = $t`<header><div><b>${p === 'destino' ? $t`Desde ${esc(decirPartes(ancla))}` : `${NOMBRES[p] || (G ? esc(mayus(G.m === 'poema' ? $t('todo el poema') : decirU(G.ws))) : quien)}${ui.marca?.k && ui.marca.p === p ? `: ${ui.marca.k === 'busco' ? $t('lo que busco') : $t('lo que oigo')}` : ''}`}</b>${NOMBRES[p] && quien ? `<small>${quien}</small>` : G && !['verso', 'estrofa', 'poema'].includes(G.m) ? `<small>${G.m === 'tramo' ? $t('Palabras elegidas') : MEDIDAS.find((q) => q[0] === G.m)[3]}</small>` : ''}</div>${vecina(f, -1) || vecina(f, 1) ? [[-1, 'M15 5l-7 7 7 7', $t('Anterior')], [1, 'M9 5l7 7-7 7', $t('Siguiente')]].map(([s, t, n]) => `<button data-a="pasar" data-k="${s}" aria-label="${n}" title="${n}" ${vecina(f, s) ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="${t}"/></svg></button>`).join('') : ''}<button data-a="sinficha" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>${decirGesto(f.gesto)}${c}<div class="fila pie">${enCadena(f)}${volver}${abrir}${fig}${nota}</div>`;
  d.dataset.clave = claveF(f); d.hidden = false; d.classList.toggle('poemita', p === 'destino'); d.classList.toggle('llevando', !!trazada?.poema); d.scrollTop = misma ? y0 : 0;
  ubicarFicha(d, f, misma);
  if (p === 'destino' && !misma) { const q = d.querySelector('.de'); if (q) d.scrollTop = q.offsetTop - d.clientHeight / 2; }
}
/**
 * La ventanita nunca tapa el poema de arriba ni lo que se tocó: va debajo si entra; si no, arriba, al costado o donde haya más lugar. El lado se elige una
 * vez, y así no salta cuando cambia lo que dice. En el teléfono va siempre abajo, y la mesa sube lo que se tocó si iba a quedar detrás.
 */
function ubicarFicha(d, f, misma) {
  const W = window.innerWidth, H = window.innerHeight, an = d.offsetWidth, fila = !ui.grafo && document.querySelector('.pista.fija')?.getBoundingClientRect(), piso = fila ? Math.min(fila.bottom + 6, H * 0.45) : 8, trae = () => { const m = $('mesa'), era = m.scrollTop; m.scrollTop += Math.round(f.y - (piso + 8 + Math.min(34, f.r?.medio || 20))); f.y -= m.scrollTop - era; }, pone = (x, y, alto) => { d.style.left = `${Math.max(8, Math.min(W - an - 8, x))}px`; d.style.top = `${y}px`; d.style.maxHeight = `${alto}px`; };
  if (f.fija) { Object.assign(d.style, f.fija); d.style.maxHeight = `${H - parseFloat(f.fija.top) - 8}px`; return; }
  const chico = W <= 760 && fila, h = Math.min(d.scrollHeight + 2, 620, H - piso - 8 - (chico ? 76 : 0));
  if (chico) {
    pone(8, H - 8 - h, h); if (misma || ['palabra', 'verso', 'destino'].includes(f.p)) return;
    if (f.y > H - h - 34 || f.y < piso + 20) trae(); return;
  }
  let abajo = H - 8 - f.y - 18, arriba = f.y - 18 - piso; const r = f.r || { left: f.x, right: f.x }, der = W - 8 - r.right - 14 >= an, izq = r.left - 14 - an >= 8;
  if (!f.lado && fila && !ui.panel && Math.max(abajo, arriba) < h && !der && !izq) { trae(); abajo = H - 8 - f.y - 18; arriba = f.y - 18 - piso; } // muy ancho para ponerse al costado: sube, y queda lugar debajo
  f.lado ||= abajo >= h ? 'abajo' : arriba >= h ? 'arriba' : der ? 'der' : izq ? 'izq' : abajo >= arriba ? 'abajo' : 'arriba';
  if (f.lado === 'abajo') pone(f.x - an / 2, Math.min(f.y + 18, H - 190), Math.max(180, Math.min(620, abajo)));
  else if (f.lado === 'arriba') { const alto = Math.max(180, Math.min(h, arriba)); pone(f.x - an / 2, Math.max(8, f.y - 18 - alto), alto); }
  else { f.sube = Math.min(f.sube ?? Infinity, Math.max(piso, Math.min(f.y - h / 2, H - 8 - h))); pone(f.lado === 'der' ? r.right + 14 : r.left - 14 - an, f.sube, H - 8 - f.sube); }
}
window.addEventListener('pointerdown', (e) => { reciente = ''; if (ficha && !e.target.closest('#ficha')) { reciente = claveF(ficha); cerrarFicha(); } }, true);

// ---------- página ----------

/** El poema como se va a ver: de arriba hacia abajo, con sus blancos y su margen. ancho: lugar disponible. */
/** La cruz de todas las ventanas: siempre arriba a la derecha. */
const cruz = (a) => `<button data-a="${a}" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
function hoja(ancho, max) {
  const mx = Math.max(1, ...M.c.versos.map((f) => f.ancho)), px = Math.max(12, Math.min(max, Math.floor((20 * ancho) / mx)));
  let i = -1;
  const cuerpo = doc.lineas.map((l) => { if (l.corte) return '<div class="blanco"></div>'; const f = M.versos[++i]; return $t`<button class="ln ${elegido().l === l.id ? 'sel' : ''} ${enFigura(l.id) ? 'enfig' : ''}" data-l="${l.id}" data-w="${palabrasDe(l)[0]?.id}" aria-label="Verso ${f.n}: ${esc(texto(palabrasDe(l)))}"><small>${f.n % 5 ? '' : f.n}</small><span style="margin-left:${((l.sang || 0) * px) / 3}px">${esc(texto(palabrasDe(l)))}</span></button>`; }).join('');
  const b = (a, t, on) => `<button data-a="${a}" ${on == null ? '' : `aria-pressed="${on}"`}>${t}</button>`;
  return `<div class="mandos">${ui.grafo === 'pagina' ? '' : b('ampliar', $t('Ampliar'))}${b('silueta', $t('Silueta'), !!ui.silueta)}${ui.grafo === 'pagina' ? '' : cruz('verpagina')}</div>${ui.silueta ? `<div class="mandos">${[['verso', $t('Por verso')], ['estrofa', $t('Por estrofa')], ['todo', $t('Todo')]].map(([k, t]) => `<button data-a="silueta" data-k="${k}" aria-pressed="${ui.silueta === k}">${t}</button>`).join('')}</div>` : ''}<div class="hoja ${ui.silueta ? 'silueta' : ''}" style="font-size:${px}px"><h2>${esc(doc.titulo || '')}</h2>${cuerpo}${doc.autor ? `<p class="autor">${esc(doc.autor)}</p>` : ''}</div>`;
}
/** Dibuja sobre la página el contorno: una línea, sin tapar el texto. Se mide lo que ya está escrito en pantalla. */
function contornear(h) {
  if (!h?.classList.contains('silueta')) return;
  const z = h.getBoundingClientRect(), g = []; let abierto = false, aire = 5;
  for (const e of h.querySelectorAll('.ln, .blanco')) {
    const r = e.getBoundingClientRect(), y = r.top - z.top, blanco = e.matches('.blanco');
    if (blanco && ui.silueta !== 'todo') { abierto = false; continue; }
    const s = blanco ? null : e.querySelector('span').getBoundingClientRect(), f = { y, h: r.height, a: s ? s.left - z.left - aire : null, b: s ? s.right - z.left + aire : null };
    if (abierto && ui.silueta !== 'verso') g.at(-1).push(f); else g.push([f]); abierto = true;
  }
  const c = g.map((fs) => {
    const izq = Math.min(...fs.filter((f) => f.a != null).map((f) => f.a)), filas = fs.map((f) => (f.a == null ? [izq, izq + 12] : [f.a, f.b])), m = ui.silueta === 'verso' ? 2 : 0;
    const der = filas.map(([, b], i) => `${i ? 'L' : 'M'}${b} ${fs[i].y + m}V${fs[i].y + fs[i].h - m}`).join(''), vuelve = filas.map((q, i) => i).reverse().map((i) => `L${filas[i][0]} ${fs[i].y + fs[i].h - m}V${fs[i].y + m}`).join('');
    return `<path d="${der}${vuelve}Z"/>`;
  }).join('');
  h.insertAdjacentHTML('beforeend', `<svg class="contorno" width="${h.scrollWidth}" height="${h.scrollHeight}" aria-hidden="true">${c}</svg>`);
}
const angosta = () => matchMedia('(max-width: 760px)').matches;
const conHoja = () => ui.pagina && !angosta() && ui.grafo !== 'pagina';
function dibujarHoja() {
  const si = conHoja(), a = $('pagina'); document.body.classList.toggle('conpagina', si); a.hidden = !si; contornear(document.querySelector('.sola .hoja'));
  const h = si ? hoja(268, 21) : '', igual = ui.silueta ? NaN : h.replaceAll('class="ln sel ', 'class="ln  '); // si solo cambió el verso elegido, la página no se rehace
  if (igual === dibujarHoja.era) { a.querySelectorAll('.ln').forEach((e) => e.classList.toggle('sel', e.dataset.l === elegido().l)); if (si) enVista(); return; }
  const y = a.scrollTop; a.innerHTML = h; dibujarHoja.era = igual; contornear(a.querySelector('.hoja')); a.scrollTop = y; if (si) enVista();
}
/** Marca en la página los versos que la partitura tiene a la vista. */
function enVista() {
  if (!conHoja()) return;
  const m = $('mesa'), cab = m.querySelector('.cab')?.offsetWidth || 0, a = m.scrollLeft, b = a + m.clientWidth - cab, ls = document.querySelectorAll('#pagina .ln');
  M.versos.forEach((f, i) => { const x1 = f.x + f.v.sil.length * ui.U; ls[i]?.classList.toggle('ve', !ui.grafo && Math.min(b, x1) - Math.max(a, f.x) > Math.min(80, (x1 - f.x) / 2)); });
}

// ---------- dibujar ----------

/** La altura del panel, en partes de la pantalla. Sin elegir, la que pida lo que hay adentro. */
function altoPanel(v, suelto) {
  const p = $('panel'); p.classList.toggle('justo', !!v); if (!v) return 0; const m = $('mesa'), h = innerHeight - m.getBoundingClientRect().top, fija = m.querySelector('.fija')?.offsetHeight ?? 0; let pide = Math.min(v * innerHeight, h - (fija || 90)), n = 0;
  // el borde del panel cae siempre donde termina un carril: se ven enteros, nunca uno por la mitad
  if (fija && !ui.grafo) { const y0 = m.scrollTop, fs = filasMesa(), finales = [fija, ...fs.map((f) => f.y1 - y0).filter((y) => y > fija + 8)], b = finales.reduce((q, y) => (Math.abs(y - (h - pide)) < Math.abs(q - (h - pide)) ? y : q)); if (!suelto) pide = h - b; n = fs.filter((f) => f.valor && f.y1 - y0 <= b + 1 && f.y1 - y0 > fija + 8).length; }
  p.style.setProperty('--alto', `${pide}px`); return n;
}
/** Los renglones de la mesa, de arriba hacia abajo. valor: es un carril, no un título ni una lista para sumar. */
const filasMesa = () => [...document.querySelectorAll('#pistas > .pista:not(.fija):not(.mas)')].map((f) => ({ y0: f.offsetTop, y1: f.offsetTop + f.offsetHeight, valor: !f.matches('.zona, .capa, .ausente') }));
/** Al terminar de recorrer, con el panel a medida, el primer renglón queda justo debajo del poema y el último, justo encima del panel. */
let asienta = 0, asentado = 0;
function asentar() {
  if (!ui.panel || !ui.altoP || ui.grafo || pan || lleva?.va || valor?.anda || dedos.size || filo) return; const m = $('mesa'), fija = m.querySelector('.fija')?.offsetHeight || 0, y = m.scrollTop; if (Math.abs(y - asentado) < 2) return;
  const f = filasMesa().map((q) => q.y0 - fija).reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a), 0); if (Math.abs(f - y) < 44) m.scrollTop = f; asentado = m.scrollTop; altoPanel(ui.altoP);
}
$('mesa').addEventListener('scroll', () => { alEntrar(); clearTimeout(asienta); asienta = setTimeout(() => { asentar(); anotarLugar(); }, 180); }, { passive: true });
/** Al volver a abrir, el poema aparece donde se lo dejó. */
const LUGAR = 'partitura-lugar-1';
function anotarLugar() { if (ui.grafo) return; const m = $('mesa'); try { localStorage.setItem(LUGAR, JSON.stringify({ pid: doc.pid, x: Math.round(m.scrollLeft / ui.U), y: Math.round(m.scrollTop) })); } catch { /* sin almacenamiento */ } }
function volverAlLugar(q) { if (q && q.pid === doc.pid && !ui.grafo) $('mesa').scrollTo(q.x * ui.U || 0, q.y || 0); }
 window.addEventListener('resize', () => altoPanel(ui.altoP));
const remendar = crearRemiendo($('pistas'));
function dibujarPistas() {
  acomodar(); medir();
  $('titulo').textContent = doc.titulo || $t('Sin título'); decirAvance();
  document.body.classList.toggle('sinpanel', !ui.panel); $('verpanel').setAttribute('aria-pressed', ui.panel);
  for (const [b, v] of [['vergrafo', 'grafo'], ['verperfil', 'perfil'], ['vercomparar', 'comparar']]) $(b).setAttribute('aria-pressed', ui.grafo === v); $('explorar').setAttribute('aria-pressed', ui.foco === 'explorar'); $('glosas').setAttribute('aria-pressed', ui.explica);
  fuera = new Set(pendientes = noSeVen()); clearTimeout(alRato);
  try { enSuLugar(() => remendar(ui.grafo ? [ui.grafo === 'pagina' ? `<div class="sola">${hoja(Math.min(720, $('mesa').clientWidth - 90), 26)}</div>` : ui.grafo === 'perfil' ? perfilEntero() : ui.grafo === 'comparar' ? vistaComparar() : ui.grafo === 'invisible' ? textoInvisible() : grafo()] : [voz(), ...renglonesDe(carriles()), velos(), columna(), $t('<div class="pista mas"><div class="cab"><button data-a="pistas">Elegir carriles</button><button data-a="gestos">Gestos</button></div></div><div id="cursor"></div>')].filter(Boolean))); } finally { fuera = null; }
  if (pendientes.length) alRato = setTimeout(seguirDibujando, 50);
  $('mCerrar').hidden = !ui.grafo; $('mesa').classList.toggle('vista', !!ui.grafo);
  altoPanel(ui.altoP); dibujarHoja(); $('verpagina').setAttribute('aria-pressed', ui.grafo === 'pagina' || conHoja()); $('modo').value = doc.modo; $('ahojas').hidden = !leyendo(); $('ahojas').textContent = leyendo() ? nombreHoja() : ''; $('barra').classList.toggle('ajeno', leyendo());
  $('deshacer').disabled = !atras.length; $('rehacer').disabled = !adelante.length; ponerEntero();
}
// ---------- el poema entero: una franja angosta con todos los carriles a la vista; tocarla lleva a ese verso ----------
const ent = { clave: '', carriles: [], t: 0, filas: [], al: 0 };
/** Lo que no tiene marcas propias en un lugar: no entra en la franja. */
const SIN_ENTERO = new Set(['perfil', 'hilo', 'fluidez', 'cruces']);
const anchoVer = () => $('mesa').clientWidth - ($('mesa').querySelector('.cab')?.offsetWidth || 0), versosX = () => M.versos.map((f) => ({ x0: f.x, x1: f.x + Math.max(1, f.v.sil.length) * ui.U }));
/** Las marcas de un carril, cada una en su lugar del poema: { x0, x1, v: cuánto vale, c: color }. */
function marcasEntero(p) {
  const D = datosInforme(p), de = new Map(D.filas.map((f, i) => [f.k, { c: f.c, i }])), n = D.filas.length, V = versosX(), caja = (ws) => { const c = cajaDe(ws); return c && { x0: c[0] + 1, x1: c[1] - 1 }; };
  if (D.serie) { const hi = Math.max(...D.serie.ys, 1); return V.map((f, i) => ({ ...f, v: D.serie.ys[i] / hi, c: D.filas.at(-1).c })); }
  const out = D.marcas.filter((m) => !m.leve && m.ws?.length).map((m) => { const q = de.get(m.f), b = caja(m.ws); return b && { ...b, v: D.orden && n > 1 ? (q?.i + 1) / n : 0.8, c: q?.c }; });
  for (const r of D.flechas) { const a = caja(r.A), b = caja(r.B), c = de.get(r.f)?.c; if (!a || !b) continue; out.push({ ...a, v: 0.8, c }, { ...b, v: 0.8, c }, { x0: Math.min(a.x1, b.x1), x1: Math.max(a.x0, b.x0), v: 0.2, c }); }
  return out.filter(Boolean);
}
/** Se muestra si el poema no entra en la mesa. Las marcas se reúnen enseguida después de dibujar, de a pocas, para no demorar el toque. */
function ponerEntero() {
  const e = $('entero'), si = !ui.grafo && M.versos.length > 1 && M.ancho > anchoVer() + 30; clearTimeout(ent.t);
  if (e.hidden === si) { e.hidden = !si; altoPanel(ui.altoP); } if (!si) return; marcoEntero();
  ent.t = setTimeout(() => {
    const ps = plana().filter((p) => !SIN_ENTERO.has(p) && !callada(p)), k = `${ps.join()}|${ui.U}|${ui.escala}|${JSON.stringify(doc)}`; if (k === ent.clave) return pintarEntero();
    const van = [...ps], out = [], paso = () => { const t = performance.now(); while (van.length && performance.now() - t < 9) { const p = van.shift(); let marcas = []; try { marcas = marcasEntero(p); } catch { /* ese renglón queda vacío */ } out.push({ k: p, n: NOMBRES[p], capa: nombreCapa(capaDe(p)[0]), tono: VARIOS[GRUPOS.findIndex((g) => g[0] === capaDe(p)[0]) % VARIOS.length], marcas }); } if (van.length) { ent.t = setTimeout(paso, 12); return; } ent.carriles = out; ent.clave = k; pintarEntero(); }; paso();
  }, 90);
}
function pintarEntero() {
  const e = $('entero'), lz = e.querySelector('.lienzo'), cv = e.querySelector('canvas'), grande = !!ui.entero, V = versosX(), faja = 8, chico = innerWidth <= 760 ? 24 : 34, con = grande ? ent.carriles : ent.carriles.filter((c) => c.marcas.length);
  const R = grande ? { filas: con.map((c) => ({ ...c, juntos: [c] })), alto: 17 } : reparto(con, chico, { solos: ['tension', 'energia', 'relieve'] }), al = grande ? faja + 4 + R.filas.length * R.alto + 4 : faja + chico + 4; ent.filas = R.filas; ent.al = R.alto; ent.faja = faja + 4;
  e.classList.toggle('grande', grande); $('enteroMas').setAttribute('aria-expanded', grande); const rot = grande ? $t('Achicar el poema entero') : $t('Agrandar el poema entero'); $('enteroMas').setAttribute('aria-label', rot); $('enteroMas').title = rot;
  e.querySelector('.nombres').innerHTML = grande ? R.filas.map((f) => `<button data-a="acarril" data-p="${f.k}">${f.n}</button>`).join('') : ''; lz.style.height = `${al}px`;
  const w = lz.clientWidth, d = Math.min(3, devicePixelRatio || 1), css = getComputedStyle(document.documentElement), tinta = css.getPropertyValue('--ink').trim(), x = cv.getContext('2d'); cv.width = Math.round(w * d); cv.height = Math.round(al * d); x.scale(d, d);
  x.fillStyle = getComputedStyle(cv).borderTopColor; for (const f of V) x.fillRect((f.x0 / M.ancho) * w, 2, Math.max(2, ((f.x1 - f.x0) / M.ancho) * w), faja - 3);
  const claro = getComputedStyle(e).color; R.filas.forEach((f, i) => { const y = faja + 4 + i * R.alto, h = Math.max(1, R.alto - (grande ? 4 : 1)); if (grande) { x.globalAlpha = 0.1; x.fillStyle = claro || tinta; x.fillRect(0, y + h + 1, w, 1); }
    for (const m of trazos(f, V, M.ancho)) { const q = Math.max(1, h * (m.c ? 0.25 + 0.75 * m.v : 1)); x.globalAlpha = (m.c ? (m.v < 0.3 ? 0.55 : 1) : 0.15 + 0.7 * m.v) * (grande ? 0.85 : 0.6); x.fillStyle = !m.c || m.c === '#1d1d1f' ? claro : m.c; x.fillRect(m.x0 * w, y + h - q, Math.max(1.5, (m.x1 - m.x0) * w), q); } }); x.globalAlpha = 1;
  marcoEntero();
}
function marcoEntero() {
  const e = $('entero'); if (e.hidden) return; const m = $('mesa'), { a, b } = ventana(m.scrollLeft, anchoVer(), M.ancho), k = e.querySelector('.marco').style, q = e.querySelector('.aca').style, i = nadaElegido() ? -1 : M.versos.findIndex((f) => f.l.id === ui.sel.l), f = versosX()[i], lz = e.querySelector('.lienzo');
  k.left = `${a * 100}%`; k.width = `${(b - a) * 100}%`; q.display = f ? '' : 'none'; if (f) { q.left = `${(f.x0 / M.ancho) * 100}%`; q.width = `${((f.x1 - f.x0) / M.ancho) * 100}%`; } lz.setAttribute('aria-valuemax', M.versos.length); lz.setAttribute('aria-valuenow', i + 1 || 1);
}
/** Lleva la mesa a un lugar del poema (de 0 a 1), con ese lugar en el medio. */
const alLugar = (r) => { $('mesa').scrollLeft = r * M.ancho - anchoVer() / 2; };
let paseo = null;
{ const lz = document.querySelector('#entero .lienzo'), dice = lz.querySelector('output');
  const ir = (e) => { const r = lz.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), i = versoEn(x, versosX(), M.ancho); paseo.i = i; alLugar(x); dice.textContent = `v${i + 1} · ${texto(palabrasDe(M.versos[i].l))}`; dice.style.left = `${Math.max(4, Math.min(r.width - dice.offsetWidth - 4, x * r.width - dice.offsetWidth / 2))}px`; };
  lz.addEventListener('pointerdown', (e) => { if (e.button || !e.isPrimary) return; paseo = { id: e.pointerId, y: e.clientY - lz.getBoundingClientRect().top, y0: e.clientY, t: lz.parentElement.scrollTop }; if (!ui.entero || e.pointerType === 'mouse') lz.setPointerCapture(e.pointerId); cerrarFicha(); lz.classList.add('pasea'); ir(e); });
  lz.addEventListener('pointermove', (e) => { if (paseo?.id === e.pointerId) ir(e); });
  const fin = (e) => { if (paseo?.id !== e.pointerId) return; const { i, y, t } = paseo, va = e.type === 'pointerup' && lz.parentElement.scrollTop === t; paseo = null; lz.classList.remove('pasea'); if (!va || i == null) return; elegir(M.versos[i].l.id); const f = ui.entero && ent.filas[Math.floor((y - ent.faja) / ent.al)]; if (f && y > ent.faja) { if (innerWidth <= 760) ui.entero = false; ACC.acarril({ p: f.k }); } dibujar(); };
  lz.addEventListener('pointerup', fin); lz.addEventListener('pointercancel', fin);
  lz.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = Math.max(0, Math.min(M.versos.length - 1, M.versos.findIndex((f) => f.l.id === ui.sel.l) + d)); elegir(M.versos[i].l.id); dibujar(); traer(M.versos[i].l.id); });
  $('enteroMas').onclick = () => { ui.entero = !ui.entero; pintarEntero(); altoPanel(ui.altoP); guardar(); };
  $('mesa').addEventListener('scroll', marcoEntero, { passive: true }); window.addEventListener('resize', () => { if (!$('entero').hidden) pintarEntero(); else ponerEntero(); }); matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (!$('entero').hidden) pintarEntero(); }); document.fonts?.ready.then(() => ponerEntero()); }
/**
 * Después de elegir en un menú la pantalla se redibuja. A quien usa el teclado se le devuelve el foco, para que siga
 * donde estaba; con el dedo o el mouse no, y en iPhone y iPad nunca: ahí, dar foco a un menú lo vuelve a abrir.
 */
let teclado = false;
const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
window.addEventListener('keydown', () => { teclado = true; }, true); window.addEventListener('pointerdown', () => { teclado = false; }, true);
const alMenu = (el) => { if (el && teclado && !APPLE) el.focus({ preventScroll: true }); };
let aplaza = false; // el toque va a abrir una ventanita: se dibuja una sola vez, con ella
let guiando = false; // con la vista guiada abierta, los carriles esperan: se dibujan al salir
function dibujar() {
  if (aplaza) return; if (guiando) return guardar(); dibujar.n = (dibujar.n || 0) + 1;
  const act = document.activeElement, enCampo = act?.id === 'campo', a = act?.dataset?.a, sel = a && `[data-a="${a}"]${['p', 'i', 'k', 'n'].map((k) => (act.dataset[k] ? `[data-${k}="${act.dataset[k]}"]` : '')).join('')}`, zona = act?.closest?.('#panel') ? '#panel ' : act?.closest?.('#ficha') ? '#ficha ' : '#pistas ';
  const enPalabra = act?.classList.contains('s') && act.dataset.w;
  dibujarPistas(); dibujarFicha();
  const l = lineaDe(ui.sel.l);
  if (enCampo && !ui.foco && $('campo')?.dataset.l === `${l?.id}/${l?.act}`) {
    // mientras se escribe, el campo no se vuelve a crear: se perdería el cursor
    const t = document.createElement('div'); t.innerHTML = panelVerso(); for (const k of ['ens', 'mov']) $(k).replaceWith(t.querySelector(`#${k}`)); $('masv').replaceWith(t.querySelector('#masv'));
    $('panel').lastElementChild.replaceWith(t.lastElementChild);
  } else {
    const corrido = $('panel').querySelector('.lee')?.scrollLeft;
    $('panel').innerHTML = `<div class="alborde"><div class="tira" title="${$t('Arrastrá para cambiar la altura; dos toques la devuelven')}"></div>${cruz('cerrar')}</div>` + (ui.foco === 'comparar' ? panelComparar() : ui.foco === 'explorar' ? panelExplorar() : ui.foco === 'union' ? panelUnion() : ui.foco ? guiaDe(ui.foco) + panelPista(ui.foco) : panelVerso()); mostrarColumna(corrido);
    if ($('campo')) { $('campo').value = texto(palabrasDe(l)); $('campo').dataset.l = `${l.id}/${l.act}`; }
    if (act?.id === 'nivel' || act?.id === 'orden') alMenu($(act.id)); else if (enCampo) $('campo')?.focus();
    else if (enPalabra) document.querySelector(`.s[data-w="${ui.sel.w}"]`)?.focus({ preventScroll: true });
    else if (sel) document.querySelector(zona + sel)?.focus({ preventScroll: true });
  }
  guardar();
}
function traer(l) {
  document.querySelector(`#pagina .ln[data-l="${l}"]`)?.scrollIntoView({ block: 'nearest' });
  const f = M.versos.find((x) => x.l.id === l); if (!f) return;
  if (ui.grafo) return;
  const m = $('mesa'), cab = m.querySelector('.cab').offsetWidth, ve = m.clientWidth - cab, x1 = f.x + f.v.sil.length * ui.U;
  if (f.x < m.scrollLeft || x1 > m.scrollLeft + ve) m.scrollLeft = f.x - 12;
}
let reloj;
function avisar(t, queda) { (document.querySelector('dialog[open]') || document.body).append($('aviso')); // sobre un diálogo abierto, el aviso va adentro
  $('aviso').textContent = t; clearTimeout(reloj); if (!queda) reloj = setTimeout(() => { $('aviso').textContent = ''; }, 2600); }

// ---------- acciones ----------

const alternar = (w, s, on) => { const a = new Set(doc.iso[w] || []); (on ?? !a.has(s)) ? a.add(s) : a.delete(s); if (a.size) doc.iso[w] = [...a]; else delete doc.iso[w]; };
const alternarU = (w, s) => { const on = !doc.iso[llave(w, 'iso')]?.includes(s); for (const x of cada(w, 'iso')) alternar(x, s, on); };
const correr = (p, d) => { if (!plana().includes(p)) reordenar((l) => [p, ...l]); moverCarril(p, (l) => correrEn(l, p, d)); };
/** Trae q al lado de p y abre lo que pasa entre los dos. */
const juntar = (p, q) => { if (!plana().includes(p)) reordenar((l) => [p, ...l]); ui.par = [p, q]; ui.foco = 'union'; ui.panel = true; ui.uniones = true; ui.grafo = false; moverCarril(p, (l) => traerJunto(l, p, q)); document.querySelector(`.pista[data-pista="${p}"]`)?.scrollIntoView({ block: 'nearest' }); };
function moverVerso(d) {
  const ls = vivos(), l = lineaDe(ui.sel.l), o = ls[ls.indexOf(l) + d]; if (!o) return;
  const a = doc.lineas.indexOf(l), b = doc.lineas.indexOf(o);
  cambiar(() => { doc.lineas[a] = o; doc.lineas[b] = l; }); traer(l.id);
}
/** En el teléfono, lo elegido queda debajo del menú: se lo trae a la vista. */
const alaVista = () => setTimeout(() => { const h = document.querySelector('#panel .prueba'); if (h && h.getBoundingClientRect().top > $('panel').getBoundingClientRect().bottom - 160) h.scrollIntoView({ block: 'start', behavior: QUIETO.matches ? 'auto' : 'smooth' }); });
const ACC = {
  sumar: (d) => { ui.orden = TODAS.filter((p) => p === d.p || ui.orden.includes(p)); ui.cerradas = ui.cerradas.filter((g) => g !== capaDe(d.p)[0]); ui.foco = d.p; ui.panel = true; },
  deverso: (d) => cambiar(() => { const l = parte(true); l.ten = l.ten === d.k ? null : d.k; if (l.gra) delete l.gra.ten; }),
  funcion: (d) => {
    const ws = deExtremos(d.u), F = FUNCION[d.k], era = FUNCION[funDe(ws).f]?.fam, z = funsDe(ws).find((q) => q.fam === F.fam); famFun = F.fam;
    if (z && era !== F.fam && FUNCION[z.f].es === F.es) return; // ya estaba elegida en otra fila: primero se la mira; otro toque la quita
    cambiar(() => ponerFun(ws, d.k));
  },
  ope: (d) => { const x = OPERACION[d.k]; famOpe = x.fam; cambiar(() => alternarOpe(deExtremos(d.u), d.k)); },
  menuope: () => { cerrarFicha(); ui.foco = 'explorar'; ui.panel = true; ui.ex.tab = 'operaciones'; ui.ex.opm = 'analizar'; ui.ex.marca = null; },
  cadena: (d) => { if (!nadaElegido() && ui.sel.l === d.l) { suelta = claveSel(); return; } elegir(d.l); setTimeout(() => traer(d.l)); },
  vercadena: (d) => { cerrarFicha(); elegir(d.l); ui.foco = 'explorar'; ui.ex.tab = 'produce'; ui.ex.marca = null; ui.panel = true; setTimeout(() => document.querySelector('#panel .cad.abierta')?.scrollIntoView({ block: 'nearest' })); },
  tension1: (d) => cambiar(() => { const l = lineaDe(d.l); l.ten = l.ten === d.k ? null : d.k; if (l.gra) delete l.gra.ten; }),
  aproposito: (d) => cambiar(() => { const q = unaCadena(d.l); if (q.dejada) delete doc.cad[d.l]; else doc.cad[d.l] = q.firma; }),
  opemodo: (d) => { ui.ex.opm = d.k; ui.ex.marca = null; },
  guiada: (d) => { abrirGuiada(d.k); },
  costumbres: () => { cerrarPoemas(); cerrarFicha(); ui.foco = 'explorar'; ui.ex.tab = 'costumbres'; ui.ex.mas = true; ui.ex.marca = null; ui.panel = true; ui.grafo = false; }, mispoemas: () => setTimeout(abrirPoemas),
  opever: (d) => { if (ui.foco === 'explorar') ui.ex.tab = 'operaciones'; ui.ex.ope = ui.ex.ope === d.k && !d.ir ? null : d.k; if (ui.ex.ope) { famAbierta = `ope/${OPERACION[d.k].fam}`; ui.ex.opm = 'componer'; ui.ex.marca = null; alaVista(); } },
  opefam: (d) => { famAbierta = `ope/${d.k}`; setTimeout(() => document.querySelector(`#panel [data-fam="ope/${d.k}"]`)?.scrollIntoView({ block: 'nearest', behavior: QUIETO.matches ? 'auto' : 'smooth' })); },
  opeazar: () => { ACC.opever({ k: proponer(usosOpe(), Math.random(), ui.ex.ope), ir: '1' }); },
  /** Probarla en el verso: el original queda como estaba, y arriba del verso se ve qué se está probando. */
  opeprobar: (d) => { cerrarFicha(); ui.foco = null; ui.panel = true; ui.grafo = false; dibujar(); const l = lineaDe(ui.sel.l); ui.ensayo = { k: d.k, l: l.id, act: l.va.length }; ACC.otra(); setTimeout(() => { traer(l.id); if (!APPLE) $('campo')?.focus(); }); },
  sinensayo: () => { ui.ensayo = null; },
  quienv: (d) => { const f = M.versos[+d.k]; if (!f) return; ui.ex.marca = ui.ex.marca === `q:${d.k}` ? null : `q:${d.k}`; if (ui.ex.marca) { elegir(f.l.id); traer(f.l.id); alaVista(); } },
  efmodo: (d) => { ui.ex.efm = d.k; ui.ex.marca = null; }, efzona: (d) => { ui.ex.efz = d.k; ui.ex.marca = ui.ex.dec = null; },
  efecto: (d) => { ui.ex.efe = ui.ex.efe === d.k && ui.ex.efm === 'evaluar' ? null : d.k; ui.ex.efm = 'evaluar'; ui.ex.marca = ui.ex.dec = null; if (ui.ex.efe) alaVista(); },
  efesi: (d) => cambiar(() => { const c = claveEfe(ui.ex.efe), q = { ...doc.efe[c] }; if (q[d.k]) delete q[d.k]; else q[d.k] = 1; if (Object.keys(q).length) doc.efe[c] = q; else delete doc.efe[c]; }),
  efeop: (d) => { ui.ex.dec = ui.ex.dec?.ope === d.k ? null : { ope: d.k, i: +d.i, f: ui.ex.dec?.f || '2' }; }, efedonde: (d) => { ui.ex.dec.i = +d.i; }, efefuerza: (d) => { ui.ex.dec.f = d.k; },
  efeprobar: () => { const D = ui.ex.dec, f = M.versos[D?.i]; if (!f) return; elegir(f.l.id); ACC.opeprobar({ k: D.ope }); },
  efeanotar: () => { const D = ui.ex.dec, f = M.versos[D?.i]; if (!f) return; cambiar(() => ponerNota(doc, { id: id(), fecha: Date.now(), l: f.l.id, cita: texto(palabrasDe(f.l)), t: decision({ ope: D.ope, i: D.i, fuerza: D.f, k: ui.ex.efe }), firma })); avisar($t('Anotada. La encontrás en Notas.')); },
  formael: (d) => { const F = (ui.ex.forma ||= {}); if (F[d.p] === d.k) delete F[d.p]; else F[d.p] = d.k; }, formade: (d) => { ui.ex.forma = { ...EFECTO[d.k].forma }; ui.ex.efm = 'crear'; ui.ex.marca = null; }, formano: () => { ui.ex.forma = {}; },
  formacrea: () => { const F = ui.ex.forma, ps = CREABLES.filter((p) => F[p]); cambiar(escribirForma); ui.medida = 'verso'; ui.tramo = null; for (const p of ps) if (!ui.orden.includes(p)) ui.orden = TODAS.filter((q) => q === p || ui.orden.includes(q)); avisar($t`Listo: ${yLista(ps.map((p) => NOMBRES[p]))} ya dice lo que buscás, en línea cortada.`); },
  sangria: (d) => cambiar(() => { const l = lineaDe(ui.sel.l); l.sang = Math.max(0, (l.sang || 0) + +d.n); }),
  verpagina: () => { if (ui.grafo === 'pagina') ui.grafo = false; else if (angosta()) ui.grafo = 'pagina'; else ui.pagina = !ui.pagina; },
  ampliar: () => { ui.grafo = ui.grafo === 'pagina' ? false : 'pagina'; if (['comparar', 'perfil'].includes(ui.foco)) ui.foco = null; $('mesa').scrollTo(0, 0); },
  silueta: (d) => { ui.silueta = d.k || (ui.silueta ? false : 'estrofa'); },
  molde: abrirMolde,
  foco: (d) => { ui.foco = ui.foco === d.p ? null : d.p; ui.panel = !!ui.foco || ui.fijo; },
  cerrar: () => { if (ui.foco && ui.fijo) ui.foco = null; else { ui.foco = null; ui.panel = ui.fijo = false; } }, // la cruz del panel: si se lo abrió con su botón, primero lo que está encima del verso; después, el panel
  alverso: () => { cerrarFicha(); ui.foco = null; ui.panel = true; if (!APPLE) setTimeout(() => $('campo')?.focus()); },
  iso: (d) => { ui.foco = 'isos'; ui.iso = d.i; ui.panel = true; },
  solo: (d) => { ui.solo = ui.solo === d.p ? null : d.p; },
  muda: (d) => { ui.mudas = ui.mudas.includes(d.p) ? ui.mudas.filter((x) => x !== d.p) : [...ui.mudas, d.p]; },
  lectura: () => { volar(); dejarGuia(); ui.mesa = null; ui.orden = TODAS.filter((p) => ui.orden.includes(p)); if (ui.foco === 'union') ui.foco = null; $('mesa').scrollTop = 0; avisar($t('Orden de lectura. El tuyo quedó guardado en la lista de arriba.')); },
  uniones: () => { ui.uniones = !ui.uniones; if (ui.foco === 'union') ui.foco = null; },
  sinmesa: () => { if (sacando !== ui.mesa) { sacando = ui.mesa; return avisar($t('Tocá Quitar otra vez para olvidar este orden. Los carriles y sus marcas se conservan.'), true); } sacando = null; ui.mesas = ui.mesas.filter((m) => m.id !== ui.mesa); ui.mesa = null; if (ui.foco === 'union') ui.foco = null; ui.orden = TODAS.filter((p) => ui.orden.includes(p)); avisar($t('Orden quitado.')); },
  union2: (d) => { const ya = ui.foco === 'union' && ui.par?.join() === [d.p, d.k].join(); ui.par = [d.p, d.k]; ui.foco = ya ? null : 'union'; ui.panel = true; },
  irpar: (d) => { elegir(d.i); traer(d.i); }, juntos: (d) => juntar(d.p, d.k),
  sube: (d) => correr(d.p, -1), baja: (d) => correr(d.p, 1),
  trazo: (d, e) => marcar('energia', d.k, e), marcar: (d, e) => marcar(d.p, d.k || null, e),
  distancia: (d) => { ui.dist = ui.dist === d.p ? null : d.p; ui.marca = ui.trazo = null; if (ui.dist) { ui.foco = d.p; ui.panel = true; } },
  dver: (d) => { const ws = deClave(d.k); if (ws.length) { elegirU(ws); setTimeout(() => traer(versoCon(ws[0]).id)); } }, dverso: (d) => { const ws = deClave(d.k); if (ws.length) abrirBorrador(ws[0]); },
  dbusca: (d) => { cambiar(() => adoptar(doc, d.p, d.k)); avisar($t('Lo que se oye ahí es ahora lo que buscás. Deshacer lo devuelve.')); }, ddeja: (d) => cambiar(() => dejarDos(doc, d.p, d.k)),
  son: (d) => { ui.sonido = d.k; },
  borrador: abrirBorrador, pistas: (d) => abrirPistas(d.g),
  pf: (d) => { ui.pf = ui.pf.includes(d.k) ? ui.pf.filter((x) => x !== d.k) : [...ui.pf, d.k]; if (!ui.pf.includes('signo') && !ui.pf.includes('distancia')) { ui.pf.push(d.k === 'signo' ? 'distancia' : 'signo'); avisar($t('Hace falta al menos ánimo o intensidad para dibujar la curva.')); } },
  sinpunto: () => cambiar(() => { const k = llave(ui.sel.w, 'val'); delete doc.val[k]; sinGrado(doc, 'val', k); }),
  tab: (d) => { ui.ex.tab = d.k; ui.ex.marca = null; },
  mastabs: () => { ui.ex.mas = true; }, masobs: () => { ui.ex.todo = !ui.ex.todo; },
  guia: (d) => { abrirGuia(d.k); setTimeout(() => $('mesa').scrollTo({ top: 0 })); }, finguia: () => { dejarGuia(); if (ui.foco && NOMBRES[ui.foco]) ui.foco = 'explorar'; },
  alapregunta: () => { ui.foco = 'explorar'; ui.ex.tab = 'preguntas'; ui.ex.marca = null; ui.panel = true; ui.grafo = false; },
  paso: (d) => { const s = laGuia()?.pasos.find((x) => x.p === d.p); if (!s) return; if (s.m) { ui.medida = s.m; ui.tramo = null; } if (!ui.orden.includes(d.p)) ui.orden = TODAS.filter((p) => p === d.p || ui.orden.includes(p)); ui.foco = d.p; ui.panel = true; ui.grafo = false; setTimeout(() => { traer(ui.sel.l); document.querySelector(`.pista[data-pista="${d.p}"]`)?.scrollIntoView({ block: 'nearest' }); }); },
  sobre: (d) => { ui.ex.sobre = d.k; }, hojas: () => abrirHojas(false),
  anotarla: (d) => { cerrarFicha(); ui.foco = 'explorar'; ui.ex.tab = 'notas'; ui.ex.sobre = d.k; ui.ex.marca = null; ui.panel = true; if (!APPLE) setTimeout(() => $('notaTx')?.focus()); },
  notasi: () => {
    const t = $('notaTx').value, k = ui.ex.sobre || 'palabra', l = lineaDe(ui.sel.l), w = palabrasDe(l).find((x) => x.id === ui.sel.w); if (!t.trim()) return avisar($t('Escribí la nota primero.'));
    firma = $('notaFi').value.trim(); try { localStorage.setItem(FIRMA, firma); } catch { /* sin almacenamiento */ }
    $('notaTx').value = ''; cambiar(() => ponerNota(doc, { id: id(), fecha: Date.now(), t, firma, ...(k === 'palabra' && w ? { w: w.id, cita: w.t } : k === 'verso' ? { l: l.id, cita: texto(palabrasDe(l)) } : {}) })); avisar($t('Nota guardada.'));
  },
  notaok: (d) => cambiar(() => { const n = doc.notas.find((x) => x.id === d.i); if (n.ok) delete n.ok; else n.ok = true; }), notano: (d) => { cambiar(() => { doc.notas = doc.notas.filter((x) => x.id !== d.i); }); avisar($t('Nota quitada. Deshacer la trae.')); },
  mandarnotas: () => { sacarCopia(false); },
  averso2: (d) => { elegir(d.l); setTimeout(() => traer(d.l)); }, opesin: () => avisar($t('Primero tocá un verso del poema.')),
  averso: (d) => { ui.grafo = false; ui.foco = null; elegir(d.l); setTimeout(() => traer(d.l)); },
  marcaex: (d) => {
    ui.ex.marca = ui.ex.marca === d.k ? null : d.k;
    if (ui.ex.marca && ui.ex.tab !== 'nudos') { dibujarPistas(); const f = M.versos.find((x) => palabrasDe(x.l).some((w) => M.luz?.has(w.id))); if (f) traer(f.l.id); }
  },
  inv: () => { ui.ex.inv = !ui.ex.inv; },
  tipoex: (d) => { const t = ui.ex.tipos; ui.ex.tipos = t.includes(d.k) ? t.filter((x) => x !== d.k) : [...t, d.k]; },
  otrocamino: () => { ui.ex.a = ui.ex.b = null; },
  cruce: (d) => { ui.foco = 'explorar'; ui.panel = true; ui.ex.tab = 'cruces'; ui.ex.marca = `v${d.n}`; },
  sacar: (d) => { const m = miMesa(); if (m) { m.ps = m.ps.filter((x) => x !== d.p); if (ui.solo === d.p) ui.solo = null; ui.foco = null; return avisar($t('Carril apartado de este orden. Sus marcas se conservan.')); } ui.orden = ui.orden.filter((x) => x !== d.p); if (ui.solo === d.p) ui.solo = null; ui.foco = null; avisar($t('Carril quitado de la vista. Sus marcas se conservan.')); },
  gram: (d) => { const [p, w] = d.p ? [d.p, d.w] : d.u.split('/'); if (!d.k) return; const u = (ui.usadas ||= {}); u[p] = [d.k, ...(u[p] || []).filter((k) => k !== d.k)].slice(0, 4); ACC.fijar({ p, w, k: d.k }); },
  completar: () => { let n = 0; const van = M.c.versos.flatMap((f) => f.ws).map((w) => [w.id, claseProbable(w.t, doc.lengua)]).filter(([w, ks]) => ks.length === 1 && doc.cla[w] == null); if (!van.length) return avisar($t('No queda ninguna palabra que se pueda completar sola.')); cambiar(() => { for (const [w, [k]] of van) { doc.cla[w] = k; n++; } }); avisar(n === 1 ? $t('Una palabra completada. Las que pueden ser de dos clases quedan para vos.') : $t`${n} palabras completadas. Las que pueden ser de dos clases quedan para vos.`); },
  analisis: (d) => abrirInforme(d.p, 'a'),
  /** Pone, suma o saca una emoción. g: con qué grado; j: juntar con la que ya está. */
  emo: (d) => cambiar(() => {
    const w0 = d.w || ui.sel.w, era = doc.emo[llave(w0, 'emo')] || '', g0 = doc.gra.emo?.[llave(w0, 'emo')], g = d.g ? +d.g : null, dos = d.j || compuesta(era) || ui.emoDos;
    const va = dos ? alternarEmo(era, d.k, ui.emoUlt) : era === d.k && (g == null || pasoDe(g0 ?? 5) === pasoDe(g)) && g0 != null ? '' : d.k; if (dos && !partesEmo(era).includes(d.k)) ui.emoUlt = d.k;
    for (const w of cada(w0, 'emo')) { sinGrado(doc, 'emo', w); if (!va) { delete doc.emo[w]; continue; } doc.emo[w] = va; const n = dos && era ? g0 : g; if (n != null) ponerGrado(doc, 'emo', w, n); }
  }),
  emok: (d) => cambiar(() => { for (const w of cada(d.w, 'emo')) doc.emo[w] = d.k; ui.emoUlt = partesEmo(d.k)[1]; }),
  emodos: (d) => cambiar(() => { ui.emoDos = !!d.k; const era = doc.emo[llave(d.w, 'emo')]; if (!d.k && compuesta(era)) for (const w of cada(d.w, 'emo')) doc.emo[w] = partesEmo(era).find((k) => k !== ui.emoUlt) || partesEmo(era)[0]; }),
  sinemo: (d) => cambiar(() => { for (const w of cada(d.w, 'emo')) { sinGrado(doc, 'emo', w); delete doc.emo[w]; } }),
  ciclo: (d, e) => (GRAMATICA[d.p] || d.p === 'emocion' ? abrirFicha({ p: d.p, w: d.w }, e) : cambiar(() => { const { campo, v } = POR_PALABRA[d.p], i = v.findIndex((q) => q[0] === doc[campo][llave(d.w, campo)]) + 1; for (const w of cada(d.w, campo)) { sinGrado(doc, campo, w); if (i < v.length) doc[campo][w] = v[i][0]; else delete doc[campo][w]; } })),
  apuntar: (d, e) => anclar([ui.sel.w], e, 'foricidad'),
  espera: (d) => cambiar(() => { const quita = relElegida()?.[d.p] === d.k; for (const i of tanda()) { const q = relDe(i); if (!q || !esEspera(relViva(i) || q)) continue; if (quita) delete q[d.p]; else q[d.p] = d.k; } }),
  como: (d) => cambiar(() => { const quita = relElegida()?.como === d.k; for (const i of tanda()) { const q = relDe(i); if (quita) delete q.como; else q.como = d.k; } }),
  esp: (d) => cambiar(() => { const q = relDe(d.i); if (q.esp === d.k) delete q.esp; else q.esp = d.k; }),
  unir: (d) => cambiar(() => { const q = { id: id(), a: d.w, b: d.k, tipo: 'causa' }; doc.rel.push(q); ui.rel = q.id; ui.foco = 'relaciones'; ui.panel = true; if (!ui.orden.includes('relaciones')) ACC.sumar({ p: 'relaciones' }); }),
  ejes: (d) => { ui.plano = d.k === 'plano'; ui.grafo = 'perfil'; }, girar: () => { [ui.ejeX, ui.ejeY] = [ui.ejeY, ui.ejeX]; },
  grupo: (d) => { dejarGuia(); ui.mesa = null; ui.orden = GRUPOS.find((g) => g[0] === d.k)[1].slice(); ui.cerradas = ui.cerradas.filter((g) => g !== d.k); if (!ui.orden.includes(ui.foco)) ui.foco = null; ui.solo = null; abrirPistas(); },
  todos: () => { dejarGuia(); ui.mesa = null; ui.orden = [...ui.orden, ...TODAS.filter((p) => !ui.orden.includes(p))]; abrirPistas(); },
  irverso: (d) => { ui.foco = null; elegir(d.i); traer(d.i); },
  ververso: (d) => { if (d.u) elegirU(deExtremos(d.u)); else elegir(d.i); ui.foco = d.p; ui.panel = true; },
  mot: (d) => cambiar(() => { const l = parte(true); l.mot = l.mot === d.k ? null : d.k; }),
  lec: (d) => cambiar(() => { const l = parte(true); l.lec = { t: '', ...l.lec, e: l.lec?.e === d.k ? null : d.k }; }),
  tra: (d) => cambiar(() => { lineaDe(ui.sel.l).tra = { de: d.k, a: d.n }; }), sintra: () => cambiar(() => { delete lineaDe(ui.sel.l).tra; }),
  gestos: () => $('dlgG').showModal(),
  anota: () => { if (anotar(doc)) avisar($t('Guardado en el cuaderno, con todas sus marcas.')); },
  abrepoema: (d) => { releer(); const q = cuaderno.find((x) => x.id === d.i); anotar(doc); cambiar(() => { doc = completar(copia(q.doc)); elegir(vivos()[0].id); soltarFoco(); ui.grafo = false; ui.cmp = { con: '', a: 0, b: 1 }; }); $('mesa').scrollLeft = 0; avisar($t('Poema abierto. El anterior quedó en el cuaderno.')); },
  sacapoema: (d) => { releer(); const i = cuaderno.findIndex((x) => x.id === d.i); if (d.i !== sacando) { sacando = d.i; return avisar($t`Tocá Quitar otra vez para sacar «${nombreDe(cuaderno[i].doc)}» del cuaderno. No se puede deshacer.`, true); } sacando = null; cuaderno.splice(i, 1); escribirCuaderno(); if (ui.cmp.con === d.i) ui.cmp = { con: '', a: 0, b: 1 }; avisar($t('Quitado del cuaderno.')); },
  pega: () => {
    const ls = lineasDe($('cmpTx').value); if (!ls.length) return avisar($t('Falta el poema: pegá al menos un verso.'));
    const d = completar({ titulo: $('cmpTit').value.trim() || $t('Sin título'), metro: 0, lineas: ls });
    if (anotar(d)) ui.cmp = { con: d.cid, a: 0, b: 0 };
  },
  capa: (d) => { const c = ui.cerradas.includes(d.k); ui.cerradas = c ? ui.cerradas.filter((g) => g !== d.k) : [...ui.cerradas, d.k]; if (!c && capaDe(ui.foco)?.[0] === d.k) ui.foco = null; },
  abrir: (d) => { ui.abiertas = ui.abiertas.includes(d.p) ? ui.abiertas.filter((x) => x !== d.p) : [...ui.abiertas, d.p]; },
  fijar: (d) => cambiar(() => { const { campo } = POR_PALABRA[d.p], saca = doc[campo][llave(d.w, campo)] === d.k; for (const w of cada(d.w, campo)) { sinGrado(doc, campo, w); if (saca) delete doc[campo][w]; else doc[campo][w] = d.k; } }),
  acto: (d) => cambiar(() => { const l = parte(true); l.acto = l.acto === d.k ? null : d.k; }),
  personaje: (d) => { ui.foco = 'personajes'; ui.per = d.i; ui.panel = true; },
  persen: (d, e) => { // sobre un lugar vacío lo marca; sobre uno marcado abre su ventanita
    ultimaP = 'personajes'; if (d.u) { const ws = deExtremos(d.u); aEscala(d.m, d.m === 'palabra' ? ws[0] : conPeso(ws, M.c.versos, doc.lengua)[0], ws); } else elegir(versoCon(d.w).id, d.w);
    if (d.i) { ui.per = d.i; if (!d.u) cambiar(() => alternarPers(llave(ui.sel.w, 'per', true), d.i, true)); else if (!conMenu()) cambiar(() => alternarPers(llave(ui.sel.w, 'per', true), d.i, false)); }
    if (conMenu()) abrirFicha({ p: 'personajes', w: ui.sel.w }, e); else { ui.foco = 'personajes'; ui.panel = true; }
  },
  pers: (d) => cambiar(() => { ui.per = d.i; alternarPers(llave(ui.sel.w, 'per', true), d.i); }),
  maspers: () => cambiar(() => { const s = { id: id(), nombre: mayus(unidadDe(ui.sel.w).map(palabraDe).join(' ')).slice(0, 36), tipo: 'persona', color: COLORES.find((c) => !doc.pers.some((x) => x.color === c)) || COLORES[doc.pers.length % COLORES.length] }; doc.pers.push(s); ui.per = s.id; alternarPers(llave(ui.sel.w, 'per', true), s.id, true); }),
  persclase: (d) => cambiar(() => { const s = (ficha?.p === 'personajes' && persElegido()) || doc.pers.find((x) => x.id === ui.per); if (s) s.tipo = d.k; }),
  sinpers: () => cambiar(() => { const i = ui.per; doc.pers = doc.pers.filter((s) => s.id !== i); for (const k of Object.keys(doc.per)) alternarPers(k, i, false); ui.per = null; }),
  micro: (d) => { ui.foco = 'actantes'; ui.micro = d.i; ui.panel = true; },
  masmicro: () => { cambiar(() => { const m = { id: id(), nombre: $t`microrrelato ${doc.micro.length + 1}`, roles: {} }; doc.micro.push(m); ui.foco = 'actantes'; ui.micro = m.id; ui.panel = true; }); setTimeout(() => { $('microNombre')?.focus(); $('microNombre')?.select(); }); },
  sinmicro: () => cambiar(() => { doc.micro = doc.micro.filter((m) => m.id !== ui.micro); ui.micro = null; }),
  rolde: (d, e) => { // si la marca es de otra escala, la columna va ahí
    ui.micro = d.i; ultimaP = 'actantes'; if (d.u) { const ws = deExtremos(d.u); aEscala(d.m, d.m === 'palabra' ? ws[0] : conPeso(ws, M.c.versos, doc.lengua)[0], ws); } else elegir(versoCon(d.w).id, d.w);
    if (conMenu()) abrirFicha({ p: 'actantes', w: ui.sel.w, i: d.i }, e); else { ui.foco = 'actantes'; ui.panel = true; }
  },
  rol: (d) => cambiar(() => { ui.micro = d.i; alternarRol(doc.micro.find((x) => x.id === d.i), llave(ui.sel.w, 'rol', true), d.k); }),
  informe: (d) => abrirInforme(d.p), invisible: () => { ui.grafo = ui.grafo === 'invisible' ? false : 'invisible'; ui.foco = 'implicito'; ui.panel = true; setTimeout(() => $('mesa').scrollTo(0, 0)); },
  inf: (d) => { ui.foco = 'implicito'; ui.inf = d.i; ui.panel = true; },
  masinf: (d) => {
    const q = { id: id(), w: d.w, tipo: d.k, t: d.t || '' }, l = vivos().find((x) => palabrasDe(x).some((w) => w.id === d.w));
    cambiar(() => { doc.inf.push(q); ui.sel = { l: l.id, w: d.w }; ui.foco = 'implicito'; ui.inf = q.id; ui.panel = true; });
    $('panel').scrollTop = 0; setTimeout(() => { $('infT')?.focus(); $('infT')?.select(); });
  },
  tipoinf: (d) => cambiar(() => { doc.inf.find((q) => q.id === ui.inf).tipo = d.k; }),
  sininf: () => cambiar(() => { doc.inf = doc.inf.filter((q) => q.id !== ui.inf); ui.inf = null; }),
  enlazar: (d, e) => anclar(unidadDe(ui.sel.w), e),
  rel: (d) => { ui.foco = 'relaciones'; ui.rel = d.i; ui.panel = true; },
  tipo: (d) => cambiar(() => { for (const i of tanda()) relDe(i).tipo = d.k; }),
  flecha: (d, e) => abrirFicha(d.i ? { p: carrilDe(relDe(d.i)), i: d.i } : { p: 'foricidad', w: d.w }, e),
  lazo: (d) => cambiar(() => { for (const i of tanda()) funcionar(relDe(i), d.k); }),
  punta: (d) => cambiar(() => { const r = relElegida(), v = relViva(ui.rel), f = ficha || {}, w = f.donde?.[d.x] && v[`${d.x === 'a' ? 'A' : 'B'}s`].includes(f.donde[d.x]) ? f.donde[d.x] : v[d.x]; cambiarPunta(r, d.x, partir(M.c.versos, d.k, doc.lengua).find((g) => g.includes(w)), w); (f.med ||= {})[d.x] = d.k; }),
  reelegir: (d, e) => { const v = relViva(ui.rel), otra = d.x === 'a' ? 'Bs' : 'As'; anclar(v[otra], { clientX: ficha?.x ?? e.clientX, clientY: ficha?.y ?? e.clientY }, carrilDe(v), { i: v.id, x: d.x, suma: d.k === 'suma' }); }, soloesta: () => { delete ficha.tanda; },
  hastav: (d) => { const ws = palabrasDe(lineaDe(d.l)).map((w) => w.id); sumarParte(ws, conPeso(ws, M.c.versos, doc.lengua)[0], 'verso', true); }, unirsel: (d, e) => unirVarias(ficha.sel, { clientX: ficha.x, clientY: ficha.y }), nadasel: () => { ficha.sel = []; },
  medidaf: (d) => { ficha.m = d.k; },
  invertir: () => cambiar(() => { const r = relElegida(); soltarFun(r); [r.a, r.b] = [r.b, r.a]; const { ua, ub } = r; delete r.ua; delete r.ub; if (ub) r.ua = ub; if (ua) r.ub = ua; if (r.c === 'fun') funcionar(r); }),
  borrarel: () => cambiar(() => {
    const q = relElegida(); if (q?.c === 'fun') soltarFun(q); if (q?.c === 'fori' && q.puso && doc.gra.fori?.[q.a] == null) delete doc.fori[q.a]; // la marca que había puesto la flecha se va con ella
    doc.rel = doc.rel.filter((r) => r !== q); doc.lazos = doc.lazos.filter((r) => r !== q); ui.rel = null;
  }),
  histverso: (d) => { elegir(d.i); ui.foco = 'historia'; ui.panel = true; }, vozverso: (d) => { if (d.u) elegirU(deExtremos(d.u)); else elegir(d.i); ui.foco = 'enunciacion'; ui.panel = true; },
  momento: (d) => cambiar(() => {
    const l = lineaDe(ui.sel.l), ls = vivos(), previo = ls.slice(0, ls.indexOf(l)).findLast((x) => x.hist?.m != null)?.hist.m;
    if (l.hist?.m == null) { l.hist = { r: l.hist?.r, m: previo ?? 1 }; return; }
    // antes del primer momento: los demás se corren un lugar
    if (l.hist.m + +d.n < 1) { for (const x of ls) if (x !== l && x.hist?.m != null) x.hist.m++; } else l.hist.m += +d.n;
  }),
  ritmo: (d) => cambiar(() => { const l = lineaDe(ui.sel.l); l.hist = { m: 1, ...l.hist, r: l.hist?.r === d.k ? null : d.k }; }),
  sinhist: () => cambiar(() => { delete lineaDe(ui.sel.l).hist; }),
  /**
   * Marca dónde empieza un tramo. Hacia adelante, ocupa hasta donde empieza otro; si se vuelve a un tramo anterior (de medio a inicio), ese se estira hasta acá.
   * Tocar el que ya está lo quita entero.
   */
  fase: (d) => cambiar(() => {
    const P = partesDe(), X = FASES.map(([k]) => k), era = parte().fas ?? null, i = P.findIndex((q) => (ui.sel.w ? q.ws.includes(ui.sel.w) : q.l === ui.sel.l)); if (i < 0) return;
    const igual = (j) => P[j] && (P[j].o.fas ?? null) === era, saca = era === d.k, atras = saca || (era && X.indexOf(d.k) < X.indexOf(era)), van = [i];
    if (saca || !atras) for (let j = i + 1; igual(j); j++) van.push(j); if (atras) for (let j = i - 1; igual(j); j--) van.push(j);
    for (const j of van) { const o = objetoDe(P[j].ws, P[j].m, true); if (saca) delete o.fas; else o.fas = d.k; }
  }),
  buscar: (d) => { ui.ex.busco = ui.ex.busco === d.k ? null : d.k; alaVista(); },
  voz: (d) => cambiar(() => { const l = parte(true); l.voz = l.voz === d.k ? null : d.k; }),
  var: (d) => cambiar(() => { const l = lineaDe(ui.sel.l); l.act = +d.n; separar(l); ui.sel.w = palabrasDe(l).some((w) => w.id === ui.sel.w) ? ui.sel.w : palabrasDe(l)[0]?.id; }),
  otra: () => { cambiar(() => { const l = lineaDe(ui.sel.l); l.va.push(copia(palabrasDe(l))); l.act = l.va.length - 1; }); $('campo').focus(); },
  tonica: () => cambiar(() => { const f = M.versos.find((x) => x.l.id === ui.sel.l); doc.tonica[ui.sel.w] = !f.v.sil.some((s) => s.datos.some((d) => d.w === ui.sel.w && d.fuerte)); }),
  union: () => cambiar(() => { const f = M.versos.find((x) => x.l.id === ui.sel.l); doc.union[ui.sel.w] = !f.v.juntas[ui.sel.w]; }),
  marca: (d) => cambiar(() => alternarU(ui.sel.w, d.i)),
  sinenergia: () => cambiar(() => { delete doc.busco[ui.sel.w]; delete doc.oigo[ui.sel.w]; }),
  nueva: () => {
    cambiar(() => {
      const s = { id: id(), nombre: $t('sin nombre'), color: COLORES.find((c) => !doc.isos.some((x) => x.color === c)) || COLORES[doc.isos.length % COLORES.length], valor: 1, g: 5 };
      doc.isos.push(s); if (!ui.foco && ui.sel.w) alternar(llave(ui.sel.w, 'iso', true), s.id, true);
      ui.foco = 'isos'; ui.iso = s.id;
    });
    setTimeout(() => { $('isoNombre')?.focus(); $('isoNombre')?.select(); });
  },
  borraiso: () => cambiar(() => { const s = ui.iso && doc.isos.some((x) => x.id === ui.iso) ? ui.iso : doc.isos[0].id; doc.isos = doc.isos.filter((x) => x.id !== s); for (const w of Object.keys(doc.iso)) alternar(w, s, false); ui.iso = null; }),
  valor: (d) => cambiar(() => { (doc.isos.find((x) => x.id === ui.iso) || doc.isos[0]).valor = +d.n; }),
  grado: (d) => cambiar(() => { if (d.k !== 'rel') return escribirGrado(d.k, +d.g); const era = ui.rel, v = relDe(era), saca = v.g != null && lugarDe(v.g, ui.escala) === lugarDe(+d.g, ui.escala); for (const i of tanda()) { if (saca) delete relDe(i).g; else relDe(i).g = +d.g; } }),
  glosas: () => { ui.explica = !ui.explica; if (!ui.explica) cerrarFicha(); avisar(ui.explica ? $t('Tocá una palabra o un signo y una ventanita lo explica.') : $t('Sin ventanitas: tocar una casilla la marca directamente.')); },
  sinficha: () => { ancla = rehace = null; cerrarFicha(); }, enlafila: () => { cerrarFicha(); avisar($t('Tocá en la fila la parte donde llega la flecha.')); },
  desde: (d, e) => anclar(d.u ? deExtremos(d.u) : unidadDe(d.w), e, d.c), hasta: (d) => (ficha.m === 'palabras' ? sumarSuelta([d.w]) : sumarParte(desdeHasta(d.w, d.w, ficha.m), d.w, ficha.m, true)),
  vercarril: (d) => { cerrarFicha(); ui.foco = d.p; ui.panel = true; ui.grafo = false; if (!ui.orden.includes(d.p)) ACC.sumar(d); setTimeout(() => document.querySelector(`.pista[data-pista="${d.p}"]`)?.scrollIntoView({ block: 'nearest', behavior: QUIETO.matches ? 'auto' : 'smooth' })); },
  subir: (d) => cambiar(() => { const c = campoDe(d.p), ws = sube(d.p); if (!ws) return; const k = llave(ui.sel.w, c, true), g = doc.gra[c]?.[ws[0]]; doc[c][k] = doc[c][ws[0]]; if (g != null) (doc.gra[c] ||= {})[k] = g; for (const w of ws) { sinGrado(doc, c, w); delete doc[c][w]; } }),
  enescala: (d) => { if (ficha || ui.foco) ultimaP = ficha?.p || ui.foco; const w = ficha?.w || ui.sel.w; aEscala(d.k, w); if (ficha?.p === 'verso' || ficha?.p === 'palabra') ficha = { ...ficha, p: 'palabra', l: ui.sel.l, w: ui.sel.w, u: null }; else if (ficha && conMedida(ficha.p)) ficha = { ...ficha, l: ui.sel.l, u: null, ...(ficha.w ? { w: ui.sel.w } : {}) }; },
  acarril: (d) => { const e = document.querySelector(`.pista[data-pista="${d.p}"]`); if (e) setTimeout(() => e.scrollIntoView({ block: 'center', inline: 'nearest' })); },
  mano: (d) => { ui.mano = ui.mano === d.p ? null : d.p; },
  niveles: (d) => { ui.niveles = ui.niveles.includes(d.p) ? ui.niveles.filter((p) => p !== d.p) : [...ui.niveles, d.p]; }, alnivel: (d) => aEscala(d.k, ui.sel.w),
  nido: (d, e) => { ultimaP = d.p; const ws = deExtremos(d.u), w = conPeso(ws, M.c.versos, doc.lengua)[0]; aEscala(d.m, d.m === 'palabra' ? ws[0] : w, ws); if (conMenu() && d.p !== 'isos') abrirFicha(PROPIA[d.p] ? { p: d.p, l: ui.sel.l, ...(d.m === 'verso' ? {} : { u: d.u }) } : { p: d.p, w: ui.sel.w }, e); },
  pasar: (d) => pasar(+d.k),
  otraficha: (d) => { if (!ficha.w && (d.p === 'palabra' || campoDe(d.p))) ficha.w = ui.sel.w; if (esFlecha(d)) ui.rel = d.i; if (d.m) { aEscala(d.m, ficha.w || ui.sel.w, d.u && deExtremos(d.u)); if (d.p === 'palabra' || conEscala(d.p)) d = { p: d.p, i: d.i, ...(PROPIA[d.p] && ui.tramo ? { u: extremos(ui.tramo) } : {}) }; ficha.l = ui.sel.l; if (ficha.w) ficha.w = ui.sel.w; } ficha = { ...ficha, p: d.p, i: d.i, u: d.u, k: null, s: null, t: null }; },
  sincampo: (d) => { cambiar(() => alternar(llave(d.w, 'iso'), d.i, false)); cerrarFicha(); },
  figuras: () => { ui.foco = 'explorar'; ui.ex.tab = 'figuras'; ui.panel = true; if (!indices(ui.fig.vs).length) ui.fig.vs = versosDeEstrofa(vivos().indexOf(lineaDe(ui.sel.l))).slice(0, 4); },
  figv: (d) => { const vs = new Set(indices(ui.fig.vs).map((i) => M.versos[i].l.id)); vs.has(d.i) ? vs.delete(d.i) : vs.add(d.i); ui.fig.vs = M.versos.map((f) => f.l.id).filter((x) => vs.has(x)); ui.fig.propia = null; },
  figset: (d) => { ui.fig.vs = d.k ? d.k.split(',').map((i) => M.versos[+i].l.id) : []; ui.fig.propia = null; if (d.k) traer(ui.fig.vs[0]); },
  fign: (d) => { ui.fig.n = +d.n; ui.fig.k = null; }, figk: (d) => { ui.fig.k = ui.fig.k === d.k ? null : d.k; },
  guardafig: () => cambiar(() => { const vs = indices(ui.fig.vs).map((i) => M.versos[i].l.id), ya = doc.figs.find((q) => q.vs.join() === vs.join()), k = ui.fig.propia || null; if (ya) ya.k = k; else doc.figs.push({ id: id(), vs, k }); }),
  verfig: (d) => { const q = doc.figs.find((x) => x.id === d.i); ui.foco = 'explorar'; ui.ex.tab = 'figuras'; ui.panel = true; ui.fig.vs = [...q.vs]; ui.fig.propia = q.k; },
  sinfig: (d) => { cambiar(() => { doc.figs = doc.figs.filter((q) => q.id !== d.i); }); avisar($t('Figura quitada. Deshacer la devuelve.')); },
  agregar: () => { cambiar(() => { const n = linea($t('nuevo verso')); doc.lineas.splice(doc.lineas.findIndex((l) => l.id === ui.sel.l) + 1, 0, n); ui.sel = { l: n.id, w: n.va[0][0].id }; }); traer(ui.sel.l); $('campo').focus(); $('campo').select(); },
  quitar: () => {
    if (vivos().length < 2) return avisar($t('El poema necesita al menos un verso.'));
    cambiar(() => { const ls = vivos(), i = ls.findIndex((l) => l.id === ui.sel.l); doc.lineas = doc.lineas.filter((l) => l.id !== ui.sel.l); elegir((ls[i + 1] || ls[i - 1]).id); });
    avisar($t('Verso quitado. Deshacer lo devuelve.'));
  },
  antes: () => moverVerso(-1), despues: () => moverVerso(1),
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  ACC[b.dataset.a](b.dataset, e); dibujar();
});

document.addEventListener('change', (e) => { if (!e.target.classList?.contains('elegirescala')) return; ui.escala = e.target.value; if ($('dlgP').open) abrirPistas(); dibujar(); alMenu(document.querySelector('#panel .elegirescala')); });
$('mesa').addEventListener('scroll', enVista, { passive: true });
$('modo').onchange = (e) => { cambiar(() => { doc.modo = e.target.value; ui.foco = null; }); avisar(MODO[doc.modo].avisa); };
$('pistas').addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'orden') { dejarGuia(); ui.mesa = t.value || null; if (ui.foco === 'union' || !ui.mesa) ui.foco = null; if (!ui.mesa) ui.orden = TODAS.filter((p) => ui.orden.includes(p)); dibujar(); $('mesa').scrollTop = 0; return; }
  if (t.id === 'traer') { const p = t.value, j = plana().includes(ui.foco) ? ui.foco : null; if (!p) return; reordenar((l) => (j ? traerJunto(l, j, p) : [p, ...l])); dibujar(); return document.querySelector(`.pista[data-pista="${p}"]`)?.scrollIntoView({ block: 'nearest' }); }
  if (t.id === 'mesaNombre') { miMesa().nombre = t.value.trim() || $t('Mi orden'); return dibujar(); }
  if (t.id === 'medida') { if (!t.value) return; ui.medida = t.value; ui.tramo = null; dibujar(); alMenu($('medida')); return avisar({ palabra: $t('Marcás palabra por palabra.'), grupo: $t('Marcás por sintagma, palabras que van juntas. Cada palabra conserva lo suyo.'), clausula: $t('Marcás por cláusula, entre pausas o conectores. Cada palabra conserva lo suyo.'), frase: $t('Marcás por oración, de punto a punto. Cada palabra conserva lo suyo.'), verso: $t('Marcás por verso. Cada palabra conserva lo suyo.'), estrofa: $t('Marcás por estrofa. Cada verso y cada palabra conservan lo suyo.'), poema: $t('Marcás el poema entero. Cada parte conserva lo suyo.') }[t.value]); }
  if (e.target.id !== 'nivel' || !e.target.value) return;
  const n = NIVELES.find(([k]) => k === e.target.value); dejarGuia(); ui.mesa = null; ui.orden = n[2].slice(); ui.cerradas = n[0] === 'inicial' ? [] : GRUPOS.map((g) => g[0]).filter((g) => !['Composición', 'Preparación y compleción', 'Musicalidad', 'Página'].includes(g));
  if (ui.foco && NOMBRES[ui.foco] && !ui.orden.includes(ui.foco)) ui.foco = null; if (!ui.orden.includes(ui.solo)) ui.solo = null;
  dibujar(); avisar($t`${n[1]}: ${n[2].length} carriles.${n[0] === 'experto' ? $t(' Cerrá las capas que no uses.') : $t(' Los demás se suman desde el título de cada parte.')}`); ofrecerNivel(n[0]).catch(() => { /* queda en la ayuda */ });
});
const alVerso = (e) => { const b = e.target.closest('.ln'); if (!b) return false; if (enFiguras()) { ACC.figv({ i: b.dataset.l }); dibujar(); return true; } if (!['fases', 'cuanto', 'estructura', 'operaciones', 'tension', 'extension', 'historia', 'enunciacion', 'transiciones', 'intencion', 'lector', 'actos', 'fluidez', 'comparar', 'union'].includes(ui.foco)) ui.foco = null; elegir(b.dataset.l, b.dataset.w); ui.panel = true; dibujar(); traer(b.dataset.l); return true; };
$('pagina').addEventListener('click', alVerso);
/** El signo dibujado que está bajo el dedo, o muy cerca: las rayas finas son difíciles de acertar. */
function signoEn(x, y) {
  for (const [a, b] of [[0, 0], [0, -9], [0, 9], [-9, 0], [9, 0]]) { const t = document.elementFromPoint(x + a, y + b), q = t?.closest('.carril > svg *'); if (q && q.getAttribute('stroke') !== 'var(--rule)' && t.closest('.pista[data-pista]')) return q; }
  return null;
}
/** Con las glosas encendidas, tocar una palabra o un signo abre su ventanita. Va antes que los demás clics. */
/** En estos carriles, tocar un bloque abre ahí mismo su menú, con las glosas encendidas o apagadas. */
/** En Relaciones, un toque fija el origen; en los otros carriles con flechas, un toque marca y el origen se fija desde el menú. El toque siguiente es el destino. */
$('pistas').addEventListener('click', (e) => {
  if (ui.grafo || !conMenu()) return; const c = e.target.closest((ancla ? [anclaP] : [...UNEN]).map((q) => `.${q} > .carril`).join()), s = ancla && e.target.closest('.s[data-w]'); if (!s && (!c || (!ancla && e.target.closest('.rel')))) return;
  e.stopImmediatePropagation(); const p0 = c?.parentElement.dataset.pista || 'relaciones', ms = !ancla && origenes(); if (ms) { const u = unidadEn(e.clientX); if (ms.some((w) => u.includes(w))) return anclar(ms, e, p0); ancla = ms; anclaP = p0; return unirCon(u, e, palabraEn(e.clientX), ui.medida); } if (!ancla) return anclar(unidadEn(e.clientX), e, p0); const m = ui.tramo ? null : ui.medida, b = e.target.closest('.bloque[data-u]'); unirCon(s ? unidadDe(s.dataset.w) : b ? deExtremos(b.dataset.u) : unidadEn(e.clientX), e, s ? s.dataset.w : palabraEn(e.clientX), m);
}, true);
window.addEventListener('click', (e) => { const f = e.target.closest?.('#pistas .bloque[data-f]')?.dataset.f; if (f) famFun = f; const g = e.target.closest?.('#pistas .bloque.operaciones'); if (g) famOpe = g.dataset.g || ''; }, true); // tocar un bloque lleva a su pregunta o a su familia
const CON_MENU = new Set(['fases', 'cuanto', 'estructura', 'operaciones', 'tension', 'intencion', 'actos', 'enunciacion', 'lector']);
$('pistas').addEventListener('click', (e) => {
  const b = e.target.closest('.bloque'), rel = e.target.closest('.rel'), p = e.target.closest('.pista[data-pista]')?.dataset.pista;
  if (ui.grafo || !conMenu() || !(rel || (b && CON_MENU.has(p)))) return;
  if (rel && !rel.dataset.i) { e.stopImmediatePropagation(); return ACC.flecha(rel.dataset, e); }
  e.stopImmediatePropagation(); abrirFicha(rel ? { p: carrilDe(relDe(rel.dataset.i)), i: rel.dataset.i } : { p, l: b.dataset.i, ...(b.dataset.u ? { u: b.dataset.u } : {}) }, e);
}, true);
$('pistas').addEventListener('click', (e) => {
  if (!explicando() || ui.grafo === 'pagina' || ui.grafo === 'comparar' || (ui.trazo && e.target.closest('.traza .carril'))) return;
  const t = e.target, q = (s) => t.closest(s), d = (x) => x.dataset, para = () => e.stopPropagation(), luego = (f) => { aplaza = true; const n = dibujar.n; setTimeout(() => { aplaza = false; try { abrirFicha(f, e); } finally { if (dibujar.n === n) dibujar(); } }); }, cas = q('.cas, .subc');
  if (cas) { para(); return abrirFicha({ p: d(cas).p, w: d(cas).w }, e); }
  const imp = q('.imp'); if (imp) { const f = { p: 'relevancia', w: d(imp).w }; if (doc.imp[llave(f.w, 'imp')] == null) return luego(f); para(); return abrirFicha(f, e); }
  const pal = q('.s, .ti, .gn'); if (pal?.dataset.w) return luego({ p: 'palabra', w: d(pal).w });
  const num = q('.numv'); if (num) return luego({ p: 'verso', l: d(num).l });
  const el = q('.pista[data-pista]'), p = el?.dataset.pista; if (!p || q('.cab') || p === 'isos' || p === 'perfil') return;
  const bl = q('.bloque:not(.vacio)'); if (bl) return luego({ p, l: d(bl).i, ...(d(bl).u ? { u: d(bl).u } : {}) });
  const rel = q('.rel, .salto.con'); if (rel) return luego({ p: 'relaciones', i: d(rel).i });
  const inf = q('.inf'); if (inf) return luego({ p, i: d(inf).i, w: doc.inf.find((x) => x.id === d(inf).i)?.w });
  const tra = q('.tran:not(.vacio)'); if (tra) return luego({ p, l: d(tra).i });
  const otro = q('.junta, .cruce, .salto'); if (otro) return luego({ p, l: otro.matches('.cruce') ? M.versos[+d(otro).n].l.id : d(otro).i || versoCon(d(otro).w)?.id, k: d(otro).n || d(otro).i || d(otro).k, t: otro.getAttribute('aria-label') });
  if (q('button')) return;
  const nex = q('.nexo'), sig = nex || signoEn(e.clientX, e.clientY); if (!sig) return;
  // qué palabra, qué sílaba y qué renglón hay en ese punto
  const r = el.querySelector('.carril').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const cerca = (a, z) => Math.max(a - x, x - z, 0), F = M.versos.reduce((m, f) => (cerca(f.x, f.x + f.v.sil.length * ui.U + 40) < cerca(m.x, m.x + m.v.sil.length * ui.U + 40) ? f : m));
  const fin = x > F.x + F.v.sil.length * ui.U + 1, s = fin ? null : M.sil.findIndex((z) => z.f === F && x < z.x + ui.U), ws = palabrasDe(F.l).filter((w) => M.caja.has(w.id));
  const w = ws.length && ws.reduce((m, z) => (cerca(...M.caja.get(z.id)) < cerca(...M.caja.get(m.id)) ? z : m)).id;
  if (p === 'pausas') { const z = pausas(M.c.versos).filter((o) => M.caja.has(o.w)).reduce((m, o) => (Math.abs(M.caja.get(o.w)[1] - x) < Math.abs(M.caja.get(m.w)[1] - x) ? o : m)); return abrirFicha({ p, w: z.w }, e); }
  if (POR_PALABRA[p] || ['posicion', 'nexos', 'energia', 'hilo'].includes(p)) return abrirFicha({ p, w }, e);
  if (p === 'repeticion') return abrirFicha({ p, l: F.l.id, k: Math.floor((y - 10) / 26) }, e);
  if (['rima', 'extension'].includes(p)) return abrirFicha({ p, l: F.l.id }, e);
  if (p === 'sonido') return abrirFicha({ p, l: F.l.id, s, k: fin ? 'fin' : Math.floor((y - 12) / 20) }, e);
  if (['metrica', 'sintaxis', 'cadencia'].includes(p)) return abrirFicha({ p, l: F.l.id, s, k: fin ? 'fin' : null }, e);
  abrirFicha({ p, l: F.l.id }, e);
}, true);
$('pistas').addEventListener('click', (e) => {
  if (alVerso(e)) return;
  const I = e.target.closest('.imp');
  if (I) {
    const alto = Math.max(0, Math.min(10, Math.round((110 - (e.clientY - I.getBoundingClientRect().top)) / 9))), n = celdas(ui.escala)[lugarDe(alto, ui.escala)], w = I.dataset.w;
    return cambiar(() => { elegir(versoCon(w).id, w); const k = llave(w, 'imp'), saca = doc.imp[k] != null && lugarDe(doc.imp[k], ui.escala) === lugarDe(n, ui.escala); for (const x of cada(w, 'imp')) if (saca) delete doc.imp[x]; else doc.imp[x] = n; });
  }
  const celda = e.target.closest('.celda');
  if (celda) { ui.cmp.a = +celda.dataset.i; ui.cmp.b = +celda.dataset.j; return dibujar(); }
  const pp = e.target.closest('.pp');
  if (pp) { const Q = planoCon(pp.dataset.w), w = palabraU(pp.dataset.w); if (Q) { aEscala(Q.p.m, w, Q.ws); ui.panel = true; return dibujar(); } ui.sel = { l: vivos().find((x) => palabrasDe(x).some((q) => q.id === w)).id, w }; ui.panel = true; return dibujar(); }
  const s = e.target.closest('.s, .numv, .gn, .ti'), P = !s && !e.target.closest('.pt') && e.target.closest('.pf');
  if (P) { // lugar vacío del perfil: un punto para la palabra más cercana
    const W = +P.dataset.ancho, x = e.clientX - P.getBoundingClientRect().left, real = ui.grafo ? ((x - 12) / (W - 24)) * M.ancho : x;
    const w = palabrasPerfil().filter((q) => plena({ t: palabraDe(q.w) }, doc.lengua) && quePasa().has(q.w)).reduce((m, q) => (!m || Math.abs(q.x - real) < Math.abs(m.x - real) ? q : m), null);
    ui.foco = 'perfil'; ui.panel = true; if (w) alturaPerfil(e, llave(w.w, 'val', true)); return;
  }
  if (!s) { if (e.target.closest('.fija > .carril') && !ancla) soltarSeleccion(); return; }
  if (enFiguras()) { ACC.figv({ i: s.dataset.l }); return dibujar(); }
  const glosa = explicando(); // la ventanita ya lo dice: el panel no hace falta
  if (ui.foco === 'explorar' && ui.ex.tab === 'caminos' && s.dataset.w) {
    const x = ui.ex; if (!x.a || x.b || !M.caja.has(x.a)) { x.a = s.dataset.w; x.b = null; } else if (x.a !== s.dataset.w) x.b = s.dataset.w;
    return dibujar();
  }
  if (!['fases', 'cuanto', 'estructura', 'operaciones', 'tension', 'extension', 'historia', 'enunciacion', 'transiciones', 'intencion', 'lector', 'actos', 'fluidez', 'union'].includes(ui.foco)) { ui.foco = null; if (glosa && !ui.fijo) ui.panel = false; } // esas se marcan verso por verso
  if (!glosa) ui.panel = true; ui.tramo = null; elegir(s.dataset.l, s.dataset.w); if (s.matches('.fija .s')) enFila = claveSel(); dibujar();
});
document.addEventListener('keydown', (e) => {
  if (guiando) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input, textarea')) { e.preventDefault(); e.shiftKey ? mover(adelante, atras) : mover(atras, adelante); return; }
  if (e.target.classList?.contains('gn') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
  if (ficha && /^Arrow(Left|Right)$/.test(e.key) && !e.target.matches('input, select, textarea') && !document.querySelector('dialog[open]') && vecina(ficha, e.key === 'ArrowRight' ? 1 : -1)) { e.preventDefault(); return pasar(e.key === 'ArrowRight' ? 1 : -1); }
  if (e.target.classList?.contains('s') && /^Arrow(Left|Right)$/.test(e.key)) {
    e.preventDefault();
    const t = M.versos.flatMap((f) => palabrasDe(f.l).map((w) => [f.l.id, w.id])), n = t[t.findIndex((x) => x[1] === ui.sel.w) + (e.key === 'ArrowRight' ? 1 : -1)];
    if (n) { ui.tramo = null; elegir(...n); dibujar(); traer(n[0]); }
  }
});

// Escribir en un verso: el original queda; el cambio vive en una variante. Se compara siempre con
// el verso como estaba al entrar al campo, así una palabra a medio escribir no pierde sus marcas.
let base = null;
$('panel').addEventListener('toggle', (e) => { if (e.target.tagName === 'DETAILS') ui.arts = e.target.open; }, true);
$('panel').addEventListener('focusin', (e) => { if (e.target.id === 'campo') base = copia(palabrasDe(lineaDe(ui.sel.l))); });
$('panel').addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'campo' && leyendo()) return;
  if (t.id === 'campo') {
    const l = lineaDe(ui.sel.l); if (!palabras(t.value).length) return;
    const ori = l.va[0];
    cambiar(() => {
      if (!l.act) { l.va.push([]); l.act = l.va.length - 1; }
      l.va[l.act] = reescribir(base || ori, t.value, l.va.flat());
      t.dataset.l = `${l.id}/${l.act}`;
      if (!l.va[l.act].some((w) => w.id === ui.sel.w)) ui.sel.w = (l.va[l.act].find((w) => !(base || ori).some((o) => o.id === w.id)) || l.va[l.act][0]).id;
    }, `campo${l.id}`);
    // las pestañas de variantes aparecen al salir del campo
  } else if (t.dataset.campo) {
    const k = t.dataset.campo, w = ui.sel.w, i = t.id;
    cambiar(() => { for (const x of cada(w, k)) { sinGrado(doc, k, x); if (t.value === '') delete doc[k][x]; else doc[k][x] = k === 'imp' ? +t.value : t.value; } }); alMenu($(i));
  } else if (t.id === 'figTol') { ui.fig.tol = t.value; ui.fig.propia = null; dibujar(); alMenu($('figTol')); } else if (t.id === 'figPropia') { ui.fig.propia = t.value || null; const q = doc.figs.find((x) => x.vs.join() === ui.fig.vs.join()); if (q) cambiar(() => { q.k = ui.fig.propia; }); else dibujar(); alMenu($('figPropia')); }
  else if (t.id === 'juntoA') { if (t.value) { juntar(t.dataset.p, t.value); dibujar(); } }
  else if (['ejeX', 'ejeY', 'pfDonde', 'pfQue'].includes(t.id)) { ui[t.id] = t.value; const i = t.id; dibujar(); alMenu($(i)); }
  else if (t.id === 'exDonde') { ui.ex.donde = t.value; dibujar(); alMenu($('exDonde')); } else if (t.id === 'exQue') { ui.ex.que = t.value; dibujar(); alMenu($('exQue')); }
  else if (t.id === 'infT') { const q = doc.inf.find((x) => x.id === ui.inf); if (cambiar.ult !== 'inf' + q.id) atras.push(JSON.stringify(doc)); cambiar.ult = 'inf' + q.id; q.t = t.value; dibujarPistas(); guardar(); }
  else if (['lecT', 'traDe', 'traA'].includes(t.id)) {
    const l = lineaDe(ui.sel.l), k = t.id + l.id; if (cambiar.ult !== k) atras.push(JSON.stringify(doc)); cambiar.ult = k;
    if (t.id === 'lecT') { const o = parte(true); o.lec = { e: null, ...o.lec, t: t.value }; }
    else { l.tra = { de: '', a: '', ...l.tra, [t.id === 'traDe' ? 'de' : 'a']: t.value }; if (!l.tra.de && !l.tra.a) delete l.tra; }
    dibujarPistas(); guardar();
  }
  else if (t.id === 'microNombre') { const m = doc.micro.find((x) => x.id === ui.micro); if (cambiar.ult !== 'micro') atras.push(JSON.stringify(doc)); cambiar.ult = 'micro'; m.nombre = t.value || $t('sin nombre'); dibujarPistas(); guardar(); }
  else if (t.id === 'cmpCon') { ui.cmp = { con: t.value, a: 0, b: t.value ? 0 : 1 }; dibujar(); alMenu($('cmpCon')); }
  else if (t.id === 'metro') cambiar(() => { doc.metro = +t.value; });
  else if (t.id === 'isoNombre') { const s = doc.isos.find((x) => x.id === ui.iso) || doc.isos[0]; if (cambiar.ult !== 'nombre') atras.push(JSON.stringify(doc)); cambiar.ult = 'nombre'; s.nombre = t.value || $t('sin nombre'); dibujarPistas(); guardar(); }
  else if (t.dataset.r) { const k = t.dataset.r; if (cambiar.ult !== k + ui.sel.w) atras.push(JSON.stringify(doc)); cambiar.ult = k + ui.sel.w; doc[k][ui.sel.w] = celdas(ui.escala)[+t.value] * 10; t.parentNode.querySelector('output').textContent = enEscala(doc[k][ui.sel.w] / 10); dibujarPistas(); guardar(); }
});
$('panel').addEventListener('focusout', (e) => { if (e.target.id === 'campo') { base = null; cambiar.ult = null; setTimeout(() => { if (document.activeElement?.id !== 'campo') dibujar(); }, 150); } });
$('panel').addEventListener('keydown', (e) => { if (e.target.id === 'campo' && e.key === 'Enter') e.target.blur(); });

// ---------- subir y bajar un valor ----------
// El lugar decide: sobre un valor, el movimiento vertical lo sube o lo baja; en cualquier otra parte (los nombres de los
// carriles, la fila del poema, el espacio entre versos, un carril sin valores) recorre la mesa. De costado, siempre recorre.
// Mientras dura el gesto solo se redibuja ese carril; el cambio entra entero al soltar y se deshace de una vez.
let valor = null;
const GRADO_VERSO = { estructura: 'fun', lector: 'lec', intencion: 'mot', actos: 'acto' };
/** El valor que hay bajo el dedo: su escalera, en qué peldaño está y cómo se lo cambia. null si ahí no hay nada que subir. */
function valorEn(e) {
  const t = e.target, q = (s) => t.closest(s), p = q('.pista[data-pista]')?.dataset.pista, m = ui.escala; if (!p || GRAMATICA[p] || !q('.carril') || ui.grafo) return null;
  const R = q('.cas, .imp, .subc, .rolx, .bloque')?.getBoundingClientRect(); if (R && (e.clientX < R.left || e.clientX > R.right)) return null; // el navegador corre el toque hacia el botón vecino: vale el punto exacto
  const quita = (o, k) => { const hay = o && k in o, x = o?.[k]; return () => { if (hay) o[k] = x; else if (o) delete o[k]; }; }, alto = m === 'diez' ? 12 : 22;
  const hecho = (x) => ({ p, px: alto, dice: enEscala, sin: $t('sin marcar'), sub: NOMBRES[p], ...x });
  const palabra = (campo, w, x = {}) => {
    const v = POR_PALABRA[p]?.v, nom = (k) => v.find((z) => z[0] === k)[1], s = escalera(campo, m), polo = s[0] != null, suelto = !['imp', 'busco', 'oigo'].includes(campo) && !polo && !ESCALONES[campo] && !ORDEN[campo];
    const k0 = llave(w, campo); if (suelto && doc[campo][k0] == null) return null; // falta decir qué es: no hay cuánto
    doc.gra[campo] ||= {}; const ws = cada(w, campo), vuelve = [...ws.flatMap((x) => [quita(doc[campo], x), quita(doc.gra[campo], x)])];
    return hecho({ w, l: versoCon(w)?.id, s, i: peldaño(doc, campo, ws[0], m), n: ws[0] !== w ? mayus(decirU(unidadDe(w))) : palabraDe(w), ...(suelto ? { sub: nom(doc[campo][k0]), sin: $t('sin grado') } : {}),
      dice: (r) => (campo === 'ine' && typeof r === 'number' ? dichaIne(k0, doc.ine[k0], r) : campo === 'emo' && r != null ? `${nombreEmo(doc.emo[k0], r)}${compuesta(doc.emo[k0]) ? `, ${enEscala(r)}` : ''}` : typeof r === 'string' ? nom(r) : polo ? (r ? `${nom(POLOS[campo][r > 0 ? 1 : 0])}, ${enEscala(Math.abs(r))}` : nom('0')) : ESCALONES[campo] ? `${nom(ESCALONES[campo][Math.max(1, pasoDe(r)) - 1])}, ${enEscala(r)}` : enEscala(r)),
      pone: (r) => { for (const x of ws) subirA(doc, campo, x, r); }, vuelve: () => vuelve.forEach((f) => f()), ...x });
  };
  const cas = q('.cas'); if (cas) return p === 'nucleo' ? null : palabra(POR_PALABRA[p].campo, cas.dataset.w); const imp = q('.imp'); if (imp) return palabra('imp', imp.dataset.w);
  const sub = q('.subc.on'); if (sub && p !== 'emocion') { // carril abierto: la palabra va de un renglón a otro
    const { campo, v } = POR_PALABRA[p], w = sub.dataset.w, s = v.map((x) => x[0]).reverse(); return palabra(campo, w, { s, i: s.indexOf(sub.dataset.k), px: 50, lleva: sub, sub: NOMBRES[p], dice: (r) => v.find((z) => z[0] === r)[1], pone: (r) => { for (const x of cada(w, campo)) { sinGrado(doc, campo, x); doc[campo][x] = r; } } });
  }
  const rol = q('.rolx'); if (rol) { const x = doc.micro.find((z) => z.id === rol.dataset.i), { w, q: c, k } = rol.dataset; if (!rolesDe(x, c).includes(k)) return null; const g = ((x.gra ||= {})[c] ||= {}), s = [null, ...celdas(m)]; return hecho({ w, l: versoCon(w)?.id, s, i: lugarEn(s, g[k], m), n: esc(mayus(decirU(deExtremos(rol.dataset.u)))), sub: papel(k), sin: $t('sin grado'), pone: (r) => { if (r == null) delete g[k]; else g[k] = r; }, vuelve: quita(g, k) }); }
  const uf = q('.bloque[data-q]'); if (uf) { const x = doc.funs.find((z) => z.id === uf.dataset.q), s = [null, ...celdas(m)]; return hecho({ s, i: lugarEn(s, x.g, m), n: mayus(decirU(deExtremos(uf.dataset.u))), sub: FUNCION[x.f].n, sin: $t('sin grado'), pone: (r) => { if (r == null) delete x.g; else x.g = r; }, vuelve: quita(x, 'g') }); }
  const bl = q('.bloque'), ws = bl?.dataset.u && PROPIA[p] ? deExtremos(bl.dataset.u) : null, l = ws ? objetoDe(ws, bl.dataset.m, true) : bl && lineaDe(bl.dataset.i); if (l && (p === 'tension' || (GRADO_VERSO[p] && !bl.matches('.vacio')))) {
    const ten = p === 'tension', k = ten ? 'ten' : GRADO_VERSO[p], g = (l.gra ||= {}), s = ten ? escalera('val', m) : [null, ...celdas(m)], v1 = quita(g, k), v2 = quita(l, 'ten');
    return hecho({ l: bl.dataset.i, w: ws ? conPeso(ws, M.c.versos, doc.lengua)[0] : palabrasDe(l)[0]?.id, s, i: lugarEn(s, ten ? leerCapa('tension', l) : g[k], m), n: ws ? mayus(decirU(ws)) : $t`Verso ${vivos().indexOf(l) + 1}`, sin: $t('sin grado'), dice: ten ? (r) => diceCapa('tension', r) : enEscala, pone: (r) => { if (ten) fijarCapa('tension', l, null, r); else if (r == null) delete g[k]; else g[k] = r; }, vuelve: () => { v1(); v2(); } });
  }
  if (p === 'energia' && !ui.trazo) { // dos curvas: la que esté marcada más cerca del dedo
    const r = q('.carril').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, w = [...M.caja].find(([, [a, b]]) => x >= a && x <= b)?.[0]; if (!w) return null;
    const lejos = (k) => (doc[k][w] == null ? 1e3 : Math.abs(118 - doc[k][w] * 1.04 - y)), k = lejos('oigo') < lejos('busco') ? 'oigo' : 'busco'; return palabra(k, w, { sub: k === 'busco' ? $t('Intensidad que busco') : $t('Intensidad que oigo') });
  }
  return null;
}
/** Redibuja el carril sin rehacer lo que está bajo el dedo. */
function repintar(z) {
  if (z.lleva) { z.lleva.style.translate = `0 ${(z.i - z.va) * z.px}px`; z.lleva.style.zIndex = 2; return; }
  const c = document.querySelector(`.pista[data-pista="${z.p}"] > .carril`), t = document.createElement('div'); t.innerHTML = lateral[z.p]().html;
  const suyo = c.querySelector(':scope > .cuerpo') || c; // aparte de los renglones de otras escalas
  [...suyo.children].forEach((a, k) => { const b = t.children[k]; if (!b) return; if (a.tagName === 'svg') a.innerHTML = b.innerHTML; else if (a.matches('.bloque') || a.dataset.w === z.w) { a.className = b.className; a.style.cssText = b.style.cssText; if (b.dataset.v != null) a.dataset.v = b.dataset.v; a.innerHTML = b.innerHTML; a.classList.add('enmarcha'); } });
}
/** La escalera al lado del dedo: el peldaño de partida queda a la altura del toque. */
function verEscalera(z) {
  const G = $('globo'), n = z.s.length, cero = z.s.indexOf(0), [a, b] = cero > 0 && z.s[0] != null ? [Math.min(cero, z.va), Math.max(cero, z.va)] : [z.s[0] == null ? 1 : 0, z.va];
  G.hidden = false; G.className = z.px === 12 ? 'fina' : z.lleva ? 'sola' : ''; G.innerHTML = `<header><b>${esc(z.n)}</b><small>${esc(z.sub)}</small></header>${z.lleva ? `<p>${esc(z.dice(z.s[z.va]))}</p>` : `<ol style="--px:${z.px}px">${z.s.map((r, i) => `<li class="${i === z.va ? 'aca' : ''} ${r != null && i >= a && i <= b ? 'lleno' : ''}">${i === z.va || z.px > 12 ? esc(r == null ? z.sin : z.dice(r)) : ''}</li>`).reverse().join('')}</ol>`}`;
  if (z.lado == null) { const w = G.offsetWidth, h = G.offsetHeight, o = z.dedo ? 54 : 26; z.lado = z.x0 - w - o > 8 ? z.x0 - w - o : Math.min(innerWidth - w - 8, z.x0 + o); z.arriba = z.lleva ? z.y0 - h - 40 : z.y0 - (h - n * z.px) - (n - 1 - z.i + 0.5) * z.px + 6; z.arriba = Math.max(8, Math.min(innerHeight - h - 8, z.arriba)); }
  G.style.left = `${z.lado}px`; G.style.top = `${z.arriba}px`;
}
/** Con dedo o lápiz, un valor se sostiene un instante y se sube o se baja; deslizar enseguida recorre la mesa. El mouse, que ya tiene rueda, no espera. */
function enColumna(e) {
  if (ui.grafo) return false; if (marcando(e)) return true; if (e.pointerType === 'mouse') return true; if (nadaElegido()) return false; const R = e.target.closest('.cas, .imp, .subc, .rolc, .bloque')?.getBoundingClientRect(), x = xEnFila(0), [a, b] = cajaDe(unidadDe(ui.sel.w)), de = (R ? R.left : e.clientX) + x, hasta = (R ? R.right : e.clientX) + x;
  return de < b - 2 && hasta > a + 2;
}
$('pistas').addEventListener('pointerdown', (e) => { if (valor || e.button || !e.isPrimary || recorre(e)) return; const dedo = e.pointerType !== 'mouse', fijo = marcando(e), col = enColumna(e), z = (col || (dedo && marcada(e))) && valorEn(e); if (!z) return;
  const v = valor = { ...z, va: z.i, id: e.pointerId, x0: e.clientX, y0: e.clientY, dedo, col, espera: dedo && !fijo };
  if (v.espera) v.t = setTimeout(() => { if (valor !== v || dedos.size > 1) return; v.espera = false; pan = null; dejar(); if (trazada) return; navigator.vibrate?.(8); verEscalera(v); }, QUIETA);
});
/** Con el dedo, una marca puesta se toma de donde esté; en los carriles con flechas, solo en la columna elegida: ahí sostener lleva la flecha. */
const marcada = (e) => { if (ui.grafo || e.target.closest(conFlechas.map((p) => `.${p}`).join())) return false; const I = e.target.closest('.imp'); return I ? doc.imp[llave(I.dataset.w, 'imp')] != null : !!e.target.closest('.cas.on, .subc.on, .rolx, .bloque:not(.vacio)'); };
window.addEventListener('pointermove', (e) => {
  const z = valor; if (!z || e.pointerId !== z.id) return; const dy = z.y0 - e.clientY, dx = Math.abs(e.clientX - z.x0);
  if (!z.anda) {
    if (Math.hypot(dx, dy) < 6) return;
    if (z.espera || dx >= Math.abs(dy)) { // no esperó, o va de costado: recorre
      clearTimeout(z.t); valor = null; if (!trazada) $('globo').hidden = true;
      if (z.espera && z.col && Math.abs(dy) > dx && !ui.supoSostener) { ui.supoSostener = true; guardar(); avisar($t('Deslizar siempre recorre. Para cambiar un valor, mantené apretada la marca y subí o bajá.')); } return;
    }
    if (trazada) { apagar(trazada); trazada = null; }
    z.anda = true; pan = null; gesto = null; sinClic = true; cerrarFicha(); dejar(); try { $('mesa').setPointerCapture(z.id); } catch { /* el puntero ya no está */ } document.body.classList.add('subiendo'); verEscalera(z);
  }
  const i = Math.max(0, Math.min(z.s.length - 1, z.i + Math.round(dy / z.px))); if (i === z.va) return;
  z.va = i; z.vuelve(); if (i !== z.i) z.pone(z.s[i]); navigator.vibrate?.(5); repintar(z); verEscalera(z);
});
function soltarValor(si) {
  const z = valor; valor = null; clearTimeout(z?.t); if (!z?.anda) { if (z && !z.espera && !trazada) $('globo').hidden = true; return; } setTimeout(() => { sinClic = false; }, 60); document.body.classList.remove('subiendo'); $('globo').hidden = true; z.vuelve();
  if (si && z.va !== z.i) aprendido('valor'), cambiar(() => { if (z.l) ui.sel = { l: z.l, w: z.w || ui.sel.w }; z.pone(z.s[z.va]); }); else dibujar();
}
window.addEventListener('pointerup', (e) => { if (e.pointerId === valor?.id) soltarValor(true); }); window.addEventListener('pointercancel', (e) => { if (e.pointerId === valor?.id) soltarValor(false); });

// ---------- trazar una flecha ----------
// Con dedo o lápiz son dos gestos: deslizar enseguida recorre la mesa; apoyar, quedarse quieto un cuarto de segundo y recién ahí mover
// dibuja la flecha. Un toque sigue abriendo la glosa. Con mouse, que recorre con la rueda, se dibuja sin esperar.
// Se suelta donde llega, hacia adelante o hacia atrás. A lo largo se elige dónde cae; subiendo o bajando la mano, cuánto abarca ahí:
// de la palabra al poema entero. Si la llegada no está a la vista, en lo más alto de la escala («Otra parte») o esperando en un borde se
// abre el poema completo y se elige ahí, sin soltar la flecha. Al soltar se elige el nombre.
let trazada = null; const PASO = 26, QUIETA = 250;
const xEnFila = (x) => x - document.querySelector('.pista.fija > .carril').getBoundingClientRect().left, cerca = (z, us) => { const lejos = (ws) => { const [a, b] = cajaDe(ws); return Math.max(a - z, z - b, 0); }; return us.reduce((m, g) => (lejos(g) < lejos(m) ? g : m)); };
/** La palabra que está en esa altura de la línea, o la más cercana. */
const palabraEn = (x) => cerca(xEnFila(x), [...M.caja.keys()].map((w) => [w]))[0];
/** Lo mismo, con la unidad de esa medida. */
const unidadEn = (x, m = ui.medida) => cerca(xEnFila(x), m === ui.medida ? M.uni : partir(M.c.versos, m, doc.lengua));
$('pistas').addEventListener('pointerdown', (e) => {
  const c = e.target.closest(conFlechas.map((q) => `.${q} > .carril`).join()), fj = marcando(e); if (!c || recorre(e) || trazada || e.button || !e.isPrimary || ui.grafo || !conMenu() || c.querySelector('.subc')) return;
  const p = c.parentElement.dataset.pista, b = e.target.closest('.bloque[data-u]'), sale = ancla && anclaP === p, ms = !ancla && origenes(); if (!UNEN.has(p) && !sale && !ms && !fj && !e.target.closest('.bloque, .cas, .rel')) return; // en el espacio libre se recorre
  const de = sale ? ancla : ms ? ms : b ? deExtremos(b.dataset.u) : unidadEn(e.clientX), i0 = Math.max(0, MEDIDAS.findIndex(([k]) => k === medidaInicial(origenesDe(de)[0]))); const z = trazada = { px: Math.max(14, Math.min(PASO, (e.clientY - 24) / (MEDIDAS.length - i0 + 0.5))), id: e.pointerId, p, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, de, recorre: !UNEN.has(p), dedo: e.pointerType !== 'mouse', espera: e.pointerType !== 'mouse' && !fj, c, i0, k: i0 };
  if (z.espera) z.t = setTimeout(() => { if (trazada !== z) return; pan = null; navigator.vibrate?.(8); prender(z); verFlecha(z); }, QUIETA);
});
/** La flecha ya se puede llevar: se ve de dónde sale. */
function prender(z) {
  z.lista = true; document.body.classList.add('trazando'); z.c.insertAdjacentHTML('beforeend', '<svg class="trazo" width="100%" height="100%"></svg>'); z.svg = z.c.lastElementChild;
  z.bandas = [0, ...origenesDe(z.de)].map(() => $('pistas').appendChild(Object.assign(document.createElement('div'), { className: 'columna banda' })));
}
function apagar(z) { clearTimeout(z.t); if (!z.lista) return; document.body.classList.remove('trazando'); $('globo').hidden = true; z.svg.remove(); z.bandas.forEach((d) => d.remove()); }
function verFlecha(z = trazada) {
  const r = z.c.getBoundingClientRect(), de = origenesDe(z.de), y0 = UNEN.has(z.p) || z.y0 == null ? z.c.offsetHeight - 22 : Math.max(8, Math.min(z.c.offsetHeight - 8, z.y0 - r.top)), x1 = z.x - r.left, y1 = Math.max(6, Math.min(z.c.offsetHeight - 4, z.y - r.top));
  if (z.i0 != null) z.k = Math.max(0, Math.min(MEDIDAS.length, z.i0 + Math.round((z.y0 - z.y) / z.px))); z.m = MEDIDAS[Math.min(z.k ?? 0, MEDIDAS.length - 1)][0];
  z.a = z.i0 != null ? unidadEn(z.x, z.m) : unidadEn(z.x); z.w = palabraEn(z.x); const suya = saleDe(z.de, z.a), va = extremos(z.a); if (z.va !== va) { if (z.va) navigator.vibrate?.(4); z.va = va; }
  z.svg.innerHTML = de.map((q) => { // al sostener, el punto de salida; con varias partes, una flecha desde cada una
    const [a, b] = cajaDe(q), s = Math.sign(x1 - (a + b) / 2) || 1, x0 = q.length > 1 ? (s > 0 ? b : a) : (a + b) / 2, xc = (x0 + x1) / 2, yc = de.length > 1 ? Math.max(4, Math.min(y0, y1) - 16 - Math.abs(x1 - x0) * 0.22) : (y0 + y1) / 2; // varias se curvan, para que no se encimen
    const ang = Math.atan2(y1 - yc, x1 - xc), p = (d) => `${x1 - 13 * Math.cos(ang + d)} ${y1 - 13 * Math.sin(ang + d)}`;
    return `${Math.hypot(x1 - x0, y1 - y0) > 18 ? `<path d="M${x0} ${y0}Q${xc} ${yc} ${x1} ${y1}M${p(0.5)}L${x1} ${y1}L${p(-0.5)}"/>` : ''}<circle cx="${x0}" cy="${y0}" r="${z.lista && !z.anda ? 9 : 5}"/>`;
  }).join('');
  z.bandas.forEach((d, k) => { const i = !k, [m, n] = cajaDe(i ? z.a : de[k - 1]); d.style.left = `calc(var(--cab) + ${m}px)`; d.style.width = `${n - m}px`; d.hidden = i && (suya || z.k === MEDIDAS.length); });
  if (z.i0 != null) verAlcance(z, suya);
}
/** Al lado de la mano: a qué llega la flecha, con las medidas una encima de otra. La de ahora está a la altura de la mano. */
function verAlcance(z, suya) {
  const G = $('globo'), n = MEDIDAS.length + 1, otra = z.k === n - 1; G.hidden = false; G.className = 'mide';
  G.innerHTML = `<header><small>${otra ? $t('Se abre el poema completo') : suya ? $t('Llevala hasta otra parte') : $t('Llega a')}</small><b>${esc(otra || suya ? '…' : mayus(decirU(z.a)))}</b></header><ol style="--px:${z.px}px">${[...MEDIDAS, [, , , $t('Otra parte…')]].map(([, , , t], i) => `<li class="${i === z.k ? 'aca' : ''} ${i <= z.k && !otra ? 'lleno' : ''}">${t}</li>`).reverse().join('')}</ol>`;
  const w = G.offsetWidth, h = G.offsetHeight, o = z.dedo ? 54 : 30, der = z.x + o + w < innerWidth - 8;
  G.style.left = `${der ? z.x + o : Math.max(8, z.x - o - w)}px`; G.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, z.y0 - (h - n * z.px) - (n - 1 - z.i0 + 0.5) * z.px + 6))}px`;
}
/** Si se espera en «Otra parte» o contra un borde de la mesa, la llegada está más lejos: se abre el poema entero. */
function velar(z) {
  if (trazada !== z) return; if (!z.poema) {
    const b = $('mesa').getBoundingClientRect(), borde = z.x < b.left + document.querySelector('.cab').offsetWidth + 14 || z.x > b.right - 26, t = performance.now();
    if (!borde && z.k !== MEDIDAS.length) z.desde = 0; else if (!z.desde) z.desde = t; else if (t - z.desde > (borde ? 420 : 260)) abrirPoema(z);
  } else enElPoema(z);
  requestAnimationFrame(() => velar(z));
}
function abrirPoema(z) {
  z.poema = [z.x, z.y]; ancla = z.de; anclaP = z.p; reciente = ''; navigator.vibrate?.(8); $('globo').hidden = true; z.bandas.forEach((d) => d.remove());
  abrirFicha({ p: 'destino', m: 'palabra', centro: true }, { clientX: innerWidth / 2, clientY: innerHeight / 2 });
  document.body.insertAdjacentHTML('beforeend', '<svg id="hiloF"></svg>'); z.hilo = document.body.lastElementChild;
}
/** Con la flecha en la mano, sobre el poema entero: la palabra que se toca (o su sintagma, su oración…), el número del verso, o una medida para cambiarla. */
function enElPoema(z) {
  const t = document.elementFromPoint(z.x, z.y), k = t?.closest('#ficha [data-a=medidaf]')?.dataset.k, n = t?.closest('#ficha .nv')?.dataset.l, d = $('ficha'), caja = d.querySelector('.enpoema')?.getBoundingClientRect(), D = d.getBoundingClientRect(), pie = d.querySelector('.piedest')?.getBoundingClientRect().top || D.bottom, quieto = Math.hypot(z.x - z.poema[0], z.y - z.poema[1]) < 12, ya = performance.now(); if (!caja) return;
  if (k && k !== ficha.m) { if (z.chip !== k) { z.chip = k; z.chipT = ya; } else if (ya - z.chipT > 140) { ficha.m = k; navigator.vibrate?.(4); dibujarFicha(); } } else z.chip = null;
  const dentro = z.x > caja.left + 30 && z.x < caja.right + 8 && z.y > caja.top - 4 && z.y < Math.min(pie, caja.bottom + 10) && !quieto; z.w = null; z.a = null;
  if (n) { z.a = palabrasDe(lineaDe(n)).map((w) => w.id); z.w = conPeso(z.a, M.c.versos, doc.lengua)[0]; z.m = 'verso'; } else if (dentro) { z.w = cercaPoema(z.x, z.y); z.m = ficha.m; if (z.w) z.a = desdeHasta(z.w, z.w, ficha.m); }
  const va = z.a ? extremos(z.a) : ''; if (va !== z.va) { z.va = va; pintarT(z.a || []); }
  const v = !quieto && z.y > pie - 30 ? Math.min(8, (z.y - pie + 30) / 4) : !quieto && z.y < D.top + 30 && d.scrollTop ? -Math.min(8, (D.top + 30 - z.y) / 4) : 0; if (v) d.scrollTop += v;
  const de = d.querySelector('.enpoema .de')?.getBoundingClientRect(); if (de) { const x0 = de.left + de.width / 2, y0 = Math.max(D.top, Math.min(D.bottom, de.top + de.height / 2)), g = Math.atan2(z.y - y0, z.x - x0), p = (q) => `${z.x - 13 * Math.cos(g + q)} ${z.y - 13 * Math.sin(g + q)}`; z.hilo.innerHTML = `<path d="M${x0} ${y0}L${z.x} ${z.y}M${p(0.5)}L${z.x} ${z.y}L${p(-0.5)}"/><circle cx="${x0}" cy="${y0}" r="5"/>`; }
}
/** Soltar sobre una parte cierra la flecha; con «Varias», la suma; en un lugar libre, el poema queda abierto para elegir con toques. */
function soltarEnPoema(z, si) {
  z.hilo.remove(); setTimeout(() => { sinClic = false; }, 60); if (!si) { ancla = rehace = null; cerrarFicha(); return dibujar(); } if (!z.a) return dibujarFicha();
  if (ficha.m === 'palabras' && z.m !== 'verso') { sumarSuelta([z.w]); return dibujarFicha(); } if (saleDe(ancla, z.a)) return avisar($t('De ahí sale la flecha: elegí otra parte.')); unirCon(z.a, { clientX: z.x, clientY: z.y }, z.w, z.m);
}
let sigue = null; // con mouse o lápiz sin apoyar, la flecha va del origen al puntero
window.addEventListener('pointermove', (e) => {
  if (!ancla || trazada || e.pointerType === 'touch' || e.buttons) return; const c = e.target.closest?.(`.${anclaP} > .carril`); if (!c) { sigue?.svg.replaceChildren(); return; }
  if (sigue?.c !== c || !sigue.svg.isConnected) { c.insertAdjacentHTML('beforeend', '<svg class="trazo" width="100%" height="100%"></svg>'); sigue = { c, p: anclaP, svg: c.lastElementChild, bandas: [] }; }
  Object.assign(sigue, { de: ancla, x: e.clientX, y: e.clientY }); verFlecha(sigue);
});
window.addEventListener('pointermove', (e) => {
  const z = trazada; if (!z || e.pointerId !== z.id) return; z.x = e.clientX; z.y = e.clientY;
  if (!z.anda) {
    const dx = Math.abs(z.x - z.x0), dy = Math.abs(z.y - z.y0); if (Math.hypot(dx, dy) < 6) return; if (!z.lista && (z.espera || ((z.recorre || valor) && dy > dx))) { clearTimeout(z.t); trazada = null; return; } // no esperó: recorre
    z.anda = true; pan = null; gesto = null; sinClic = true; cerrarFicha(); dejar(); try { $('mesa').setPointerCapture(z.id); } catch { /* el puntero ya no está */ }
    if (!z.lista) prender(z); requestAnimationFrame(() => velar(z));
  }
  if (!z.poema) verFlecha();
});
function soltarFlecha(si) {
  const z = trazada; trazada = null; if (!z) return; apagar(z); if (z.poema) return soltarEnPoema(z, si); if (!z.anda && !(z.lista && si && z.de.partes && !ancla)) return; sinClic = true; setTimeout(() => { sinClic = false; }, 60);
  if (!z.anda && z.de.some((w) => z.a.includes(w))) return anclar(z.de, { clientX: z.x, clientY: z.y }, z.p);
  if (!si || saleDe(z.de, z.a)) { dibujar(); if (si) avisar($t('Para unir, llevá la flecha hasta otra parte. Subiendo la mano, abarca más: una oración, un verso, una estrofa.')); return; }
  aprendido('flecha'); ancla = z.de; anclaP = z.p; unirCon(z.a, { clientX: z.x, clientY: z.y }, z.w, z.m);
}
window.addEventListener('pointerup', (e) => { if (e.pointerId === trazada?.id) soltarFlecha(true); }); window.addEventListener('pointercancel', (e) => { if (e.pointerId === trazada?.id) soltarFlecha(false); });

// ---------- deslizar en el poema para elegir varias partes ----------
let tramea = null;
const enPoema = (x, y) => document.elementFromPoint(x, y)?.closest?.('.enpoema [data-w]')?.dataset.w, pintarT = (ws) => { const va = new Set([...ws, ...(ficha?.sel || []).flatMap((q) => q.ws)]); document.querySelectorAll('.enpoema [data-w]').forEach((b) => b.classList.toggle('va', va.has(b.dataset.w))); };
/** Entre palabras, en el blanco o fuera de la ventanita, vale la palabra más cercana: así la selección no se corta. */
function cercaPoema(x, y) {
  const d = $('ficha').getBoundingClientRect(), pie = document.querySelector('.piedest'), y1 = Math.max(d.top + 8, Math.min((pie?.getBoundingClientRect().top || d.bottom) - 8, y)); const w = enPoema(x, y1); if (w) return w;
  let m = null, min = Infinity; for (const b of document.querySelectorAll('.enpoema [data-w]')) { const r = b.getBoundingClientRect(), k = Math.max(r.top - y1, y1 - r.bottom, 0) * 4 + Math.max(r.left - x, x - r.right, 0); if (k < min) { min = k; m = b.dataset.w; } } return m;
}
function estirarT() { const z = tramea, w = cercaPoema(z.x, z.y); if (!w || (w === z.b && z.anda)) return; if (w === z.a && !z.anda) return; if (!z.anda) $('ficha').setPointerCapture?.(z.id); z.b = w; z.anda = true; pintarT(desdeHasta(z.a, w, 'palabra')); }
/** Cerca del borde de la ventanita el poema corre solo y la selección sigue creciendo. */
function correrT() {
  const z = tramea; if (!z?.anda) { if (z) requestAnimationFrame(correrT); return; } const f = $('ficha'), d = f.getBoundingClientRect(), b = document.querySelector('.piedest')?.getBoundingClientRect().top ?? d.bottom, v = z.y > b - 36 ? z.y - b + 36 : z.y < d.top + 36 ? z.y - d.top - 36 : 0;
  if (v) { const y = f.scrollTop; f.scrollTop += Math.max(-9, Math.min(9, v / 4)); if (f.scrollTop !== y) estirarT(); } requestAnimationFrame(correrT);
}
$('ficha').addEventListener('touchmove', (e) => { if (tramea && e.cancelable) e.preventDefault(); }, { passive: false });
$('ficha').addEventListener('pointerdown', (e) => { const w = ficha?.p === 'destino' && !e.button && enPoema(e.clientX, e.clientY); if (w && e.isPrimary) { tramea = { id: e.pointerId, a: w, b: w, x: e.clientX, y: e.clientY }; requestAnimationFrame(correrT); } });
window.addEventListener('pointermove', (e) => {
  if (tramea && e.pointerId === tramea.id) { tramea.x = e.clientX; tramea.y = e.clientY; estirarT(); }
  else if (ficha?.p === 'destino' && e.pointerType === 'mouse') { const w = enPoema(e.clientX, e.clientY); pintarT(w ? desdeHasta(w, w, ficha.m) : []); }
});
window.addEventListener('pointerup', (e) => { const z = tramea; if (!z || e.pointerId !== z.id) return; tramea = null; if (z.anda && ficha?.p === 'destino') { sinClic = true; setTimeout(() => { sinClic = false; }, 60); if (ficha.m === 'palabras') sumarSuelta(desdeHasta(z.a, z.b, 'palabra')); else sumarParte(desdeHasta(z.a, z.b, 'palabra'), z.b); dibujarFicha(); } });
window.addEventListener('pointercancel', (e) => { if (e.pointerId === tramea?.id) { tramea = null; pintarT([]); } });

// ---------- elegir varias partes en la fila de las palabras ----------
// Un toque elige una y empieza de nuevo. Quedarse quieto un instante suma: soltar ahí suma esa palabra; seguir sin
// levantar suma las de al lado. Con mouse, arrastrar elige de corrido y mayúsculas o control suman. Una elegida se saca igual.
let suma = null;
const pintarFila = () => { const va = new Set(varias?.flat() || []); document.querySelectorAll('.fija .s').forEach((q) => q.classList.toggle('sel', va.has(q.dataset.w))); document.querySelectorAll('.tirador, #pistas > .columna').forEach((q) => q.remove()); document.querySelectorAll('.fija .elegido').forEach((q) => q.classList.remove('elegido')); $('pistas').insertAdjacentHTML('beforeend', (varias || []).map((q) => { const [a, b] = cajaDe(q); return `<div class="columna" style="left:calc(var(--cab) + ${a}px);width:${b - a}px"></div>`; }).join('')); };
/** Las partes con las que se empieza a sumar: las que se eligieron en esta fila y siguen a la vista. */
const yaEstan = () => (nadaElegido() || enFila !== claveSel() ? [] : varias || [unidadDe(ui.sel.w)]);
function sumarFila(z) {
  const nueva = desdeHasta(z.w, z.b, ui.medida), quita = z.b === z.w && z.base.find((q) => q.includes(z.w));
  varias = quita ? z.base.filter((q) => q !== quita) : [...z.base.filter((q) => !q.some((w) => nueva.includes(w))), nueva];
}
$('pistas').addEventListener('pointerdown', (e) => {
  const s = e.target.closest('.fija .s[data-w]'); if (!s || suma || ancla || e.button || !e.isPrimary || ui.grafo || ui.foco === 'explorar') return;
  const mouse = e.pointerType === 'mouse', z = suma = { id: e.pointerId, w: s.dataset.w, b: s.dataset.w, x: e.clientX, x0: e.clientX, y0: e.clientY, mouse, base: !mouse || e.shiftKey || e.ctrlKey || e.metaKey ? yaEstan() : [] };
  z.t = setTimeout(() => { if (suma !== z) return; pan = null; z.lista = true; if (mouse) z.base = yaEstan(); navigator.vibrate?.(8); sumarFila(z); pintarFila(); }, QUIETA);
});
function correrFila(z) { // cerca del borde el poema corre y la selección sigue
  if (suma !== z) return; const m = $('mesa'), r = m.getBoundingClientRect(), a = r.left + m.querySelector('.cab').offsetWidth + 24, b = r.right - 30, v = z.x > b ? z.x - b : z.x < a ? z.x - a : 0;
  if (v) { m.scrollLeft += Math.max(-10, Math.min(10, v / 3)); llevarFila(z); } requestAnimationFrame(() => correrFila(z));
}
function llevarFila(z) { const w = palabraEn(z.x); if (w === z.b) return; z.b = w; navigator.vibrate?.(4); sumarFila(z); pintarFila(); }
window.addEventListener('pointermove', (e) => {
  const z = suma; if (!z || e.pointerId !== z.id) return; z.x = e.clientX; const d = Math.hypot(e.clientX - z.x0, e.clientY - z.y0);
  if (!z.anda) { if (d < 6) return; if (!z.lista && !z.mouse) { clearTimeout(z.t); suma = null; return; } clearTimeout(z.t); z.lista = z.anda = true; pan = null; try { $('mesa').setPointerCapture(z.id); } catch { /* el puntero ya no está */ } requestAnimationFrame(() => correrFila(z)); }
  llevarFila(z);
});
/** Al terminar de elegir una parte se abre su ficha, como al tocar una palabra. */
function fichaDeParte(u, y) {
  if (!explicando() || u.length < 2) return; const m = $('mesa'), r = m.getBoundingClientRect(), [a, b] = cajaDe(u), cab = m.querySelector('.cab').offsetWidth;
  reciente = ''; abrirFicha({ p: 'palabra', w: ui.sel.w }, { clientX: Math.max(r.left + cab, Math.min(r.right, r.left + cab + (a + b) / 2 - m.scrollLeft)), clientY: y });
}
function soltarSuma(si) {
  const z = suma; suma = null; if (!z) return; clearTimeout(z.t); if (!z.lista && !(z.mouse && z.base.length)) return; aprendido('suma'); if (!z.lista) sumarFila(z);
  sinClic = true; setTimeout(() => { sinClic = false; }, 60); cerrarFicha(); const vs = si ? varias : z.base;
  if (!vs?.length) { suelta = ''; return soltarSeleccion(); }
  const u = vs.at(-1); elegirU(u); varias = vs; enFila = claveSel(); dibujar();
  if (si && vs.length === 1) { fichaDeParte(u, z.y0); varias = vs; enFila = claveSel(); }
  if (si) avisar(vs.length > 1 ? $t`Elegidas: ${decirPartes(reunir(vs))}. Para unirlas, apoyá en la fila de Relaciones la parte a la que van.` : $t`Elegida: ${decirU(u)}. Mantené apretada otra para sumarla.`);
}
window.addEventListener('pointerup', (e) => { if (e.pointerId === suma?.id) soltarSuma(true); }); window.addEventListener('pointercancel', (e) => { if (e.pointerId === suma?.id) soltarSuma(false); });

// ---------- estirar la columna ----------
// Los dos bordes de la columna se llevan de palabra en palabra: así se elige cualquier grupo, también a través de los versos.
let estira = null;
$('pistas').addEventListener('pointerdown', (e) => {
  const t = e.target.closest('.tirador'); if (!t || e.button || !e.isPrimary) return; e.stopPropagation(); e.preventDefault();
  const u = unidadDe(ui.sel.w); estira = { id: e.pointerId, x0: e.clientX, fija: t.dataset.t === '1' ? u[0] : u.at(-1), era: ui.tramo }; cancelAnimationFrame(inercia); pan = null;
}, true);
window.addEventListener('pointermove', (e) => {
  const z = estira; if (!z || e.pointerId !== z.id) return; if (!z.anda) { if (Math.abs(e.clientX - z.x0) < 5) return; z.anda = true; sinClic = true; cerrarFicha(); try { $('mesa').setPointerCapture(z.id); } catch { /* el puntero ya no está */ } }
  const x = e.clientX - document.querySelector('.pista.fija > .carril').getBoundingClientRect().left, lejos = ([a, b]) => Math.max(a - x, x - b, 0), w = [...M.caja].reduce((m, q) => (lejos(q[1]) < lejos(m[1]) ? q : m))[0];
  if (w === z.w) return; z.w = w; const ws = entre(M.c.versos, z.fija, w); ui.tramo = ws; if (!ws.includes(ui.sel.w)) ui.sel = { l: versoCon(z.fija).id, w: z.fija };
  navigator.vibrate?.(4); M.uni = partir(M.c.versos, ui.medida, doc.lengua, ws); // mientras dura, solo se mueve la columna
  const [a, b] = cajaDe(ws); const c = document.querySelector('.columna'); if (c) { c.style.left = `calc(var(--cab) + ${a}px)`; c.style.width = `${b - a}px`; }
  document.querySelectorAll('.tirador').forEach((q) => { q.style.left = `${q.dataset.t === '1' ? b : a}px`; }); document.querySelectorAll('.fija .s').forEach((q) => q.classList.toggle('sel', ws.includes(q.dataset.w)));
});
function soltarEstira(si) { const z = estira; estira = null; if (!z?.anda) return; setTimeout(() => { sinClic = false; }, 60); if (!si) ui.tramo = z.era; cambiar.ult = null; dibujar(); if (si && ui.tramo) fichaDeParte(ui.tramo, 0); }
window.addEventListener('pointerup', (e) => { if (e.pointerId === estira?.id) soltarEstira(true); }); window.addEventListener('pointercancel', (e) => { if (e.pointerId === estira?.id) soltarEstira(false); });
$('pistas').addEventListener('click', (e) => { // un toque sin mover: vale para la palabra que está debajo
  if (!e.target.closest('.tirador')) return; e.stopImmediatePropagation(); document.elementsFromPoint(e.clientX, e.clientY).find((q) => q.matches('.s'))?.click();
}, true);

// ---------- mover un carril con la mano ----------
// Dedo y lápiz tienen dos gestos que no se confunden: apoyar y quedarse quieto (un tercio de segundo) levanta el carril;
// deslizar enseguida desplaza la mesa y no levanta nada. Con mouse, que ya tiene rueda, alcanza con arrastrar.
let lleva = null, sinClic = false, gesto = null, volando = false;
const ESPERA = 320, QUIETO = matchMedia('(prefers-reduced-motion: reduce)'), CURVA = 'cubic-bezier(.2,.8,.2,1)';
const enLinea = () => [...document.querySelectorAll('#pistas .pista[data-pista]')];
/** Lugar libre: de ahí se puede levantar el carril. Sobre una palabra o un signo, no. */
const libre = (t) => (t.closest(conFlechas.map((p) => `.${p} > .carril`).join()) && conMenu() ? false : t.closest('.cab') ? !t.closest('select, input') : t.matches('.carril, .carril > svg, .cas, .subc:not(.on), .nido, .nido *, .cuerpo, .cuerpo > svg, .imp, .i:not(.on), .rolc, .prc, .raya, .bloque.vacio, .pf'));
/** Anota dónde está cada carril y, cuando la pantalla ya cambió, lo lleva desde ahí hasta su lugar nuevo. */
function volar(suelto) {
  if (volando || QUIETO.matches) return;
  const de = new Map(enLinea().map((e) => [e.dataset.pista, e.getBoundingClientRect().top])); volando = true;
  requestAnimationFrame(() => {
    volando = false;
    for (const e of enLinea()) {
      const y = de.get(e.dataset.pista), d = y == null ? 0 : y - e.getBoundingClientRect().top;
      if (y == null) e.animate({ opacity: [0, 1] }, 240);
      else if (Math.abs(d) > 1 || e.dataset.pista === suelto) {
        e.classList.toggle('posa', e.dataset.pista === suelto);
        e.animate({ translate: [`0 ${d}px`, '0 0'] }, { duration: 280, easing: CURVA }).onfinish = () => e.classList.remove('posa');
      }
    }
  });
}
function levantar() {
  const l = lleva, m = $('mesa'), hs = [...$('pistas').children].filter((c) => c.matches('.pista:not(.fija, .barra, .mas)')); if (!l || !hs.includes(l.el)) return;
  clearTimeout(l.t); l.el.classList.remove('porsalir'); l.va = true; sinClic = true; gesto = null; cerrarFicha();
  l.filas = hs.map((el) => ({ el, p: el.dataset.pista, y: el.offsetTop, h: el.offsetHeight, k: 0 })); l.i = hs.indexOf(l.el);
  l.top = l.filas[l.i].y; l.h = l.filas[l.i].h; l.sc = m.scrollTop; l.y0 = l.y;
  l.hueco = $('pistas').appendChild(Object.assign(document.createElement('div'), { id: 'hueco' })); l.hueco.style.cssText = `top:${l.top}px;height:${l.h}px`;
  l.el.style.transformOrigin = `${l.x - l.el.getBoundingClientRect().left}px 50%`; l.el.classList.add('alzada'); document.body.classList.add('llevando');
  try { m.setPointerCapture(l.id); } catch { /* el puntero ya no está */ }
  navigator.vibrate?.(8); seguir(); requestAnimationFrame(andar);
}
/** El carril va con la mano; los que pasa se corren y el hueco muestra dónde va a quedar. */
function seguir() {
  const l = lleva, d = l.y - l.y0 + $('mesa').scrollTop - l.sc, t = l.top + d, b = t + l.h; let y = l.top;
  l.el.style.translate = `0 ${d - 3}px`;
  l.filas.forEach((f, j) => {
    const medio = f.y + f.h / 2, k = j > l.i && b > medio ? -l.h : j < l.i && t < medio ? l.h : 0;
    if (k !== f.k) { f.k = k; f.el.style.translate = k ? `0 ${k}px` : ''; }
    if (k < 0) y = f.y + f.h - l.h;
  });
  const antes = l.filas.find((f) => f.k > 0); if (antes) y = antes.y;
  l.antes = l.filas.find((f, j) => f.p && (j < l.i ? f.k > 0 : j > l.i && !f.k))?.p ?? null;
  l.hueco.style.top = `${y}px`; l.fin = y;
}
function andar() { // cerca del borde, la mesa se desplaza sola
  if (!lleva?.va) return;
  const m = $('mesa'), b = m.getBoundingClientRect(), a = b.top + (document.querySelector('.pista.fija')?.offsetHeight || 0) + 40, z = b.bottom - 40, v = lleva.y < a ? lleva.y - a : lleva.y > z ? lleva.y - z : 0;
  if (v) { m.scrollTop += Math.max(-18, Math.min(18, v / 3)); seguir(); }
  requestAnimationFrame(andar);
}
function soltarCarril(si) {
  const l = lleva; dejar(); if (!l?.va) return;
  setTimeout(() => { sinClic = false; }, 60);
  const m = $('mesa'), y = l.fin - m.scrollTop + m.getBoundingClientRect().top, ps = plana(), cambia = si && l.antes !== (ps[ps.indexOf(l.p) + 1] ?? null);
  volar(l.p);
  document.body.classList.remove('llevando'); l.hueco.remove(); l.el.classList.remove('alzada'); for (const f of l.filas) f.el.style.translate = '';
  if (cambia) moverCarril(l.p, (q) => colocar(q, l.p, l.antes), y);
}
$('pistas').addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.pista[data-pista]');
  if (!el || lleva || valor || trazada || (ui.marca && enCarril(e)) || e.button || !e.isPrimary || !libre(e.target) || (ui.trazo && e.target.closest('.traza .carril'))) return;
  const dedo = e.pointerType !== 'mouse'; if (!dedo && e.target.closest('.asa')) e.preventDefault();
  lleva = { p: el.dataset.pista, el, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId, dedo };
  if (dedo) { lleva.t = setTimeout(levantar, ESPERA); el.classList.add('porsalir'); }
});
/** Fue un desliz o un toque: el carril no se levanta. */
function dejar() { clearTimeout(lleva?.t); lleva?.el.classList.remove('porsalir'); lleva = null; }
window.addEventListener('pointermove', (e) => {
  if (!lleva || e.pointerId !== lleva.id) return; const l = lleva; l.x = e.clientX; l.y = e.clientY;
  if (l.va) return seguir();
  const dx = Math.abs(l.x - l.x0), dy = Math.abs(l.y - l.y0);
  if (l.dedo ? Math.hypot(dx, dy) > 8 : dx > 9 && dx > dy) dejar(); else if (!l.dedo && dy >= 6) levantar();
});
window.addEventListener('pointerup', (e) => { if (e.pointerId === lleva?.id) soltarCarril(true); }); window.addEventListener('pointercancel', (e) => { if (e.pointerId === lleva?.id) soltarCarril(false); });
window.addEventListener('click', (e) => { if (sinClic) { e.stopPropagation(); e.preventDefault(); } }, true);

// ---------- marcar: el lápiz queda en una capa ----------
// Con una capa fijada, todo lo que se hace en ella marca y el poema no se desplaza; las demás solo sirven para recorrer.
// Si se marca con lápiz, el dedo recorre también ahí: una mano escribe y la otra mueve la hoja.
const enCarril = (e) => e.target.closest?.('.pista[data-pista] > .carril')?.parentElement.dataset.pista;
const marcando = (e) => !!ui.marca && enCarril(e) === ui.marca.p && !(e.pointerType === 'touch' && ui.marca.lapiz);
const recorre = (e) => !!ui.marca && !!enCarril(e) && !marcando(e);
/** Las capas donde deslizar puede decir algo: subir un valor, repetirlo o llevar una flecha. */
const FIJABLES = new Set([...Object.keys(POR_PALABRA), ...Object.keys(PROPIA), ...conFlechas, 'relevancia', 'isos', 'actantes', 'energia']);
const conDoble = (p) => p in DOBLES && (!leyendo() || (p === 'energia' && hayBusca(doc, p)));
function marcar(p, k, e) {
  const ya = ui.marca?.p === p && ui.marca.k === k; ui.marca = ya ? null : { p, k, lapiz: e?.pointerType === 'pen' }; ui.trazo = !ya && p === 'energia' ? k || 'oigo' : null; ui.dist = null; cerrarFicha(); if (ya) return; medirComo(p);
  const q = GRAMATICA[p] ? $t('tocá para elegir, deslizá de costado para repetir la misma marca') : conFlechas.includes(p) ? $t('deslizá para llevar una flecha') : p === 'energia' ? $t('dibujá la curva') : p === 'isos' ? $t('deslizá por las casillas') : $t('deslizá hacia arriba o abajo para cambiar un valor, de costado para repetirlo');
  const f = GRAMATICA[p] ? 'gram' : conFlechas.includes(p) ? 'flecha' : p === 'energia' || p === 'isos' ? p : 'valor'; ui.supoMarca ||= []; if (ui.supoMarca.includes(f)) return; ui.supoMarca.push(f); // se dice una vez por cada clase de gesto
  avisar($t`${NOMBRES[p]}: ${q}. Para recorrer el poema, usá otra fila o dos dedos.`);
}
/** Antes de dibujar: si la capa fijada ya no está a la vista, se suelta; y queda delante la lectura que se está marcando. */
function acomodar() {
  if (ui.marca && (ui.grafo || !ui.orden.includes(ui.marca.p) || callada(ui.marca.p))) ui.marca = ui.trazo = null; if (ui.marca?.k === 'busco' && !conDoble(ui.marca.p)) ui.marca.k = null;
  mostrar(doc, ui.marca?.k === 'busco' ? ui.marca.p : null); $('pistas').classList.toggle('marcando', !!ui.marca);
}
const diceMarcando = () => (ui.marca.k === 'busco' ? $t('marcando lo que busco') : ui.marca.k === 'oigo' ? $t('marcando lo que oigo') : $t('marcando'));
function botonesMarca(p) {
  if (!FIJABLES.has(p)) return ''; const b = (k, t, l) => `<button data-a="marcar" data-p="${p}" data-k="${k}" aria-pressed="${ui.marca?.p === p && (ui.marca.k || '') === k}" title="${l}">${t}</button>`;
  return conDoble(p) ? b('busco', $t('Busco'), $t('Marcar lo que quise que hiciera')) + b('oigo', $t('Oigo'), $t('Marcar lo que hace cuando lo leo')) : b('', $t('Marcar'), $t('Fijar el lápiz en esta capa: el poema no se mueve'));
}
window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'pen' && ui.marca && enCarril(e) === ui.marca.p) ui.marca.lapiz = true; }, true);
window.addEventListener('click', (e) => {
  if (!ui.marca || sinClic) return;
  if (e.target.closest?.('#barra button:not(#deshacer, #rehacer, #cerca, #lejos, #glosas, #verpanel), [data-a=informe]')) { ui.marca = ui.trazo = null; return dibujar(); } // se va a mirar otra cosa
  if (!recorre(e)) return; e.stopImmediatePropagation(); e.preventDefault(); const n = NOMBRES[ui.marca.p]; avisar(enCarril(e) === ui.marca.p ? $t('Marcás con el lápiz; el dedo recorre.') : $t`Estás marcando en ${n}. Para tocar otra capa, soltá primero su botón.`);
}, true);
// De costado, la marca de la primera parte se repite en las que se van tocando.
let pinta = null; const brocha = {};
const repite = (p) => p !== 'isos' && p !== 'personajes' && !conFlechas.includes(p) && (!!POR_PALABRA[p] || conEscala(p)), unidadesDe = (p) => (PROPIA[p] ? partesDe().map((q) => q.ws) : M.uni);
function leerMarca(p, ws) {
  const z = PROPIA[p]; if (z) { const o = objetoDe(ws, escalaP(ws)), v = z === 'lec' ? o.lec?.e : o[z]; return v == null ? null : { v, g: o.gra?.[z] }; }
  const c = campoDe(p), k = planoEn(ws, escalaU(ws)); return k && doc[c][k] != null ? { v: doc[c][k], g: doc.gra[c]?.[k] } : null;
}
function ponerMarca(p, ws, x) {
  const z = PROPIA[p]; if (z) { const o = objetoDe(ws, escalaP(ws), true); if (z === 'lec') o.lec = { t: '', ...o.lec, e: x.v }; else o[z] = x.v; if (x.g != null) (o.gra ||= {})[z] = x.g; else if (o.gra) delete o.gra[z]; return; }
  const c = campoDe(p), k = planoEn(ws, escalaU(ws), true); sinGrado(doc, c, k); doc[c][k] = x.v; if (x.g != null) (doc.gra[c] ||= {})[k] = x.g;
}
$('pistas').addEventListener('pointerdown', (e) => { if (pinta || e.button || !e.isPrimary || !marcando(e) || !repite(ui.marca.p)) return; const us = unidadesDe(ui.marca.p), de = cerca(xEnFila(e.clientX), us); pinta = { id: e.pointerId, p: ui.marca.p, x0: e.clientX, y0: e.clientY, i: us.indexOf(de), k: 'repite' + e.timeStamp }; });
window.addEventListener('pointermove', (e) => {
  const z = pinta; if (!z || e.pointerId !== z.id) return; if (valor?.anda) { pinta = null; return; }
  if (!z.anda) {
    const dx = Math.abs(e.clientX - z.x0); if (dx < 9 || dx < Math.abs(e.clientY - z.y0)) return; valor = null; sinClic = true; z.anda = true; z.x = leerMarca(z.p, unidadesDe(z.p)[z.i]) || brocha[z.p]; cerrarFicha(); try { $('mesa').setPointerCapture(z.id); } catch { /* el puntero ya no está */ }
    if (!z.x) { z.nada = true; return avisar($t('Primero marcá una parte; después, deslizando de costado, la misma marca se repite en las demás.')); } brocha[z.p] = z.x;
  }
  if (z.nada) return; const us = unidadesDe(z.p), j = us.indexOf(cerca(xEnFila(e.clientX), us)); if (j === z.i || j < 0) return;
  const van = us.slice(Math.min(z.i, j), Math.max(z.i, j) + 1); z.i = j; navigator.vibrate?.(4); cambiar(() => van.forEach((ws) => ponerMarca(z.p, ws, z.x)), z.k);
});
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, (e) => { if (e.pointerId !== pinta?.id) return; if (pinta.anda) { cambiar.ult = null; setTimeout(() => { sinClic = false; }, 60); } pinta = null; });

// ---------- lo que busco y lo que oigo ----------
/** Las palabras de una clave: una palabra, un verso o una parte. */
const deClave = (k) => { if (M.caja.has(k)) return [k]; const l = vivos().find((x) => x.id === k); if (l) return palabrasDe(l).map((w) => w.id); const q = doc.planos.find((x) => x.id === k), u = q ? q.u : k[0] === '{' ? JSON.parse(k) : null; return u ? abrirUnidad(u, M.c.versos, idsV()) : []; };
/** Dónde no coinciden, hoy, en el poema que está a la vista. */
const lejanas = (p) => distancias(doc, p).map((q) => ({ ...q, ws: deClave(q.k) })).filter((q) => q.ws.length);
function decirLado(p, { v, g }, n) {
  const t = v == null ? '' : p === 'tension' ? DICHO.tension[v] : p === 'estructura' ? lista(v.split(',').map((f) => FUNCION[f]?.n.toLowerCase() || f)) : POR_PALABRA[p].v.find((q) => q[0] === v)?.[1].toLowerCase() || '';
  return [t, g == null || v === '0' ? '' : n ? $t`${Math.round(g)} de 10` : enEscala(g)].filter(Boolean).join(', ');
}
/** Las dos juntas. Si con palabras se dirían igual, se dicen con el número. */
function decirDos(p, a, b) { const f = (n) => [a, b].map((x) => decirLado(p, x, n)), q = f(false); return q[0] === q[1] ? f(true) : q; }
function botonDistancia(p) {
  if (!conDoble(p)) return ''; const { busco, oigo } = dosLecturas(doc, p); if (![...busco.keys()].some((k) => oigo.has(k))) return ''; const n = lejanas(p).filter((q) => !q.dejada).length;
  return `<button class="distan" data-a="distancia" data-p="${p}" aria-pressed="${ui.dist === p}" title="${$t('Dónde lo que busco y lo que oigo no coinciden')}">${n ? $t`Distancia: ${n}` : $t('Sin distancia')}</button>`;
}
function panelDoble(p) {
  if (!conDoble(p)) return ''; const b = (k, t) => `<button data-a="marcar" data-p="${p}" data-k="${k}" aria-pressed="${ui.marca?.p === p && ui.marca.k === k}">${t}</button>`, bd = botonDistancia(p);
  const cab = `<div class="fila doblef">${p === 'energia' ? '' : b('busco', $t('Lo que busco')) + b('oigo', $t('Lo que oigo'))}${bd}</div>`; if (ui.dist !== p) return cab;
  const D = lejanas(p), van = D.filter((q) => !q.dejada), dos = D.filter((q) => q.dejada), { busco, oigo } = dosLecturas(doc, p), faltan = [...busco.keys()].filter((k) => !oigo.has(k)).map(deClave).filter((ws) => ws.length), bt = (a, k, t) => `<button data-a="${a}" data-p="${p}" data-k="${esc(k)}">${t}</button>`;
  return `${cab}<div class="lejanas">${van.length ? $t('<p class="tenue">Ninguna está mal: podés cambiar el verso, cambiar lo que buscabas o dejar las dos.</p>') + van.map((q) => `<section><p><button class="lugar" data-a="dver" data-k="${esc(q.k)}">${esc(mayus(decirU(q.ws)))}</button></p><p>${(([a, b]) => `${$t('Busco')}: <b>${esc(a)}</b>. ${$t('Oigo')}: <b>${esc(b)}</b>.`)(decirDos(p, q.busco, q.oigo))}</p><div class="fila">${bt('dverso', q.k, $t('Cambiar el verso'))}${bt('dbusca', q.k, $t('Buscar lo que oigo'))}${bt('ddeja', q.k, $t('Dejar las dos'))}</div></section>`).join('') : `<p>${$t('Lo que buscás y lo que oís coinciden en todo lo marcado dos veces.')}</p>`}${dos.length ? `<p class="tenue">${$t('Conservás las dos en')} ${dos.map((q) => bt('ddeja', q.k, esc(decirU(q.ws)))).join(' ')}</p>` : ''}${faltan.length ? `<p class="tenue">${$t('Falta oír')}: ${esc(faltan.slice(0, 8).map(decirU).join(', '))}${faltan.length > 8 ? '…' : ''}.</p>` : ''}</div>`;
}
/** Lo que se busca, en línea cortada, sobre lo que se oye. Mientras se marca una de las dos, la otra no se ve: oír con la intención delante es oír lo que se quiso decir. */
function conSombra(p, L, abierto) {
  if (p === 'energia' || !(p in DOBLES) || ui.marca?.p === p || !hayBusca(doc, p)) return L;
  const lejos = ui.dist === p ? new Set(lejanas(p).map((q) => q.k)) : null, ig = (k) => (lejos && !lejos.has(k) ? ' igual' : ''), c = DOBLES[p], casas = c === 'ten' || c === 'fun' ? null : casasDe(c); let { html, h } = L, extra = '', fila = '';
  if (lejos) { // lo que coincide queda en segundo plano
    const de = new Map((casas || partesDe()).map((q) => [casas ? q.w : `${q.l}/${q.u}`, q.k])), clave = (r) => { const d = (n) => r.match(new RegExp(`data-${n}="([^"]*)"`))?.[1]; if (casas) return de.get(d('w')); if (c === 'ten') return de.get(`${d('i')}/${d('u') || ''}`); const q = d('q') && !/data-a="ververso"/.test(r) && doc.funs.find((x) => x.id === d('q')); return q ? (q.u.v?.length === 1 ? q.u.v[0] : JSON.stringify(q.u)) : d('i'); };
    html = html.replace(/<button class="((?:cas|imp|subc|bloque)\b[^"]*)"([^>]*)>/g, (t, cl, r) => (lejos.has(clave(r)) ? t : `<button class="${cl} igual"${r}>`));
  }
  const pas = (k, x0, x1, t, y = 0) => { if (t) fila += `<i class="bus pastilla${ig(k)}" style="left:${x0 + 2}px;width:${x1 - x0 - 4}px;top:${h + 22 + y * 28}px"><span>${esc(mayus(t))}</span></i>`; };
  girar(doc, p, true);
  try {
    if (casas) for (const { k, b: [a, b] } of casas) {
      const v = doc[c][k]; if (v == null) continue; const m = (a + b) / 2;
      if (p === 'valencia' && !abierto) extra += `<i class="bus aro${ig(k)}" style="left:${m - 16}px;top:${{ '+': 8, 0: 30, '-': 52 }[v] - 4}px"></i>`;
      else if (p === 'relevancia') extra += `<i class="bus alza${ig(k)}" style="left:${a + (b - a) * 0.2}px;width:${(b - a) * 0.6}px;top:${110 - v * 9}px;height:${v * 9}px"></i>`;
      else pas(k, a, b, decirLado(p, { v }));
    } else if (c === 'ten') {
      const P0 = partesDe(), ys = curvaTension(P0.map((f) => f.o.ten ?? null), P0.map((f) => gradoVerso(f.o, 'ten'))); P0.forEach((f, i) => { if (ys[i] != null) pas(f.k, f.x, f.x + f.an, decirLado(p, { v: f.o.ten, g: gradoVerso(f.o, 'ten') })); });
    } else {
      for (const f of M.versos) { const ws = palabrasDe(f.l).map((w) => w.id); pas(f.l.id, f.x, f.x + Math.max(1, f.v.sil.length) * ui.U, lista(funsDe(ws).map((z) => FUNCION[z.f].n))); }
      const o = doc.funs.map((q) => ({ q, ws: abrirUnidad(q.u, M.c.versos, idsV()) })).filter((x) => x.ws.length && versosDe(x.ws, M.c.versos)?.length !== 1).map((x) => { const [x0, x1] = cajaDe(x.ws); return { ...x, x0, x1 }; }), en = renglones(o, 0); o.forEach((x, i) => pas(JSON.stringify(x.q.u), x.x0, x.x1, FUNCION[x.q.f].n, 1 + en[i])); fila && (h += o.length ? (Math.max(...en) + 1) * 28 : 0);
    }
  } finally { girar(doc, p, true); }
  return { ...L, h: fila ? h + 54 : h, html: html + extra + (fila ? `<div class="rotulo" style="top:${L.h}px"><span>${$t('Lo que busco')}</span></div>${fila}` : '') };
}
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || guiando) return; if (trazada) soltarFlecha(false); else if (ancla) { ancla = rehace = null; cerrarFicha(); dibujar(); } else if (estira) soltarEstira(false); else if (valor?.anda) soltarValor(false); else if (lleva?.va) soltarCarril(false); else if (ficha) { cerrarFicha(); } else if (ui.marca && !document.querySelector('dialog[open]')) { ui.marca = ui.trazo = null; dibujar(); } else if (!document.querySelector('dialog[open]') && !e.target.closest('input, textarea, select, #panel')) soltarSeleccion(); });
// Mientras se lleva un carril o se pinta, la mesa no se desplaza; y nunca se selecciona texto como en un documento.
$('mesa').addEventListener('touchmove', (e) => { if (e.cancelable && (lleva?.va || valor?.anda || trazada?.lista || estira || suma?.lista || (gesto && !gesto.tap))) e.preventDefault(); }, { passive: false });
for (const t of ['selectstart', 'contextmenu', 'dragstart']) document.addEventListener(t, (e) => { const n = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (!n?.closest('input, textarea') && (t !== 'contextmenu' || n?.closest('#mesa, #pagina'))) e.preventDefault(); });

// ---------- recorrer la mesa: de a un eje por vez ----------
// El primer movimiento decide si se va en vertical o en horizontal, y ese eje queda hasta levantar el dedo: la otra
// dirección no se mueve, así que la fila o la columna que se está mirando no flota. Al soltar, sigue y frena sola.
let pan = null, inercia = 0;
const EJES_MESA = { x: ['clientX', 'scrollLeft'], y: ['clientY', 'scrollTop'] };
$('mesa').addEventListener('pointerdown', (e) => {
  cancelAnimationFrame(inercia); pan = null; if (marcando(e)) return; // el lápiz está en esta capa: el poema no se mueve
  if (e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('select, input, textarea') || (gesto && !gesto.tap && !gesto.puede && !gesto.espera)) return;
  pan = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, eje: null };
});
window.addEventListener('pointermove', (e) => {
  if (!pan || e.pointerId !== pan.id) return; if (lleva?.va || (gesto?.k && !gesto.espera)) { pan = null; return; }
  const m = $('mesa');
  if (!pan.eje) {
    const dx = Math.abs(e.clientX - pan.clientX), dy = Math.abs(e.clientY - pan.clientY); if (Math.hypot(dx, dy) <= 6) return;
    const eje = dx > dy ? 'x' : 'y';
    dejar(); gesto = null; sinClic = true; cerrarFicha();
    const [c, s] = EJES_MESA[eje]; Object.assign(pan, { eje, c, s, de: e[c], base: m[s], pasos: [] }); try { m.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ }
  }
  // el lápiz avisa hasta 240 veces por segundo y la pantalla se dibuja 60 o 120: se mueve una vez por cuadro
  pan.va = pan.base - (e[pan.c] - pan.de); if (!pan.cuadro) { const p = pan; p.cuadro = requestAnimationFrame(() => { p.cuadro = 0; m[p.s] = p.va; }); }
  pan.pasos.push([e.timeStamp, e[pan.c]]); while (pan.pasos.length > 2 && e.timeStamp - pan.pasos[0][0] > 90) pan.pasos.shift();
});
function soltarPan(e) {
  const p = pan; if (!p || e.pointerId !== p.id) return; pan = null; if (!p.eje) return; if (p.cuadro) { cancelAnimationFrame(p.cuadro); $('mesa')[p.s] = p.va; }
  setTimeout(() => { sinClic = false; }, 60);
  const [t0, a] = p.pasos[0], [t1, b] = p.pasos.at(-1); let v = t1 > t0 && e.timeStamp - t1 < 60 ? (a - b) / (t1 - t0) : 0; if (Math.abs(v) < 0.08 || QUIETO.matches) return;
  const m = $('mesa'); let pos = m[p.s], ant = performance.now();
  const sigue = (t) => { const d = Math.max(0, Math.min(40, t - ant)); ant = t; pos += v * d; v *= 0.9972 ** d; m[p.s] = pos; if (Math.abs(v) > 0.03 && Math.abs(m[p.s] - pos) < 2) inercia = requestAnimationFrame(sigue); };
  inercia = requestAnimationFrame(sigue);
}
window.addEventListener('pointerup', soltarPan); window.addEventListener('pointercancel', soltarPan);
// Lo mismo con la rueda o el panel táctil: manda la dirección con que empezó el gesto.
let rueda = { eje: null, t: 0 };
$('mesa').addEventListener('wheel', (e) => {
  if (e.ctrlKey || e.shiftKey) return; cancelAnimationFrame(inercia);
  if (e.timeStamp - rueda.t > 160) rueda.eje = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? 'x' : 'y'; rueda.t = e.timeStamp;
  if (!e.deltaX || !e.deltaY || e.deltaMode) return;
  e.preventDefault(); if (rueda.eje === 'x') $('mesa').scrollLeft += e.deltaX; else $('mesa').scrollTop += e.deltaY;
}, { passive: false });

// Pintar campos de sentido (con dedo o lápiz, después de quedarse quieto; con mouse, enseguida) y dibujar la intensidad
$('pistas').addEventListener('pointerdown', (e) => {
  if (recorre(e) || !e.isPrimary) return; const pt = e.target.closest('.pt');
  if (pt) { // arrastrar un punto del perfil; el dibujo se rehace, así que el puntero queda a cargo de la mesa
    if (e.pointerType === 'mouse') { e.preventDefault(); $('mesa').setPointerCapture(e.pointerId); }
    const g = gesto = { punto: pt.dataset.w, y: e.clientY, x: e.clientX, k: 'perfil' + e.timeStamp, espera: e.pointerType !== 'mouse' };
    if (g.espera) { const id = e.pointerId; g.t = setTimeout(() => { if (gesto !== g || dedos.size > 1) return; g.espera = false; pan = null; navigator.vibrate?.(8); pt.classList.add('tomado'); try { $('mesa').setPointerCapture(id); } catch { /* el puntero ya no está */ } }, QUIETA); } return;
  }
  const c = e.target.closest('.i');
  if (c) { const g = gesto = { [e.pointerType === 'mouse' || marcando(e) ? 'puede' : 'tap']: { ...c.dataset }, x: e.clientX, y: e.clientY, on: c.getAttribute('aria-pressed') !== 'true', i: c.dataset.i }; if (g.tap) setTimeout(() => { if (gesto !== g || !g.tap || dedos.size > 1) return; g.puede = g.tap; g.tap = null; pan = null; dejar(); navigator.vibrate?.(8); c.classList.add('tomada'); }, QUIETA); return; }
  const t = e.target.closest('.traza .carril');
  if (t && ui.trazo) { e.preventDefault(); $('mesa').setPointerCapture(e.pointerId); gesto = { curva: ui.trazo, k: 'curva' + e.timeStamp, ult: null }; trazar(e); }
});
function trazar(e) {
  const r = document.querySelector('.energia .carril').getBoundingClientRect(), x = e.clientX - r.left, v = Math.round(Math.max(0, Math.min(100, (118 - (e.clientY - r.top)) / 1.04)));
  const c = [...M.caja].map(([w, [a, b]]) => [w, (a + b) / 2]);
  let toca = [c.reduce((m, q) => (Math.abs(q[1] - x) < Math.abs(m[1] - x) ? q : m))];
  // si la mano va rápido, las palabras intermedias se completan
  if (gesto.ult) { const [x0, v0] = gesto.ult, a = Math.min(x0, x), b = Math.max(x0, x); toca = toca.concat(c.filter((q) => q[1] > a && q[1] < b)); toca = toca.map((q) => [q[0], q[1], Math.abs(x - x0) < 1 ? v : Math.round(v0 + ((v - v0) * Math.max(0, Math.min(1, (q[1] - x0) / (x - x0)))))]); }
  cambiar(() => { for (const q of toca) doc[gesto.curva][q[0]] = q[2] ?? v; }, gesto.k);
  gesto.ult = [x, v];
}
window.addEventListener('pointermove', (e) => {
  if (!gesto || gesto.tap) return;
  if (gesto.punto) { if (gesto.espera) return; if (gesto.va || Math.abs(e.clientY - gesto.y) > 4) { gesto.va = true; alturaPerfil(e, gesto.punto, gesto.k); } return; }
  if (gesto.curva) return trazar(e);
  if (gesto.puede) { const dx = Math.abs(e.clientX - gesto.x); if (dx < 6 || dx < Math.abs(e.clientY - gesto.y)) return; const d = gesto.puede; gesto.puede = null; gesto.k = 'pinta' + e.timeStamp; cambiar(() => alternar(llave(d.w, 'iso', true), d.i, gesto.on), gesto.k); }
  const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.i');
  if (c && c.dataset.i === gesto.i && (c.getAttribute('aria-pressed') === 'true') !== gesto.on) cambiar(() => alternar(llave(c.dataset.w, 'iso', true), gesto.i, gesto.on), gesto.k);
});
window.addEventListener('pointerup', (e) => {
  if (gesto?.punto) {
    if (!gesto.va) { const Q = planoCon(gesto.punto); if (Q) { const w = palabraU(gesto.punto); aEscala(Q.p.m, w, Q.ws); ui.foco = 'perfil'; ui.panel = true; gesto = null; if (explicando()) return abrirFicha({ p: 'valencia', w: ui.sel.w }, e); return dibujar(); } const w = gesto.punto, l = vivos().find((x) => palabrasDe(x).some((q) => q.id === w)); ui.sel = { l: l.id, w }; ui.foco = 'perfil'; ui.panel = true; gesto = null; if (explicando()) return abrirFicha({ p: 'perfil', w }, e); }
    gesto = null; dibujar(); return;
  }
  const d = gesto?.tap || gesto?.puede, on = gesto?.on; if (!d || Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) >= 10) { gesto = null; return; }
  gesto = null; if (on || !explicando()) return cambiar(() => alternarU(d.w, d.i)); // vacía, se marca; marcada, se explica
  abrirFicha({ p: 'isos', w: d.w, i: d.i }, e);
});
window.addEventListener('pointercancel', () => { gesto = null; }); for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, () => document.querySelector('.i.tomada')?.classList.remove('tomada'));

$('deshacer').onclick = () => mover(atras, adelante);
$('rehacer').onclick = () => mover(adelante, atras);
/** Acerca o aleja. Si la palabra elegida está a la vista, se queda en su lugar de la pantalla. */
const acercar = (k) => {
  const m = $('mesa'), r = m.scrollLeft / M.ancho, medio = () => { const b = M.caja.get(ui.sel.w); return b && (b[0] + b[1]) / 2; };
  const c = medio(), lugar = c == null ? -1 : c - m.scrollLeft, ve = lugar > 0 && lugar < m.clientWidth - m.querySelector('.cab').offsetWidth;
  ui.U = Math.max(ZOOM[0], Math.min(ZOOM[1], Math.round(ui.U * k))); dibujar();
  m.scrollLeft = ve ? medio() - lugar : r * M.ancho;
};
/** Acerca o aleja dejando quieto el punto x de la pantalla. */
function ponerZoom(U, x) {
  const m = $('mesa'), n = Math.max(ZOOM[0], Math.min(ZOOM[1], Math.round(U))); if (n === ui.U || ui.grafo) return;
  const en = x - m.getBoundingClientRect().left - m.querySelector('.cab').offsetWidth, r = (m.scrollLeft + en) / M.ancho; ui.U = n; dibujarPistas(); m.scrollLeft = r * M.ancho - en;
}
// Dos dedos que se separan acercan la partitura; que se juntan, la alejan; si van juntos, la recorren, aunque haya una capa fijada. Lo que haya empezado con el primer dedo se suelta sin cambiar nada.
const dedos = new Map(); let pellizco = null, tocado = 0, lapizT = -9999;
window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'pen') lapizT = e.timeStamp; }, true); // la palma apoyada mientras se escribe con lápiz no deshace
$('mesa').addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch' || ui.grafo) return; if (e.isPrimary) { dedos.clear(); tocado = e.timeStamp; } dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size !== 2) return;
  const g = pinta?.anda ? pinta : gesto; if (ui.marca && g?.k && !g.espera) { if (e.timeStamp - tocado > 350) return; if (cambiar.ult === g.k) { mover(atras, adelante); adelante.pop(); cambiar.ult = null; $('rehacer').disabled = !adelante.length; } gesto = null; } // recién apoyado: no quería marcar
  if ((gesto?.k && !gesto.espera) || lleva?.va || trazada?.anda || estira) return; pinta = null;
  dejar(); pan = null; gesto = null; if (valor) soltarValor(false); if (trazada) soltarFlecha(false); cerrarFicha(); sinClic = true;
  const [a, b] = [...dedos.values()]; for (const i of dedos.keys()) try { $('mesa').setPointerCapture(i); } catch { /* ya se levantó */ } pellizco = { d: Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1])), U: ui.U, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, t0: e.timeStamp, de: new Map([...dedos].map(([i, q]) => [i, [...q]])), limpio: e.timeStamp - lapizT > 1500 };
}, true);
window.addEventListener('pointermove', (e) => {
  if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (!pellizco) return; const d0 = pellizco.de.get(e.pointerId); if (!d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 10) pellizco.limpio = false; if (dedos.size !== 2) return; e.stopImmediatePropagation();
  if (pellizco.t) return; pellizco.t = requestAnimationFrame(() => { if (!pellizco) return; pellizco.t = 0; const [a, b] = [...dedos.values()]; if (!b) return;
    const z = pellizco, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, r = Math.hypot(a[0] - b[0], a[1] - b[1]) / z.d; $('mesa').scrollLeft -= x - z.x; $('mesa').scrollTop -= y - z.y; z.x = x; z.y = y;
    if (!z.zoom && Math.abs(r - 1) > 0.12) { z.zoom = true; z.d *= r; } if (z.zoom) ponerZoom((z.U * Math.hypot(a[0] - b[0], a[1] - b[1])) / z.d, x); });
}, true);
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, (e) => { if (!dedos.delete(e.pointerId) || !pellizco) return; pan = null; if (!dedos.size) { cancelAnimationFrame(pellizco.t); const z = pellizco; pellizco = null; if (z.limpio && t === 'pointerup' && e.timeStamp - z.t0 < 300) { const hay = atras.length; mover(atras, adelante); avisar(hay ? $t('Deshecho.') : $t('No hay nada para deshacer.')); } else dibujar(); setTimeout(() => { sinClic = false; }, 60); } }, true);
$('mesa').addEventListener('gesturestart', (e) => e.preventDefault()); // en iPad, que no se agrande la página entera
$('mesa').addEventListener('wheel', (e) => { if (!e.ctrlKey || ui.grafo) return; e.preventDefault(); rueda.z = (rueda.z && e.timeStamp - rueda.t < 400 ? rueda.z : ui.U) * Math.exp(-e.deltaY / 160); rueda.z = Math.max(ZOOM[0], Math.min(ZOOM[1], rueda.z)); rueda.t = e.timeStamp; ponerZoom(rueda.z, e.clientX); clearTimeout(rueda.g); rueda.g = setTimeout(dibujar, 220); }, { passive: false });
// El borde de arriba del panel se arrastra: más lugar para la partitura o para lo que se marca. Abajo de todo, se cierra.
let filo = null, toqueB = 0;
// la agarradera se toma también desde un poco más arriba del borde: con el dedo no hace falta acertarle a la raya
window.addEventListener('pointerdown', (e) => {
  const r = $('panel').querySelector('.tira')?.getBoundingClientRect(), y = $('panel').getBoundingClientRect().top; if (e.button || !e.isPrimary || !ui.panel || !r || e.clientX < r.left || e.clientX > r.right || e.clientY < y - (e.pointerType === 'mouse' ? 3 : 10) || e.clientY > y + 20 || !e.target.closest('#mesa, #panel') || document.querySelector('dialog[open]')) return;
  e.stopPropagation(); if (e.target.closest('.tira')) e.preventDefault(); const enTira = !!e.target.closest('.tira'); $('panel').setPointerCapture(e.pointerId); filo = { id: e.pointerId, y: e.clientY, h: $('panel').offsetHeight, v: null, enTira }; }, true);
$('panel').addEventListener('touchmove', (e) => { if (filo && e.cancelable) e.preventDefault(); }, { passive: false });
window.addEventListener('pointermove', (e) => { if (e.pointerId !== filo?.id) return; if (filo.v == null && Math.abs(e.clientY - filo.y) < 5) return; filo.v = Math.max(0.04, (filo.h + filo.y - e.clientY) / innerHeight); const n = altoPanel(filo.v, true), t = $('panel').querySelector('.tira'); if (t && !ui.grafo) t.dataset.n = n === 1 ? $t('1 carril') : n ? $t`${n} carriles` : $t('solo el poema'); });
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, (e) => {
  if (e.pointerId !== filo?.id) return; const { v, enTira } = filo; filo = null; if (v != null) { sinClic = true; setTimeout(() => { sinClic = false; }, 60); } asentado = -9; delete $('panel').querySelector('.tira')?.dataset.n;
  if (t === 'pointercancel') return altoPanel(ui.altoP); if (v == null) { if (enTira && e.timeStamp - toqueB < 400) { ui.altoP = null; dibujar(); } toqueB = e.timeStamp; return; }
  if (v < 0.12) { ui.panel = false; avisar($t('El botón Panel lo trae de vuelta.')); } else ui.altoP = v; dibujar(); asentar();
});
$('cerca').onclick = () => acercar(1.25); $('lejos').onclick = () => acercar(0.8);
$('ficha').addEventListener('input', ({ target: t }) => { if (!('lect' in t.dataset)) return; if (cambiar.ult !== 'lect') atras.push(JSON.stringify(doc)); cambiar.ult = 'lect'; const o = parte(true); o.lec = { e: null, ...o.lec, t: t.value }; dibujarPistas(); guardar(); });
for (const k of ['panel', 'ficha']) $(k).addEventListener('input', ({ target: t }) => { const s = doc.pers.find((x) => x.id === t.dataset.pers); if (!s) return; if (cambiar.ult !== 'pers' + s.id) atras.push(JSON.stringify(doc)); cambiar.ult = 'pers' + s.id; s.nombre = t.value || $t('sin nombre'); dibujarPistas(); guardar(); });
$('panel').addEventListener('input', (e) => { if (e.target.id === 'opeBusca') { ui.ex.opq = e.target.value; $('opeLista').innerHTML = listaOpe(); } });
$('panel').addEventListener('input', (e) => { if (e.target.id === 'pulso') { ui.pulso = +e.target.value; guardar(); } });

$('explorar').onclick = () => { ui.foco = ui.foco === 'explorar' && ui.panel ? null : 'explorar'; ui.panel = !!ui.foco || ui.fijo; dibujar(); };
const verComo = (v) => { ui.grafo = ui.grafo === v ? false : v; if (v !== 'grafo') { ui.foco = ui.grafo ? v : v === 'comparar' ? null : ui.foco; if (ui.grafo) ui.panel = true; } else if (ui.foco === 'comparar' || ui.foco === 'perfil') ui.foco = null; dibujar(); $('mesa').scrollTo(0, 0); };
$('vergrafo').onclick = () => verComo('grafo'); $('verperfil').onclick = () => verComo('perfil'); $('vercomparar').onclick = () => (ui.grafo === 'comparar' ? verComo('comparar') : abrirPar());
new ResizeObserver(() => { const m = $('mesa'); if (ui.grafo && (Math.abs(m.clientWidth - (dibujar.an || 0)) > 8 || (ui.grafo === 'grafo' && Math.abs(m.clientHeight - (dibujar.al || 0)) > 8))) { dibujar.an = m.clientWidth; dibujar.al = m.clientHeight; dibujarPistas(); } }).observe($('mesa'));
$('glosas').onclick = () => { ACC.glosas(); dibujar(); };
$('mCerrar').onclick = () => { if (ui.foco === ui.grafo) ui.foco = null; ui.grafo = false; dibujar(); $('mesa').scrollTo(0, 0); };
$('mCruz').onclick = () => $('dlgM').close('no');
$('verpanel').onclick = () => { ui.panel = ui.fijo = !ui.panel; dibujar(); };
// En el teléfono, lo que se usa menos espera detrás de «Más».
const verMas = (si) => { $('barra').classList.toggle('abierta', si); $('mas').setAttribute('aria-expanded', si); };
$('mas').onclick = () => verMas(!$('barra').classList.contains('abierta')); window.addEventListener('click', (e) => { if (!e.target.closest('#mas')) verMas(false); });

// ---------- elegir pistas ----------

function abrirPistas(g) {
  $('escalaP').innerHTML = $t`El grado se dice en ${elegirEscala()}`;
  $('listaP').innerHTML = GRUPOS.map(([g, ps]) => $t`<fieldset data-g="${g}"><legend>${nombreCapa(g)} <button type="button" data-a="grupo" data-k="${g}">Solo estos</button></legend>${ps.map((p) => `<label><input type="checkbox" value="${p}" ${ui.orden.includes(p) ? 'checked' : ''}><span><b>${NOMBRES[p]}</b> ${DICE[p]}</span></label>`).join('')}</fieldset>`).join('');
  if (!$('dlgP').open) $('dlgP').showModal(); if (g) $('dlgP').querySelector(`[data-g="${g}"]`)?.scrollIntoView({ block: 'start' });
}
$('verpagina').onclick = () => { ACC.verpagina(); dibujar(); };
$('listaP').onchange = (e) => { const p = e.target.value; ui.orden = ui.orden.filter((x) => x !== p); if (e.target.checked) { ui.orden.push(p); miMesa()?.ps.push(p); } else { if (ui.foco === p) ui.foco = null; if (ui.solo === p) ui.solo = null; } dibujar(); };

// ---------- avances ----------

const enBorrador = () => $('dlg').open;
const nombreAv = (e) => (e.id === 'o' ? $t('Original') : e.nombre ? $t`Avance ${e.n}: ${e.nombre}` : $t`Avance ${e.n}`);
/** El poema de ahora: el del borrador, si está abierto. */
function deAhora() { if (!enBorrador()) return doc; if (corrido) { verCorrido(false); verCorrido(true); } return delBorrador(borr.leer()); }
function decirAvance() {
  $('algrupo').hidden = !($('alconvivio').hidden = !delConvivio()); const e = estado(avances, doc); $('avance').innerHTML = `<span>${esc(nombreAv(e))}${e.cambio ? `, <i>${$t('con cambios')}</i>` : ''}</span><svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>`;
}
const cuando = (f) => { const d = new Date(f), hoy = new Date().toDateString() === d.toDateString(), h = d.toLocaleTimeString(LENGUA, { hour: '2-digit', minute: '2-digit' }); return hoy ? $t`hoy, ${h}` : `${d.toLocaleDateString(LENGUA, { day: 'numeric', month: 'short' })}, ${h}`; };
function queCambio(a, b) {
  const q = diferencia(a, b); if (q.igual) return $t('mismo texto, otras marcas');
  const t = q.nuevos.length > 1 ? $t`${q.nuevos.length} versos distintos` : q.nuevos.length ? $t('un verso distinto') : q.menos > 1 ? $t`${q.menos} versos menos` : q.menos ? $t('un verso menos') : $t('otro orden');
  return t + (q.nuevos.length ? ` <em>${esc(q.nuevos[0].trim())}</em>` : '');
}
let nombrando = null, porQuitar = null;
/** Para poner un avance al lado del poema de ahora, si son distintos. */
const enfrente = (i, e, solo) => { if (enBorrador() || (e.id === i && !e.cambio)) return ''; const b = `<button type="button" data-v="enfrente" data-i="${i}">${$t('Ver al lado')}</button>`; return solo ? b : `<div class="ops">${b}</div>`; };
function verAvances() {
  const x = avances[doc.pid], d = deAhora(), e = estado(avances, d), ya = igualA(avances, d), fila = (id, nom, bajo, extra = '') => `<li class="${e.id === id ? 'aca' : ''}">${nom}<div class="bajo">${bajo}</div>${extra}</li>`;
  const ir = (id, t) => `<button type="button" class="va" data-v="ir" data-i="${id}" ${e.id === id ? 'aria-current="true"' : ''}>${esc(t)}${e.id === id ? ` <small>${e.cambio ? $t('de acá venís') : $t('estás acá')}</small>` : ''}</button>`;
  $('avances').innerHTML = `<header><b>${$t('Avances')}</b><button type="button" data-v="cerrar" aria-label="${$t('Cerrar')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
  <button type="button" class="fuerte" data-v="guardar" ${ya ? 'disabled' : ''}>${ya ? $t`Guardado como avance ${ya.n}` : $t`Guardar avance ${x.sig}`}</button>
  <ul>${x.lista.map((a, i) => fila(a.id, nombrando === a.id ? `<input id="nomAv" maxlength="60" enterkeyhint="done" aria-label="${$t('Nombre del avance')}" placeholder="${$t('Por ejemplo: más seco')}" value="${esc(a.nombre)}">` : ir(a.id, nombreAv(a)), `${cuando(a.fecha)} · ${queCambio(i ? x.lista[i - 1].doc : x.original, a.doc)}`, `<div class="ops">${enfrente(a.id, e, true)}<button type="button" data-v="nombrar" data-i="${a.id}">${a.nombre ? $t('Cambiar nombre') : $t('Poner nombre')}</button><button type="button" data-v="quitar" data-i="${a.id}">${porQuitar === a.id ? $t('Tocá otra vez para quitar') : $t('Quitar')}</button></div>`)).reverse().join('')}
  ${fila('o', ir('o', $t('Original')), $t('El texto del comienzo. Tus marcas se conservan.'), enfrente('o', e))}</ul>`;
  if (nombrando) { $('nomAv').focus(); $('nomAv').select(); }
}
function abrirAvances(ancla) {
  if (!$('avances').hidden) return cerrarAvances(); recordar(); nombrando = porQuitar = null; (enBorrador() ? $('dlg') : document.body).append($('avances')); $('avances').hidden = false; verAvances();
  const r = ancla.getBoundingClientRect(), v = $('avances'), arriba = Math.min(r.bottom + 6, innerHeight - 260); v.style.left = `${Math.max(8, Math.min(innerWidth - v.offsetWidth - 8, enBorrador() ? r.right - v.offsetWidth : r.left))}px`; v.style.top = `${arriba}px`; v.style.maxHeight = `${innerHeight - arriba - 12}px`;
}
function cerrarAvances() { $('avances').hidden = true; nombrando = porQuitar = null; }
/** Guarda lo que hay ahora y sigue en el mismo lugar. */
function guardarAhora() {
  recordar(); const d = deAhora(), ya = igualA(avances, d); if (!versosEscritos(d)) return avisar($t('El borrador está vacío: no hay qué guardar.')); if (ya) return avisar($t`Está igual que en el avance ${ya.n}.`);
  const a = guardarAvance(avances, d, Date.now()); if (!escribirAvances()) { quitarAvance(avances, doc.pid, a.id); return; }
  if (enBorrador()) borr.fijar(deLineas(copia(d.lineas)), a.id), decirEnBorrador(); else { doc.av = a.id; dibujar(); }
  avisar($t`Guardado: avance ${a.n}.`);
}
const versosEscritos = (d) => d.lineas.some((l) => !l.corte);
function irA(i) {
  const d = deAhora(), e = estado(avances, d); if (e.id === i && !e.cambio) return cerrarAvances();
  const q = volverA(avances, d, i); if (!q) return; const nom = nombreAv(i === 'o' ? { id: 'o' } : buscar(avances, doc.pid, i));
  if (enBorrador()) { const era = corrido; if (era) verCorrido(false); borr.poner(deLineas(q.lineas), i); if (era) verCorrido(true); }
  else { const s = ui.sel; cambiar(() => { doc = completar(q); elegir(lineaDe(s.l) ? s.l : vivos()[0].id, lineaDe(s.l) && palabrasDe(lineaDe(s.l)).some((w) => w.id === s.w) ? s.w : null); }); }
  cerrarAvances(); avisar(e.cambio ? $t`${nom}. Deshacer trae lo que tenías.` : $t`${nom}.`);
}
$('avances').onclick = (ev) => {
  const b = ev.target.closest('[data-v]'); if (!b) return; const { v, i } = b.dataset; if (v !== 'quitar') porQuitar = null;
  if (v === 'cerrar') return cerrarAvances(); if (v === 'guardar') { guardarAhora(); return $('avances').hidden || verAvances(); } if (v === 'ir') return irA(i);
  if (v === 'enfrente') { cerrarAvances(); ui.cmp = { con: `av:${i}`, a: 0, b: 0 }; ui.grafo = 'comparar'; ui.foco = null; dibujar(); return $('mesa').scrollTo(0, 0); }
  if (v === 'nombrar') { nombrando = i; return verAvances(); }
  if (v === 'quitar') { if (porQuitar !== i) { porQuitar = i; return verAvances(); } porQuitar = null; releer(); quitarAvance(avances, doc.pid, i); escribirAvances(); verAvances(); dibujar(); if (enBorrador()) decirEnBorrador(); }
};
$('avances').addEventListener('focusout', (ev) => { if (ev.target.id !== 'nomAv' || !nombrando) return; releer(); const a = buscar(avances, doc.pid, nombrando); nombrando = null; if (a) { a.nombre = ev.target.value.trim(); escribirAvances(); } setTimeout(() => { if (!$('avances').hidden) verAvances(); dibujar(); if (enBorrador()) decirEnBorrador(); }); });
$('avances').addEventListener('keydown', (ev) => { if (ev.target.id === 'nomAv' && ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('avances').hidden) { ev.preventDefault(); ev.stopPropagation(); cerrarAvances(); } }, true);
// ---------- mis poemas ----------
// Todo vive en este navegador: la lista abre cualquiera de los poemas guardados, y una copia en archivo los pone a salvo o los lleva a otra persona.

const COPIADA = 'partitura-copia-1';
let bajar = null, quitandoP = null; window.claude?.use?.('downloads').then((x) => { bajar = x; }).catch(() => {});
const FUERA = location.hostname.endsWith('laboratoriodelpoeta.com') ? '' : ' target="_blank" rel="noopener"'; // en el sitio se pasa de una a la otra en la misma ventana
function verPoemas() {
  const uno = (d) => d.lineas.find((l) => !l.corte), cuantos = (d) => d.lineas.filter((l) => !l.corte).length, bajo = (d) => `${cuantos(d) === 1 ? $t('un verso') : $t`${cuantos(d)} versos`}${d.autor ? ` · ${esc(d.autor)}` : ''}${MODO[d.modo]?.c ? ` · ${MODO[d.modo].c}` : ''} <em>${esc(texto(uno(d).va[uno(d).act]))}</em>`;
  let ult = null; try { ult = +localStorage.getItem(COPIADA) || null; } catch { /* sin almacenamiento */ }
  $('lista').innerHTML = `<header><b>${$t('Mis poemas')}</b><button type="button" data-m="cerrar" aria-label="${$t('Cerrar')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
  <div class="grupo"><button type="button" class="fuerte" data-m="nuevo">${$t('Poema nuevo')}</button><button type="button" data-m="costumbres">${$t('Tus costumbres')}</button></div>
  <ul><li class="aca"><span class="va">${esc(nombreDe(doc))} <small>${$t('estás acá')}</small></span><div class="bajo">${bajo(doc)}</div><div class="ops"><button type="button" data-m="lamina">${$t('Hacer una lámina para mostrar')}</button><a class="arevisar" href="${REVISAR}"${FUERA}>${$t('Llevar a Revisar')}</a>${delConvivio() ? `<button type="button" data-m="convivio">${$t('Volver al Convivio')}</button>` : `<a class="algrupo" href="${CONVIVIO}"${FUERA}>${$t('Llevar al Convivio')}</a>`}</div></li>${otros().slice().reverse().map((q) => `<li><button type="button" class="va" data-m="abrir" data-i="${q.id}">${esc(nombreDe(q.doc))}</button><div class="bajo">${bajo(q.doc)}</div><div class="ops"><button type="button" data-m="quitar" data-i="${q.id}">${quitandoP === q.id ? $t('Tocá otra vez para quitarlo: no se puede deshacer') : $t('Quitar')}</button></div></li>`).join('')}</ul>
  <div class="resg"><b>${$t('Copia de resguardo')}</b><p>${$t('Los poemas quedan solo en este navegador. Una copia en un archivo los pone a salvo, los pasa a otro aparato o se la mandás a alguien, con todas las marcas y los avances. «Copiar todos» lleva también tus lecturas y tus grabaciones; «Solo este poema», no.')}${ult ? ` ${$t`Última copia: ${cuando(ult)}.`}` : ''}</p>
  <div class="grupo"><button type="button" data-m="todo">${$t('Copiar todos')}</button><button type="button" data-m="este">${$t('Solo este poema')}</button><button type="button" data-m="traer">${$t('Abrir una copia')}</button></div></div>`;
}
function abrirPoemas() {
  if (!$('lista').hidden) return cerrarPoemas(); quitandoP = null; cerrarFicha(); $('lista').hidden = false; verPoemas(); const r = $('poemas').getBoundingClientRect(), v = $('lista'); v.style.left = `${Math.max(8, Math.min(innerWidth - v.offsetWidth - 8, r.left))}px`; v.style.top = `${r.bottom + 6}px`; v.style.maxHeight = `${innerHeight - r.bottom - 18}px`;
}
function cerrarPoemas() { $('lista').hidden = true; quitandoP = null; }
/** Las grabaciones de esos poemas, de la más nueva a la más vieja, hasta donde un archivo se puede manejar bien. */
async function susVoces(docs) {
  const ls = docs.flatMap((d) => lecturas[d.pid] || []).filter((l) => l.voz).sort((a, b) => b.fecha - a.fecha), voces = {}; let pesa = 0, afuera = 0;
  const { traerAudio } = ls.length ? await import('./lectura.js') : {}; for (const l of ls) { const r = await traerAudio(l.id); if (!r?.blob) continue; if (pesa + r.blob.size > 4e7) { afuera++; continue; } pesa += r.blob.size; voces[l.id] = { tipo: r.blob.type, b: await enTexto(r.blob), env: r.env, hz: r.hz }; }
  return { voces, afuera };
}
const enTexto = (b) => new Promise((si, no) => { const f = new FileReader(); f.onload = () => si(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = no; f.readAsDataURL(b); });
/** Las grabaciones que vinieron en una copia van a su lugar; las que ya están no se tocan. */
async function traerVoces(pares, voces) {
  const { traerAudio, guardarAudio } = pares.length ? await import('./lectura.js') : {}; for (const [de, a] of pares) { const v = voces[de]; if (!v || (await traerAudio(a))) continue; try { await guardarAudio(a, { blob: new Blob([Uint8Array.from(atob(v.b), (c) => c.charCodeAt(0))], { type: v.tipo }), env: v.env, hz: v.hz }); } catch { /* esa no se entiende: queda la lectura, sin voz */ } }
}
async function sacarCopia(todos) {
  recordar(); if (todos && !doc.muestra) anotar(doc);
  const docs = todos ? (doc.muestra ? cuaderno.map((q) => q.doc).concat(cuaderno.length ? [] : [doc]) : cuaderno.map((q) => q.doc)) : [doc], conVoz = todos && !(window.claude?.use && !bajar) && docs.some((d) => lecturas[d.pid]?.some((l) => l.voz)), { voces, afuera } = conVoz ? await susVoces(docs) : { voces: {}, afuera: 0 }, tx = hacerCopia(docs, avances, Date.now(), todos ? lecturas : {}, voces), hecha = afuera ? $t('Copia guardada. Las grabaciones más viejas no entraron: pesan demasiado.') : $t('Copia guardada.');
  const nom = `partitura-${(todos ? '' : doc.titulo.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-').toLowerCase().slice(0, 40)) || $t('poemas')}-${new Date().toISOString().slice(0, 10)}.json`, data = new Blob([tx], { type: 'application/json' });
  const lista = () => { if (todos) { try { localStorage.setItem(COPIADA, Date.now()); } catch { /* sin almacenamiento */ } cerrarFranja(); } if (!$('lista').hidden) verPoemas(); };
  if (window.claude?.use && !bajar) { // en una página compartida, el archivo no siempre se puede bajar: el texto de la copia, sí
    try { await navigator.clipboard.writeText(tx); lista(); avisar($t('Acá no se puede bajar un archivo: la copia quedó en el portapapeles. Pegala en una nota y guardala.'), true); } catch { avisar($t('El navegador no permitió copiar.')); } return;
  }
  if (bajar) { try { await bajar.save({ filename: nom, data }); lista(); avisar(hecha); } catch { avisar($t('La copia no se guardó.')); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); lista(); avisar(hecha);
}
// Cada tanto, un recordatorio: a las dos semanas de la última copia o de haber dicho «Ahora no». Con dos poemas y ninguna copia, enseguida.
const RECUERDA = 'partitura-recuerda-1';
function recordarCopia() {
  if ((doc.muestra && !cuaderno.length) || document.querySelector('dialog[open]') || !$('lectura').hidden) return; const ver = (k) => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } }, ult = ver(COPIADA), ref = ver(RECUERDA), hoy = Date.now(), anota = () => { try { localStorage.setItem(RECUERDA, hoy); } catch { /* sin almacenamiento */ } };
  if (!ref && !ult) { if (cuaderno.length < 2) return anota(); } else if (hoy - Math.max(ult, ref) < 14 * 864e5) return;
  abrirFranja('copia', ult ? $t`Tu última copia es del ${cuando(ult)}. Los poemas están solo en este navegador: conviene sacar otra.` : $t('Tus poemas están solo en este navegador y todavía no sacaste ninguna copia.'));
}
$('franja').onclick = (ev) => { const f = ev.target.closest('[data-f]')?.dataset.f; if (!f) return; if (f === 'copia') return sacarCopia(true); if (franja === 'copia') try { localStorage.setItem(RECUERDA, Date.now()); } catch { /* sin almacenamiento */ } cerrarFranja(); };
function traerCopia(tx) {
  const c = leerCopia(tx); if (!c) return avisar($t('Eso no es una copia de Partitura.'));
  try { c.poemas = c.poemas.map((d) => { const q = completar(d); contexto(idiomaDe(q)); return q; }); } catch { return avisar($t('Esa copia no se pudo leer.')); }
  releer(); if (!doc.muestra) anotar(doc); const r = sumarCopia(cuaderno, avances, c, id, (t) => $t`${t || $t('Sin título')} (de la copia)`, lecturas); escribirCuaderno(); escribirAvances(); if (r.lecturas) escribirLecturas(); traerVoces(r.voces, c.voces); const mio = (r.notas || r.hojas) && cuaderno.find((q) => q.id === doc.cid); if (mio) cambiar(() => { doc.notas = copia(mio.doc.notas); if (mio.doc.hojas) doc.hojas = copia(mio.doc.hojas); }); if (!$('lista').hidden) verPoemas(); dibujar();
  avisar(r.notas && !r.sumados.length ? (r.notas === 1 ? $t('Llegó una nota: está en Explorar, Notas.') : $t`Llegaron ${r.notas} notas: están en Explorar, Notas.`) : r.sumados.length ? `${r.sumados.length === 1 ? $t('Se sumó un poema a Mis poemas.') : $t`Se sumaron ${r.sumados.length} poemas a Mis poemas.`}${r.distintos ? ` ${$t('Los que habían cambiado entraron aparte.')}` : ''}` : r.hojas ? $t('Llegó lo escrito en las hojas de ese poema.') : $t('Ya tenías todo lo de esa copia.'));
}
$('poemas').onclick = abrirPoemas;
$('lista').onclick = (ev) => {
  const b = ev.target.closest('[data-m]'); if (!b) return; const { m, i } = b.dataset; if (m !== 'quitar') quitandoP = null;
  if (m === 'cerrar') return cerrarPoemas(); if (m === 'nuevo') { cerrarPoemas(); return poemaNuevo(); } if (m === 'costumbres') { ACC.costumbres(); return dibujar(); } if (m === 'abrir') { cerrarPoemas(); return ACC.abrepoema({ i }); }
  if (m === 'quitar') { if (quitandoP !== i) { quitandoP = i; return verPoemas(); } quitandoP = null; releer(); cuaderno.splice(cuaderno.findIndex((q) => q.id === i), 1); escribirCuaderno(); if (ui.cmp.con === i) ui.cmp = { con: '', a: 0, b: 1 }; verPoemas(); return dibujar(); }
  if (m === 'convivio') return alConvivio(); if (m === 'lamina') { cerrarPoemas(); return abrirLamina(); } if (m === 'traer') return $('archivo').click(); sacarCopia(m === 'todo');
};
$('archivo').onchange = async (ev) => { const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; if (f.size > 12e7) return avisar($t('Eso no es una copia de Partitura.')); traerCopia(await f.text()); };
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('lista').hidden) { ev.preventDefault(); ev.stopPropagation(); cerrarPoemas(); } }, true);
document.addEventListener('pointerdown', (ev) => { if (!$('lista').hidden && !ev.target.closest('#lista, #poemas')) cerrarPoemas(); }, true);
document.addEventListener('pointerdown', (ev) => { if (!$('avances').hidden && !ev.target.closest('#avances, #avance, #dAvances')) cerrarAvances(); }, true);
$('avance').onclick = () => abrirAvances($('avance')); $('dAvances').onclick = () => abrirAvances($('dAvances')); $('dGuardar').onclick = guardarAhora;

// ---------- lámina: el poema con sus carriles en una imagen ----------

const TINTE = { metrica: '#356aac', sonido: '#317a4d', tension: '#c8443a', energia: '#c8443a', relevancia: '#9a5b00', estructura: '#6d4f9c', operaciones: '#317a4d', fases: '#356aac', nucleo: '#6d4f9c', cuanto: '#1f7480', relieve: '#1d1d1f', valencia: '#317a4d', repeticion: '#1f7480', rima: '#1f7480', sorpresa: '#a03d63', necesidad: '#356aac', densidad: '#356aac', foricidad: '#9a5b00', siembra: '#4a7a2c', posible: '#4458a8', problema: '#7a4a1e', presenta: '#6d4f9c', respuesta: '#356aac', resolucion: '#a03d63', vacio: '#1f7480', revelacion: '#6b7a1f' };
/** Un carril dicho para la lámina, o null si no tiene nada que mostrar. */
function paraLamina(p, is) {
  const col = TINTE[p] || '#6d4f9c', U = ui.U, vs = is.map((i) => M.versos[i]), caja = (f, w) => { const [a, b] = M.caja.get(w); return [(a - f.x) / U, (b - f.x) / U]; }, listo = (modo, de, x = {}) => (de.some((q) => q.length) ? { nombre: NOMBRES[p], color: col, modo, de, ...x } : null);
  if (p === 'metrica') return listo('barra', vs.map((f) => f.v.sil.map((s, i) => ({ a: i, b: i + 1, g: s.fuerte ? 1 : 0.3 }))));
  if (p === 'sonido') return listo('placa', vs.map((f) => f.v.sil.flatMap((s, i) => { const t = M.ecos.filter((e) => e.en.includes(f.g + i)).map((e) => FON[e.f] || e.f); return t.length ? [{ a: i, b: i + 1, t: t.join(' ') }] : []; })));
  if (p === 'energia') { const k = Object.keys(doc.oigo).some((w) => M.caja.has(w)) ? 'oigo' : 'busco'; return listo('linea', vs.map((f) => palabrasDe(f.l).filter((w) => doc[k][w.id] != null).map((w) => { const [a, b] = caja(f, w.id); return { a, b, g: doc[k][w.id] / 100 }; }))); }
  if (p === 'tension') {
    const ys = curvaTension(M.versos.map((f) => f.l.ten ?? null), M.versos.map((f) => gradoVerso(f.l, 'ten'))), hay = ys.filter((y) => y != null), hi = Math.max(0, ...hay), lo = Math.min(0, ...hay), Y = (y) => (hi > lo ? (y - lo) / (hi - lo) : 0.5); let ant = 0; const g0 = ys.map((y) => { const r = ant; if (y != null) ant = y; return r; });
    if (hay.length) return listo('linea', is.map((i) => (ys[i] == null ? [] : [{ a: 0, b: Math.max(1, M.versos[i].v.sil.length), g0: Y(g0[i]), g: Y(ys[i]), t: mayus(DICHO.tension[M.versos[i].l.ten]) }])));
  }
  if (p === 'rima') return listo('texto', is.map((i) => (M.rimas[i].grupo == null ? [] : [{ a: 0, b: 1, t: $t`${M.rimas[i].letra}, ${DICHO.rima[M.rimas[i].clase]}` }])));
  if (conEscala(p)) {
    const ms = marcasDe(p).filter((q) => diceMarca(p, q)), pisos = [...new Set(ms.map((q) => q.m))].sort((a, b) => rango(a) - rango(b)), solas = p === 'relevancia' && pisos.join() === 'palabra', tinta = (q) => (p === 'isos' ? doc.isos.find((s) => doc.iso[q.k]?.includes(s.id))?.color : p === 'personajes' ? quePers(q.k)[0].color : p === 'valencia' ? { '+': '#317a4d', '-': '#c8443a' }[doc.val[q.k]] || '#77777c' : p === 'relieve' && doc.pla[q.k] !== 'p' ? '#a89f94' : col);
    return listo(solas ? 'barra' : 'placa', vs.map((f) => ms.flatMap((q) => { const ws = palabrasDe(f.l).filter((w) => q.ws.includes(w.id)); if (!ws.length) return []; return [{ a: caja(f, ws[0].id)[0], b: caja(f, ws.at(-1).id)[1], t: diceMarca(p, q), c: tinta(q), g: solas ? doc.imp[q.k] / 10 : pisos.indexOf(q.m) }]; })), { filas: pisos.length });
  }
  if (p === 'operaciones') return listo('texto', vs.map((f) => { const S = palabrasDe(f.l).map((w) => w.id), t = doc.opes.filter((q) => OPERACION[q.k]).map((q) => ({ k: q.k, ws: abrirUnidad(q.u, M.c.versos, idsV()) })).filter((q) => S.includes(q.ws[0])).map((q) => `${OPERACION[q.k].n}${versosDe(q.ws, M.c.versos)?.length === 1 ? '' : ` (${decirU(q.ws)})`}`); return t.length ? [{ a: 0, b: 1, t: t.join(' · ') }] : []; }));
  if (p === 'estructura') { const suyas = (f) => funsDe(palabrasDe(f.l).map((w) => w.id)), ps = doc.funs.map((q) => ({ f: q.f, ws: abrirUnidad(q.u, M.c.versos, idsV()) })).filter((q) => q.ws.length && versosDe(q.ws, M.c.versos)?.length !== 1); return listo('texto', vs.map((f) => { const t = [...suyas(f).map((z) => FUNCION[z.f].n), ...ps.filter((q) => palabrasDe(f.l).some((w) => w.id === q.ws[0])).map((q) => `${FUNCION[q.f].n} (${decirU(q.ws)})`)].filter(Boolean); return t.length ? [{ a: 0, b: 1, t: t.join(' · ') }] : []; })); }
  const fs = firmas(M.c, [p]); return listo('texto', is.map((i) => (fs[i][p] == null ? [] : [{ a: 0, b: 1, t: mayus(decirFirma(p, fs[i][p])) }])));
}
const estrofas = () => { const o = []; M.c.versos.forEach((f, i) => { (o[f.estrofa] ||= []).push(i); }); return o.filter(Boolean); };
const hayEnLamina = () => ui.orden.filter((p) => !['cruces', 'perfil', 'hilo', 'fluidez', 'posicion', 'transiciones'].includes(p) && paraLamina(p, M.versos.map((_, i) => i)));
let lamina = null, turnoL = 0;
function abrirLamina() {
  const hay = hayEnLamina(), g = laGuia()?.carriles; ui.lam.ps = (g || ui.lam.ps || []).filter((p) => hay.includes(p)); if (!ui.lam.ps.length) ui.lam.ps = ['relieve', 'tension', 'metrica', 'valencia', 'estructura', ...hay].filter((p, i, a) => hay.includes(p) && a.indexOf(p) === i).slice(0, 3);
  ui.lam.est = ''; $('lImg').hidden = true; $('dlgL').showModal(); verLamina();
}
async function verLamina() {
  const { componer, pintar } = await import('./lamina.js');
  const yo = ++turnoL, hay = hayEnLamina(), es = estrofas(), is = es[ui.lam.est] || M.versos.map((_, i) => i), ps = hay.filter((p) => ui.lam.ps.includes(p)), chip = (v, k, on, t) => `<button type="button" data-g="${v}" data-k="${k}" aria-pressed="${on}">${t}</button>`;
  $('lOps').innerHTML = `<div class="fila">${hay.map((p) => chip('p', p, ps.includes(p), NOMBRES[p])).join('')}</div><div class="fila">${es.length > 1 ? chip('e', '', ui.lam.est === '', $t('Todo el poema')) + es.map((_, i) => chip('e', i, ui.lam.est === String(i), $t`Estrofa ${i + 1}`)).join('') : ''}${chip('o', '', ui.lam.obs, $t('Con lo que aparece'))}</div>`;
  try { await Promise.all(['30px "Latin Modern Roman"', '20px Outfit', '500 20px Outfit'].map((f) => document.fonts.load(f))); } catch { /* con las letras del aparato */ }
  if (yo !== turnoL) return;
  const obs = ui.lam.obs ? notar(M.c, { leyendo: leyendo(), funcion: (k) => FUNCION[k]?.n.toLowerCase() || k, carriles: ps }).filter((o) => o.carriles.every((p) => ps.includes(p) || p === 'rima' || p === 'cadencia') && o.vs.some((i) => is.includes(i))).slice(0, 2).map((o) => `${o.t} ${o.q}`) : [], c = document.createElement('canvas'), x = c.getContext('2d'), medirT = (t, f) => { x.font = f; return x.measureText(t).width; };
  const L = componer({ titulo: doc.titulo || $t('Sin título'), autor: doc.autor, pregunta: ui.lam.obs ? laPregunta() : '', notas: obs, pie: 'Partitura', versos: is.map((i) => ({ n: i + 1, blanco: i > 0 && M.c.versos[i].estrofa !== M.c.versos[i - 1].estrofa, sil: M.versos[i].v.sil.map((s) => ({ t: s.partes.map((q) => q.t).join(' '), fuerte: s.fuerte })) })), carriles: ps.map((p) => paraLamina(p, is)).filter(Boolean) }, 1600, medirT);
  const e = Math.min(1, Math.sqrt(15e6 / (L.w * L.h)), 8000 / L.h); c.width = Math.round(L.w * e); c.height = Math.round(L.h * e); x.scale(e, e); pintar(x, L); // el iPad no acepta lienzos más grandes
  lamina = await new Promise((r) => c.toBlob(r, 'image/png')); if (yo !== turnoL) return; const i = $('lImg'); i.src = c.toDataURL('image/png'); i.alt = $t`${nombreDe(doc)}, con ${yLista(ps.map((p) => NOMBRES[p].toLowerCase())) || $t('su texto')}`; i.hidden = false; $('lEnviar').hidden = !puedeEnviar();
}
const archivoL = () => new File([lamina], `${doc.titulo.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-').toLowerCase().slice(0, 40) || 'partitura'}.png`, { type: 'image/png' });
const puedeEnviar = () => { try { return !!lamina && !!navigator.canShare?.({ files: [archivoL()] }); } catch { return false; } };
$('lOps').onclick = (ev) => { const b = ev.target.closest('[data-g]'); if (!b) return; const { g, k } = b.dataset, l = ui.lam; if (g === 'p') l.ps = l.ps.includes(k) ? l.ps.filter((p) => p !== k) : [...l.ps, k]; else if (g === 'e') l.est = k; else l.obs = !l.obs; guardar(); verLamina(); };
$('lGuardar').onclick = async () => {
  if (!lamina) return; const f = archivoL(), mano = () => avisar($t('Mantené el dedo sobre la imagen, o tocá con el botón derecho, para guardarla.'), true);
  if (bajar) { try { await bajar.save({ filename: f.name, data: lamina }); avisar($t('Lámina guardada.')); } catch { mano(); } return; } if (window.claude?.use) return mano();
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); avisar($t('Lámina guardada.'));
};
$('lEnviar').onclick = async () => { try { await navigator.share({ files: [archivoL()] }); } catch { /* se cerró sin enviar */ } };

// ---------- informe: un carril solo, para estudiarlo o anotarlo ----------

const HOJA_COL = { relaciones: '#a03d63', nexos: '#9a5b00', sintaxis: '#9a5b00', cadencia: '#9a5b00', pausas: '#9a5b00', historia: '#1f7480', enunciacion: '#356aac', extension: '#356aac' }, FAM_COL = { camino: '#356aac', idea: '#317a4d', tension: '#c8443a', alcance: '#9a5b00', cantidad: '#1f7480' }, VARIOS = ['#356aac', '#c8443a', '#317a4d', '#9a5b00', '#6d4f9c', '#1f7480', '#a03d63', '#5f6b1e', '#1d1d1f'];
/** De claro a oscuro, para lo que va de menos a más. */
const degrade = (c, i, n) => { const k = n < 2 ? 0 : 0.62 * (1 - i / (n - 1)); return `#${[1, 3, 5].map((j) => { const v = parseInt(c.slice(j, j + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('')}`; };
/** Todo lo que hay en un carril, dicho para el informe: filas (los valores), marcas, flechas y lo que cada verso tiene entero. */
function datosInforme(p) {
  const base = TINTE[p] || HOJA_COL[p] || '#6d4f9c', ids = (f) => palabrasDe(f.l).map((w) => w.id), D = { carril: NOMBRES[p], dice: DICE[p], pregunta: laPreguntaDe(p), titulo: doc.titulo || $t('Sin título'), autor: doc.autor || '', filas: [], marcas: [], flechas: [], versos: M.versos.map((f, i) => ({ n: i + 1, blanco: i > 0 && M.c.versos[i].estrofa !== M.c.versos[i - 1].estrofa, sang: f.l.sang || 0, pal: palabrasDe(f.l).map((w) => ({ w: w.id, t: `${w.pre || ''}${w.t}${w.post || ''}` })) })) };
  const nivel = (ws) => (ws.length < 2 ? 0 : versosDe(ws, M.c.versos) ? VERSO : 1), pon = (ws, f, t = '', x = {}) => { if (ws.length) D.marcas.push({ ws, f, t, d: decirU(ws), nivel: nivel(ws), ...x }); }, val = (xs) => xs.map(([k, n], i) => ({ k, n: mayus(String(n).replace(/^[↑↓] /, '')), c: VARIOS[i % VARIOS.length] })), sube = (xs) => { D.orden = true; return xs.map((f, i) => ({ ...f, c: degrade(base, i, xs.length) })); };
  const silabas = (g0, g1 = g0) => { // un tramo de sílabas, llevado a letras dentro de sus palabras
    const f = M.sil[g0].f, i0 = f.g, off = {}; let r = null; const ws = []; f.v.sil.forEach((s, i) => s.partes.forEach((q) => { const a = off[q.w] || 0; off[q.w] = a + q.t.length; if (i0 + i < g0 || i0 + i > g1) return; r ||= { w0: q.w, a }; r.w1 = q.w; r.b = a + q.t.length; if (!ws.includes(q.w)) ws.push(q.w); })); return { ws, tr: r }; };
  const paso4 = [$t('Nada'), $t('Bajo'), $t('Medio'), $t('Alto')], pasos = () => { D.filas = sube(paso4.map((n, k) => ({ k, n }))); };
  if (conEscala(p) || POR_PALABRA[p]) {
    const c = campoDe(p), P = POLOS[c], e = p === 'tension' ? ['baja', 'igual', 'sube'] : p === 'fases' ? FASES.map(([k]) => k) : P ? [P[0], '0', P[1]] : ESCALONES[c] || ORDEN[c], v = PROPIA[p] ? { tension: TENSION, actos: ACTOS, intencion: INTENCIONES, lector: LECTOR, enunciacion: VOCES, fases: FASES }[p] : POR_PALABRA[p]?.v;
    if (p === 'relevancia') pasos(); else if (p === 'isos') D.filas = doc.isos.map((s) => ({ k: s.id, n: s.nombre, c: s.color })); else if (p === 'personajes') { D.une = true; D.filas = doc.pers.map((s) => ({ k: s.id, n: s.nombre, c: s.color })); } else if (e) { const fs = e.map((k) => ({ k, n: mayus(v.find((x) => x[0] === k)[1].replace(/^[↑↓] /, '')) })); D.orden = true; D.filas = P || p === 'tension' ? fs.map((f, i) => ({ ...f, c: ['#356aac', '#8a8a90', '#c8443a'][i] })) : sube(fs); if (p === 'valencia') D.filas.forEach((f, i) => { f.c = ['#c8443a', '#8a8a90', '#317a4d'][i]; }); } else D.filas = p === 'emocion' ? PRIMARIAS.map((x) => ({ k: x.k, n: x.n, c: x.c })) : GRAMATICA[p] ? GRAMATICA[p].flatMap((g) => g.xs.map((x) => ({ k: x.k, n: x.n, c: tonoG(p, g.i) }))) : val(v);
    for (const q of marcasDe(p)) {
      if (p === 'isos') { for (const s of doc.isos) if (doc.iso[q.k].includes(s.id)) pon(q.ws, s.id, '', { nivel: rango(q.m, vecesDe(q.ws)) }); continue; }
      if (p === 'personajes') { for (const s of quePers(q.k)) pon(q.ws, s.id, '', { nivel: rango(q.m, vecesDe(q.ws)) }); continue; }
      if (p === 'emocion') { for (const x of partesEmo(doc.emo[q.k])) pon(q.ws, x, compuesta(doc.emo[q.k]) || gradoPropio('emo', q.k) != null ? dichaEmo(q.k) : '', { nivel: rango(q.m, vecesDe(q.ws)) }); continue; }
      const k = p === 'relevancia' ? pasoDe(doc.imp[q.k]) : p === 'lector' ? q.o.lec.e : PROPIA[p] ? q.o[PROPIA[p]] : doc[c][q.k], g = PROPIA[p] ? gradoVerso(q.o, PROPIA[p]) : p === 'relevancia' ? doc.imp[q.k] : gradoPropio(c, q.k); if (k == null && p !== 'lector') continue;
      pon(q.ws, k ?? '', [p === 'inercia' ? tiraIne(g) : g == null || k === '0' || (ui.escala === 'palabras' && (e || p === 'relevancia')) ? '' : enEscala(g), p === 'lector' ? q.o.lec.t || '' : ''].filter(Boolean).join(', '), { nivel: rango(q.m, vecesDe(q.ws)) });
    }
    if (p === 'lector' && D.marcas.some((m) => m.f === '')) D.filas.push({ k: '', n: $t('Lo que piensa'), c: '#77777c' });
  }
  const hay = (f) => D.marcas.some((m) => m.f === f.k) || D.flechas.some((r) => r.f === f.k);
  if (p === 'energia') { pasos(); D.sub = { 0: $t('busco'), 1: $t('oigo') }; for (const [k, n] of [['busco', $t('busco')], ['oigo', $t('oigo')]]) for (const w of M.caja.keys()) if (doc[k][w] != null) pon([w], pasoDe(doc[k][w] / 10), ui.escala === 'palabras' ? n : `${n} ${enEscala(doc[k][w] / 10)}`, { nivel: k === 'busco' ? 0 : 1 }); }
  if (p === 'operaciones') { D.filas = FAM_OPE.map((f) => ({ k: f.k, n: f.n, c: TONO_OPE[f.k], sola: true })); // la fila ya dice la familia
     const porU = new Map(); for (const q of doc.opes) { const ws = abrirUnidad(q.u, M.c.versos, idsV()); if (!ws.length || !OPERACION[q.k]) continue; const c = `${extremos(ws)}/${OPERACION[q.k].fam}`; if (!porU.has(c)) porU.set(c, { ws, f: OPERACION[q.k].fam, ns: [] }); porU.get(c).ns.push(OPERACION[q.k].n.toLowerCase()); } for (const q of porU.values()) pon(q.ws, q.f, lista(q.ns)); }
  if (p === 'estructura') {
    D.filas = FAMILIAS.flatMap((F) => ESTRUCTURA.filter(([k]) => FUNCION[k].fam === F.k).map(([k]) => ({ k, n: FUNCION[k].n, c: FAM_COL[F.k] }))); const una = (ws, z) => pon(ws, z.f, z.g == null ? '' : enEscala(z.g));
    for (const f of M.versos) for (const z of funsDe(ids(f))) una(ids(f), z); for (const q of doc.funs) { const ws = abrirUnidad(q.u, M.c.versos, idsV()); if (ws.length && versosDe(ws, M.c.versos)?.length !== 1) una(ws, { f: q.f, g: q.g }); }
    for (const r of M.laz) if (r.c === 'fun') D.flechas.push({ A: r.As, B: r.Bs, f: 'flechas', t: diceRel(r), dir: true }); D.filas.push({ k: 'flechas', n: $t('Flechas'), c: '#1f7480' });
  }
  if (p === 'relaciones') { D.filas = Object.entries(TIPOS).filter(([k]) => M.rel.some((r) => r.tipo === k)).map(([k, T], i) => ({ k, n: T.n, c: VARIOS[i % VARIOS.length] })); D.flechas = M.rel.map((r) => ({ A: r.As, B: r.Bs, f: r.tipo, t: diceRel(r), dir: TIPOS[r.tipo].dir })); }
  if (p === 'foricidad') { D.filas.push({ k: 'flechas', n: $t('Flechas'), c: '#6d4f9c' }); D.flechas = M.laz.filter((r) => r.c === 'fori').map((r) => ({ A: r.As, B: r.Bs, f: 'flechas', t: [diceRel(r), comoLlega(r).toLowerCase()].filter(Boolean).join(', '), dir: true })); }
  if (PAREJAS[clasePar(p)]?.v) { const P = PAREJAS[clasePar(p)], rs = M.laz.filter((r) => carrilDe(r) === p); D.filas = val([['', P.va], ...P.como]); D.flechas = rs.map((r) => ({ A: r.As, B: r.Bs, f: claseComo(r), t: [diceRel(r), comoLlega(r).toLowerCase()].filter(Boolean).join(', '), dir: true })); }
  if (p === 'transiciones') { D.filas = [{ k: 't', n: $t('Transiciones'), c: base }]; M.versos.forEach((f, i) => { const s = M.versos[i + 1]; if (f.l.tra && s) D.flechas.push({ A: ids(f), B: ids(s), f: 't', t: `${f.l.tra.de} → ${f.l.tra.a}`, dir: true }); }); }
  if (p === 'actantes') { D.filas = val(ROLES); doc.micro.forEach((m) => { const de = {}; for (const q of partesRol(m)) for (const k of rolesDe(m, q.k)) { const g = m.gra?.[q.k]?.[k]; pon(q.ws, k, [doc.micro.length > 1 ? m.nombre : '', g == null ? '' : enEscala(g)].filter(Boolean).join(', ')); de[k] ||= q.ws; } if (de.sujeto && de.objeto && extremos(de.sujeto) !== extremos(de.objeto)) D.flechas.push({ A: de.sujeto, B: de.objeto, f: 'flechas', t: `${m.nombre}: ${decirU(de.sujeto)} → ${decirU(de.objeto)}`, dir: true }); }); D.filas.push({ k: 'flechas', n: $t('Quién va hacia qué'), c: '#1d1d1f' }); }
  if (p === 'implicito') { D.filas = Object.entries(IMPLICITO).map(([k, x], i) => ({ k, n: x.n, c: VARIOS[i] })); for (const q of doc.inf) if (M.caja.has(q.w)) pon([q.w], q.tipo, q.t ? conSigno(q) : ''); }
  if (p === 'repeticion') { D.une = true; repeticiones(M.c.versos).forEach((g, i) => { D.filas.push({ k: i, n: `${g.nombre}, ${$t(g.clase)}`, c: VARIOS[i % VARIOS.length] }); for (const w of g.ws) pon([w], i); }); }
  if (p === 'rima') { D.une = true; const ls = [...new Set(M.rimas.filter((r) => r.grupo != null).map((r) => r.letra))]; D.filas = ls.map((l, i) => { const r = M.rimas.find((x) => x.letra === l && x.grupo != null); return { k: l, n: `${l}: ${DICHO.rima[r.clase]}`, c: VARIOS[i % VARIOS.length] }; }); M.versos.forEach((f, i) => { const r = M.rimas[i]; if (r.grupo != null) pon(ids(f).slice(-1), r.letra); }); D.porVerso = M.rimas.map((r) => (r.grupo == null ? DICHO.rima.suelto : '')); }
  if (p === 'metrica') { D.filas = [{ k: 'd', n: $t('Sin acento'), c: '#b9c9de' }, { k: 'f', n: $t('Con acento'), c: base }]; D.orden = D.suelta = true; M.sil.forEach((q, g) => { const s = silabas(g); D.marcas.push({ ...s, f: q.s.fuerte ? 'f' : 'd', t: '', d: '', nivel: 0, leve: !q.s.fuerte, calla: true }); }); D.porVerso = firmas(M.c, [p]).map((x) => decirFirma(p, x[p])); D.serie = { n: $t('Cuánto mide cada verso, en sílabas'), ys: M.c.versos.map((f) => f.v.medida) }; }
  if (p === 'sonido') { D.une = true; D.filas = M.ecos.map((e, i) => ({ k: e.f, n: FON[e.f] || e.f, c: VARIOS[i % VARIOS.length] })); for (const e of M.ecos) for (const g of [...e.en].sort((a, b) => a - b)) { const s = silabas(g); D.marcas.push({ ...s, f: e.f, t: '', d: decirU(s.ws), nivel: 0 }); } }
  if (p === 'sintaxis') { D.filas = [{ k: 'larga', n: $t('Hasta una pausa larga'), c: '#9a5b00' }, { k: 'breve', n: $t('Hasta una pausa breve'), c: '#d9a441' }, { k: '', n: $t('Sin pausa'), c: '#8a8a90' }]; for (const f of M.frases.frases) { const ws = [...new Set(M.sil.slice(f.de, f.a + 1).flatMap((q) => q.s.partes.map((x) => x.w)))]; pon(ws, f.pausa || '', $t`${f.a - f.de + 1} sílabas`, { d: '' }); } D.porVerso = M.versos.map((_, i) => (M.frases.sigue.includes(i) ? $t('sigue de largo en el verso siguiente') : '')); }
  if (p === 'pausas') { D.filas = sube([$t('Corte sin pausa'), $t('Breve'), $t('Media'), $t('Larga')].map((n, k) => ({ k, n }))); for (const q of pausas(M.c.versos)) pon([q.w], q.f, [q.signo && `(${q.signo})`, q.blanco ? $t('y un blanco') : ''].filter(Boolean).join(' ')); }
  if (p === 'cadencia') { D.filas = [{ k: 'baja', n: mayus(DICHO.cadencia.baja), c: '#356aac' }, { k: 'sube', n: mayus(DICHO.cadencia.sube), c: '#c8443a' }]; D.orden = true; for (const f of M.tono) { const s = silabas(Math.max(f.de, f.a - 1, M.sil[f.a].f.g), f.a); pon(s.ws, f.tono); } }
  if (p === 'nexos') { D.filas = Object.entries(NEXOS).map(([k, x], i) => ({ k, n: x[0], c: VARIOS[i] })); for (const w of M.caja.keys()) { const k = nexo(palabraDe(w), doc.lengua); if (k) pon([w], k); } }
  if (p === 'posicion') { const hi = Math.max(1, ...[...M.pos.values()].map((q) => q.n)); D.filas = sube(Array.from({ length: hi + 1 }, (_, k) => ({ k, n: k ? $t`Fuerza ${k}` : $t('Sin fuerza por el lugar') }))); for (const w of M.caja.keys()) { const q = M.pos.get(w); if (q) pon([w], q.n, q.por.join(', '), { leve: !q.n }); } }
  if (p === 'cuanto') { const Q = densidades(M.c); D.filas = [{ k: 'c', n: $t('Nombra algo'), c: base }]; Q.forEach((q) => q.cosas.forEach((w) => pon([w.id], 'c', '', { calla: true }))); D.porVerso = Q.map((q, i) => mayus([cosasN(q.cosas.length), pasoCuanto(Q, i)].filter(Boolean).join(', '))); D.serie = { n: $t('Cuántas cosas nombra cada verso'), ys: Q.map((q) => q.cosas.length) }; }
  if (p === 'extension') { D.porVerso = firmas(M.c, [p]).map((x) => mayus(decirFirma(p, x[p]))); D.filas = [{ k: 'fig', n: $t('Figura del margen'), c: base }]; for (const q of doc.figs) { const is = indices(q.vs); if (is.length) pon(is.flatMap((i) => ids(M.versos[i])), 'fig', nombreFig(q.vs, q.k)); } D.serie = { n: $t('Largo de cada verso, en letras'), ys: M.versos.map((f) => texto(palabrasDe(f.l)).length) }; }
  if (p === 'historia') { const ms = [...new Set(M.versos.map((f) => f.l.hist?.m).filter((m) => m != null))].sort((a, b) => a - b); D.filas = sube(ms.map((k) => ({ k, n: $t`Momento ${k}` }))); for (const f of M.versos) if (f.l.hist?.m != null) pon(ids(f), f.l.hist.m, RITMOS.find((q) => q[0] === f.l.hist.r)?.[1].toLowerCase() || ''); }
  if (p === 'hilo') { D.sigue = true; D.filas = doc.isos.map((s) => ({ k: s.id, n: s.nombre, c: s.color })); const H = hilo(M.c); H.tramos.forEach((t, i) => pon(t.ws, t.iso, H.saltos[i]?.rel[0] ? $t`salta por ${TIPOS[H.saltos[i].rel[0].tipo].n.toLowerCase()}` : '', { nivel: t.ws.length > 1 ? 1 : 0 })); D.marcas.forEach((m) => { m.nivel = 0; }); }
  if (p === 'fluidez') { const C = { frase: '#9a5b00', sentido: '#a03d63', sonido: '#317a4d', pagina: '#356aac', relato: '#1f7480' }; D.filas = HEBRAS.map(([k, n]) => ({ k, n: mayus(n), c: C[k] })); fluidez(M.c).forEach((q, i) => { for (const [k] of HEBRAS) if (q[k] != null) pon(ids(M.versos[i]), k, q[k] ? $t('sigue') : $t('se corta'), { d: '' }); }); }
  if (p === 'cruces') { D.porVerso = M.versos.map((_, i) => (i ? (M.cru[i].length ? `${M.cru[i].length}: ${yLista(M.cru[i].map((x) => NOMBRES[x] || x))}` : $t('nada cambia')) : '')); D.serie = { n: $t('Cuántos carriles cambian en cada verso'), ys: M.cru.map((x) => x.length) }; D.filas = [{ k: '', n: '', c: base }]; }
  if (p === 'perfil') { D.orden = true; D.filas = [['-', $t('Negativa'), '#c8443a'], ['0', $t('Neutra'), '#8a8a90'], ['+', $t('Positiva'), '#317a4d']].map(([k, n, c]) => ({ k, n, c })); for (const q of marcasDe('valencia')) { const o = q.ws.map((w) => doc.oigo[w] ?? doc.busco[w]).filter((x) => x != null), g = gradoPropio('val', q.k); pon(q.ws, doc.val[q.k], [g != null && doc.val[q.k] !== '0' ? enEscala(g) : '', o.length ? $t`intensidad ${enEscala(Math.round(o.reduce((a, b) => a + b, 0) / o.length / 10))}` : ''].filter(Boolean).join(', '), { nivel: rango(q.m, vecesDe(q.ws)) }); } }
  if (p in DOBLES && p !== 'energia') for (const q of lejanas(p)) { const m = D.marcas.find((x) => extremos(x.ws) === extremos(q.ws)); if (m) m.t = [m.t, $t`busco: ${decirDos(p, q.busco, q.oigo)[0]}`].filter(Boolean).join(', '); } // donde no coinciden, también lo que se buscaba
  D.opciones = GRAMATICA[p] ? GRAMATICA[p].map((g) => ({ k: g.k, n: g.n, c: tonoG(p, g.i) })) : p === 'relaciones' ? val(Object.entries(TIPOS).map(([k, T]) => [k, T.n])) : D.filas.filter((f) => f.k !== 'flechas' && f.n && (f.k || !PAREJAS[clasePar(p)]));
  if (!D.orden) D.filas = D.filas.filter(hay); else D.filas = D.filas.filter((f) => f.k !== 'flechas' || hay(f));
  D.marcas.forEach((m) => { m.nivel = m.nivel >= VERSO || m.nivel === 3.5 ? 3 : m.nivel < 1 ? 0 : 1; }); return D;
}
/** Las cinco capas de la gramática en una sola hoja, oración por oración. */
function datosAnalisis() {
  const W = new Map(M.c.versos.flatMap((f, i) => f.ws.map((w, j) => [w.id, { t: `${w.pre || ''}${w.t}${w.post || ''}`, verso: !j && i > 0 }]))), siglas = new Map(), nom = (p, k) => { const x = valorDe(p, k); if (x && x.a !== x.n) siglas.set(x.a, x.n.toLowerCase()); return x; };
  const todas = (p) => marcasDe(p).map((q) => ({ p, ws: q.ws, x: valorDe(p, doc[campoDe(p)][q.k]) })).filter((q) => q.x), B = Object.fromEntries(Object.keys(GRAMATICA).map((p) => [p, todas(p)]));
  const oraciones = partir(M.c.versos, 'frase', doc.lengua).map((ws) => {
    const lugar = new Map(ws.map((w, i) => [w, i])), aca = (p) => B[p].filter((q) => q.ws.some((w) => lugar.has(w))), entero = (q) => ws.every((w) => q.ws.includes(w)), partes = new Map(), arriba = [];
    for (const p of ['oracional', 'diatesis', 'clase', 'funsin', 'foco']) for (const q of aca(p)) {
      if (p === 'clase' && !q.x.f.parte) continue; if (entero(q)) { arriba.push(q.x.n); continue; } const is = q.ws.map((w) => lugar.get(w)).filter((i) => i != null), key = `${Math.min(...is)}-${Math.max(...is)}`, x = nom(p, q.x.k), ya = partes.get(key), c = tonoG(p, x.f.i);
      if (ya) { ya.n += ` · ${x.n}`; ya.s += ` · ${x.a}`; if (p === 'funsin') ya.c = c; } else partes.set(key, { a: Math.min(...is), b: Math.max(...is), n: x.n, s: x.a, c });
    }
    const cl = new Map(B.clase.filter((q) => q.ws.length === 1 && !q.x.f.parte).map((q) => [q.ws[0], q.x]));
    return { dice: arriba.join('. '), pal: ws.map((w) => { const x = cl.get(w); if (x) nom('clase', x.k); return { ...W.get(w), ...(x ? { clase: x.a, c: tonoG('clase', x.f.i) } : {}) }; }), partes: [...partes.values()] };
  });
  return { carril: $t('Análisis sintáctico'), dice: $t('arriba de cada palabra, su clase; debajo, qué función cumple cada parte'), titulo: doc.titulo || $t('Sin título'), autor: doc.autor || '', oraciones, siglas: [...siglas] };
}
const ACOSTADAS = ['relaciones', 'estructura', 'foricidad', 'siembra', 'posible', 'problema', 'presenta', 'respuesta', 'resolucion', 'vacio', 'revelacion', 'transiciones', 'tension', 'energia', 'hilo', 'perfil']; // lo que se entiende mejor siguiendo la línea
let letras = null, inf = null, vertical, horizontal, analisis, variasVertical, variasHorizontal, enChico, mapaVertical, sistemas, leerLetra, medidor, escribirPdf, enSvg;
/** Lo que dibuja las hojas: se pide la primera vez que se abre una. */
const traerHojas = async () => { const [a, b, c, d] = await Promise.all([import('./informe.js'), import('./varias.js'), import('./hojamapa.js'), import('./pdf.js')]); ({ vertical, horizontal, analisis } = a); ({ variasVertical, variasHorizontal, enChico } = b); ({ vertical: mapaVertical, sistemas } = c); ({ leerLetra, medidor, escribirPdf, enSvg } = d); };
const cargarLetras = async () => { if (!letras) { const [l] = await Promise.all([import('./letras.js'), traerHojas()]); letras = Object.fromEntries(['poema', 'texto', 'fuerte'].map((k) => [k, leerLetra(l[k])])); } return letras; };
const limpio = (t) => t.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-').toLowerCase().slice(0, 40); // para el nombre de un archivo
async function abrirInforme(p, forma) { inf = { p, forma: forma || ui.hoja?.[p] || (p === 'funsin' ? 'a' : ACOSTADAS.includes(p) ? 'h' : 'v') }; cerrarFicha(); $('iBajar').disabled = true; $('dlgI').showModal(); await verInforme(); }
/** La hoja de un mapa de lectura, o de dos para compararlos. d: { mapas, preguntas }. Usa la misma ventana que los informes. */
async function abrirHoja(d) { inf = { p: 'mapa', forma: d.mapas.length > 1 ? 'v' : ui.hoja?.mapa || 'v', mapa: { titulo: doc.titulo || $t('Sin título'), autor: doc.autor || '', versos: doc.lineas.map((l) => (l.corte ? { corte: true } : { id: l.id, sang: l.sang, ws: palabrasDe(l) })), ...d } }; $('iBajar').disabled = true; $('dlgI').showModal(); await verInforme(); }
/** Un poema con su mapa, dibujado para mostrarlo dentro de la pantalla. */
const dibujarMapa = async (d, op) => { const m = medidor(await cargarLetras()); return enSvg(mapaVertical({ ...d, suelta: true }, m, op)[0], m, 'ej'); };
async function verInforme() {
  const yo = inf, L = await cargarLetras(); try { await Promise.all(['30px "Latin Modern Roman"', '20px Outfit', '500 20px Outfit'].map((f) => document.fonts.load(f))); } catch { /* con las letras del aparato */ } if (inf !== yo) return;
  const m = medidor(L); const nom = inf.mapa ? (inf.mapa.mapas.length > 1 ? $t('Dos mapas') : $t('Mapa de lectura')) : inf.varias ? $t('Varias capas') : NOMBRES[inf.p]; $('iCuantas').hidden = !!(inf.mapa || inf.menu); for (const b of $('iCuantas').children) b.setAttribute('aria-pressed', (b.dataset.k === 'varias') === !!inf.varias); $('iMini').hidden = !inf.varias; $('iNombre').textContent = inf.varias ? (inf.menu ? $t('PDF del poema') : $t('Informe de varias capas')) : inf.mapa ? nom : $t`Informe: ${nom}`; $('iForma').hidden = inf.mapa?.mapas.length > 1; if (inf.varias) { dibujarTiras(m); if (!ui.varias.ps.length) { inf.pdf = null; $('iBajar').disabled = true; $('iEnviar').hidden = true; for (const b of $('iForma').children) b.setAttribute('aria-pressed', b.dataset.k === inf.forma); $('iVista').className = ''; $('iVista').innerHTML = `<p class="nadie">${$t('Elegí al menos una capa y acá aparece la hoja.')}</p>`; return; } } inf.hojas = inf.varias ? (inf.forma === 'h' ? variasHorizontal : variasVertical)(ui.varias.ps.map((p) => { const d = datosDe(p); return inf.blanco || !conAlgo(d) ? enBlanco(d) : d; }), m) : inf.mapa ? (inf.forma === 'h' ? sistemas : mapaVertical)(inf.mapa, m) : inf.forma === 'a' ? analisis(datosAnalisis(), m) : (inf.forma === 'h' ? horizontal : vertical)(datosInforme(inf.p), m); $('iForma').querySelector('[data-k=a]').hidden = !!inf.varias || !(GRAMATICA[inf.p] || inf.p === 'sintaxis'); inf.pdf = null;
  for (const b of $('iForma').children) b.setAttribute('aria-pressed', b.dataset.k === inf.forma); const v = $('iVista'); v.className = inf.forma === 'h' ? 'ancha' : ''; v.innerHTML = inf.hojas.map((h, i) => enSvg(h, m, `i${i}`)).join(''); v.scrollTo(0, 0); if (inf.varias) $('iTotal').textContent = $t`Capas: ${ui.varias.ps.length}. Hojas: ${inf.hojas.length}.`;
  const datos = await escribirPdf(inf.hojas, L, { titulo: `${doc.titulo || $t('Sin título')}, ${nom}`, lengua: doc.lengua || 'es' }); if (inf !== yo) return;
  inf.pdf = new File([datos], `${limpio(doc.titulo || '') || 'poema'}-${limpio(nom)}${inf.forma === 'h' ? '-horizontal' : inf.forma === 'a' ? `-${limpio($t('Análisis sintáctico'))}` : ''}.pdf`, { type: 'application/pdf' }); $('iBajar').disabled = false; $('iEnviar').hidden = !puedePdf(inf.pdf);
}
$('iForma').onclick = (ev) => { const k = ev.target.closest('[data-k]')?.dataset.k; if (!k || k === inf.forma) return; if (inf.varias) ui.varias.forma = k; else (ui.hoja ||= {})[inf.p] = k; guardar(); inf = { ...inf, forma: k }; $('iBajar').disabled = true; verInforme(); };
$('dlgI').addEventListener('close', () => { if ($('dlgI').open) return; inf = null; tira = null; $('iVista').innerHTML = $('iMini').innerHTML = ''; });
// varias capas en la misma hoja: la miniatura muestra en qué orden van, y se ordena con el dedo
let tira = null;
const datosDe = (p) => (inf.datos ||= new Map()).get(p) || inf.datos.set(p, datosInforme(p)).get(p);
/** Lo que la aplicación saca sola del texto o de otras capas: tiene información, pero no la puso quien analiza. */
const CALCULADAS = new Set(['metrica', 'sonido', 'sintaxis', 'repeticion', 'rima', 'pausas', 'cadencia', 'nexos', 'posicion', 'cuanto', 'extension', 'cruces', 'perfil', 'hilo', 'fluidez']);
const enBlanco = (d) => ({ ...d, blanco: true, marcas: [], flechas: [], porVerso: null, serie: null }), JUEGOS = { mias: (p) => (p === 'extension' ? doc.figs.length > 0 : !CALCULADAS.has(p) && conAlgo(datosDe(p))), llenas: (p) => conAlgo(datosDe(p)), todas: () => true, ninguna: () => false };
const conAlgo = (d) => !!(d.marcas.length || d.flechas.length || d.porVerso?.some(Boolean));
$('iCuantas').onclick = (ev) => {
  const k = ev.target.closest('[data-k]')?.dataset.k; if (!k || (k === 'varias') === !!inf.varias) return; $('iBajar').disabled = true; if (k === 'una') { inf = { ...inf, varias: false, forma: inf.antes }; return verInforme(); }
  const ps = (ui.varias?.ps || []).filter((p) => NOMBRES[p]); ui.varias = { forma: 'v', ...ui.varias, ps: ps.includes(inf.p) ? ps : [inf.p] }; inf = { ...inf, varias: true, antes: inf.forma, forma: ui.varias.forma, elige: ui.varias.ps.length < 2 }; guardar(); verInforme();
};
$('verpdf').onclick = () => {
  const ps = (ui.varias?.ps || []).filter((p) => NOMBRES[p]); inf = { p: ps[0] || 'energia', varias: true, menu: true, forma: ui.varias?.forma || 'v', elige: !ps.length }; ui.varias = { forma: 'v', ...ui.varias, ps: ps.length ? ps : TODAS.filter(JUEGOS.mias) }; guardar(); cerrarFicha(); $('iBajar').disabled = true; $('dlgI').showModal(); verInforme();
};
const cambiarTiras = (ps) => { ui.varias.ps = ps; guardar(); $('iBajar').disabled = true; clearTimeout(cambiarTiras.t); dibujarTiras(medidor(letras)); cambiarTiras.t = setTimeout(() => { if (inf?.varias) { inf = { ...inf }; verInforme(); } }, 260); };
function dibujarTiras(m) {
  const c = $('iMini'), ps = ui.varias.ps, sube = c.querySelector('#iElige')?.scrollTop || 0, total = c.querySelector('#iTotal')?.textContent || '', X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const juego = (k, n, d) => { const xs = TODAS.filter(JUEGOS[k]); return `<button type="button" data-j="${k}" aria-pressed="${xs.length === ps.length && xs.every((p) => ps.includes(p))}"><span>${n}${xs.length ? ` (${xs.length})` : ''}</span><small>${d}</small></button>`; };
  c.innerHTML = `<div class="ipasos" role="group" aria-label="${$t('Elegir y ordenar')}"><button type="button" data-i="elegir" aria-pressed="${!!inf.elige}">${$t('Elegir')}</button><button type="button" data-i="listo" aria-pressed="${!inf.elige}">${$t('Ordenar')}</button></div>${inf.elige
    ? `<div id="iElige"><div class="ijuegos">${juego('mias', $t('Las que marqué'), $t('donde agregaste algo'))}${juego('llenas', $t('Las que tienen información'), $t('también las que calcula la aplicación, como métrica y rima'))}${juego('todas', $t('Todas'), $t('también las vacías, con lugar para completar'))}${juego('ninguna', $t('Ninguna'), $t('para empezar de cero'))}</div>${GRUPOS.map(([g, xs]) => `<fieldset><legend>${nombreCapa(g)}</legend>${xs.map((p) => `<label class="${conAlgo(datosDe(p)) ? '' : 'sin'}"><input type="checkbox" value="${p}"${ps.includes(p) ? ' checked' : ''}><span>${NOMBRES[p]}${conAlgo(datosDe(p)) ? '' : ` <small>${$t('vacía')}</small>`}</span>${ps.includes(p) ? `<b title="${$t('Lugar en la hoja')}">${ps.indexOf(p) + 1}</b>` : ''}</label>`).join('')}</fieldset>`).join('')}</div>`
    : `<p>${ps.length > 1 ? $t('Mantené el dedo sobre una capa y movela: en ese orden sale en el PDF.') : $t('En «Elegir» podés sumar otra capa para compararlas.')}</p><div id="iTiras" role="list"><div class="itit"><b>${esc(doc.titulo || $t('Sin título'))}</b><i></i></div>${ps.map((p, i) => `<div class="icapa" role="listitem" data-p="${p}"><button type="button" class="imano" data-i="asa" aria-label="${$t`Mover ${NOMBRES[p]}`}" title="${$t('Mover')}"><svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg></button><div class="tcu"><span>${i + 1}. ${NOMBRES[p]}</span>${inf.blanco || !conAlgo(datosDe(p)) ? `<small>${$t('en blanco')}</small>` : enSvg(enChico(datosDe(p), m), m, `m${i}`)}</div><button type="button" class="cruz" data-i="quitar" aria-label="${$t`Quitar ${NOMBRES[p]}`}" title="${$t('Quitar')}">${X}</button></div>`).join('')}</div>`}<label class="iblanco"><input type="checkbox" data-b="1"${inf.blanco ? ' checked' : ''}><span>${$t('Hoja de ejercicio')}<small>${$t('las capas elegidas salen sin tus marcas, para completar a mano')}</small></span></label><p id="iTotal" aria-live="polite">${esc(total)}</p>`;
  if (inf.elige && sube) c.querySelector('#iElige').scrollTop = sube;
}
$('iMini').onclick = (e) => {
  const k = e.target.closest('[data-i]')?.dataset.i, j = e.target.closest('[data-j]')?.dataset.j, p = e.target.closest('.icapa')?.dataset.p, ps = ui.varias.ps; if (k === 'elegir' || k === 'listo') { inf.elige = k === 'elegir'; dibujarTiras(medidor(letras)); $('iMini').querySelector(`[data-i=${k}]`).focus({ preventScroll: true }); }
  if (k === 'quitar') cambiarTiras(ps.filter((x) => x !== p)); if (!j) return; const v = TODAS.filter(JUEGOS[j]); if (!v.length && j !== 'ninguna') return avisar($t('Todavía no marcaste nada en este poema.')); cambiarTiras([...ps.filter((x) => v.includes(x)), ...v.filter((x) => !ps.includes(x))]); $('iMini').querySelector(`[data-j=${j}]`).focus({ preventScroll: true }); // las que ya estaban conservan su orden
};
$('iMini').onchange = (e) => { if (e.target.dataset.b) { inf.blanco = e.target.checked; cambiarTiras(ui.varias.ps); return $('iMini').querySelector('[data-b]').focus({ preventScroll: true }); } const p = e.target.value; if (!NOMBRES[p]) return; cambiarTiras(e.target.checked ? [...ui.varias.ps, p] : ui.varias.ps.filter((x) => x !== p)); $('iMini').querySelector(`input[value="${p}"]`)?.focus({ preventScroll: true }); };
$('iMini').addEventListener('keydown', (e) => { const s = { ArrowUp: -1, ArrowDown: 1 }[e.key], t = e.target.closest('.imano') && e.target.closest('.icapa'); if (!s || !t) return; e.preventDefault(); const p = t.dataset.p, ps = [...ui.varias.ps], i = ps.indexOf(p), j = i + s; if (j < 0 || j >= ps.length) return; [ps[i], ps[j]] = [ps[j], ps[i]]; cambiarTiras(ps); $('iMini').querySelector(`.icapa[data-p="${p}"] .imano`).focus(); });
function alzarTira() {
  const t = tira; if (!t || t.va) return; const c = $('iTiras'); t.va = true; t.filas = [...c.querySelectorAll('.icapa')].map((el) => ({ el, y: el.offsetTop, h: el.offsetHeight, k: 0 })); t.i = t.filas.findIndex((f) => f.el === t.el); t.paso = t.el.offsetHeight + 6; t.y0 = t.y; t.sc = c.scrollTop; t.j = t.i; t.el.classList.add('alzada'); c.classList.add('llevando'); try { $('iMini').setPointerCapture(t.id); } catch { /* el puntero ya no está */ } navigator.vibrate?.(8); requestAnimationFrame(correrTiras);
}
function llevarTira() {
  const t = tira, d = t.y - t.y0 + $('iTiras').scrollTop - t.sc, a = t.filas[t.i].y + d, b = a + t.filas[t.i].h; t.el.style.translate = `0 ${d}px`; t.j = t.i;
  t.filas.forEach((f, j) => { if (j === t.i) return; const m = f.y + f.h / 2, k = j > t.i && b > m ? -t.paso : j < t.i && a < m ? t.paso : 0; if (k) t.j += Math.sign(-k); if (k !== f.k) { f.k = k; f.el.style.translate = k ? `0 ${k}px` : ''; } });
}
function correrTiras() { if (!tira?.va) return; const c = $('iTiras'), r = c.getBoundingClientRect(), v = tira.y < r.top + 30 ? tira.y - r.top - 30 : tira.y > r.bottom - 30 ? tira.y - r.bottom + 30 : 0; if (v) { c.scrollTop += Math.max(-12, Math.min(12, v / 3)); llevarTira(); } requestAnimationFrame(correrTiras); }
function bajarTira(si) { const t = tira; tira = null; clearTimeout(t?.t); if (!t?.va) return; $('iTiras').classList.remove('llevando'); t.el.classList.remove('alzada'); for (const f of t.filas) f.el.style.translate = ''; if (si && t.j !== t.i) { const ps = ui.varias.ps.filter((p) => p !== t.p); ps.splice(t.j, 0, t.p); cambiarTiras(ps); } }
$('iMini').addEventListener('pointerdown', (e) => { const el = e.target.closest('.icapa'); if (!el || tira || e.button || !e.isPrimary || e.target.closest('.cruz') || ui.varias.ps.length < 2) return; tira = { el, p: el.dataset.p, id: e.pointerId, x0: e.clientX, y0: e.clientY, y: e.clientY, dedo: e.pointerType !== 'mouse' && !e.target.closest('.imano') }; if (tira.dedo) tira.t = setTimeout(alzarTira, 220); });
$('iMini').addEventListener('pointermove', (e) => { if (!tira || e.pointerId !== tira.id) return; tira.y = e.clientY; if (tira.va) return llevarTira(); const d = Math.hypot(e.clientX - tira.x0, e.clientY - tira.y0); if (tira.dedo ? d > 8 : d > 3) { if (tira.dedo) bajarTira(false); else alzarTira(); } });
for (const [n, si] of [['pointerup', true], ['pointercancel', false]]) $('iMini').addEventListener(n, (e) => { if (e.pointerId === tira?.id) bajarTira(si); });
$('iMini').addEventListener('touchmove', (e) => { if (tira?.va && e.cancelable) e.preventDefault(); }, { passive: false }); $('iMini').addEventListener('contextmenu', (e) => { if (e.target.closest('.icapa')) e.preventDefault(); });
async function guardarPdf(f) {
  if (!f) return; const no = () => avisar($t('Desde acá no se pudo guardar el PDF. Abrí la página en el navegador, con tu cuenta, y probá otra vez.'), true);
  if (bajar) { try { await bajar.save({ filename: f.name, data: f }); avisar($t('PDF guardado.')); } catch (e) { if (e?.code !== 'declined') no(); } return; } if (window.claude?.use) return no();
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); avisar($t('PDF guardado.'));
};
$('iBajar').onclick = () => guardarPdf(inf?.pdf);
const enviarPdf = async (f) => { try { await navigator.share({ files: [f] }); } catch { /* se cerró sin enviar */ } }, puedePdf = (f) => { try { return !!navigator.canShare?.({ files: [f] }); } catch { return false; } };
$('iEnviar').onclick = () => enviarPdf(inf.pdf);

// ---------- borrador ----------

/** El botón del borrador dice en qué avance se está y si ya cambió. */
function decirEnBorrador() {
  const rs = borr.crudo(), q = volverA(avances, doc, rs.foto || doc.av || 'o') || doc, e = estado(avances, rs.foto ? q : doc), cambio = $('dAtras').disabled ? e.cambio : textoDe(rs) !== textoDe(deLineas(q.lineas)) || (!rs.foto && e.cambio);
  $('dDescartar').hidden = $('dAtras').disabled;
  $('dAvances').innerHTML = `<span>${esc(nombreAv(e))}${cambio ? `, <i>${$t('con cambios')}</i>` : ''}</span><svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>`;
}
const borr = crearBorrador($('dHoja'), (e) => { queueMicrotask(decirEnBorrador); $('dAtras').disabled = !e.atras; $('dAdelante').disabled = !e.adelante; $('dQuitar').hidden = !e.sel; $('dCortar').hidden = !e.escribe; $('dTodo').hidden = !!e.sel || e.escribe || corrido; });
/** Dos maneras de ver lo mismo: verso por verso, donde todo se mueve, o texto corrido, para pegar o corregir de una vez. */
let corrido = false;
function verCorrido(si) {
  if (si && !corrido) $('dTexto').value = textoDe(borr.leer()); else if (!si && corrido) { const v = $('dTexto').value; if (v !== textoDe(borr.crudo())) borr.poner(deTexto(v, borr.crudo())); }
  corrido = si; $('dHoja').hidden = si; $('dTexto').hidden = !si; $('dTodo').hidden = si; if (si) { $('dQuitar').hidden = true; $('dCortar').hidden = true; } $('dVersos').setAttribute('aria-pressed', !si); $('dCorrido').setAttribute('aria-pressed', si); $('dAyuda').hidden = si; $('dAyudaT').hidden = !si;
}
$('dVersos').onclick = () => verCorrido(false); $('dCorrido').onclick = () => { verCorrido(true); $('dTexto').focus(); $('dTexto').select(); };
/** Con el texto corrido a la vista, las flechas recorren los mismos pasos. */
const alPaso = (f) => () => { if (!corrido) return f(); const v = $('dTexto').value; if (v !== textoDe(borr.crudo())) borr.poner(deTexto(v, borr.crudo())); f(); $('dTexto').value = textoDe(borr.crudo()); };
$('dTexto').oninput = () => { $('dAtras').disabled = $('dDescartar').hidden = false; };
$('dAtras').onclick = alPaso(borr.deshacer); $('dAdelante').onclick = alPaso(borr.rehacer); $('dQuitar').onclick = borr.quitar; $('dTodo').onclick = borr.todo; $('dCortar').onmousedown = (e) => e.preventDefault(); $('dCortar').onclick = borr.cortar; // sin quitarle el cursor al verso
let nuevo = false; // el borrador es de un poema que todavía no existe
function poemaNuevo() {
  nuevo = true; $('dTitulo').value = $('dAutor').value = $('dLengua').value = ''; document.querySelector('[name=dModo][value=revisar]').checked = true; $('dNombre').textContent = $t('Poema nuevo'); $('dlg').classList.add('nuevo');
  corrido = false; $('dlg').showModal(); borr.abrir([], null); verCorrido(true); $('dVer').disabled = true; decirListo(); $('dTexto').focus();
}
// ---------- la vista guiada: el poema entero, una pregunta por vez y un dibujo al costado ----------

const PRIMERO = 'partitura-primero', VISTA = 'partitura-vista'; let guiada = null, trasPrimero = false;
const verVista = () => { try { return localStorage.getItem(VISTA); } catch { return ''; } }, conVista = (v) => { try { localStorage.setItem(VISTA, v); localStorage.setItem(PRIMERO, '1'); } catch { /* sin almacenamiento */ } };
const enGuiada = (d) => { let e = 0; const versos = []; for (const l of d.lineas) if (l.corte) e++; else versos.push({ ws: palabrasDe(l), estrofa: e }); return { versos, ids: vivosDe(d).map((l) => l.id), lengua: d.lengua }; };
/** El poema para mostrarlo entero: su título y sus versos. */
const enUnaHoja = () => { const c = enGuiada(doc).versos; return { titulo: nombreDe(doc), autor: doc.autor || '', ls: vivos().map((l, i) => ({ id: l.id, ws: palabrasDe(l), sang: l.sang, blanco: i > 0 && c[i].estrofa !== c[i - 1].estrofa })) }; };
const muestras = {};
/** La muestra, si en pantalla está ese mismo texto: sus marcas no son respuestas de quien mira. */
const laMuestra = () => { const L = doc.lengua === 'en' ? 'en' : 'es', m = (muestras[L] ||= ((d) => ({ doc: d, C: enGuiada(d), t: comoTexto(d) }))(muestra(L))); return comoTexto(doc) === m.t ? m : null; };
/** k: con qué pregunta; sin ella, la primera o, si ya hay respuestas, el menú. Mientras está abierta, los carriles esperan y se dibujan al salir. */
async function abrirGuiada(k) {
  cerrarFicha(); $('guiada').hidden = false; guiando = true;
  try { const { crearGuiada } = await import('./subraya.js'); guiada ||= crearGuiada($('guiada'), {
    doc: () => doc, C: () => enGuiada(doc), X: laMuestra, hoja: enUnaHoja, escribir: () => { salirGuiada(); dibujar(); abrirHojas(true); },
    cambiar: (fn) => cambiar(fn), deshacer: () => mover(atras, adelante), nid: id, mio: () => { trasPrimero = true; poemaNuevo(); },
    completa: () => { salirGuiada(); dibujar(); $('aguiada').focus({ preventScroll: true }); ofrecer('completa'); }, carriles: (ks) => { salirGuiada(); verRespuestas(ks); ofrecer('completa'); }, ayuda: () => mostrarRecorrido('guiada'),
  }); } catch { guiando = false; $('guiada').hidden = true; return; }
  conVista('guiada'); guiada.abrir(k); ofrecer('guiada');
}
// El recorrido: la primera vez que se entra a cada vista se ofrece, y el botón de ayuda lo repite.
const RECORRIDO = 'partitura-recorrido', vistos = () => { try { return (localStorage.getItem(RECORRIDO) || '').split(','); } catch { return ['guiada', 'completa']; } };
const yaVisto = (k) => { try { localStorage.setItem(RECORRIDO, [...new Set([...vistos(), k])].filter(Boolean).join()); } catch { /* sin almacenamiento */ } };
const aLaVista = (k) => (k === 'guiada') === !$('guiada').hidden && $('hojas').hidden && $('lectura').hidden && !document.querySelector('dialog[open]');
async function mostrarRecorrido(k, invita, parte) {
  const { PASOS, recorrer } = await import('./recorrido.js'), toda = k === 'completa'; if (!aLaVista(k)) return; const barra = (si) => { if (toda && $('mas').offsetParent && $('barra').classList.contains('abierta') !== si) $('mas').click(); };
  if (toda) { cerrarFicha(); if (ui.grafo) { ui.grafo = false; dibujar(); } $('mesa').scrollTo(0, 0); }
  recorrer(parte === 'p' ? PASOS[k].filter((p) => p.p) : PASOS[k], { prepara: (p) => barra(!!p.b), fin: (todo) => { yaVisto(k); barra(false); if (todo && parte) ayudar(); }, invita: parte ? null : toda ? { partes: true, t: $t('¿Primera vez acá?'), x: $t('Te muestro para qué sirve cada botón, de a uno. Podés ver lo principal, en un minuto, o todos.') } : invita && { t: $t('¿Primera vez acá?'), x: $t('Te muestro dónde está cada cosa. Es menos de un minuto.') } });
}
const CARRILES = 'partitura-carriles', vistosC = () => { try { return new Set((localStorage.getItem(CARRILES) || '').split(',').filter(Boolean)); } catch { return new Set(); } };
/** Muestra los carriles de un nivel, de a uno, sobre el poema de ejemplo. Empieza por el primero que no se vio. */
async function mostrarCarriles(nivel) {
  const [{ recorrer }, { pasosDe, conGramatica, DONDE, medidaDe: deMedida }] = await Promise.all([import('./recorrido.js'), import('./carriles.js')]); if (!aLaVista('completa') || prestado) return;
  const ya = vistosC(), ps = pasosDe(nivel, (p) => laPreguntaDe(p)), m = $('mesa'), x = m.scrollLeft, y = m.scrollTop; cerrarFicha(); guardar(); prestado = { doc, ui: { ...ui } };
  doc = conGramatica(muestra()); Object.assign(ui, { guia: null, grafo: false, foco: null, panel: false, solo: null, mudas: [], tramo: null, medida: 'palabra', uniones: false, cerradas: [], abiertas: [], niveles: [], mano: null, marca: null, trazo: null, dist: null, mesas: [{ id: 'recorrido', nombre: '', ps: [] }], mesa: 'recorrido', U: Math.min(ui.U, m.clientWidth < 700 ? 30 : 36) }); elegir(vivos()[0].id);
  const volver = () => { const q = prestado; prestado = null; doc = q.doc; for (const k in ui) delete ui[k]; Object.assign(ui, q.ui); document.body.classList.remove('deacarril'); dibujar(); m.scrollTo(x, y); };
  document.body.classList.add('deacarril');
  try {
    recorrer(ps, { desde: Math.max(0, ps.findIndex((q) => !ya.has(q.p))), prepara: (q) => { ui.medida = deMedida(q.p); ui.orden = q.p === 'cruces' ? [...NIVELES[1][2], 'cruces'] : [q.p]; ui.mesas[0].ps = [q.p]; dibujar(); const [v, n] = DONDE[q.p] || [0], ws = palabrasDe(vivos()[v]), b = M.caja.get((n ? ws.at(-n - 1) || ws[0] : ws[0]).id); m.scrollTo(v || n ? Math.max(0, b[0] - 24) : 0, 0); }, cada: (q) => { ya.add(q.p); try { localStorage.setItem(CARRILES, [...ya].join()); } catch { /* sin almacenamiento */ } }, fin: (todo) => { volver(); if (todo) ayudar(); } });
  } catch (e) { volver(); throw e; }
}
/** El menú de ayuda: la pantalla, o los carriles nivel por nivel, con cuántos ya se vieron. */
async function ayudar() {
  const [{ elegir: menu }, { SUMAN }] = await Promise.all([import('./recorrido.js'), import('./carriles.js')]), ya = vistosC(), falla = () => avisar($t('No se pudo abrir la ayuda. Probá otra vez.')); if (!aLaVista('completa')) return;
  menu({ t: $t('¿Qué querés recorrer?'), x: $t('Elegí por dónde empezar. Podés salir cuando quieras y seguir otro día.'), ops: [
    { n: $t('Lo principal'), d: $t('un minuto'), fuerte: true, f: () => mostrarRecorrido('completa', false, 'p').catch(falla) }, { n: $t('Todos los botones'), d: $t('unos cuatro minutos'), f: () => mostrarRecorrido('completa', false, 'todo').catch(falla) },
    ...SUMAN.map(([k, n, ps], i) => { const v = ps.filter((p) => ya.has(p)).length; return { g: i ? '' : $t('Los carriles, de a uno'), n, d: v ? $t`${v} de ${ps.length} vistos` : i ? $t`suma ${ps.length} carriles` : $t`${ps.length} carriles`, f: () => mostrarCarriles(k).catch(falla) }; }),
  ] });
}
/** Al subir de nivel por primera vez, se ofrece conocer lo que ese nivel suma. */
async function ofrecerNivel(k) {
  const clave = `nivel-${k}`; if (k === 'inicial' || vistos().includes(clave)) return; const [{ recorrer }, { SUMAN }] = await Promise.all([import('./recorrido.js'), import('./carriles.js')]), [, n, ps] = SUMAN.find((q) => q[0] === k); if (!aLaVista('completa')) return; yaVisto(clave); let va = false;
  recorrer([{ s: '#nivel', t: n, x: n }], { invita: { t: $t`${n} suma ${ps.length} carriles`, x: $t('Te los puedo mostrar de a uno, con un ejemplo: qué mira cada uno, cómo se lee y qué significa cada marca. Después los encontrás en la ayuda.'), va: () => { va = true; } }, fin: () => { if (va) mostrarCarriles(k).catch(() => avisar($t('No se pudo abrir la ayuda. Probá otra vez.'))); } });
}
function ofrecer(k) { if (!vistos().includes(k)) setTimeout(() => { if (aLaVista(k)) mostrarRecorrido(k, true).catch(() => { /* se ofrece otra vez al volver */ }); }, 500); }
$('ayuda').onclick = $('ayuda2').onclick = () => ayudar().catch(() => avisar($t('No se pudo abrir la ayuda. Probá otra vez.')));
function salirGuiada() { guiando = false; conVista('completa'); }
$('aguiada').onclick = $('aguiada2').onclick = () => abrirGuiada();
// ---------- las hojas: el comentario, la devolución o el procedimiento, en una página para enviar ----------

let hojear = null;
/** Lo más alto que se oyó en cada verso, si no es la muestra: sus marcas no son de quien escribe. */
const oidoDe = (d) => vivosDe(d).flatMap(palabrasDe).map((w) => d.oigo[w.id] ?? '').join();
const loOido = () => (laMuestra() && oidoDe(doc) === oidoDe(laMuestra().doc) ? [] : vivos().map((l) => { const v = palabrasDe(l).map((w) => doc.oigo[w.id]).filter((n) => n != null); return v.length ? Math.max(...v) : null; }));
/** guiada: si se abrió desde ahí, al cerrar se vuelve ahí. Mientras está abierta, los carriles esperan, como con la vista guiada. */
async function abrirHojas(guiada) {
  if (!leyendo()) return; cerrarFicha(); $('aviso').textContent = ''; $('hojas').hidden = false; guiando = true; abrirHojas.guiada = guiada;
  try { const { crearHojas } = await import('./hojear.js'); hojear ||= crearHojas($('hojas'), {
    doc: () => doc, poema: enUnaHoja, cambiar, deshacer: () => mover(atras, adelante), pasos: () => atras.length, oido: loOido,
    notas: () => susNotas().filter((n) => !n.ok && !n.ido && (!n.firma || n.firma === firma)).map((n) => ({ id: n.id, t: n.t, ws: n.w ? [n.w] : n.i == null ? [] : palabrasDe(vivos()[n.i]).map((w) => w.id) })),
    firma: () => firma, firmar: (t) => { firma = t; try { localStorage.setItem(FIRMA, t); } catch { /* sin almacenamiento */ } }, fecha: () => new Date().toLocaleDateString(LENGUA, { day: 'numeric', month: 'long', year: 'numeric' }),
    letras: async () => { const L = await cargarLetras(); try { await Promise.all(['30px "Latin Modern Roman"', '20px Outfit', '500 20px Outfit'].map((f) => document.fonts.load(f))); } catch { /* con las letras del aparato */ } return { L, medir: medidor(L), enSvg, escribirPdf }; },
    archivo: (b, n) => new File([b], `${limpio(n)}-${limpio(doc.titulo || '') || 'poema'}.pdf`, { type: 'application/pdf' }), puede: puedePdf, guardar: guardarPdf, enviar: enviarPdf,
    copiar: async (t) => { try { await navigator.clipboard.writeText(t); avisar($t('Copiado: pegalo en un mensaje o en un correo.')); } catch { avisar($t('El navegador no permitió copiar.')); } },
    convivio: () => (delConvivio() ? alConvivio : null), cerrar: () => { guiando = false; if (abrirHojas.guiada) return void abrirGuiada('todo'); dibujar(); $('ahojas').focus({ preventScroll: true }); },
  }); } catch { guiando = false; $('hojas').hidden = true; return avisar($t('No se pudo abrir la hoja. Probá otra vez.')); }
  hojear.abrir();
}
$('ahojas').onclick = () => abrirHojas(false);

// ---------- comparar: dos o tres poemas, uno encima del otro ----------
/** Dibuja otro poema con los mismos carriles de siempre. Mientras dura, lo de quien escribe queda aparte, y vuelve aunque algo falle. */
function dibujarOtro(d, ps, U, lug) {
  const q = { doc, M, ui: { ...ui }, suelta, varias, fuera };
  try {
    doc = d; fuera = null; varias = null; medir.lugares = lug || null; Object.assign(ui, { U, orden: [...ps], guia: null, grafo: false, foco: null, solo: null, mudas: [], tramo: null, medida: 'palabra', uniones: false, cerradas: [], abiertas: [], niveles: [], mano: null, marca: null, trazo: null, dist: null, mesa: null });
    const l0 = vivosDe(d)[0]; ui.sel = { l: l0.id, w: palabrasDe(l0)[0].id }; suelta = claveSel(); medir();
    const cortes = new Set(d.lineas.flatMap((l, i) => (i && !l.corte && d.lineas[i - 1].corte ? [l.id] : []))), f = firmas(M.c, ps), pals = new Map(M.versos.flatMap((v) => palabrasDe(v.l).map((w) => { const [x0, x1] = M.caja.get(w.id); return [w.id, { t: w.t, x0, x1, verso: v }]; })));
    return { ancho: M.ancho, fila: filaVersos().html, versos: M.versos.map((v) => ({ id: v.l.id, ws: palabrasDe(v.l), x: v.x, sil: Math.max(1, v.v.sil.length), corte: cortes.has(v.l.id) })), pals, firmas: f,
      carriles: Object.fromEntries(ps.map((p) => { const L = lateral[p](), N = nidos(p, L.h), sin = p in (f[0] || {}) && f.every((x) => x[p] == null); return [p, { h: (N ? N.h : L.h) + (p === 'isos' ? 20 : 0), html: N ? `<div class="cuerpo" style="top:${N.sube}px;height:${L.h}px">${L.html}</div>${N.html}` : L.html, sin }]; })) };
  } finally { medir.lugares = null; doc = q.doc; M = q.M; suelta = q.suelta; varias = q.varias; fuera = q.fuera; for (const k in ui) delete ui[k]; Object.assign(ui, q.ui); }
}
/** Un ejemplo de avance: la muestra, antes de dos cambios. */
function muestraAntes() {
  const d = muestra(), vs = vivosDe(d); vs[0].va[0].splice(LENGUA === 'en' ? 4 : 3, 3); vs[1].va[0].splice(4, 1); d.lineas = d.lineas.filter((l) => l !== vs[5]); vs[4].ten = 'igual'; d.titulo = $t('La costurera, antes'); return completar(d);
}
function paraComparar() {
  releer(); const avs = avances[doc.pid] ? [{ id: 'av:o', n: $t('Original') }, ...avances[doc.pid].lista.map((a) => ({ id: `av:${a.id}`, n: nombreAv(a) }))] : [];
  return [{ id: '', n: nombreDe(doc), g: $t('El que está abierto') }, ...avs.map((a) => ({ ...a, g: $t('Avances de este poema') })), ...otros().map((q) => ({ id: q.id, n: nombreDe(q.doc), g: $t('Mis poemas') })), ...[['ej:antes', $t('La costurera, antes')], [`ej:${LENGUA}`, $t('La costurera')], ['ej:otra', LENGUA === 'en' ? $t('La costurera, en español') : $t('La costurera, en inglés')]].filter(([i]) => !doc.muestra || i !== `ej:${LENGUA}`).map(([i, n]) => ({ id: i, n, g: $t('Ejemplos') }))];
}
let comparador = null;
async function abrirPar(ids) {
  cerrarFicha(); $('aviso').textContent = ''; guiando = true;
  try { const { crearPar } = await import('./par.js'); comparador ||= crearPar($('par'), {
    poemas: paraComparar, dibuja: dibujarOtro, nombre: (p) => NOMBRES[p], avisar, iguales: (p, a, b) => { if (!a || !b || a[p] == null || b[p] == null) return false; return comparar({ [p]: a[p] }, { [p]: b[p] }).total > 0.999; },
    doc: (i) => (!i ? doc : i.startsWith('av:') ? completar(volverA(avances, doc, i.slice(3))) : i === 'ej:antes' ? muestraAntes() : i.startsWith('ej:') ? muestra(i === 'ej:otra' ? (LENGUA === 'en' ? 'es' : 'en') : LENGUA) : completar(copia(otros().find((q) => q.id === i).doc))),
    porCaso: (k) => { const ps = paraComparar(), de = (g) => ps.filter((p) => p.g === g).map((p) => p.id), ej = doc.muestra; if (k === 'avances') { const a = de($t('Avances de este poema')); return a.length && !ej ? [a.at(-1), ''] : ['ej:antes', ej ? '' : `ej:${LENGUA}`]; } const mios = de($t('Mis poemas')); return ['', mios[0] || (k === 'referencia' || k === 'consigna' ? (ej ? 'ej:antes' : `ej:${LENGUA}`) : 'ej:otra')]; },
    carriles: () => GRUPOS.map(([g, xs]) => [nombreCapa(g), xs.filter((p) => !['perfil', 'cruces', 'hilo', 'fluidez'].includes(p)).map((p) => [p, NOMBRES[p]])]).filter((g) => g[1].length),
    pegar: (t, x) => { const ls = lineasDe(x); if (!ls.length) return avisar($t('Falta el poema: pegá al menos un verso.')); const d = completar({ titulo: t || $t('Sin título'), metro: 0, lineas: ls }); idiomaDe(d); return anotar(d) ? d.cid : null; },
    parecido: () => verComo('comparar'), cerrar: () => { guiando = false; dibujar(); $('vercomparar').focus({ preventScroll: true }); },
  }); } catch { guiando = false; return avisar($t('No se pudo abrir. Probá otra vez.')); }
  comparador.abrir(ids);
}
/** El mismo dibujo, en los carriles: a la vista quedan solo los de las preguntas respondidas, en el orden en que se respondieron. */
async function verRespuestas(ks) {
  const { carrilesDe } = await import('./guiada.js'), ps = carrilesDe(ks); dejarGuia(); const alto = vivos().flatMap(palabrasDe).filter((w) => doc.oigo[w.id] != null).sort((a, b) => doc.oigo[b.id] - doc.oigo[a.id])[0];
  ui.guia = { k: 'guiada', antes: { orden: ui.orden, medida: ui.medida, mudas: ui.mudas, solo: ui.solo }, mesa: { id: 'guia', nombre: '', ps } }; Object.assign(ui, { orden: [...ps], medida: 'palabra', mudas: [], solo: null, tramo: null, uniones: false, foco: null, panel: false, grafo: false }); ui.ex.marca = null;
  const l = ks.includes('fuerte') && alto ? vivos().find((x) => palabrasDe(x).includes(alto)) : vivos()[0]; elegir(l.id, l === vivos()[0] ? undefined : alto.id); dibujar(); $('mesa').scrollTop = 0; setTimeout(() => traer(l.id));
  avisar($t('Son tus respuestas, acostadas: el poema corre de izquierda a derecha y cada carril es una pregunta.'), true); reloj = setTimeout(() => { $('aviso').textContent = ''; }, 7000);
}
/** Un poema sin marcas empieza por una pregunta: al elegirla quedan a la vista solo los carriles que la responden. */
function empezar() { dejarGuia(); suelta = claveSel(); ui.foco = 'explorar'; ui.ex.tab = 'preguntas'; ui.panel = true; }
/** El poema que se escribió de cero: sin nada del anterior, que queda en Mis poemas. */
function estrenar(rs) {
  guiando = false; const de = doc.muestra ? false : anotar(doc), d = completar({ pid: id(), titulo: $('dTitulo').value.trim(), autor: $('dAutor').value.trim(), modo: document.querySelector('[name=dModo]:checked').value, ...($('dLengua').value ? { lenguaF: $('dLengua').value } : {}), lineas: [] });
  d.lineas = aLineas(rs, [], (ws, sang) => ({ id: id(), va: [ws], act: 0, ...(sang ? { sang } : {}) })); idiomaDe(d);
  cambiar(() => { doc = d; ui.tramo = null; elegir(vivos()[0].id); ui.grafo = false; ui.cmp = { con: '', a: 0, b: 1 }; if (!trasPrimero) empezar(); }); recordar(); $('mesa').scrollTo(0, 0); if (trasPrimero) { trasPrimero = false; return void abrirGuiada(); } avisar(de ? $t('Poema nuevo. El anterior quedó en Mis poemas.') : $t('Poema nuevo. La métrica, el sonido y las pausas ya están leídos.'));
}
function abrirBorrador(w) { // w: la palabra desde la que se entró, para llegar con ella elegida
  $('dTitulo').value = doc.titulo; $('dAutor').value = doc.autor || ''; $('dLengua').value = doc.lenguaF || ''; document.querySelector(`[name=dModo][value=${doc.modo}]`).checked = true;
  corrido = false; verCorrido(false); decirListo(); $('dlg').showModal(); recordar(); borr.abrir(deLineas(copia(doc.lineas)), typeof w === 'string' ? w : null);
}
/** Una palabra vive en un solo lugar: si la versión que vuelve trae una que ahora está en otro verso, recibe identidad propia y las mismas marcas. */
function separar(l) {
  const otras = new Set(vivos().filter((x) => x !== l).flatMap(palabrasDe).map((w) => w.id));
  l.va[l.act] = palabrasDe(l).map((w) => { if (!otras.has(w.id)) return w; const n = { ...w, id: 'w' + id() }; for (const k of ['iso', 'busco', 'oigo', 'imp', 'tonica', 'union', ...Object.values(POR_PALABRA).map((q) => q.campo)]) if (doc[k]?.[w.id] != null) doc[k][n.id] = copia(doc[k][w.id]); for (const g of Object.values(doc.gra)) if (g[w.id] != null) g[n.id] = g[w.id]; heredar(doc, w.id, n.id); return n; });
}
/** El poema como quedaría con lo que hay en el borrador, sin tocar el de los carriles. */
function delBorrador(rs) {
  const d = (rs.foto && volverA(avances, doc, rs.foto)) || copia(doc);
  d.lineas = aLineas(rs, d.lineas, (ws, sang) => ({ id: id(), va: [ws], act: 0, ...(sang ? { sang } : {}) }));
  d.titulo = $('dTitulo').value.trim(); d.autor = $('dAutor').value.trim(); d.modo = document.querySelector('[name=dModo]:checked').value;
  if ($('dLengua').value) d.lenguaF = $('dLengua').value; else delete d.lenguaF; return d;
}
$('borrador').onclick = abrirBorrador;
// Dos toques seguidos sobre una palabra de la fila del poema abren el borrador en esa palabra. El primero redibuja la fila, así que se cuentan acá.
let toqueFila = { w: null, t: 0 };
window.addEventListener('click', (e) => {
  if (sinClic) { toqueFila = { w: null, t: 0 }; return; } // sostener o deslizar no cuenta como toque
  const w = e.target.closest?.('.pista.fija .s')?.dataset.w, dos = w && toqueFila.w === w && e.timeStamp - toqueFila.t < 380; toqueFila = { w: dos ? null : w, t: e.timeStamp };
  if (!dos) return; e.stopImmediatePropagation(); e.preventDefault(); cerrarFicha(); reciente = ''; abrirBorrador(w);
}, true);
const decirListo = () => { $('dCerrar').textContent = nuevo && !palabras($('dTexto').value).length ? $t('Cerrar') : $t('Listo'); };
$('dTexto').addEventListener('input', () => { $('dVer').disabled = !palabras($('dTexto').value).length; decirListo(); });
$('dlg').addEventListener('cancel', (e) => { e.preventDefault(); $('dlg').close('ok'); }); // Escape cierra como «Listo»: conserva
$('dlg').addEventListener('close', () => {
  cerrarAvances(); const era = nuevo; nuevo = false; $('dlg').classList.remove('nuevo'); $('dNombre').textContent = $t('El poema');
  if (era) { verCorrido(false); const rs = $('dlg').returnValue === 'ok' ? borr.leer() : []; if (rs.some((r) => !r.corte)) estrenar(rs); else trasPrimero = false; return; } // sin poema, todo queda como estaba: también la vista guiada, debajo
  if ($('dlg').returnValue === 'muestra') { const quedo = alCuaderno(); cambiar(() => { doc = muestra(); elegir(vivos()[0].id); soltarFoco(); }); $('mesa').scrollLeft = 0; return avisar(quedo ? $t('Poema de muestra. El tuyo quedó en el cuaderno, con sus avances.') : $t('Poema de muestra. Deshacer trae el tuyo.')); }
  if ($('dlg').returnValue !== 'ok') return;
  verCorrido(false); const rs = borr.leer();
  if (!rs.some((r) => !r.corte)) return avisar($t('El borrador está vacío: no cambió nada.'));
  const d = delBorrador(rs); if (rs.foto && huella(d) === huella(doc)) { doc.av = d.av; return dibujar(); } if (huella(d) === huella(doc)) return;
  const elegido = ui.sel.l, suyos = new Set([doc, avances[doc.pid]?.original, buscar(avances, doc.pid, rs.foto)?.doc].flatMap((x) => (x ? x.lineas.map((l) => l.id) : []))), otro = !d.lineas.some((l) => !l.corte && suyos.has(l.id)), quedo = otro && alCuaderno();
  cambiar(() => {
    const era = doc.lengua; doc = d; delete doc.muestra; if (idiomaDe(doc).lengua !== era) doc.metro = 0; // la medida buscada era de otro idioma
    if (otro) { delete doc.cid; delete doc.av; doc.pid = id(); } // ningún verso en común: es otro poema, con avances propios
    elegir(lineaDe(elegido) ? elegido : vivos()[0].id); soltarFoco();
  });
  if (quedo) { $('mesa').scrollLeft = 0; return avisar($t('El poema anterior quedó en el cuaderno, con sus avances.')); }
  if (!lineaDe(elegido)) $('mesa').scrollLeft = 0; avisar($t('Cambios conservados. Deshacer trae lo anterior.'));
});

// ---------- escribir con la forma de otro ----------

/** Lo que pide cada verso del modelo, sin decir sus palabras. */
const pide = (f, i) => [$t`${f.v.medida} sílabas`, $t`acentos ${f.v.acentos.join('.') || '–'}`, M.rimas[i].grupo != null ? $t`rima ${M.rimas[i].letra}` : '', M.frases.sigue.includes(i) ? $t('la frase sigue') : '', yLista(funsDe(palabrasDe(f.l).map((w) => w.id)).map((z) => FUNCION[z.f].n.toLowerCase())), { sube: $t('tensa'), baja: $t('relaja') }[f.l.ten] || ''].filter(Boolean);
function abrirMolde() {
  let i = -1;
  $('mVersos').innerHTML = doc.lineas.map((l) => { if (l.corte) return '<div class="blanco"></div>'; const f = M.versos[++i]; return $t`<label><span>v${f.n}: ${esc(pide(f, i).join(', '))} <b data-v="${i}"></b></span><input data-i="${i}" autocomplete="off" spellcheck="true" style="width:calc(100% - ${(l.sang || 0) * 6}px);margin-left:${(l.sang || 0) * 6}px"></label>`; }).join('');
  $('mTitulo').value = ''; $('mDe').textContent = $t`Con la forma de «${doc.titulo || $t('Sin título')}»`; $('dlgM').showModal(); $('mVersos').querySelector('input').focus();
}
$('mVersos').oninput = (e) => {
  const i = +e.target.dataset.i, ws = palabras(e.target.value), v = ws.length ? verso(ws, { lengua: doc.lengua }) : null, m = M.versos[i].v, igual = v && v.medida === m.medida && v.acentos.join() === m.acentos.join();
  $('mVersos').querySelector(`[data-v="${i}"]`).textContent = !v ? '' : igual ? $t('coincide') : $t`vas ${v.medida}, acentos ${v.acentos.join('.') || '–'}`;
};
$('dlgM').addEventListener('close', () => {
  if ($('dlgM').returnValue !== 'ok') return;
  const tx = [...$('mVersos').querySelectorAll('input')].map((x) => x.value.trim()); let i = -1;
  const ls = doc.lineas.map((l) => { if (l.corte) return { id: id(), corte: true }; const t = tx[++i]; return palabras(t).length ? linea(t, l.sang) : null; }).filter(Boolean);
  if (!ls.some((l) => !l.corte)) return avisar($t('No escribiste ningún verso: no cambió nada.'));
  while (ls[0].corte) ls.shift(); while (ls.at(-1).corte) ls.pop();
  if (!anotar(doc)) return;
  const con = doc.cid, metro = doc.metro, lenguaModelo = doc.lengua;
  cambiar(() => { doc = completar({ titulo: $('mTitulo').value.trim() || $t('Sin título'), metro, lineas: ls.filter((l, k) => !l.corte || !ls[k - 1].corte), modo: 'revisar', lengua: lenguaModelo }); elegir(vivos()[0].id); ui.grafo = 'comparar'; ui.foco = 'comparar'; ui.panel = true; ui.cmp = { con, a: 0, b: 0 }; });
  $('mesa').scrollTo(0, 0); avisar($t('Tu poema, al lado de su modelo. El modelo quedó en el cuaderno.'));
});

$('copiar').onclick = async () => {
  const t = [doc.titulo, ...(doc.autor ? [doc.autor] : []), ''];
  for (const l of doc.lineas) {
    if (l.corte) { t.push(''); continue; }
    const i = M.versos.findIndex((f) => f.l === l), v = M.versos[i].v;
    t.push(`${' '.repeat(l.sang || 0)}${texto(palabrasDe(l))}   [${v.medida}; ${v.acentos.join('.')}; ${M.rimas[i].letra}]`);
    l.va.forEach((ws, k) => { if (k !== l.act) t.push(`    ${nombreVar(l, k)}: ${texto(ws)}`); });
  }
  for (const n of susNotas()) t.push('', `${$t('Nota')}${n.cita ? `, «${n.cita}»` : ''}${n.firma ? `, ${n.firma}` : ''}: ${n.t}`);
  t.push('', ...doc.isos.map((s) => $t`Campo de sentido «${s.nombre}»: ${lista(vivos().flatMap(palabrasDe).filter((w) => doc.iso[w.id]?.includes(s.id)).map((w) => w.t)) || '–'}`));
  for (const p of TODAS.filter((x) => POR_PALABRA[x])) for (const [v, n] of POR_PALABRA[p].v) { const q = vivos().flatMap(palabrasDe).filter((w) => doc[POR_PALABRA[p].campo][w.id] === v).map((w) => { const g = gradoPropio(POR_PALABRA[p].campo, w.id); return v === '0' || g == null ? w.t : `${w.t} (${enEscala(g)})`; }); if (q.length) t.push(`${NOMBRES[p]}, ${n.toLowerCase()}: ${lista(q)}`); }
  const imp = vivos().flatMap(palabrasDe).filter((w) => doc.imp[w.id] != null); if (imp.length) t.push($t`Relevancia: ${imp.map((w) => `${w.t} (${enEscala(doc.imp[w.id])})`).join(', ')}`);
  for (const { p: o, ws } of M.c.abiertos) for (const p of TODAS) if (conEscala(p) && (PROPIA[p] ? tiene(o, PROPIA[p]) : doc[campoDe(p)][o.id] != null)) t.push(`${NOMBRES[p]}, ${decirU(ws)}: ${diceMarca(p, { k: o.id, o })}`);
  for (const q of M.laz) t.push(q.c === 'fun' ? `${NOMBRES.estructura}: ${diceRel(q)}` : q.c !== 'fori' ? `${NOMBRES[carrilDe(q)]}: ${diceRel(q)}${comoLlega(q) ? `. ${[PAREJAS[q.c].rot, comoLlega(q).toLowerCase()].filter(Boolean).join(' ')}` : ''}` : $t`Anticipo y retoma: ${diceRel(q)}${q.como ? ` (${comoLlega(q).toLowerCase()})` : ''}${haciaAdelante(q) ? { c: $t(', y se cumple'), d: $t(', y se desvía') }[q.esp] || '' : ''}`, ...(esEspera(q) && diceEspera(q) ? [diceEspera(q)] : []));
  const H = hilo(M.c); if (H.graf) t.push($t`Línea de lectura: ${H.graf} saltos entre campos, ${H.sem} con vínculo`);
  for (const k of new Set(orquestacion(M.c).map((o) => o.tipo))) t.push($t`Orquestación: ${OPERACIONES[k][0].toLowerCase()}`);
  for (const k in IMPLICITO) for (const q of doc.inf) if (q.tipo === k && q.t && M.caja.has(q.w)) t.push($t`${IMPLICITO[k].n}: «${palabraDe(q.w)}» ${conSigno(q)}`);
  for (const r of M.rel) t.push(`${TIPOS[r.tipo].n}: ${diceRel(r)}`);
  for (const g of repeticiones(M.c.versos)) t.push($t`Repetición, ${$t(g.clase)}: ${g.nombre} (${g.ws.length} veces)`);
  if (M.hist.orden) t.push($t`Historia, ${$t(M.hist.orden)}: ${M.versos.map((f) => $t`v${f.n} momento ${f.l.hist?.m ?? '–'}${f.l.hist?.r ? ` (${RITMOS.find((q) => q[0] === f.l.hist.r)[1].toLowerCase()})` : ''}`).join('; ')}`);
  for (const f of M.versos) {
    const s = M.versos[f.n], q = f.l.lec, de = (T, k) => T.find((x) => x[0] === k)?.[1].toLowerCase();
    { const os = opesDe(palabrasDe(f.l).map((w) => w.id)); if (os.length) t.push($t`Operaciones, v${f.n}: ${yLista(os.map((q) => OPERACION[q.k].n.toLowerCase()))}`); }
    { const zs = funsDe(palabrasDe(f.l).map((w) => w.id)); if (zs.length) t.push($t`Función, v${f.n}: ${yLista(zs.map((z) => FUNCION[z.f].n.toLowerCase()))}`); }
    if (f.l.ten) t.push($t`Tensión, v${f.n}: ${de(TENSION, f.l.ten)}`);
    if (f.l.acto) t.push($t`Qué hace al decir, v${f.n}: ${de(ACTOS, f.l.acto)}`);
    if (f.l.mot) t.push($t`Intención, v${f.n}: ${de(INTENCIONES, f.l.mot)}`);
    if (q?.e || q?.t) t.push($t`Lector, v${f.n}: ${[de(LECTOR, q.e), q.t].filter(Boolean).join(': ')}`);
    if (f.l.tra && s) t.push($t`Transición, v${f.n}⇀v${s.n}: ${f.l.tra.de} ⇀ ${f.l.tra.a}`);
  }
  for (const q of doc.opes) { const ws = abrirUnidad(q.u, M.c.versos, idsV()); if (ws.length && OPERACION[q.k] && versosDe(ws, M.c.versos)?.length !== 1) t.push($t`Operaciones, ${decirU(ws)}: ${OPERACION[q.k].n.toLowerCase()}`); }
  for (const q of doc.funs) { const ws = abrirUnidad(q.u, M.c.versos, idsV()); if (ws.length && versosDe(ws, M.c.versos)?.length !== 1) t.push($t`Función, ${decirU(ws)}: ${FUNCION[q.f].n.toLowerCase()}`); }
  for (const q of doc.figs) { const is = indices(q.vs); if (is.length) t.push($t`Figura del margen, ${dondeFig(is)}: ${nombreFig(q.vs, q.k)}`); }
  for (const s of doc.pers) t.push($t`Personaje «${s.nombre}» (${CLASES_PER.find((x) => x[0] === s.tipo)?.[1].toLowerCase() || ''}): ${lista(marcasDe('personajes').filter((q) => doc.per[q.k].includes(s.id)).map((q) => decirU(q.ws))) || '–'}`);
  for (const m of doc.micro) t.push($t`Microrrelato ${m.nombre}: ${ROLES.map(([k, n]) => { const q = quienes(m, k).map(decirU); return q.length ? `${n.toLowerCase()} ${lista(q)}` : ''; }).filter(Boolean).join('; ')}`);
  if (vivos().some((l) => l.fas)) t.push(`${NOMBRES.fases}: ${M.versos.map((f) => $t`v${f.n} ${DICHO.fases[f.l.fas] || '–'}`).join('; ')}`);
  if (vivos().some((l) => l.voz)) t.push($t`Voz: ${M.versos.map((f) => $t`v${f.n} ${VOCES.find((q) => q[0] === f.l.voz)?.[1] || '–'}`).join('; ')}`);
  try { await navigator.clipboard.writeText(t.join('\n')); avisar($t('Copiado: el poema con todas sus capas.')); } catch { avisar($t('El navegador no permitió copiar.')); }
};

// ---------- leer: la prosodia del poema, tocada ----------

let audio, son = null;
const TONO = { i: 523, e: 440, a: 349, o: 294, u: 233 };
function golpe(f, dur, gan, tipo) {
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.001, gan), t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
}
/** Energía que se oye en x, entre los puntos marcados. */
function energiaEn(x) {
  const p = [...M.caja].filter(([w]) => doc.oigo[w] != null).map(([w, [a, b]]) => [(a + b) / 2, doc.oigo[w]]);
  if (!p.length || callada('energia')) return 60;
  if (x <= p[0][0]) return p[0][1]; const i = p.findIndex((q) => q[0] >= x); if (i < 0) return p.at(-1)[1];
  const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}
function parar() { clearTimeout(son?.t); son = null; if ($('leer')) $('leer').textContent = ui.foco === 'explorar' ? $t('Escuchar lo filtrado') : $t('Escuchar el ritmo'); const c = $('cursor'); if (c) c.style.visibility = 'hidden'; }
function paso() {
  // con un filtro activo se tocan solo las sílabas iluminadas
  if (ui.foco === 'explorar' && M.luz) while (M.sil[son.g] && !M.sil[son.g].s.partes.some((p) => M.luz.has(p.w))) son.g++;
  const c = M.sil[son.g]; if (!c) return parar();
  const { x, s, f } = c, ms = 60000 / ui.pulso, vol = 0.05 + (energiaEn(x + ui.U / 2) / 100) * 0.3, dur = (ms * (s.fuerte ? 1.3 : 1)) / 1000;
  if (audio) {
    if (!callada('sonido')) golpe(TONO[s.v] || 330, dur * 1.1, vol * (s.fuerte ? 0.9 : 0.4), 'triangle');
    // valencia: una tercera mayor si es positiva, menor si es negativa
    const val = s.partes.map((p) => doc.val[p.w]).find((x) => x === '+' || x === '-');
    if (val && s.fuerte && ui.orden.includes('valencia') && !callada('valencia')) golpe((TONO[s.v] || 330) * (val === '+' ? 1.26 : 1.189), dur * 1.5, vol * 0.6, 'triangle');
    if (!callada('metrica') && s.fuerte) golpe(98, 0.16, vol * 1.2, 'sine');
  }
  if (ui.grafo) return parar();
  const cur = $('cursor'), m = $('mesa'), cab = m.querySelector('.cab').offsetWidth;
  cur.style.visibility = 'visible'; cur.style.transform = `translateX(${cab + x}px)`;
  if (x - m.scrollLeft > (m.clientWidth - cab) * 0.8 || x < m.scrollLeft) m.scrollLeft = f.x - 12;
  const fin = s.partes.at(-1).t, sig = M.sil[son.g + 1];
  let pausa = /[.;:?!…]/.test(fin) ? 1.4 : /[,—)]/.test(fin) ? 0.7 : 0;
  if (sig && sig.f !== f) { pausa = Math.max(pausa, 0.8); if (doc.lineas[doc.lineas.indexOf(f.l) + 1]?.corte) pausa += 1.2; }
  son.g++; son.t = setTimeout(paso, dur * 1000 + pausa * ms);
}
ACC.leer = () => {
  if (son) return parar();
  if (ui.grafo) { ui.grafo = false; dibujar(); }
  try { audio ||= new AudioContext(); audio.resume(); } catch { audio = null; }
  son = { g: ui.foco === 'explorar' ? 0 : M.versos.find((f) => f.l.id === ui.sel.l)?.g || 0 }; if ($('leer')) $('leer').textContent = $t('Detener'); paso();
};

// ---------- leer en voz alta ----------

const LECTURAS = 'partitura-lecturas-1';
let lecturas = (() => { try { return JSON.parse(localStorage.getItem(LECTURAS)) || {}; } catch { return {}; } })();
/** Un valor con signo para las capas de dos polos (-10 a 10) y sin signo para las demás (0 a 10). */
const POLO = { tension: ['sube', 'igual', 'baja'], val: ['+', '0', '-'] };
function leerCapa(k, li, w) {
  const l = typeof li === 'object' ? li : lineaDe(li); if (!l) return null; const x = k === 'tension' ? l.ten : doc.val[w]; if (!POLO[k]) return gradoPuesto(doc, k, w); if (x == null) return null;
  const s = 1 - POLO[k].indexOf(x); return s === 0 ? 0 : s * ((k === 'tension' ? gradoVerso(l, 'ten') : gradoPuesto(doc, 'val', w)) ?? 5);
}
function fijarCapa(k, li, w, v) {
  if (k !== 'tension') return subirA(doc, k, w, v); const l = typeof li === 'object' ? li : lineaDe(li);
  l.ten = POLO.tension[1 - Math.sign(v)]; if (v) (l.gra ||= {}).ten = Math.abs(v); else if (l.gra) delete l.gra.ten;
}
const ponerCapa = (...x) => cambiar(() => fijarCapa(...x));
const diceCapa = (k, v) => (!POLO[k] ? enEscala(v) : !v ? (k === 'tension' ? $t('sostiene') : $t('neutro')) : `${k === 'tension' ? (v > 0 ? $t('tensa') : $t('relaja')) : v > 0 ? $t('positivo') : $t('negativo')}, ${enEscala(Math.abs(v))}`);
/** Cambia los cortes del poema conservando sus palabras; lo que un mapa tenía unido al final de un verso pasa al que ahora termina ahí. */
function rehacer(f) {
  const rs = f(deLineas(copia(doc.lineas))); if (!rs) return false; const elegido = ui.sel?.l;
  cambiar(() => {
    const k = rs.findIndex((r) => r.sigue), { sigue } = rs[k], parte = doc.lineas.some((l) => l.id === sigue) && rs.some((r) => r.id === sigue); doc.lineas = aLineas(rs, doc.lineas, (ws, sang) => ({ id: id(), va: [ws], act: 0, ...(sang ? { sang } : {}) }));
    const a = parte ? sigue : rs[k].id, b = parte ? versoCon(rs[k].ws[0].id).id : sigue; for (const m of [doc.lec, ...doc.lecs.map((x) => x.m)]) { if (parte) { if (m.s[a]) { delete m.s[a]; m.s[b] = 1; } } else { delete m.s[a]; if (m.s[b]) { delete m.s[b]; m.s[a] = 1; } } }
    elegir(lineaDe(elegido) ? elegido : vivos()[0].id);
  }); return true;
}
function escribirLecturas() { return escribir(LECTURAS, JSON.stringify(lecturas)) && (pasarTurno(), true); }
let lector = null;
/** La pantalla de Leer se pide la primera vez que se abre. */
async function alLector(x) { try { const m = await import('./lectura.js'); MAPA = await import('./mapa.js'); lector ||= m.crearLectura($('lectura'), PARA_LEER); } catch { return avisar($t('Esa parte todavía no se cargó. Probá otra vez con conexión.')); } lector.abrir(x || { capa: lector.capa || 'tension', marcas: [] }); }
let MAPA; const PARA_LEER = {
  poema() {
    const e = estado(avances, doc);
    return { titulo: doc.titulo || $t('Sin título'), autor: doc.autor, av: nombreAv(e) + (e.cambio ? `, ${$t('con cambios')}` : ''), versos: doc.lineas.map((l) => {
      if (l.corte) return { corte: true }; const ws = palabrasDe(l), f = M.versos.find((q) => q.l === l), n = new Map(ws.map((w) => [w.id, 0])); for (const s of f.v.sil) { const w = s.partes[0].w; n.set(w, (n.get(w) || 0) + 1); }
      return { id: l.id, sang: l.sang, ws, sil: f.v.sil.length, pal: ws.map((w) => n.get(w.id) || 0) };
    }) };
  },
  verso: (i) => { const l = lineaDe(i); return l && { ws: palabrasDe(l) }; }, busca: (i) => { const l = lineaDe(i), g = l ? palabrasDe(l).map((w) => gradoPuesto(doc, 'busco', w.id)).filter((x) => x != null) : []; return g.length ? Math.max(...g) : null; },
  valor: leerCapa, poner: ponerCapa, escalera: (k) => escalera(POLO[k] ? 'val' : k, ui.escala), fijo: leyendo,
  decir: diceCapa,
  /** El valor que sigue en la escala elegida, n pasos más arriba o más abajo. */
  siguiente(k, v, d, n) { const c = [...new Set(celdas(ui.escala))], e = POLO[k] ? [...c.filter((x) => x).map((x) => -x).reverse(), ...c] : c; let i = v == null ? (POLO[k] ? e.indexOf(0) : Math.floor(e.length / 2) - (d > 0 ? 1 : 0)) : e.reduce((m, x, j) => (Math.abs(x - v) < Math.abs(e[m] - v) ? j : m), 0); i = Math.max(0, Math.min(e.length - 1, i + d * n)); return e[i]; },
  reescribir(i, t) { const l = lineaDe(i); if (!l || !palabras(t).length || t.trim() === texto(palabrasDe(l))) return; cambiar(() => { const b = palabrasDe(l); if (!l.act) { l.va.push([]); l.act = l.va.length - 1; } l.va[l.act] = reescribir(b, t.trim(), l.va.flat()); }); },
  lecturas: () => (releer(), lecturas[doc.pid] || []), guardarLecturas(x) { recordar(); if (x.length) lecturas[doc.pid] = x; else delete lecturas[doc.pid]; if (!escribirLecturas()) avisar($t('Este navegador no permitió guardar la lectura.')); },
  acostado: (x) => { if (x != null) { ui.leeFila = x; guardar(); } return !!ui.leeFila; }, conLapiz: (x) => { if (x != null && x !== !!ui.leeLapiz) { ui.leeLapiz = x; guardar(); } return !!ui.leeLapiz; }, mapa: () => doc.lec, mapear: (f) => cambiar(() => f(doc.lec)),
  // más de un mapa: el que se dibuja está en doc.lec; los otros esperan en doc.lecs
  mapas: () => ({ nombre: doc.lecn || '', otros: doc.lecs }), enMapas: (f) => cambiar(() => f(doc)), nuevoId: id,
  /** Mapas de este mismo poema que llegaron en otra copia del cuaderno: se reconocen por el texto. */
  ajenos: () => { const mio = vivos().flatMap((l) => palabrasDe(l)), t = mio.map((w) => w.t).join(' '); return cuaderno.filter((q) => q.id !== doc.cid).flatMap(({ doc: d }) => { const suyo = d.lineas.filter((l) => !l.corte), ws = suyo.flatMap((l) => l.va[l.act]); if (!d.lec || ws.map((w) => w.t).join(' ') !== t) return []; return [{ nombre: d.lecn || nombreDe(d), m: MAPA.trasladar(completar(copia(d)).lec, new Map(ws.map((w, i) => [w.id, mio[i].id])), new Map(suyo.map((l) => [l.id, versoCon(mio[ws.indexOf(l.va[l.act].at(-1))].id)?.id]))) }]; }).filter((x) => MAPA.hayMapa(x.m)); },
  hoja: abrirHoja, dibujo: dibujarMapa, todos: (x) => { if (x != null) { ui.leeTodos = x; guardar(); } return !!ui.leeTodos; }, leve: (t) => (doc.lengua === 'en' ? atona(t) : !acentosDe(t).length),
  /** Probar en el poema lo que el mapa pide: cortar el verso después de una palabra, o juntarlo con el próximo. */
  cortar: (w) => rehacer((rs) => { const i = rs.findIndex((r) => r.ws?.some((x) => x.id === w)), r = rs[i], k = r ? r.ws.findIndex((x) => x.id === w) + 1 : 0; return r && k < r.ws.length ? [...rs.slice(0, i), { ...r, ws: r.ws.slice(0, k) }, { ...filaNueva(r.ws.slice(k), r.sang || 0), sigue: r.id }, ...rs.slice(i + 1)] : null; }),
  juntar: (v) => rehacer((rs) => { const i = rs.findIndex((r) => r.id === v), q = rs[i + 1]; return i >= 0 && q && !q.corte ? [...rs.slice(0, i), { ...rs[i], ws: [...rs[i].ws, ...q.ws], sigue: q.id }, ...rs.slice(i + 2)] : null; }),
  recordar(x) { ui.lee = x; guardar(); }, avisar, avance: guardarAhora, cuando, hayAtras: () => !!atras.length, deshacer: () => mover(atras, adelante), alSalir: () => $('leerpoema').focus({ preventScroll: true }),
};
$('leerpoema').onclick = () => { parar(); ancla = null; cerrarFicha(); alLector(); };

// ---------- idioma de la pantalla ----------

for (const b of document.querySelectorAll('#lengua button')) {
  b.setAttribute('aria-pressed', b.dataset.l === LENGUA);
  b.onclick = () => { if (b.dataset.l === LENGUA) return; guardar(); if (elegirLengua(b.dataset.l)) location.reload(); else avisar($t('Este navegador no permitió guardar el idioma.')); };
}

// ---------- ida y vuelta con «Revisar el poema» ----------

const comoVa = (d) => ({ texto: textoDe(deLineas(d.lineas)), titulo: d.titulo || '', autor: d.autor || '', leer: d.modo === 'leer' });
// La dirección se escribe al tocar, con el poema como está en ese momento.
for (const t of ['pointerdown', 'focusin', 'click']) document.addEventListener(t, (ev) => { const a = ev.target.closest?.('.arevisar, .algrupo'); if (!a) return; const g = a.classList.contains('algrupo'), u = g ? alGrupo({ ...comoVa(doc), leer: leyendo() }) : haciaRevisar({ ...comoVa(doc), volver: delConvivio()?.volver }); a.href = u || (g ? CONVIVIO : REVISAR); if (t !== 'click') return; if (!u) { ev.preventDefault(); return avisar($t('El poema es demasiado largo para llevarlo.')); } guardar(); if (!$('lista').hidden) cerrarPoemas(); }, true);
if (!FUERA) for (const k of ['arevisar', 'algrupo']) $(k).removeAttribute('target');
// Un poema que vino de una Hoja del Convivio recuerda adónde volver mientras dure la ventana. ls: sus versos como llegaron.
function delConvivio() { if (FUERA) return null; try { const x = JSON.parse(sessionStorage.getItem('partitura-convivio')); return x?.pid && x.pid === doc.pid && Array.isArray(x.ls) ? x : null; } catch { return null; } }
/** partes: lo escrito en la hoja, si se vuelve desde ahí; una nota que ya está en ella no se repite. */
function alConvivio(partes) {
  const ps = Array.isArray(partes) ? partes : [], x = delConvivio(), v = comoVa(doc), vs = vivos().map((l) => ({ l: l.id, ws: palabrasDe(l) })), ns = ubicar(doc.notas, vs).filter((n) => !ps.some((p) => p.tx.includes(n.t.trim())));
  const u = x && haciaConvivio(x.volver, v.texto, [...notasDeVuelta(ns, vs, x.ls, firma), ...(ps.length ? hojaDeVuelta(ps, vs, x.ls) : [])]); if (!u) return; guardar(); location.assign(u);
}
$('alconvivio').onclick = () => alConvivio();
/** Un poema que llega por la dirección: si ya estaba, se abre; si es otra versión, entra en el mismo poema y la de antes queda en Avances; si no, es un poema nuevo. */
function recibir(e) {
  const libres = (releer(), [doc, ...otros().map((q) => q.doc)]), r = reconocer(e, libres.map(comoVa)), va = r && libres[r.i], quedo = !doc.muestra && va !== doc && anotar(doc), limpiarVista = () => { ui.tramo = null; soltarFoco(); ui.grafo = false; ui.cmp = { con: '', a: 0, b: 1 }; };
  if (r?.igual) { if (va !== doc) cambiar(() => { doc = completar(copia(va)); elegir(vivos()[0].id); limpiarVista(); }); return avisar($t('Este poema ya estaba en Partitura, con sus marcas.')); }
  const mio = (ws, sang) => ({ id: id(), va: [ws], act: 0, ...(sang ? { sang } : {}) });
  if (r) {
    const d = completar(copia(va)); d.pid ||= id(); if (!igualA(avances, d)) { guardarAvance(avances, d, Date.now()); escribirAvances(); }
    cambiar(() => { doc = d; doc.lineas = aLineas(deTexto(e.texto, deLineas(copia(d.lineas))), doc.lineas, mio); if (e.titulo) doc.titulo = e.titulo; if (e.autor) doc.autor = e.autor; delete doc.muestra; idiomaDe(doc); elegir(vivos()[0].id); limpiarVista(); });
    return avisar($t('Llegó otra versión de este poema. Lo que no cambió conserva sus marcas; la de antes quedó en Avances.'));
  }
  const d = completar({ pid: id(), titulo: e.titulo, autor: e.autor, modo: e.modo || (!e.leer ? 'revisar' : e.volver ? 'comentar' : 'leer'), lineas: aLineas(deTexto(e.texto, []), [], mio) }); idiomaDe(d);
  cambiar(() => { doc = d; elegir(vivos()[0].id); limpiarVista(); empezar(); }); recordar(); $('mesa').scrollTo(0, 0); avisar(quedo ? $t('Llegó un poema. El anterior quedó en Mis poemas.') : $t('Llegó un poema.'));
}
/** Se lee una sola vez: la dirección queda limpia, para que recargar no lo traiga de nuevo. Con el borrador o la lectura abiertos, espera a que se cierren. */
function mirarDireccion() {
  const e = entrada(location.hash); if (!e) return; if (document.querySelector('dialog[open]') || !$('lectura').hidden) return void setTimeout(mirarDireccion, 600);
  history.replaceState(null, '', location.pathname + location.search); recibir(e);
  if (e.volver) { recordar(); try { sessionStorage.setItem('partitura-convivio', JSON.stringify({ pid: doc.pid, volver: e.volver, ls: vivos().map((l) => l.id) })); } catch { /* sin almacenamiento: queda el poema, sin la vuelta */ } guardar(); dibujar(); }
}
window.addEventListener('hashchange', mirarDireccion);

const dejado = traerDe(LUGAR);
dibujar(); volverAlLugar(dejado);
if (entrada(location.hash)) { ui.lee = null; mirarDireccion(); }
else if (!ui.lee && (verVista() === 'guiada' || (!guardado?.doc && !(() => { try { return localStorage.getItem(PRIMERO); } catch { return '1'; } })()))) abrirGuiada(); else if (!ui.lee) ofrecer('completa');
setTimeout(recordarCopia, 1500);
// En el sitio, Partitura abre también sin conexión: se guarda una copia de la página en el aparato, cuando ya terminó de abrir.
window.addEventListener('offline', () => avisar($t('Sin conexión. Podés seguir: todo queda guardado en este aparato.'))); window.addEventListener('online', () => avisar($t('Volvió la conexión.')));
if (self === top && 'serviceWorker' in navigator && /(^|\.)laboratoriodelpoeta\.com$|^localhost$/.test(location.hostname) && !navigator.connection?.saveData) setTimeout(async () => {
  try {
    const r = await navigator.serviceWorker.register(new URL('sinred.js', import.meta.url)), w = r.installing || r.waiting || r.active, va = () => { if (w.state === 'activated') w.postMessage({ guardar: performance.getEntriesByType('resource').map((x) => x.name) }); };
    if (w.state === 'activated') va(); else w.addEventListener('statechange', va);
  } catch { /* sin permiso del navegador: abre solo con conexión */ }
}, 4000);
if (ui.lee) alLector(ui.lee); // al permitir el micrófono la página se recarga: se vuelve a donde se estaba, con las marcas
document.fonts?.ready.then(() => { if (window.innerWidth > 0) dibujar(); if (!volvio) volverAlLugar(dejado); });
// Con la página ya quieta se va trayendo lo demás: así abre enseguida cuando se lo pide, también sin conexión.
if (!navigator.connection?.saveData) setTimeout(() => (window.requestIdleCallback || ((f) => f()))(async () => { for (const f of [() => import('./subraya.js'), () => import('./hojear.js'), () => import('./recorrido.js'), () => import('./carriles.js'), () => import('./par.js'), () => import('./lectura.js'), traerHojas, () => import('./lamina.js')]) try { await f(); } catch { /* se pide cuando haga falta */ } }), 3500);
let volvio = false; for (const t of ['pointerdown', 'wheel', 'keydown']) window.addEventListener(t, () => { volvio = true; }, { once: true, capture: true, passive: true });
