// Catálogo de capas y sus parámetros. Módulo puro.
// Los signos son los de la notación del Laboratorio: valor ⊕ ⊖, densidad ○ ⊙ ●.

/** Tres zonas, de arriba hacia abajo, y una síntesis: [nombre, qué reúne, [[capa, carriles]]]. */
export const ZONAS = [
  ['Forma', 'cómo está compuesto', [
    ['Composición', ['estructura', 'relieve', 'posicion', 'relaciones', 'transiciones']],
    ['Construcción', ['sintaxis', 'nexos', 'repeticion', 'recursos', 'desvio']],
  ]],
  ['Existencia', 'cómo suena y cómo se ve', [
    ['Musicalidad', ['metrica', 'sonido', 'rima', 'cadencia', 'tension', 'pausas']],
    ['Página', ['extension']],
  ]],
  ['Valor', 'qué significa y cuánto importa', [
    ['Semántica', ['isos', 'hilo', 'densidad', 'dinamica', 'escala', 'ambito', 'sentidos']],
    ['Semántica profunda', ['subtexto', 'implicito', 'figuracion', 'indeterminacion']],
    ['Relato', ['historia', 'actantes']],
    ['Enunciación', ['enunciacion', 'actos', 'modalidad']],
    ['Afecto', ['energia', 'valencia']],
    ['Atención', ['relevancia', 'foricidad', 'sorpresa', 'necesidad']],
    ['Efecto', ['intencion', 'lector']],
  ]],
  ['Síntesis', 'todo junto', [['Conjunto', ['perfil', 'cruces', 'fluidez']]]],
];
/** Cómo se llama en pantalla una capa de nombre técnico. La clave no cambia: es la que está guardada. */
export const CAPA = { Semántica: 'Significado', 'Semántica profunda': 'Entre líneas', Enunciación: 'Quién habla', Afecto: 'Emoción', Efecto: 'Lo que produce' };
export const nombreCapa = (g) => CAPA[g] || g;
export const GRUPOS = ZONAS.flatMap((z) => z[2]);
export const NOMBRES = {
  metrica: 'Métrica', sonido: 'Sonido', sintaxis: 'Sintaxis', isos: 'Campos de sentido', relaciones: 'Relaciones', densidad: 'Concreto o abstracto',
  sentidos: 'Sentidos', historia: 'Historia', enunciacion: 'Voz', energia: 'Intensidad', valencia: 'Ánimo',
  repeticion: 'Repetición', sorpresa: 'Sorpresa', necesidad: 'Necesidad', cruces: 'Cruces', perfil: 'Perfil',
  foricidad: 'Anticipa y retoma', relevancia: 'Relevancia', relieve: 'Figura y fondo', estructura: 'Estructura', posicion: 'Lugares fuertes', nexos: 'Nexos', recursos: 'Recursos', rima: 'Rima', cadencia: 'Cadencia', tension: 'Tensión', extension: 'Extensión', escala: 'Tamaño', ambito: 'Afuera o adentro', subtexto: 'Subtexto', implicito: 'Implícito', pausas: 'Pausas', dinamica: 'Describe o narra', actantes: 'Personajes y fuerzas', actos: 'Qué hace al decir', modalidad: 'Certeza y deseo', transiciones: 'Transiciones', intencion: 'Intención', lector: 'Quien lee', figuracion: 'Literal o figurado', hilo: 'Línea de lectura', desvio: 'Desvío', indeterminacion: 'Preciso o vago', fluidez: 'Fluidez',
};
export const DICE = {
  metrica: 'sílabas y acentos', sonido: 'ecos y vocales', sintaxis: 'frases, pausas y encabalgamientos',
  isos: 'familias de palabras que vuelven', relaciones: 'causa y efecto, oposición, semejanza…', densidad: 'lo que se puede tocar y lo que se piensa', sentidos: 'vista, oído, tacto…',
  historia: 'orden y velocidad de lo narrado', enunciacion: 'quién habla en cada verso', energia: 'cuánto sube o baja la emoción', valencia: 'qué atrae o alivia, y qué pesa o inquieta',
  repeticion: 'lo que vuelve, igual o cambiado', sorpresa: '¿se veía venir?', necesidad: '¿qué se pierde si la saco?', cruces: 'dónde cambian varios carriles a la vez', perfil: 'varias capas en una sola figura',
  foricidad: 'qué empuja hacia adelante y qué hacia atrás', relevancia: 'cuánto importa', relieve: 'qué se destaca y qué lo sostiene', estructura: 'qué hace cada verso en el recorrido', posicion: 'qué palabras se destacan por el lugar que ocupan', nexos: 'con qué se une una cosa con otra', recursos: 'metáfora, comparación, antítesis…', rima: 'qué finales se responden', cadencia: 'dónde la voz sube o baja', tension: 'qué queda pendiente y qué se resuelve', extension: 'el dibujo del margen, acostado', escala: 'lo inmenso y lo mínimo', ambito: 'dónde está cada cosa', subtexto: 'dicho, sugerido o callado', pausas: 'puntuación, cortes de verso y blancos', dinamica: 'dónde se detiene a mirar y dónde algo pasa', actantes: 'quién hace qué en cada microrrelato', actos: 'qué hace el verso al decir', modalidad: 'saber, creer, querer, poder, deber', transiciones: 'qué pasa a qué entre un verso y el siguiente', intencion: 'para qué está cada verso', lector: 'qué siente y qué piensa quien lee', implicito: 'presuposiciones, implicaturas y alusiones', figuracion: 'si dice lo que dice, u otra cosa', hilo: 'cómo se salta de una isotopía a otra, y qué une cada salto', desvio: 'cuánto se aparta de lo que se diría normalmente', indeterminacion: 'cuánto deja sin precisar', fluidez: 'qué continúa y qué se corta entre un verso y el siguiente',
};
export const TODAS = GRUPOS.flatMap((g) => g[1]);
/** Cada nivel suma carriles a los del anterior. Los que faltan se siguen viendo, en gris. */
const SUMA = [
  ['inicial', 'Inicial', ['estructura', 'relieve', 'metrica', 'sonido', 'extension', 'isos', 'energia', 'valencia']],
  ['intermedio', 'Intermedio', ['posicion', 'relaciones', 'sintaxis', 'repeticion', 'rima', 'pausas', 'densidad', 'sentidos', 'enunciacion', 'relevancia', 'perfil']],
  ['avanzado', 'Avanzado', ['transiciones', 'nexos', 'recursos', 'cadencia', 'tension', 'dinamica', 'escala', 'subtexto', 'implicito', 'historia', 'actantes', 'intencion', 'lector', 'cruces', 'hilo', 'fluidez']],
  ['experto', 'Experto', TODAS],
];
export const NIVELES = SUMA.map(([k, n], i) => { const hay = new Set(SUMA.slice(0, i + 1).flatMap((q) => q[2])); return [k, n, TODAS.filter((p) => hay.has(p))]; });
/** Qué nivel es exactamente este conjunto de carriles; '' si el usuario eligió otro. */
export const nivelDe = (orden) => NIVELES.find(([, , ps]) => ps.length === orden.length && ps.every((p) => orden.includes(p)))?.[0] || '';
export const INICIO = NIVELES[0][2];

