// PDF de entrega: la devolución de un poema (docs/ENTREGA.md).
//
// Responde las tres preguntas del feedback formativo (Sadler; Hattie y Timperley):
// adónde va el autor (su intención), dónde está (lectura devuelta, lo que se puso
// de relieve, la revisión) y cómo sigue (un foco, un plan y la toma de conciencia
// del próximo proceso). Mira el poema y también la escritura: las capacidades que
// el poema dejó ver.
//
// Dos voces, como el resto de la aplicación:
//   I.  Lectura y revisión, en Latin Modern; la página «Revisión de…» es la
//       plantilla «Revisión comparada» exacta.
//   II. Para seguir, en Outfit y amarillo, como el Kit de inicio poético.
// Módulo puro: recibe los datos de la entrega y devuelve el HTML que se imprime.

/** Checklist del Kit (págs. 27–28): diez bloques, cada uno con la capacidad que trabaja. */
export const BLOQUES = {
  1: { nombre: 'Imagen', capacidad: 'concretar: hacer ver, oír y tocar' },
  2: { nombre: 'Paradoja y coherencia profunda', capacidad: 'sostener una paradoja' },
  3: { nombre: 'Verbos', capacidad: 'poner la escena en movimiento' },
  4: { nombre: 'Ritmo y sonido', capacidad: 'hacer oír el poema' },
  5: { nombre: 'Rima', capacidad: 'hacer que el sonido sume sentido' },
  6: { nombre: 'Claridad', capacidad: 'conducir al lector' },
  7: { nombre: 'Impacto y autenticidad', capacidad: 'decir lo propio' },
  8: { nombre: 'Evitar lo obvio', capacidad: 'desviar lo esperable' },
  9: { nombre: 'Cortes: qué sacar', capacidad: 'confiar en la imagen y sacar lo que explica' },
  10: { nombre: 'Lectura final en voz alta', capacidad: 'escucharte' },
  // agregados a pedido de la persona (17-12-2026)
  11: { nombre: 'Expansión', capacidad: 'desplegar una imagen hasta que muestre lo que contiene' },
  12: { nombre: 'Condensación', capacidad: 'decir más con menos' },
  13: { nombre: 'Sinceridad', capacidad: 'decir la verdad de la experiencia, sin pose' },
  14: { nombre: 'Contemporaneidad', capacidad: 'escribir con el lenguaje y el mundo de hoy' },
  15: { nombre: 'Fuerza', capacidad: 'que cada verso tenga intensidad' },
};

/**
 * Ejercicio de cada bloque, del Cuaderno de trabajo del Kit, aplicado al poema propio,
 * y criterio de logro verificable (Protocolo, fase 6). `campos`: renglones para escribir.
 */
