// PDF de entrega: la devolución completa de un poema (docs/ENTREGA.md).
// Dos partes con dos voces, como el resto de la aplicación:
//   I.  Revisión, en Latin Modern, con la plantilla «Revisión comparada» exacta
//       (Antes / Después y Notas explicativas), la lectura devuelta, la trayectoria
//       y el cuadro de decisiones;
//   II. Para seguir, en Outfit y amarillo, como el Kit de inicio poético: cómo leer
//       las marcas, el plan de reescritura con sus ejercicios, la checklist de los
//       bloques que tocó la revisión, la nota de decisiones y la ficha de progreso.
// Módulo puro: recibe los datos de la entrega y devuelve el HTML que se imprime.

/** Checklist del Kit (págs. 27–28): diez bloques. */
export const BLOQUES = {
  1: { nombre: 'Imagen', preguntas: ['¿Cambiaste las palabras abstractas por palabras concretas?', '¿El lector puede ver, oír o tocar lo que nombrás?', '¿La imagen te conmueve a vos?'] },
  2: { nombre: 'Paradoja y coherencia profunda', preguntas: ['¿Hay algo inesperado, «contrario a la opinión»?', '¿La paradoja sostiene todo el poema y no solo un verso aislado?', 'Aunque parezca imposible, ¿se entiende el sentido profundo?'] },
  3: { nombre: 'Verbos', preguntas: ['¿Dónde usaste «es»? ¿Podés cambiarlo por un verbo con movimiento?', '¿El verbo abre un pequeño acontecimiento, un trayecto?', '¿Hay un desvío deliberado que vuelve interesante la imagen?'] },
  4: { nombre: 'Ritmo y sonido', preguntas: ['¿Lo leíste en voz alta?', '¿Las pausas caen donde respirás?', '¿Cada corte de verso destaca la palabra que querés destacar?', '¿Hay palabras que traban al leer?'] },
  5: { nombre: 'Rima', preguntas: ['Si rimás, ¿la rima suma sentido o solo suena?', '¿Elegiste alguna palabra solo porque rimaba?'] },
  6: { nombre: 'Claridad', preguntas: ['¿Cada oración se puede seguir hasta el final?', '¿Hay continuidad entre versos y entre estrofas?', '¿La imagen central aparece en el lugar justo?'] },
  7: { nombre: 'Impacto y autenticidad', preguntas: ['¿El poema está vivo o es una rama seca?', '¿Dice algo que es auténticamente tuyo?', 'Cuando lo terminás de leer, ¿sentís algo de lo que viviste?'] },
  8: { nombre: 'Evitar lo obvio', preguntas: ['¿Nombraste lo que el lector ya espera?', '¿Hay frases hechas?', '¿Podés sugerirlo en lugar de nombrarlo?'] },
  9: { nombre: 'Cortes: qué sacar', preguntas: ['Adjetivos que repiten lo que la imagen ya dice.', 'Explicaciones: lo que el lector puede descubrir solo.', 'Un final que explica la imagen. Dejala hablar sola.'] },
  10: { nombre: 'Lectura final en voz alta', preguntas: ['Leelo en voz alta, despacio, una última vez.', 'Marcá lo que todavía no te convence.', 'Si cambiaste algo, volvé a leerlo entero.'] },
};

/**
 * Un ejercicio por bloque, tomado del Cuaderno de trabajo del Kit y aplicado al poema propio.
 * `campos`: los renglones que se dejan para escribir.
 */