/** Lugar del verso en el recorrido del poema, y lo que hace con la tensión. */
export const ESTRUCTURA = [['abre', 'Abre'], ['avanza', 'Avanza'], ['acumula', 'Acumula'], ['contrasta', 'Contrasta'], ['gira', 'Gira'], ['culmina', 'Culmina'], ['cierra', 'Cierra']];
export const TENSION = [['sube', '↑ Tensa'], ['igual', 'Sostiene'], ['baja', '↓ Relaja']];

/** Relaciones entre dos palabras. Con dirección: de a hacia b. */
export const TIPOS = {
  causa: { n: 'Causa y efecto', v: 'es causa de', a: 'la causa', b: 'el efecto', dir: true },
  condicion: { n: 'Condición', v: 'es condición de', a: 'la condición', b: 'la consecuencia', dir: true },
  finalidad: { n: 'Finalidad', v: 'es medio para', a: 'el medio', b: 'el fin', dir: true },
  transforma: { n: 'Transformación', v: 'se transforma en', a: 'lo que era', b: 'lo que pasa a ser', dir: true },
  parte: { n: 'Parte y todo', v: 'es parte de', a: 'la parte', b: 'el todo', dir: true },
  oposicion: { n: 'Oposición', dir: false },
  semejanza: { n: 'Semejanza', dir: false },
};