export const EJERCICIOS = {
  1: { titulo: 'De lo abstracto a lo concreto', kit: 'Cuaderno 2 · 2', consigna: 'Subrayá en tu poema las palabras abstractas. Para cada una, buscá cosas concretas que contengan esa cualidad y elegí la que te conmueva.', campos: [['Palabra abstracta', 'Cosas concretas que la contienen']], logro: 'Cada palabra abstracta tiene detrás una cosa que se ve, se oye o se toca.' },
  2: { titulo: 'Una paradoja de todos los días', kit: 'Cuaderno 1 · 3', consigna: 'Tomá la imagen central de tu poema y decila dos veces: primero simple, después como algo imposible que dice algo verdadero.', campos: [['Dicho simple'], ['Dicho como paradoja']], logro: 'La paradoja sostiene el poema entero, no un verso aislado.' },
  3: { titulo: 'Cambiá el «es»', kit: 'Cuaderno 2 · 5', consigna: 'Buscá los verbos que solo enlazan (es, está, hay, tiene). Para cada uno, probá un verbo con movimiento y fijate qué desvío aparece.', campos: [['Tu verso con «es»', 'Tu verso con movimiento']], logro: 'Cada estrofa se sostiene con al menos un verbo con movimiento.' },
  4: { titulo: 'Dos cortes para una oración', kit: 'Cuaderno 3 · 1', consigna: 'Escribí en una sola línea la estrofa que más te importa. Leela en voz alta, marcá con / las pausas y probá dos maneras de cortarla en versos.', campos: [['Corte A', 'Corte B'], ['¿Qué palabra se destaca en cada versión?']], logro: 'Leído en voz alta, cada corte de verso destaca una palabra que elegiste.' },
  5: { titulo: 'La palabra verdadera', kit: 'Checklist · 5', consigna: 'Marcá las palabras que elegiste por la rima. Para cada una, escribí la que habrías elegido si no rimaras, y decidí cuál queda.', campos: [['Palabra por la rima', 'Palabra verdadera']], logro: 'Cada rima suma sentido.' },
  6: { titulo: 'Tu poema en una oración', kit: 'Cuaderno 2 · 1', consigna: 'Escribí lo que el poema hace, en una sola oración simple. Después revisá si cada estrofa la sostiene y dónde aparece la imagen central.', campos: [['El poema en una oración'], ['Dónde aparece la imagen central']], logro: 'El poema se puede decir en una oración y cada estrofa la sostiene.' },
  7: { titulo: 'Tus raíces', kit: 'Cuaderno 1 · 2', consigna: 'Anotá tres cosas que este poema dice y que nadie podría decir por vos. Si no encontrás tres, ahí está el próximo avance.', campos: [['1'], ['2'], ['3']], logro: 'Podés señalar tres cosas del poema que solo vos podías decir.' },
  8: { titulo: 'Sugerir en lugar de nombrar', kit: 'Checklist · 8', consigna: 'Buscá la palabra más esperable de tu poema (el «sol» de siempre). Escribila de tres maneras que la sugieran sin nombrarla.', campos: [['La palabra esperable'], ['Tres maneras de sugerirla']], logro: 'No queda ninguna frase hecha ni imagen esperable sin desvío.' },
  9: { titulo: 'Sacar la explicación', kit: 'Revisiones · Ronda 4', consigna: 'Tachá en una copia impresa todo lo que el lector ya entiende por la imagen: adjetivos que repiten, conectores que explican, un final que resume. Leé lo que queda.', campos: [['Lo que taché', 'Lo que la imagen dice sola']], logro: 'No queda ninguna palabra que explique lo que la imagen ya dice.' },
  10: { titulo: 'Lectura final en voz alta', kit: 'Checklist · 10', consigna: 'Leé el poema en voz alta, despacio, y grabalo. Escuchalo al día siguiente y marcá dónde se traba.', campos: [['Dónde se traba', 'Qué cambio']], logro: 'Lo leíste entero en voz alta después del último cambio, sin trabas.' },
  11: { titulo: 'Abrir el verso', kit: null, consigna: 'Elegí el verso que guarda más de lo que dice. Escribí tres versos que lo desplieguen: qué se ve, qué se oye, qué pasa después. Quedate con lo que el poema necesita.', campos: [['El verso elegido'], ['Lo que despliega']], logro: 'El verso elegido muestra lo que antes solo insinuaba, sin explicarlo.' },
  12: { titulo: 'Decirlo en la mitad', kit: null, consigna: 'Tomá la estrofa más larga y escribila con la mitad de las palabras sin perder la imagen. Después probá decirla en un solo verso.', campos: [['La estrofa en la mitad'], ['En un solo verso']], logro: 'Cada palabra que queda carga sentido: no se puede sacar ninguna sin perder algo.' },
  13: { titulo: 'Sin pose', kit: null, consigna: 'Marcá los versos que suenan a «poético» más que a vos. Reescribí uno como se lo dirías a alguien de confianza, sin perder la imagen.', campos: [['Verso con pose', 'Verso dicho de verdad']], logro: 'Ningún verso suena a pose: cada uno lo podría decir tu propia voz.' },
  14: { titulo: 'El poema en tu tiempo', kit: null, consigna: 'Buscá palabras o imágenes que suenen a otra época (otrora, gentil, el ruiseñor de siempre). Para cada una, buscá su equivalente en tu mundo de hoy.', campos: [['De otra época', 'Su equivalente de hoy']], logro: 'El poema habla con palabras y cosas de tu tiempo, salvo donde elegiste otra época a propósito.' },
  15: { titulo: 'El verso más fuerte', kit: null, consigna: 'Señalá el verso más fuerte del poema y el más débil. Reescribí el débil con la energía del fuerte: un verbo, una imagen o un corte.', campos: [['El más fuerte', 'El más débil, reescrito']], logro: 'Ningún verso baja la intensidad del poema sin una razón.' },
};

/**
 * Toma de conciencia: preguntas sobre el propio proceso, no sobre el producto,
 * en los tres momentos de la escritura. Una fila por bloque.
 */
export const CONCIENCIA = {
  1: ['¿Qué cosa concreta viste, oíste o tocaste en lo que vas a escribir?', 'Cuando aparece una palabra abstracta, ¿te detenés a buscar la cosa que la contiene?', '¿Qué imagen te conmueve a vos al releer?'],
  2: ['¿Qué hay de inesperado en esta experiencia?', '¿Estás diciendo lo que ya se sabe?', '¿La tensión sostiene el poema entero?'],
  3: ['¿Qué se mueve en la escena que vas a escribir?', 'Cuando escribís «es», «está» o «hay», ¿lo notás?', '¿Cada verbo abre un pequeño acontecimiento?'],
  4: ['¿Cómo suena lo que querés decir?', '¿Leés en voz alta mientras cortás los versos?', '¿Las pausas caen donde respirás?'],
  5: ['¿Este poema necesita rima?', '¿Elegís la palabra por el sentido o por el sonido?', '¿Alguna rima desplazó a la palabra verdadera?'],
  6: ['¿Podés decir en una oración qué va a hacer el poema?', '¿Sabés dónde va a aparecer la imagen central?', '¿Cada estrofa sigue a la anterior?'],
  7: ['¿Qué es tuyo en esto, que nadie podría decir por vos?', '¿Seguís sintiendo lo que viviste mientras escribís?', '¿El final te deja sentir algo?'],
  8: ['¿Qué esperaría el lector que digas?', 'Cuando aparece una frase hecha, ¿la dejás pasar?', '¿Qué podés sugerir en lugar de nombrar?'],
  9: ['¿Confiás en que la imagen diga sola lo que sentís?', 'Cuando sentís el impulso de explicar, ¿lo notás?', 'Si el lector ya entendió, ¿qué sobra?'],
  10: ['¿Cómo querés que suene al final?', '¿Te escuchás mientras escribís?', '¿Lo leíste entero en voz alta después del último cambio?'],
  11: ['¿Qué imagen pide más espacio del que le diste?', '¿Te detenés donde el poema quiere seguir?', '¿Lo desplegado muestra o explica?'],
  12: ['¿Qué es lo esencial de lo que vas a decir?', '¿Notás cuándo una palabra solo acompaña?', '¿Podrías decirlo con menos?'],
  13: ['¿Qué es lo verdadero de esta experiencia, aunque no sea bello?', '¿Escribís lo que sentís o lo que suena bien?', '¿Hay algún verso que no te creerías?'],
  14: ['¿Qué del mundo de hoy entra en lo que vas a escribir?', '¿Elegís palabras porque suenan «poéticas» o porque son tuyas?', '¿El poema podría haberse escrito hoy?'],
  15: ['¿Dónde está la energía de lo que querés decir?', '¿Sentís cuándo un verso se afloja?', '¿El final tiene la fuerza del mejor verso?'],
};
/** La pregunta de la intención: abre y cierra el proceso (Protocolo, fase 2). */
export const INTENCION = ['¿Qué querés que le pase al lector?', null, '¿El poema hace lo que querías, o descubrió algo mejor? Las dos cosas valen.'];
export const MOMENTOS = ['Antes de escribir', 'Mientras escribís', 'Al revisar'];

