// Catálogo de capas y sus parámetros. Módulo puro.
// Los signos son los de la notación del Laboratorio: valor ⊕ ⊖, densidad ○ ⊙ ●.
import { $t, LENGUA } from './idioma.js';
import { detectar } from './ingles.js';

/** Tres zonas, de arriba hacia abajo, y una síntesis: [nombre, qué reúne, [[capa, carriles]]]. */
export const ZONAS = [
  [$t('Forma'), $t('cómo está compuesto'), [
    ['Composición', ['estructura', 'relieve', 'posicion', 'relaciones', 'transiciones']],
    ['Construcción', ['sintaxis', 'nexos', 'repeticion', 'recursos', 'desvio']],
  ]],
  [$t('Existencia'), $t('cómo suena y cómo se ve'), [
    ['Musicalidad', ['metrica', 'sonido', 'rima', 'cadencia', 'tension', 'pausas']],
    ['Página', ['extension']],
  ]],
  [$t('Valor'), $t('qué significa y cuánto importa'), [
    ['Semántica', ['isos', 'hilo', 'densidad', 'dinamica', 'escala', 'ambito', 'sentidos']],
    ['Semántica profunda', ['subtexto', 'implicito', 'figuracion', 'indeterminacion']],
    ['Relato', ['historia', 'actantes']],
    ['Enunciación', ['enunciacion', 'actos', 'modalidad']],
    ['Afecto', ['energia', 'valencia']],
    ['Atención', ['relevancia', 'foricidad', 'sorpresa', 'necesidad']],
    ['Efecto', ['intencion', 'lector']],
  ]],
  [$t('Síntesis'), $t('todo junto'), [['Conjunto', ['perfil', 'cruces', 'fluidez']]]],
];
/** Cómo se llama en pantalla una capa de nombre técnico. La clave no cambia: es la que está guardada. */
export const CAPA = { Semántica: 'Significado', 'Semántica profunda': 'Entre líneas', Enunciación: 'Quién habla', Afecto: 'Emoción', Efecto: 'Lo que produce' };
export const nombreCapa = (g) => $t(CAPA[g] || g);
export const GRUPOS = ZONAS.flatMap((z) => z[2]);
export const NOMBRES = {
  metrica: $t('Métrica'), sonido: $t('Sonido'), sintaxis: $t('Sintaxis'), isos: $t('Campos de sentido'), relaciones: $t('Relaciones'), densidad: $t('Concreto o abstracto'),
  sentidos: $t('Sentidos'), historia: $t('Historia'), enunciacion: $t('Voz'), energia: $t('Intensidad'), valencia: $t('Ánimo'),
  repeticion: $t('Repetición'), sorpresa: $t('Sorpresa'), necesidad: $t('Necesidad'), cruces: $t('Cruces'), perfil: $t('Perfil'),
  foricidad: $t('Anticipa y retoma'), relevancia: $t('Relevancia'), relieve: $t('Figura y fondo'), estructura: $t('Estructura'), posicion: $t('Lugares fuertes'), nexos: $t('Nexos'), recursos: $t('Recursos'), rima: $t('Rima'), cadencia: $t('Cadencia'), tension: $t('Tensión'), extension: $t('Extensión'), escala: $t('Tamaño'), ambito: $t('Afuera o adentro'), subtexto: $t('Subtexto'), implicito: $t('Implícito'), pausas: $t('Pausas'), dinamica: $t('Describe o narra'), actantes: $t('Personajes y fuerzas'), actos: $t('Qué hace al decir'), modalidad: $t('Certeza y deseo'), transiciones: $t('Transiciones'), intencion: $t('Intención'), lector: $t('Quien lee'), figuracion: $t('Literal o figurado'), hilo: $t('Línea de lectura'), desvio: $t('Desvío'), indeterminacion: $t('Preciso o vago'), fluidez: $t('Fluidez'),
};
export const DICE = {
  metrica: $t('sílabas y acentos'), sonido: $t('ecos y vocales'), sintaxis: $t('frases, pausas y encabalgamientos'),
  isos: $t('familias de palabras que vuelven'), relaciones: $t('causa y efecto, oposición, semejanza…'), densidad: $t('lo que se puede tocar y lo que se piensa'), sentidos: $t('vista, oído, tacto…'),
  historia: $t('orden y velocidad de lo narrado'), enunciacion: $t('quién habla en cada verso'), energia: $t('cuánto sube o baja la emoción'), valencia: $t('qué atrae o alivia, y qué pesa o inquieta'),
  repeticion: $t('lo que vuelve, igual o cambiado'), sorpresa: $t('¿se veía venir?'), necesidad: $t('¿qué se pierde si la saco?'), cruces: $t('dónde cambian varios carriles a la vez'), perfil: $t('varias capas en una sola figura'),
  foricidad: $t('qué empuja hacia adelante y qué hacia atrás'), relevancia: $t('cuánto importa'), relieve: $t('qué se destaca y qué lo sostiene'), estructura: $t('qué hace cada verso en el recorrido'), posicion: $t('qué palabras se destacan por el lugar que ocupan'), nexos: $t('con qué se une una cosa con otra'), recursos: $t('metáfora, comparación, antítesis…'), rima: $t('qué finales se responden'), cadencia: $t('dónde la voz sube o baja'), tension: $t('qué queda pendiente y qué se resuelve'), extension: $t('el dibujo del margen, acostado'), escala: $t('lo inmenso y lo mínimo'), ambito: $t('dónde está cada cosa'), subtexto: $t('dicho, sugerido o callado'), pausas: $t('puntuación, cortes de verso y blancos'), dinamica: $t('dónde se detiene a mirar y dónde algo pasa'), actantes: $t('quién hace qué en cada microrrelato'), actos: $t('qué hace el verso al decir'), modalidad: $t('saber, creer, querer, poder, deber'), transiciones: $t('qué pasa a qué entre un verso y el siguiente'), intencion: $t('para qué está cada verso'), lector: $t('qué siente y qué piensa quien lee'), implicito: $t('presuposiciones, implicaturas y alusiones'), figuracion: $t('si dice lo que dice, u otra cosa'), hilo: $t('cómo se salta de una isotopía a otra, y qué une cada salto'), desvio: $t('cuánto se aparta de lo que se diría normalmente'), indeterminacion: $t('cuánto deja sin precisar'), fluidez: $t('qué continúa y qué se corta entre un verso y el siguiente'),
};
export const TODAS = GRUPOS.flatMap((g) => g[1]);
/** Cada nivel suma carriles a los del anterior. Los que faltan se siguen viendo, en gris. */
const SUMA = [
  ['inicial', $t('Inicial'), ['estructura', 'relieve', 'metrica', 'sonido', 'extension', 'isos', 'energia', 'valencia']],
  ['intermedio', $t('Intermedio'), ['posicion', 'relaciones', 'sintaxis', 'repeticion', 'rima', 'pausas', 'densidad', 'sentidos', 'enunciacion', 'relevancia', 'perfil']],
  ['avanzado', $t('Avanzado'), ['transiciones', 'nexos', 'recursos', 'cadencia', 'tension', 'dinamica', 'escala', 'subtexto', 'implicito', 'historia', 'actantes', 'intencion', 'lector', 'cruces', 'hilo', 'fluidez']],
  ['experto', $t('Experto'), TODAS],
];
export const NIVELES = SUMA.map(([k, n], i) => { const hay = new Set(SUMA.slice(0, i + 1).flatMap((q) => q[2])); return [k, n, TODAS.filter((p) => hay.has(p))]; });
/** Qué nivel es exactamente este conjunto de carriles; '' si el usuario eligió otro. */
export const nivelDe = (orden) => NIVELES.find(([, , ps]) => ps.length === orden.length && ps.every((p) => orden.includes(p)))?.[0] || '';
export const INICIO = NIVELES[0][2];