/** Parámetros de una palabra con valores fijos. El orden es el del dibujo, de arriba hacia abajo, y lo neutro va en el medio; sin marcar no es lo mismo que neutro. */
export const POR_PALABRA = {
  valencia: { campo: 'val', v: [['+', 'Positiva'], ['0', 'Neutra'], ['-', 'Negativa']] },
  densidad: { campo: 'den', v: [['a', 'Abstracta'], ['s', 'Cargada'], ['c', 'Concreta']] },
  sorpresa: { campo: 'sor', v: [['i', 'Inesperada'], ['a', 'Abierta'], ['e', 'Esperada']] },
  necesidad: { campo: 'nec', v: [['n', 'Necesaria'], ['f', 'Favorece'], ['p', 'Prescindible']] },
  foricidad: { campo: 'fori', v: [['ad', 'Anticipa'], ['0', 'Neutra'], ['at', 'Retoma'], ['ex', 'Fuera del texto']] },
  relieve: { campo: 'pla', v: [['p', 'Figura'], ['m', 'Plano medio'], ['f', 'Fondo']] },
  dinamica: { campo: 'din', v: [['din', 'Narra'], ['0', 'Neutra'], ['est', 'Describe']] },
  modalidad: { campo: 'mod', v: [['sabe', 'Saber'], ['cree', 'Creer'], ['quiere', 'Querer'], ['puede', 'Poder'], ['debe', 'Deber']] },
  subtexto: { campo: 'sub', v: [['d', 'Dicho'], ['s', 'Sugerido'], ['c', 'Callado']] },
  figuracion: { campo: 'fig', v: [['f', 'Figurada'], ['d', 'Doble'], ['l', 'Literal']] },
  escala: { campo: 'esc', v: [['M', 'Grande'], ['0', 'Neutra'], ['m', 'Mínima']] },
  ambito: { campo: 'amb', v: [['ext', 'Afuera'], ['0', 'Neutra'], ['int', 'Adentro']] },
  recursos: { campo: 'rec', v: [['met', 'Metáfora'], ['com', 'Comparación'], ['mtn', 'Metonimia'], ['per', 'Personificación'], ['sin', 'Sinestesia'], ['ant', 'Antítesis'], ['hip', 'Hipérbole'], ['eli', 'Elipsis']] },
  desvio: { campo: 'des', v: [['s', 'Singular'], ['d', 'Desvío'], ['n', 'Norma']] },
  indeterminacion: { campo: 'ind', v: [['p', 'Precisa'], ['v', 'Vaga'], ['a', 'Ambigua'], ['e', 'Enigma']] },
  sentidos: { campo: 'sen', v: [['vista', 'Vista'], ['oido', 'Oído'], ['tacto', 'Tacto'], ['olfato', 'Olfato'], ['gusto', 'Gusto'], ['mov', 'Movimiento']] },
};
/** Parámetros de un verso entero. */
export const RITMOS = [['detenido', 'Detenido'], ['lento', 'Lento'], ['par', 'A la par'], ['rapido', 'Acelerado']];
/** Para qué está el verso: las motivaciones del Sisnálisis, y dos frecuentes en la lírica (mostrar, narrar). */
export const INTENCIONES = [['mostrar', 'Mostrar una imagen'], ['narrar', 'Narrar'], ['credibilidad', 'Fundamentar credibilidad'], ['problema', 'Establecer problema'], ['situacion', 'Indicar situación'], ['solucion', 'Proponer solución'], ['afecto', 'Descargar afecto'], ['postulado', 'Enseñar postulado'], ['invocar', 'Invocar participante'], ['respuesta', 'Obtener respuesta']];
export const LECTOR = [['incertidumbre', 'Incertidumbre'], ['curiosidad', 'Curiosidad'], ['desconfianza', 'Desconfianza'], ['inquietud', 'Inquietud'], ['reconocimiento', 'Reconocimiento'], ['conmocion', 'Conmoción'], ['alivio', 'Alivio']];
/** Papeles de Greimas. Una palabra puede tener uno distinto en cada microrrelato. */
export const ROLES = [['sujeto', 'Sujeto'], ['objeto', 'Objeto'], ['ayudante', 'Ayudante'], ['oponente', 'Oponente'], ['destinador', 'Destinador'], ['destinatario', 'Destinatario']];
export const VOCES = [['yo', 'yo'], ['vos', 'vos, tú'], ['el', 'él, ella'], ['nos', 'nosotros'], ['ellos', 'ellos, ustedes'], ['imp', 'impersonal']];