/**
 * Categorías propias del mentor (docs/DISENO.md, «Devolución: categorías»): viajan con el poema
 * en doc.entrega.bloques = { 'p-…': { nombre, capacidad } }, así el PDF sale igual en cualquier
 * dispositivo. Estas funciones dan lo de cada categoría, sea del Kit o propia.
 */
export const esPropio = (b) => typeof b === 'string' && b.startsWith('p-');
export function bloqueInfo(b, E) {
  const x = BLOQUES[b] || E?.bloques?.[b];
  if (x) return { nombre: x.nombre || String(b), capacidad: x.capacidad || `trabajar ${String(x.nombre || b).toLowerCase()}` };
  return { nombre: String(b), capacidad: String(b) };
}
/** «3 · Verbos» para las del Kit; el nombre solo para las propias. */
export const rotuloBloque = (b, E) => (BLOQUES[b] ? `${b} · ${BLOQUES[b].nombre}` : bloqueInfo(b, E).nombre);
export function ejercicioDe(b, E) {
  if (EJERCICIOS[b]) return EJERCICIOS[b];
  const { nombre, capacidad } = bloqueInfo(b, E);
  return { titulo: nombre, kit: null, consigna: `Buscá en tu poema el lugar donde más puede crecer esto: ${capacidad}. Escribilo de dos maneras nuevas y elegí una.`, campos: [['Versión A', 'Versión B']], logro: `Se nota en el poema: ${capacidad}.` };
}
export function concienciaDe(b, E) {
  if (CONCIENCIA[b]) return CONCIENCIA[b];
  const n = bloqueInfo(b, E).nombre.toLowerCase();
  return [`¿Cómo entra ${n} en lo que vas a escribir?`, `Mientras escribís, ¿notás cuándo aparece ${n}?`, `¿El poema sostiene ${n} al releerlo?`];
}

/** Bloque que sugiere cada operador del Registro, si el mentor no elige otro. */
export const BLOQUE_DE_OPERADOR = {
  supresion: 9, adicion: 1, sustitucion: 1, permutacion: 6, negacion: 2,
  corte: 4, union: 4, traslado: 6, puntuacion: 4,
  expansion: 11, condensacion: 12, integracion: 2,
};

/**
 * Lo que se puso de relieve: las marcas del mentor sobre el poema, en tres direcciones.
 * Sellos y juicios del lápiz (js/legend.js STAMPS, js/heads.js juicio).
 */
export const DIRECCION = {
  acierto: 'conservar', hallazgo: 'conservar', funciona: 'conservar',
  explorar: 'explorar', duda: 'explorar', 'a-revisar': 'explorar',
  'no-funciona': 'reparar', aligerar: 'reparar', seguir: 'reparar',
};
export const SIGNO = { acierto: '✓', hallazgo: '✦', funciona: '✓', explorar: '⌕', duda: '?', 'a-revisar': '?', 'no-funciona': '✗', aligerar: '−', seguir: '@' };

/** Reparte las marcas en conservar / explorar / reparar; las de relevancia alta van primero. */
export function relieve(marcas = []) {
  const r = { conservar: [], explorar: [], reparar: [] };
  marcas.forEach((m, i) => { const d = DIRECCION[m.tipo]; if (d) r[d].push({ ...m, i }); });
  for (const d of Object.keys(r)) r[d].sort((a, b) => (b.alta ? 1 : 0) - (a.alta ? 1 : 0) || a.i - b.i);
  return r;
}

const bloqueDe = (x) => x.bloque || BLOQUE_DE_OPERADOR[x.operador] || null;

/**
 * El foco: la capacidad que más pide este poema. No hay un número fijo de prioridades;
 * hay un solo foco, y el resto queda anotado «para más adelante» en la ficha.
 *
 *   peso(b) = Σ_{ν ∈ β⁻¹(b)} (1 + [ν alta]) + Σ_{μ reparar, β(μ)=b} (1 + [μ alta]) + 2·[b ∈ patrones previos]
 *
 * Lo que vuelve de un poema a otro pesa más: es un patrón de la escritura, no del poema.
 * En un empate gana el bloque de la primera nota.
 */
export function pesos(notas = [], rel = { reparar: [] }, previos = []) {
  const m = new Map();
  const suma = (b, w, i) => { if (!b) return; const c = m.get(b) || { b, peso: 0, primera: i, notas: [] }; c.peso += w; m.set(b, c); return c; };
  notas.forEach((n, i) => { const c = suma(bloqueDe(n), 1 + (n.alta ? 1 : 0), i); if (c) c.notas.push(i + 1); });
  rel.reparar.forEach((x) => suma(x.bloque, 1 + (x.alta ? 1 : 0), notas.length + x.i));
  for (const b of previos) if (m.has(b)) m.get(b).peso += 2;
  return [...m.values()].sort((x, y) => y.peso - x.peso || x.primera - y.primera);
}