/** Lugar del verso en el recorrido del poema, y lo que hace con la tensión. */
export const ESTRUCTURA = [['abre', $t('Abre')], ['avanza', $t('Avanza')], ['acumula', $t('Acumula')], ['contrasta', $t('Contrasta')], ['gira', $t('Gira')], ['culmina', $t('Culmina')], ['cierra', $t('Cierra')]];
export const TENSION = [['sube', $t('↑ Tensa')], ['igual', $t('Sostiene')], ['baja', $t('↓ Relaja')]];

/** Relaciones entre dos palabras. Con dirección: de a hacia b. */
export const TIPOS = {
  causa: { n: $t('Causa y efecto'), v: $t('es causa de'), a: $t('la causa'), b: $t('el efecto'), dir: true },
  condicion: { n: $t('Condición'), v: $t('es condición de'), a: $t('la condición'), b: $t('la consecuencia'), dir: true },
  finalidad: { n: $t('Finalidad'), v: $t('es medio para'), a: $t('el medio'), b: $t('el fin'), dir: true },
  transforma: { n: $t('Transformación'), v: $t('se transforma en'), a: $t('lo que era'), b: $t('lo que pasa a ser'), dir: true },
  parte: { n: $t('Parte y todo'), v: $t('es parte de'), a: $t('la parte'), b: $t('el todo'), dir: true },
  oposicion: { n: $t('Oposición'), dir: false },
  semejanza: { n: $t('Semejanza'), dir: false },
};