export const EJERCICIOS = {
  1: { titulo: 'De lo abstracto a lo concreto', kit: 'Cuaderno 2 · 2', consigna: 'Subrayá en tu poema las palabras abstractas. Para cada una, buscá cosas concretas que contengan esa cualidad y elegí la que te conmueva.', campos: [['Palabra abstracta', 'Cosas concretas que la contienen'], 3] },
  2: { titulo: 'Una paradoja de todos los días', kit: 'Cuaderno 1 · 3', consigna: 'Tomá la imagen central de tu poema y decila dos veces: primero simple, después como algo imposible que dice algo verdadero.', campos: [['Dicho simple'], ['Dicho como paradoja']] },
  3: { titulo: 'Cambiá el «es»', kit: 'Cuaderno 2 · 5', consigna: 'Buscá en tu poema los verbos que solo enlazan (es, está, hay, tiene). Para cada uno, probá un verbo con movimiento y fijate qué desvío aparece.', campos: [['Tu verso con «es»'], ['Verbos con movimiento posibles'], ['Tu verso con movimiento']] },
  4: { titulo: 'Dos cortes para una oración', kit: 'Cuaderno 3 · 1', consigna: 'Escribí en una sola línea, sin cortes, la estrofa que más te importa. Leela en voz alta, marcá con / las pausas y probá dos maneras de cortarla en versos.', campos: [['Corte A', 'Corte B'], ['¿Qué palabra se destaca en cada versión?']] },
  5: { titulo: 'La palabra verdadera', kit: 'Checklist · 5', consigna: 'Marcá las palabras que elegiste por la rima. Para cada una, escribí la que habrías elegido si no rimaras, y decidí cuál queda.', campos: [['Palabra por la rima', 'Palabra verdadera'], 3] },
  6: { titulo: 'Tu poema en una oración', kit: 'Cuaderno 2 · 1', consigna: 'Escribí lo que el poema hace, en una sola oración simple. Después revisá si cada estrofa la sostiene, y en qué lugar aparece la imagen central.', campos: [['El poema en una oración'], ['Dónde aparece la imagen central']] },
  7: { titulo: 'Tus raíces', kit: 'Cuaderno 1 · 2', consigna: 'Anotá tres cosas que este poema dice y que nadie podría decir por vos. Si no encontrás tres, ahí está el próximo avance.', campos: [['1'], ['2'], ['3']] },
  8: { titulo: 'Sugerir en lugar de nombrar', kit: 'Checklist · 8', consigna: 'Buscá la palabra más esperable de tu poema (el «sol» de siempre). Escribila de tres maneras que la sugieran sin nombrarla.', campos: [['La palabra esperable'], ['1'], ['2'], ['3']] },
  9: { titulo: 'Sacar la explicación', kit: 'Revisiones · Ronda 4', consigna: 'Tachá en una copia impresa todo lo que el lector ya entiende por la imagen: adjetivos que repiten, conectores que explican, un final que resume. Leé lo que queda.', campos: [['Lo que taché'], ['Lo que la imagen dice sola']] },
  10: { titulo: 'Lectura final en voz alta', kit: 'Checklist · 10', consigna: 'Leé el poema en voz alta, despacio, y grabalo. Escuchalo al día siguiente y marcá dónde se traba.', campos: [['Dónde se traba'], ['Qué cambio']] },
};

/** Bloque que sugiere cada operador del Registro, si el mentor no elige otro. */
export const BLOQUE_DE_OPERADOR = {
  supresion: 9, adicion: 1, sustitucion: 1, permutacion: 6, negacion: 2,
  corte: 4, union: 4, traslado: 6, puntuacion: 4,
};

/**
 * Prioridades de la entrega: los bloques que más notas tocaron, como mucho tres
 * (Protocolo, pauta «no más de tres prioridades»). En un empate gana el bloque
 * de la nota que aparece primero.
 */
export function prioridades(notas, max = 3) {
  const cuenta = new Map();
  notas.forEach((n, i) => {
    const b = n.bloque || BLOQUE_DE_OPERADOR[n.operador];
    if (!b) return;
    const c = cuenta.get(b) || { b, n: 0, primera: i, notas: [] };
    c.n++; c.notas.push(i + 1); cuenta.set(b, c);
  });
  return [...cuenta.values()].sort((x, y) => y.n - x.n || x.primera - y.primera).slice(0, max);
}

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

const nota = (x) => `<li><em>${esc(x.recurso)}</em> (${esc(x.lugar)}): ${esc(x.texto)}${x.utilidad ? ` <span class="util">Utilidad:</span> ${esc(x.utilidad)}` : ''}</li>`;

const lineas = (n) => '<div class="renglon"></div>'.repeat(n);