/**
 * El plan: una tarjeta por dirección, y solo si esa dirección tiene algo.
 *   reparar     → el ejercicio del bloque del foco;
 *   explorar    → la pregunta de exploración del mentor (revisión creativa, b);
 *   desarrollar → llevar lo que ya se hace bien a un poema nuevo (transferencia).
 * El número de ejercicios sale de lo que el poema necesita: de uno a tres.
 */
export function plan(E) {
  const rel = relieve(E.marcas);
  const ranking = pesos(E.notas, rel, E.previos);
  const foco = E.foco?.bloque || ranking[0]?.b || null;
  const fuerte = E.afianzado?.bloque || rel.conservar.find((x) => x.bloque)?.bloque || null;
  const abrir = rel.explorar[0] || null;
  const tarjetas = [];
  if (foco) tarjetas.push({ dir: 'reparar', b: foco, ...ejercicioDe(foco, E), notas: ranking.find((r) => r.b === foco)?.notas || [] });
  if (abrir) tarjetas.push({ dir: 'explorar', id: abrir.id, b: abrir.bloque, titulo: 'Explorá', consigna: abrir.pregunta || `Volvé a «${abrir.cita}» y escribí tres versiones distintas, sin corregir ninguna.`, cita: abrir.cita, v: abrir.v, campos: [['Versión 1'], ['Versión 2'], ['Versión 3']] });
  if (fuerte) tarjetas.push({ dir: 'desarrollar', b: fuerte, titulo: 'Llevalo a otro poema', consigna: `Escribí un poema breve, de tema nuevo, que use lo que ya hacés bien: ${bloqueInfo(fuerte, E).capacidad}.`, campos: [['Tu poema breve'], [''], ['']] });
  return {
    foco, fuerte, abrir, tarjetas, rel,
    objetivo: E.foco?.objetivo || (foco ? `Trabajar una capacidad: ${bloqueInfo(foco, E).capacidad}.` : ''),
    logro: E.foco?.logro || (foco ? ejercicioDe(foco, E).logro : ''),
    despues: ranking.filter((r) => r.b !== foco).map((r) => r.b),
  };
}

let EDITABLE = false;
let EN_CURSO = null; // los datos de la devolución que se está dibujando (para las categorías propias)
/**
 * Un texto que el mentor puede corregir en la vista previa (js/main.js, verDevolucion):
 * con `editable`, un tramo con data-campo (el camino en doc.entrega) y un rótulo cuando está vacío.
 */
const ed = (campo, valor, ph = '') => (EDITABLE && campo
  ? `<span class="ed" contenteditable="plaintext-only" data-campo="${esc(campo)}" data-v="${esc(valor || '')}" data-ph="${esc(ph)}">${esc(valor || '')}</span>`
  : esc(valor));

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** «Bajo [[la tierra]]» → el tramo entre [[ ]] subrayado con la clase dada. */
const marcas = (v, cls) => esc(v).replace(/\[\[(.+?)\]\]/g, `<span class="${cls}">$1</span>`);

/** Columna de un poema: estrofas separadas por un verso vacío, versos numerados. */
function columna(versos, cls) {
  const estrofas = [[]];
  for (const v of versos) { if (v === '') estrofas.push([]); else estrofas.at(-1).push(v); }
  let n = 0;
  return estrofas.filter((e) => e.length).map((e) => `<div class="estrofa">${e.map((v) => `<p class="v"><span class="n">${++n}</span>${marcas(v, cls)}</p>`).join('')}</div>`).join('');
}

const nota = (x) => {
  const k = x.clave && `notas.${x.clave}`;
  const util = EDITABLE && k ? ` Utilidad: ${ed(k + '.utilidad', x.utilidad, 'para qué le sirve al alumno')}` : x.utilidad ? ` Utilidad: ${esc(x.utilidad)}` : '';
  return `<li><em>${ed(k && k + '.recurso', x.recurso)}</em> (${esc(x.lugar)}): ${ed(k && k + '.texto', x.texto, 'qué cambió y por qué')}${util}</li>`;
};

/** Lectura devuelta: los tres movimientos del Protocolo (qué queda, qué imaginé, dónde me detuve). */
const lecturaTexto = (l) => (typeof l === 'string' ? l : [l?.queda, l?.imagine, l?.detuve].filter(Boolean).join(' '));
const LECTURA_PH = { queda: 'Qué te queda después de leerlo.', imagine: 'Qué imaginaste, qué sentiste.', detuve: 'Dónde te detuviste.' };
const lecturaHTML = (l) => (EDITABLE && typeof l !== 'string'
  ? ['queda', 'imagine', 'detuve'].map((k) => ed('lectura.' + k, l?.[k], LECTURA_PH[k])).join(' ')
  : esc(lecturaTexto(l)));

const renglon = '<div class="renglon"></div>';
function campo(c) {
  if (c.length === 2) return `<div class="dos"><div><div class="rot">${esc(c[0])}</div>${renglon}</div><div><div class="rot">${esc(c[1])}</div>${renglon}</div></div>`;
  return `${c[0] ? `<div class="rot">${esc(c[0])}</div>` : ''}${renglon}`;
}