/** Parámetros de una palabra con valores fijos. El orden es el del dibujo, de arriba hacia abajo, y lo neutro va en el medio; sin marcar no es lo mismo que neutro. */
export const POR_PALABRA = {
  valencia: { campo: 'val', v: [['+', $t('Positiva')], ['0', $t('Neutra')], ['-', $t('Negativa')]] },
  densidad: { campo: 'den', v: [['a', $t('Abstracta')], ['s', $t('Cargada')], ['c', $t('Concreta')]] },
  sorpresa: { campo: 'sor', v: [['i', $t('Inesperada')], ['a', $t('Abierta')], ['e', $t('Esperada')]] },
  necesidad: { campo: 'nec', v: [['n', $t('Necesaria')], ['f', $t('Favorece')], ['p', $t('Prescindible')]] },
  foricidad: { campo: 'fori', v: [['ad', $t('Anticipa')], ['0', $t('Neutra')], ['at', $t('Retoma')], ['ex', $t('Fuera del texto')]] },
  relieve: { campo: 'pla', v: [['p', $t('Figura')], ['m', $t('Plano medio')], ['f', $t('Fondo')]] },
  dinamica: { campo: 'din', v: [['din', $t('Narra')], ['0', $t('Neutra')], ['est', $t('Describe')]] },
  modalidad: { campo: 'mod', v: [['sabe', $t('Saber')], ['cree', $t('Creer')], ['quiere', $t('Querer')], ['puede', $t('Poder')], ['debe', $t('Deber')]] },
  subtexto: { campo: 'sub', v: [['d', $t('Dicho')], ['s', $t('Sugerido')], ['c', $t('Callado')]] },
  figuracion: { campo: 'fig', v: [['f', $t('Figurada')], ['d', $t('Doble')], ['l', $t('Literal')]] },
  escala: { campo: 'esc', v: [['M', $t('Grande')], ['0', $t('Neutra')], ['m', $t('Mínima')]] },
  ambito: { campo: 'amb', v: [['ext', $t('Afuera')], ['0', $t('Neutra')], ['int', $t('Adentro')]] },
  recursos: { campo: 'rec', v: [['met', $t('Metáfora')], ['com', $t('Comparación')], ['mtn', $t('Metonimia')], ['per', $t('Personificación')], ['sin', $t('Sinestesia')], ['ant', $t('Antítesis')], ['hip', $t('Hipérbole')], ['eli', $t('Elipsis')]] },
  desvio: { campo: 'des', v: [['s', $t('Singular')], ['d', $t('Desvío')], ['n', $t('Norma')]] },
  indeterminacion: { campo: 'ind', v: [['p', $t('Precisa')], ['v', $t('Vaga')], ['a', $t('Ambigua')], ['e', $t('Enigma')]] },
  sentidos: { campo: 'sen', v: [['vista', $t('Vista')], ['oido', $t('Oído')], ['tacto', $t('Tacto')], ['olfato', $t('Olfato')], ['gusto', $t('Gusto')], ['mov', $t('Movimiento')]] },
};
/** Parámetros de un verso entero. */
export const RITMOS = [['detenido', $t('Detenido')], ['lento', $t('Lento')], ['par', $t('A la par')], ['rapido', $t('Acelerado')]];
/** Para qué está el verso: las motivaciones del Sisnálisis, y dos frecuentes en la lírica (mostrar, narrar). */
export const INTENCIONES = [['mostrar', $t('Mostrar una imagen')], ['narrar', $t('Narrar')], ['credibilidad', $t('Fundamentar credibilidad')], ['problema', $t('Establecer problema')], ['situacion', $t('Indicar situación')], ['solucion', $t('Proponer solución')], ['afecto', $t('Descargar afecto')], ['postulado', $t('Enseñar postulado')], ['invocar', $t('Invocar participante')], ['respuesta', $t('Obtener respuesta')]];
export const LECTOR = [['incertidumbre', $t('Incertidumbre')], ['curiosidad', $t('Curiosidad')], ['desconfianza', $t('Desconfianza')], ['inquietud', $t('Inquietud')], ['reconocimiento', $t('Reconocimiento')], ['conmocion', $t('Conmoción')], ['alivio', $t('Alivio')]];
/** Papeles de Greimas. Una palabra puede tener uno distinto en cada microrrelato. */
export const ROLES = [['sujeto', $t('Sujeto')], ['objeto', $t('Objeto')], ['ayudante', $t('Ayudante')], ['oponente', $t('Oponente')], ['destinador', $t('Destinador')], ['destinatario', $t('Destinatario')]];
export const VOCES = [['yo', $t('yo')], ['vos', $t('vos, tú')], ['el', $t('él, ella')], ['nos', $t('nosotros')], ['ellos', $t('ellos, ustedes')], ['imp', $t('impersonal')]];