function campo(c) {
  if (typeof c === 'number') return '';
  if (c.length === 2) return `<div class="dos"><div><div class="rot">${esc(c[0])}</div>${lineas(1)}</div><div><div class="rot">${esc(c[1])}</div>${lineas(1)}</div></div>`;
  return `<div class="rot">${esc(c[0])}</div>${lineas(1)}`;
}

function ejercicio(b, i, notasDe) {
  const e = EJERCICIOS[b];
  const filas = e.campos.map((c, k) => (typeof c === 'number' ? campo(e.campos[k - 1]).repeat(c - 1) : campo(c))).join('');
  return `<section class="ej"><div class="ejcab"><span class="num">${i}</span><h3>${esc(e.titulo)}</h3><span class="chip">${b} · ${esc(BLOQUES[b].nombre)}</span></div>
<p class="consigna">${esc(e.consigna)}</p><p class="porque">Por las notas ${notasDe.join(', ')} · ${esc(e.kit)} del Kit</p>${filas}</section>`;
}

/**
 * @param {object} E  datos de la entrega (ver docs/ENTREGA.md, «Datos»)
 * @param {object} [o]
 * @param {string} [o.fuentes]  carpeta de las fuentes, relativa al HTML
 */
export function entregaHTML(E, { fuentes = 'fonts/' } = {}) {
  const pri = prioridades(E.notas);
  const plan = E.plan || {};
  const ejercicios = (plan.ejercicios || pri.map((p) => p.b)).slice(0, 3);
  const notasDe = (b) => pri.find((p) => p.b === b)?.notas || [];
  const dec = E.decisiones || {};
  const caja = (cls, titulo, xs) => (xs && xs.length ? `<div class="caja ${cls}"><h3>${titulo}</h3><ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '');
  const tray = E.trayectoria || [];
  const apoyo = (sec, cuerpo) => `<div class="apoyo"><header class="kcab"><span class="lp">LP</span><span>Revisar el poema · Devolución</span><span class="sec">${esc(sec)}</span></header>${cuerpo}</div>`;

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<title>Revisión de «${esc(E.titulo)}» · Laboratorio del Poeta</title>
<style>
@font-face{font-family:'LM Roman 17';src:url(${fuentes}lmroman17-regular.ttf) format('truetype')}
@font-face{font-family:'LM Roman 12';font-style:italic;src:url(${fuentes}lmroman12-italic.ttf) format('truetype')}
@font-face{font-family:'Outfit';font-weight:400;src:url(${fuentes}outfit-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:'Outfit';font-weight:500;src:url(${fuentes}outfit-latin-500-normal.woff2) format('woff2')}
/* Parte I: plantilla «Revisión comparada», 1rem = 12 pt */
:root{--texto:#000;--gris-num:#666;--subr-antes:#999;--subr-despues:#f5d60d;
  --k-fondo:#fbfaf7;--k-tinta:#1d1d1f;--k-gris:#6e6e73;--k-linea:#dfdbd3;--k-amarillo:#f6da4a}
@page{size:A4;margin:1.75cm 2.5cm 1.6cm}
@page apoyo{margin:1.4cm 1.8cm 1.4cm;background:var(--k-fondo)}
html{font-size:12pt}
body{margin:0;color:var(--texto);font-family:'LM Roman 17',Georgia,serif;font-size:1rem;line-height:1.25;font-kerning:normal;-webkit-print-color-adjust:exact;print-color-adjust:exact}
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
.util{font-variant:small-caps}
.cierre{margin-top:6pt!important}
.pie{text-align:center;font-size:9pt;line-height:1.2222;color:var(--gris-num);margin:30pt 0 0}
.cita{font-size:9pt;line-height:1.3;margin-top:14pt;padding-left:2em;text-indent:-2em}
.cita b{font-weight:400;font-variant:small-caps;letter-spacing:.02em}
.lectura{font-size:11pt;line-height:1.35;margin:0 0 6pt;text-align:justify;hyphens:auto}
.firma{text-align:right;font-size:10pt;margin:0}
.tray{display:flex;align-items:stretch;gap:0;margin:4pt 0 0;font-size:10pt}
.tray .t{flex:1;border:.6pt solid #000;padding:6pt 7pt;line-height:1.25}
.tray .t b{font-weight:400;font-size:12pt}
.tray .t .f{color:var(--gris-num);font-size:8pt}
.tray .flecha{align-self:center;padding:0 6pt;text-align:center;font-size:8.5pt;line-height:1.2;max-width:8.5em}
.tray .flecha .eps{font-size:12pt}
.ops{font-size:10pt;margin:6pt 0 0;color:#222}
.cajas{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9pt;margin-top:4pt}
.caja{border-top:1.2pt solid #000;padding-top:4pt;font-size:10pt;line-height:1.25}
.caja h3{font-weight:400;font-size:11pt;margin:0 0 3pt;font-variant:small-caps;letter-spacing:.03em}
.caja ul{margin:0;padding-left:1em}.caja li{margin-bottom:2pt}
/* Parte II: el Kit, Outfit y amarillo */
.apoyo{page:apoyo;break-after:page;font-family:Outfit,system-ui,sans-serif;color:var(--k-tinta);font-size:9.5pt;line-height:1.4}
.apoyo:last-child{break-after:auto}
.kcab{display:flex;align-items:center;gap:6pt;font-size:7.5pt;color:var(--k-gris);margin-bottom:16pt}
.kcab .lp{background:var(--k-amarillo);color:var(--k-tinta);font-weight:500;font-size:6.5pt;padding:2pt 3pt;border-radius:2pt}
.kcab .sec{margin-left:auto}.kcab .sec::before{content:'';display:inline-block;width:5pt;height:5pt;border-radius:50%;background:var(--k-amarillo);margin-right:4pt}
.ceja{font-size:7pt;letter-spacing:.14em;color:var(--k-gris);text-transform:uppercase;margin:0 0 4pt}.ceja::before{content:'— '}
.apoyo h1{font-family:Outfit;font-weight:500;font-size:20pt;text-align:left;line-height:1.15;margin:0 0 6pt}
.apoyo .intro{margin:0 0 12pt;max-width:34em}
.apoyo h3{font-weight:500;font-size:10.5pt;margin:0}
.num{display:inline-flex;align-items:center;justify-content:center;width:14pt;height:14pt;border-radius:50%;background:var(--k-amarillo);font-weight:500;font-size:7.5pt;flex:none}
.chip{display:inline-block;border:.6pt solid var(--k-linea);border-radius:8pt;padding:0 5pt;font-size:7.5pt;color:var(--k-gris);white-space:nowrap}
.leyenda{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8pt;margin-bottom:14pt}
.leyenda div{background:#fff;border:.6pt solid var(--k-linea);border-radius:5pt;padding:6pt 8pt;font-size:8.5pt}
.leyenda .m{font-family:'LM Roman 17';font-size:11pt;display:block;margin-bottom:2pt}
.objetivo{background:#fff;border-left:3pt solid var(--k-amarillo);padding:6pt 9pt;margin:0 0 12pt;font-size:10.5pt}
.objetivo .rot{margin:0}
.ej{background:#fff;border:.6pt solid var(--k-linea);border-radius:6pt;padding:7pt 10pt;margin-bottom:8pt;break-inside:avoid}
.ejcab{display:flex;align-items:center;gap:6pt;margin-bottom:3pt}.ejcab .chip{margin-left:auto}
.consigna{margin:0 0 2pt}.porque{margin:0 0 4pt;font-size:7.5pt;color:var(--k-gris)}
.rot{font-size:7.5pt;color:var(--k-gris);margin-top:4pt}
.renglon{border-bottom:.6pt solid var(--k-linea);height:17pt}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:12pt}
.fila{display:grid;grid-template-columns:1fr 1fr;gap:9pt}.fila .cuadro{margin-bottom:0}
.cuadro{background:#fff;border:.6pt solid var(--k-linea);border-radius:6pt;padding:8pt 10pt;margin-bottom:9pt}
.bloque{margin-bottom:10pt;break-inside:avoid}.bloque .ejcab{margin-bottom:2pt}
.check{display:flex;gap:6pt;margin:2pt 0 2pt 20pt}.check::before{content:'';flex:none;width:8pt;height:8pt;border:.7pt solid var(--k-tinta);border-radius:1.5pt;margin-top:2.5pt}
table.dec{width:100%;border-collapse:collapse;font-size:8.5pt;background:#fff}
table.dec th{font-weight:500;text-align:left;border-bottom:1pt solid var(--k-tinta);padding:3pt 5pt}
table.dec td{border-bottom:.6pt solid var(--k-linea);padding:3pt 5pt;height:16pt;vertical-align:top}
table.dec td.op{white-space:nowrap;color:var(--k-gris)}
.ficha dt{font-size:7.5pt;color:var(--k-gris);margin-top:6pt}.ficha dd{margin:1pt 0 0;font-size:9.5pt}
.ficha .formal{font-family:'LM Roman 17';font-size:10.5pt}
.kpie{font-size:7pt;color:var(--k-gris);display:flex;justify-content:space-between;margin-top:14pt;border-top:.6pt solid var(--k-linea);padding-top:4pt}
@media screen{body{background:#ccc}.hoja,.apoyo{background:#fff;width:21cm;min-height:29.7cm;box-sizing:border-box;margin:1cm auto;padding:1.75cm 2.5cm}.apoyo{background:var(--k-fondo);padding:1.4cm 1.8cm}}
</style></head><body>

<main class="hoja">
<header><h1>Revisión de «${esc(E.titulo)}»</h1><p class="sub">${esc(E.modalidad || 'Mentoría individual')}</p></header>
<div class="columnas">
<section><h2>Antes</h2>${columna(E.antes, 'ma')}</section>
<section><h2>Después</h2>${columna(E.despues, 'md')}</section>
</div>
<section class="notas"><h2>Notas explicativas</h2><div class="notas-texto">
<p>${esc(E.notasIntro || 'Las modificaciones de la segunda versión responden a los recursos siguientes; los versos citados son los de la columna')} <em>Después</em>${E.notasIntro ? '' : '.'}</p>
<ol class="recursos">${E.notas.map(nota).join('')}</ol>
${E.cierre ? `<p class="cierre">${esc(E.cierre)}</p>` : ''}
</div></section>
<p class="pie">© ${new Date(E.fecha).getFullYear()} Laboratorio del Poeta</p>
</main>

${E.lectura || tray.length || dec.conservar ? `<main class="hoja">
${E.lectura ? `<h2>Lectura devuelta</h2><p class="lectura">${esc(E.lectura)}</p><p class="firma">${esc(E.mentor || '')}</p>` : ''}
${tray.length > 1 ? `<h2 style="margin-top:22pt">Trayectoria del poema</h2>
<div class="tray">${tray.map((t, i) => `${i ? `<div class="flecha"><span class="eps">→</span><br><em>ε</em><sub>${i}</sub>: ${esc(t.ops || '')}</div>` : ''}<div class="t"><b><em>T</em><sub>${i}</sub></b> <span class="f">${esc(t.nombre)}</span><br>${esc(t.resumen || '')}</div>`).join('')}</div>
${E.trayectoriaNota ? `<p class="ops">${esc(E.trayectoriaNota)}</p>` : ''}` : ''}
${dec.conservar || dec.modificar || dec.revisar ? `<h2 style="margin-top:22pt">Qué se decide</h2><div class="cajas">${caja('c', 'Conservar', dec.conservar)}${caja('m', 'Modificar', dec.modificar)}${caja('r', 'Revisar antes de decidir', dec.revisar)}</div>` : ''}
${E.cita ? `<p class="cita"><b>Obra citada</b><br>${esc(E.cita)}</p>` : ''}
<p class="pie">© ${new Date(E.fecha).getFullYear()} Laboratorio del Poeta</p>
</main>` : ''}

${apoyo('Para seguir', `<p class="ceja">Para seguir</p><h1>Tu plan de reescritura</h1>
<p class="intro">La revisión no termina en el después: es el punto de partida del próximo avance. Estos ejercicios salen de las notas de tu poema; cada uno remite a un bloque de la checklist del Kit.</p>
<div class="objetivo"><p class="rot">Objetivo del próximo avance</p>${esc(plan.objetivo || '')}</div>
${ejercicios.map((b, i) => ejercicio(b, i + 1, notasDe(b))).join('')}
<div class="fila"><div class="cuadro"><h3>Lectura modelo</h3><p class="consigna">${esc(plan.lectura?.obra || '')}</p><p class="porque">${esc(plan.lectura?.pregunta || '')}</p></div>
<div class="cuadro"><h3>Cómo vas a saber que lo lograste</h3><p class="consigna">${esc(plan.criterio || '')}</p><p class="porque">Próximo avance: ${esc(plan.fecha || '')}</p></div></div>`)}

${apoyo('Checklist y decisiones', `<p class="ceja">Checklist</p><h1>Los bloques de esta revisión</h1>
<p class="intro">Recorré con tu poema los bloques que tocó la revisión. Lo que no marques es tu próximo paso.</p>
<div class="leyenda">
<div><span class="m"><span class="ma">palabra</span></span>Subrayado gris: lo que cambió en el <b>antes</b>.</div>
<div><span class="m"><span class="md">palabra</span></span>Subrayado amarillo: lo que llegó en el <b>después</b>.</div>
<div><span class="m"><span class="chip">4 · Ritmo y sonido</span></span>Bloque de la checklist que trabaja ese cambio.</div>
</div>
${pri.map((p) => `<div class="bloque"><div class="ejcab"><span class="num">${p.b}</span><h3>${esc(BLOQUES[p.b].nombre)}</h3><span class="chip">notas ${p.notas.join(', ')}</span></div>${BLOQUES[p.b].preguntas.map((q) => `<div class="check">${esc(q)}</div>`).join('')}</div>`).join('')}
<p class="ceja" style="margin-top:16pt">Nota de decisiones</p><h1>Qué hiciste con cada sugerencia</h1>
<p class="intro">Con tu próximo avance, completá esta tabla. Adoptar, adaptar o rechazar son decisiones igual de válidas si sabés por qué.</p>
<table class="dec"><thead><tr><th style="width:42%">Sugerencia</th><th style="width:22%">Decisión</th><th>Razón</th></tr></thead><tbody>
${E.notas.map((x, i) => `<tr><td>${i + 1}. ${esc(x.recurso)}</td><td class="op">adoptada · adaptada · rechazada</td><td></td></tr>`).join('')}
</tbody></table>`)}

${E.ficha ? apoyo('Ficha de progreso', `<p class="ceja">Ficha de progreso</p><h1>Dónde está tu escritura hoy</h1>
<div class="cuadro ficha"><dl>
<dt>Fecha y texto</dt><dd>${esc(fechaCorta(E.fecha))} · «${esc(E.titulo)}» · ${esc(E.avance || '')}</dd>
<dt>Prioridades de esta entrega</dt><dd>${pri.map((p) => `${p.b} · ${esc(BLOQUES[p.b].nombre)}`).join(' — ')}</dd>
<dt>Patrón recurrente</dt><dd>${esc(E.ficha.patron || '')}${E.ficha.formal ? `<br><span class="formal">${formal(E.ficha.formal)}</span>` : ''}</dd>
<dt>Recurso incorporado</dt><dd>${esc(E.ficha.recurso || '')}</dd>
<dt>Próximo objetivo</dt><dd>${esc(E.ficha.proximo || plan.objetivo || '')}</dd>
</dl></div>
<div class="kpie"><span>laboratoriodelpoeta.com</span><span>© ${new Date(E.fecha).getFullYear()} Laboratorio del Poeta</span></div>`) : ''}
</body></html>`;
}

/** Notación formal mínima: «Adj_emo» → Adj con subíndice emo, en cursiva. */
const formal = (s) => esc(s).replace(/([A-Za-zÁ-úτ]+)_(?:\{([^}]+)\}|([A-Za-zÁ-ú0-9]+))/g, (m, b, x, y) => `<em>${b}</em><sub>${x || y}</sub>`);

const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