export const DIR = { reparar: 'Reparar', explorar: 'Explorar', desarrollar: 'Desarrollar' };
function tarjeta(t, i) {
  const chip = t.b ? `<span class="chip">${esc(rotuloBloque(t.b, EN_CURSO))}</span>` : '';
  const porque = t.dir === 'reparar' ? `${t.notas.length ? `Por ${t.notas.length > 1 ? 'las notas' : 'la nota'} ${t.notas.join(', ')}` : ''}${t.kit ? `${t.notas.length ? ' · ' : ''}${esc(t.kit)} del Kit` : ''}` : t.dir === 'explorar' ? `«${esc(t.cita)}»${t.v ? ` (v. ${esc(t.v)})` : ''}` : 'Lo que este poema mostró que ya sabés hacer';
  return `<section class="ej"><div class="ejcab"><span class="num">${i}</span><span class="dir">${DIR[t.dir]}</span><h3>${esc(t.titulo)}</h3>${chip}</div>
<p class="consigna">${t.dir === 'explorar' && t.id ? ed(`marcas.${t.id}.pregunta`, t.consigna) : esc(t.consigna)}</p><p class="porque">${porque}</p>${t.campos.map(campo).join('')}</section>`;
}

const itemRelieve = (x) => `<li><span class="sg">${SIGNO[x.tipo]}</span> «${esc(x.cita)}»${x.v ? ` <span class="vv">(v. ${esc(x.v)})</span>` : ''}${EDITABLE && x.id ? `: ${ed(`marcas.${x.id}.nota`, x.nota, 'una línea')}` : x.nota ? `: ${esc(x.nota)}` : ''}</li>`;

export const AYUDA = { creativa: 'revisión creativa', editorial: 'revisión editorial', ambas: 'revisión creativa y editorial' };
/**
 * Tu intención: la nota del alumno (js/materiales.js), en sus dos partes. El poema se mide
 * contra lo que quiso hacer (Protocolo, fase 2), y la sesión responde a lo que pidió.
 */
function intencionHTML(i) {
  if (!i) return '';
  if (typeof i === 'string') i = { quiso: i };
  // RAE: el punto de cierre va fuera de las comillas, y no se duplica
  const sin = (x) => esc(String(x).trim().replace(/\.$/, ''));
  const poema = [i.quiso, i.efecto].filter(Boolean).map((x) => `<em>«${esc(x)}»</em>`).join('<br>');
  const pidio = [i.ayuda && `Pediste ${AYUDA[i.ayuda]}.`, i.dudas && `Tus dudas: «${sin(i.dudas)}».`, i.espera && `Esperabas: «${sin(i.espera)}».`].filter(Boolean).join(' ');
  if (!poema && !pidio) return '';
  return `<section class="bloque-i"><h2>Tu intención</h2>${poema ? `<p class="intencion">${poema}</p>` : ''}${pidio ? `<p class="intencion pidio">${pidio}</p>` : ''}</section>`;
}

/**
 * @param {object} E  datos de la entrega (docs/ENTREGA.md, «Datos»)
 * @param {object} [o]
 * @param {string} [o.fuentes]  carpeta de las fuentes, relativa al HTML
 */
/** La línea bajo el título: alumno, modalidad, avance y fecha (como pedía la vieja: alumno, versión, fecha). */
export const subtitulo = (E) => [E.alumno, E.modalidad || 'Mentoría individual', E.avance, E.fechaTexto].filter(Boolean).join(' · ');

export function entregaHTML(E, { fuentes = 'fonts/', editable = false } = {}) {
  EDITABLE = editable;
  EN_CURSO = E;
  try { return pagina(E, fuentes); } finally { EDITABLE = false; EN_CURSO = null; }
}