/** Un documento guardado con una versión anterior recibe los campos que le faltan. */
export function completar(d) {
  d.lengua ||= detectar((d.lineas || []).filter((l) => !l.corte).map((l) => l.va[l.act].map((w) => (w.pre || '') + w.t).join(' ')).join('\n')) || LENGUA; // la del poema, no la de la pantalla
  for (const k of ['union', 'tonica', 'iso', 'busco', 'oigo', 'val', 'den', 'sen', 'sor', 'nec', 'fori', 'foria', 'imp', 'pla', 'sub', 'fig', 'mod', 'din', 'esc', 'amb', 'rec', 'des', 'ind', 'esp']) d[k] ||= {};
  d.modo ||= 'revisar'; d.autor ||= '';
  d.isos ||= []; d.gra ||= {}; for (const s of d.isos) { s.g ??= [0, 2, 5, 8][s.fuerza ?? 2]; delete s.fuerza; } d.rel ||= []; d.inf ||= []; d.micro ||= []; d.figs ||= [];
  return d;
}

/** Capas que puede reunir el perfil, y qué parte del dibujo ocupa cada una. */
export const PERFIL = [
  ['signo', $t('Ánimo'), $t('lado del eje')], ['distancia', $t('Intensidad'), $t('distancia al cero')], ['trama', $t('Concreto o abstracto'), $t('sombreado o rayado')], ['tam', $t('Relevancia'), $t('tamaño del punto')],
  ['causa', $t('Causa y efecto'), $t('arcos por arriba')], ['fori', $t('Anticipa y retoma'), $t('flechas por abajo')], ['plano', $t('Figura y fondo'), $t('nitidez del punto')], ['punto', $t('Sorpresa'), $t('corona del punto')],
  ['sub', $t('Subtexto'), $t('borde del punto')], ['inf', $t('Implícito'), $t('raíces y brotes en el eje')], ['color', $t('Campos de sentido'), $t('color del punto')], ['otras', $t('Otras relaciones'), $t('arcos cortados')], ['busco', $t('Lo que busco'), $t('línea cortada')],
];
/** Parámetros que pueden ser eje del plano: [clave, nombre, extremo bajo, extremo alto]. */
export const EJES = [
  ['intensidad', $t('Intensidad'), $t('tenue'), $t('intenso')], ['relevancia', $t('Relevancia'), $t('poco relevante'), $t('muy relevante')], ['valencia', $t('Ánimo'), $t('negativo'), $t('positivo')], ['densidad', $t('Concreto o abstracto'), $t('concreto'), $t('abstracto')],
  ['sorpresa', $t('Sorpresa'), $t('esperado'), $t('inesperado')], ['necesidad', $t('Necesidad'), $t('prescindible'), $t('necesario')], ['desvio', $t('Desvío'), $t('norma'), $t('singular')], ['relieve', $t('Figura y fondo'), $t('fondo'), $t('figura')], ['subtexto', $t('Subtexto'), $t('dicho'), $t('callado')], ['lugar', $t('Lugar en el poema'), $t('comienzo'), $t('final')],
];

/** Reparte tramos en renglones sin que se pisen. ts: [{ x0, x1 }] → renglón de cada uno. */
export function renglones(ts, aire = 14) {
  const fin = [], out = Array(ts.length);
  ts.map((t, i) => [t, i]).sort((a, b) => a[0].x0 - b[0].x0).forEach(([t, i]) => {
    let r = fin.findIndex((x) => x + aire <= t.x0); if (r < 0) r = fin.length;
    fin[r] = t.x1; out[i] = r;
  });
  return out;
}