/** Un documento guardado con una versión anterior recibe los campos que le faltan. */
export function completar(d) {
  for (const k of ['union', 'tonica', 'iso', 'busco', 'oigo', 'val', 'den', 'sen', 'sor', 'nec', 'fori', 'foria', 'imp', 'pla', 'sub', 'fig', 'mod', 'din', 'esc', 'amb', 'rec', 'des', 'ind', 'esp']) d[k] ||= {};
  d.modo ||= 'revisar'; d.autor ||= '';
  d.isos ||= []; d.gra ||= {}; for (const s of d.isos) { s.g ??= [0, 2, 5, 8][s.fuerza ?? 2]; delete s.fuerza; } d.rel ||= []; d.inf ||= []; d.micro ||= []; d.figs ||= [];
  return d;
}

/** Capas que puede reunir el perfil, y qué parte del dibujo ocupa cada una. */
export const PERFIL = [
  ['signo', 'Ánimo', 'lado del eje'], ['distancia', 'Intensidad', 'distancia al cero'], ['trama', 'Concreto o abstracto', 'sombreado o rayado'], ['tam', 'Relevancia', 'tamaño del punto'],
  ['causa', 'Causa y efecto', 'arcos por arriba'], ['fori', 'Anticipa y retoma', 'flechas por abajo'], ['plano', 'Figura y fondo', 'nitidez del punto'], ['punto', 'Sorpresa', 'corona del punto'],
  ['sub', 'Subtexto', 'borde del punto'], ['inf', 'Implícito', 'raíces y brotes en el eje'], ['color', 'Campos de sentido', 'color del punto'], ['otras', 'Otras relaciones', 'arcos cortados'], ['busco', 'Lo que busco', 'línea cortada'],
];
/** Parámetros que pueden ser eje del plano: [clave, nombre, extremo bajo, extremo alto]. */
export const EJES = [
  ['intensidad', 'Intensidad', 'tenue', 'intenso'], ['relevancia', 'Relevancia', 'poco relevante', 'muy relevante'], ['valencia', 'Ánimo', 'negativo', 'positivo'], ['densidad', 'Concreto o abstracto', 'concreto', 'abstracto'],
  ['sorpresa', 'Sorpresa', 'esperado', 'inesperado'], ['necesidad', 'Necesidad', 'prescindible', 'necesario'], ['desvio', 'Desvío', 'norma', 'singular'], ['relieve', 'Figura y fondo', 'fondo', 'figura'], ['subtexto', 'Subtexto', 'dicho', 'callado'], ['lugar', 'Lugar en el poema', 'comienzo', 'final'],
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