function pagina(E, fuentes) {
  const P = plan(E);
  const R = P.rel;
  const anio = new Date(E.fecha).getFullYear();
  const tray = E.trayectoria || [];
  const lectura = lecturaTexto(E.lectura);
  const col = (cls, titulo, xs) => (xs.length ? `<div class="caja ${cls}"><h3>${titulo}</h3><ul>${xs.map(itemRelieve).join('')}</ul></div>` : '');
  const pie = `<p class="pie">© ${anio} Laboratorio del Poeta</p>`;
  const apoyo = (cuerpo) => `<div class="apoyo"><header class="kcab"><span class="lp">LP</span><span>Revisar el poema · Devolución de «${esc(E.titulo)}»</span></header>${cuerpo}${pie}</div>`;
  const conciencia = [[INTENCION, null], ...[P.foco, P.abrir?.bloque].filter((b, i, a) => b && a.indexOf(b) === i).map((b) => [concienciaDe(b, E), b])];

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<title>Devolución de «${esc(E.titulo)}» · Laboratorio del Poeta</title>
<style>
@font-face{font-family:'LM Roman 17';src:url(${fuentes}lmroman17-regular.woff2) format('woff2'),url(${fuentes}lmroman17-regular.ttf) format('truetype')}
@font-face{font-family:'LM Roman 12';font-style:italic;src:url(${fuentes}lmroman12-italic.woff2) format('woff2'),url(${fuentes}lmroman12-italic.ttf) format('truetype')}
@font-face{font-family:'Outfit';font-weight:400;src:url(${fuentes}outfit-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:'Outfit';font-weight:500;src:url(${fuentes}outfit-latin-500-normal.woff2) format('woff2')}
@font-face{font-family:'Horquillas';unicode-range:U+1D192-1D193;src:url(${fuentes}horquillas-noto-music.ttf) format('truetype')}
/* Parte I: plantilla «Revisión comparada», 1rem = 12 pt */
:root{--texto:#000;--gris-num:#666;--subr-antes:#999;--subr-despues:#f5d60d;
  --k-fondo:#fbfaf7;--k-tinta:#1d1d1f;--k-gris:#6e6e73;--k-linea:#dfdbd3;--k-amarillo:#f6da4a}
@page{size:A4;margin:1.75cm 2.5cm 1.75cm}
@page apoyo{margin:1.4cm 1.8cm 1.75cm;background:var(--k-fondo)}
html{font-size:12pt}
body{margin:0;color:var(--texto);font-family:'LM Roman 17',Horquillas,Georgia,serif;font-size:1rem;line-height:1.25;font-kerning:normal;-webkit-print-color-adjust:exact;print-color-adjust:exact}
em{font-family:'LM Roman 12',Georgia,serif;font-style:italic}
.hoja{break-after:page}
h1{font-weight:400;font-size:17pt;line-height:1.2353;text-align:center;margin:0}
.sub{font-size:10pt;line-height:1.3;text-align:center;margin:10pt 0 0}
.columnas{display:grid;grid-template-columns:47% 47%;justify-content:space-between;margin-top:20pt;align-items:start}
h2{font-weight:400;font-size:14pt;line-height:1.2143;text-align:center;margin:0 0 12pt}
.estrofa{margin-bottom:7pt}.estrofa:last-child{margin-bottom:0}
.v{position:relative;margin:0;padding-left:2.4em;text-indent:-1em}
.n{position:absolute;left:0;top:.28em;text-indent:0;font-size:8pt;line-height:1;color:var(--gris-num)}
.ma,.md{text-decoration-line:underline;text-underline-offset:.3em;text-decoration-skip-ink:none;text-decoration-thickness:1.33px}
.ma{text-decoration-color:var(--subr-antes)}.md{text-decoration-color:var(--subr-despues)}
.notas{margin-top:22pt}
.notas-texto{font-size:11pt;line-height:1.2727}.notas-texto p{margin:0}
ol.recursos{list-style:none;counter-reset:n;margin:6pt 0 0;padding:0}
ol.recursos li{counter-increment:n;position:relative;padding-left:1.6em;margin-bottom:2pt;break-inside:avoid}
ol.recursos li::before{content:counter(n) ".";position:absolute;left:0}
.cierre{margin-top:6pt!important}
/* el pie, igual en todas las páginas: a 1 cm del borde, como en el PDF (js/entregapdf.js) */
.pie{text-align:center;font-family:'LM Roman 17',Georgia,serif;font-size:9pt;line-height:1;color:var(--gris-num);margin:0;position:absolute;left:0;right:0;bottom:1cm}
.hoja,.apoyo{position:relative}
@media print{.hoja,.apoyo{min-height:calc(29.7cm - 1.75cm - 1.75cm)}.pie{bottom:-.75cm}}
.bloque-i{margin-top:22pt}
.intencion{font-size:11pt;line-height:1.3;margin:0 auto;max-width:30em;text-align:center}.pidio{font-size:10pt;margin-top:6pt;color:#333}
.lectura{font-size:11pt;line-height:1.35;margin:0 0 4pt;text-align:justify;hyphens:auto}
.firma{text-align:right;font-size:10pt;margin:0}
.cajas{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12pt}
.caja{border-top:1.2pt solid #000;padding-top:4pt;font-size:10pt;line-height:1.3}
.caja h3{font-weight:400;font-size:11pt;margin:0 0 4pt;font-variant:small-caps;letter-spacing:.03em}
.caja ul{margin:0;padding:0;list-style:none}.caja li{margin-bottom:4pt;padding-left:1.1em;text-indent:-1.1em}
.sg{display:inline-block;width:1.1em;text-indent:0;color:#444}
.vv{color:var(--gris-num);font-size:9pt}
.cita{font-size:9pt;line-height:1.3;margin-top:22pt;padding-left:2em;text-indent:-2em}
.cita b{font-weight:400;font-variant:small-caps;letter-spacing:.02em}
/* Parte II: el Kit, Outfit y amarillo */
.apoyo{page:apoyo;break-after:page;font-family:Outfit,system-ui,sans-serif;color:var(--k-tinta);font-size:9.5pt;line-height:1.4}
.apoyo:last-child{break-after:auto}
.kcab{display:flex;align-items:center;gap:6pt;font-size:7.5pt;color:var(--k-gris);margin-bottom:14pt}
.kcab .lp{background:var(--k-amarillo);color:var(--k-tinta);font-weight:500;font-size:6.5pt;padding:2pt 3pt;border-radius:2pt}
.ceja{font-size:7pt;letter-spacing:.14em;color:var(--k-gris);text-transform:uppercase;margin:0 0 4pt}.ceja::before{content:'— '}
.apoyo h1{font-family:Outfit;font-weight:500;font-size:19pt;text-align:left;line-height:1.15;margin:0 0 6pt}
.apoyo h2{font-family:Outfit;font-weight:500;font-size:12pt;text-align:left;margin:14pt 0 6pt}
.apoyo .intro{margin:0 0 10pt;max-width:36em}
.apoyo h3{font-weight:500;font-size:10.5pt;margin:0}
.num{display:inline-flex;align-items:center;justify-content:center;width:14pt;height:14pt;border-radius:50%;background:var(--k-amarillo);font-weight:500;font-size:7.5pt;flex:none}
.chip{display:inline-block;border:.6pt solid var(--k-linea);border-radius:8pt;padding:0 5pt;font-size:7.5pt;color:var(--k-gris);white-space:nowrap;background:#fff}
.dir{font-size:7pt;letter-spacing:.12em;text-transform:uppercase;color:var(--k-gris)}
.capas{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8pt;margin-bottom:10pt}
.capas div{background:#fff;border:.6pt solid var(--k-linea);border-radius:5pt;padding:6pt 8pt}
.capas .rot{margin:0 0 2pt}
.capas .foco{border:1.2pt solid var(--k-amarillo)}
.objetivo{background:#fff;border-left:3pt solid var(--k-amarillo);padding:6pt 9pt;margin:0 0 10pt;font-size:10.5pt}
.objetivo .rot{margin:0}
.ej{background:#fff;border:.6pt solid var(--k-linea);border-radius:6pt;padding:7pt 10pt;margin-bottom:8pt;break-inside:avoid}
.ejcab{display:flex;align-items:center;gap:6pt;margin-bottom:3pt}.ejcab .chip{margin-left:auto}
.consigna{margin:0 0 2pt}.porque{margin:0 0 3pt;font-size:7.5pt;color:var(--k-gris)}
.rot{font-size:7.5pt;color:var(--k-gris);margin-top:4pt}
.renglon{border-bottom:.6pt solid var(--k-linea);height:17pt}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:12pt}
.fila{display:grid;grid-template-columns:1fr 1fr;gap:8pt}
.cuadro{background:#fff;border:.6pt solid var(--k-linea);border-radius:6pt;padding:7pt 10pt}
.momentos{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8pt}
.momentos>div{background:#fff;border:.6pt solid var(--k-linea);border-radius:6pt;padding:7pt 9pt}
.check{display:flex;gap:5pt;margin:4pt 0}.check::before{content:'';flex:none;width:8pt;height:8pt;border:.7pt solid var(--k-tinta);border-radius:1.5pt;margin-top:2.5pt}
.check .chip{margin-left:2pt;font-size:6.5pt}
table.dec{width:100%;border-collapse:collapse;font-size:8.5pt;background:#fff}
table.dec th{font-weight:500;text-align:left;border-bottom:1pt solid var(--k-tinta);padding:3pt 5pt}
table.dec td{border-bottom:.6pt solid var(--k-linea);padding:3pt 5pt;height:15pt;vertical-align:top}
table.dec td.op{white-space:nowrap;color:var(--k-gris)}
.ficha{display:grid;grid-template-columns:1fr 1fr;gap:2pt 14pt}
.ficha dt{font-size:7.5pt;color:var(--k-gris);margin-top:5pt}.ficha dd{margin:1pt 0 0;font-size:9.5pt}
.formal{font-family:'LM Roman 17';font-size:10.5pt}.formal em{font-family:'LM Roman 12'}
.tray{display:flex;align-items:center;gap:6pt;flex-wrap:wrap;font-size:8.5pt}
.tray .t{background:#fff;border:.6pt solid var(--k-linea);border-radius:5pt;padding:4pt 7pt;max-width:15em}
.tray .t b{font-family:'LM Roman 12';font-weight:400;font-style:italic;font-size:10.5pt}
.tray .f{color:var(--k-gris);font-size:7.5pt;text-align:center;max-width:9em}
.ed{outline:1px dashed #c9b75a;outline-offset:1px;border-radius:2px;background:rgba(246,218,74,.12);cursor:text}
.ed:focus{outline:1.5px solid #c9a400;background:rgba(246,218,74,.22)}
.ed:empty{display:inline-block;min-width:10em}.ed:empty::before{content:attr(data-ph);color:#9a9a9a;font-style:italic}
@media screen{body{background:#ccc}.hoja,.apoyo{background:#fff;width:21cm;min-height:29.7cm;box-sizing:border-box;margin:1cm auto;padding:1.75cm 2.5cm}.apoyo{background:var(--k-fondo);padding:1.4cm 1.8cm}}
</style></head><body>

<main class="hoja">
<header><h1>Devolución de «${esc(E.titulo)}»</h1><p class="sub">${esc(subtitulo(E))}</p></header>
${intencionHTML(E.intencion)}
${lectura || EDITABLE ? `<section class="bloque-i"><h2>Lectura devuelta</h2><p class="lectura">${lecturaHTML(E.lectura)}</p><p class="firma">${ed('mentor', E.mentor || '', 'Tu nombre')}</p></section>` : ''}
${R.conservar.length + R.explorar.length + R.reparar.length ? `<section class="bloque-i"><h2>Lo que se puso de relieve</h2><div class="cajas">${col('c', 'Conservar', R.conservar)}${col('e', 'Explorar', R.explorar)}${col('r', 'Reparar', R.reparar)}</div></section>` : ''}
${E.cita ? `<p class="cita"><b>Obra citada</b><br>${ed('cita', E.cita)}</p>` : ''}
${pie}
</main>

<main class="hoja">
<header><h1>Revisión de «${esc(E.titulo)}»</h1><p class="sub">${esc(E.modalidad || 'Mentoría individual')}</p></header>
<div class="columnas">
<section><h2>Antes</h2>${columna(E.antes, 'ma')}</section>
<section><h2>Después</h2>${columna(E.despues, 'md')}</section>
</div>
<section class="notas"><h2>Notas explicativas</h2><div class="notas-texto">
<p>${esc(E.notasIntro || 'Las modificaciones de la segunda versión responden a los recursos siguientes; los versos citados son los de la columna')} <em>Después</em>${E.notasIntro ? '' : '.'}</p>
<ol class="recursos">${E.notas.map(nota).join('')}</ol>
${E.cierre || EDITABLE ? `<p class="cierre">${ed('cierre', E.cierre, 'Cierre: la herramienta principal de esta revisión.')}</p>` : ''}
</div></section>
${pie}
</main>

${apoyo(`<p class="ceja">Para seguir</p><h1>Tu escritura en este poema</h1>
<p class="intro">Un poema muestra el texto y también a quien lo escribe. Esto es lo que este dejó ver de tu escritura, y por dónde seguir.</p>
<div class="capas">
${P.fuerte ? `<div><p class="rot">Ya sabés</p>${esc(bloqueInfo(P.fuerte, E).capacidad)}</div>` : ''}
${P.foco ? `<div class="foco"><p class="rot">Tu foco</p>${esc(bloqueInfo(P.foco, E).capacidad)}</div>` : ''}
${P.abrir ? `<div><p class="rot">Por abrir</p>${esc(P.abrir.bloque && P.abrir.bloque !== P.fuerte ? bloqueInfo(P.abrir.bloque, E).capacidad : `«${P.abrir.cita}»`)}</div>` : ''}
</div>
<div class="objetivo"><p class="rot">Objetivo del próximo avance</p>${ed('foco.objetivo', P.objetivo, 'Qué va a poder hacer en el próximo avance.')}</div>
${P.tarjetas.map((t, i) => tarjeta(t, i + 1)).join('')}
<div class="fila"><div class="cuadro"><h3>Cómo vas a saber que lo lograste</h3><p class="consigna">${ed('foco.logro', P.logro, 'Un criterio que pueda verificar.')}</p></div>
${E.lecturaModelo || EDITABLE ? `<div class="cuadro"><h3>Lectura modelo</h3><p class="consigna">${ed('lecturaModelo.obra', E.lecturaModelo?.obra, 'Autor, «Obra» (año).')}</p><p class="porque">${ed('lecturaModelo.pregunta', E.lecturaModelo?.pregunta || '', 'Qué mirar al leerla.')}</p></div>` : ''}</div>`)}

${apoyo(`<p class="ceja">Toma de conciencia</p><h1>Tu próximo proceso</h1>
<p class="intro">No es una lista para el poema, sino para vos mientras escribís. Marcá lo que notaste; lo que no marques, miralo la próxima vez.</p>
<div class="momentos">${MOMENTOS.map((m, k) => `<div><h3>${m}</h3>${conciencia.filter(([qs]) => qs[k]).map(([qs, b]) => `<div class="check"><span>${esc(qs[k])}${b ? ` <span class="chip">${b}</span>` : ''}</span></div>`).join('')}</div>`).join('')}</div>
<h2>Qué hiciste con cada sugerencia</h2>
<p class="intro">Traela con tu próximo avance. Adoptar, adaptar o rechazar valen lo mismo si sabés por qué.</p>
<table class="dec"><thead><tr><th style="width:44%">Sugerencia</th><th style="width:22%">Decisión</th><th>Razón</th></tr></thead><tbody>
${E.notas.map((x, i) => `<tr><td>${i + 1}. ${esc(x.recurso)}</td><td class="op">adoptada · adaptada · rechazada</td><td></td></tr>`).join('')}
<tr><td colspan="3"><span class="rot">Lo que aprendí, en una oración</span></td></tr>
</tbody></table>
<h2>Tu proceso hasta acá</h2>
${tray.length > 1 ? `<div class="tray">${tray.map((t, i) => `${i ? `<span class="f">→<br>${esc(t.ops || '')}</span>` : ''}<span class="t"><b>T</b><sub>${i}</sub> ${esc(t.nombre)}<br>${esc(t.resumen || '')}</span>`).join('')}</div>` : ''}
<dl class="ficha">
${E.patron || EDITABLE ? `<div><dt>Patrón que vuelve</dt><dd>${ed('patron.texto', E.patron?.texto, 'Lo que vuelve de poema en poema.')}${EDITABLE ? `<br><span class="formal">${ed('patron.formal', E.patron?.formal, 'en notación: τ_{n+1} = …')}</span>` : E.patron.formal ? `<br><span class="formal">${formal(E.patron.formal)}</span>` : ''}</dd></div>` : ''}
${E.recurso || EDITABLE ? `<div><dt>Recurso incorporado</dt><dd>${ed('recurso', E.recurso, 'El recurso nuevo que ya usa.')}</dd></div>` : ''}
${P.fuerte ? `<div><dt>Lo que no hay que perder</dt><dd>${esc(bloqueInfo(P.fuerte, E).capacidad)}${R.conservar[0] ? `, como en «${esc(R.conservar[0].cita)}»` : ''}.</dd></div>` : ''}
${P.despues.length ? `<div><dt>Para más adelante</dt><dd>${P.despues.map((b) => esc(rotuloBloque(b, E))).join('; ')}</dd></div>` : ''}
</dl>
`)}
</body></html>`;
}

/** Notación formal mínima: «τ_{n+1}» o «Adj_emo» → base en cursiva con subíndice. */
export const formal = (s) => esc(s).replace(/([A-Za-zÁ-úτ]+)_(?:\{([^}]+)\}|([A-Za-zÁ-ú0-9]+))/g, (m, b, x, y) => `<em>${b}</em><sub>${x || y}</sub>`);
