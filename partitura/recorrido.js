// El recorrido: la primera vez, una luz va mostrando para qué es cada cosa y lo demás queda en una sombra suave.
// Un toque en cualquier lugar, Enter o la flecha pasan al siguiente. Las cuentas de dónde va cada cosa son puras; la pantalla está en `recorrer`.
import { $t } from './idioma.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** s: qué se ilumina (un selector; con todos, lo que abarcan juntos); t: cómo se llama; x: para qué es. Un paso cuyo lugar no está a la vista no se muestra. */
export const PASOS = {
  guiada: [
    { s: '#guiada[data-pant=pregunta] header h2, #guiada[data-pant=pregunta] header .bajo', todos: true, t: $t('Una pregunta por vez'), x: $t('Se responde marcando en el poema. No hay respuestas equivocadas.') },
    { s: '#guiada .menug', t: $t('Las preguntas'), x: $t('Son doce, en cuatro grupos. Elegí la que quieras: las que ya respondiste muestran su dibujo.') },
    { s: '#guiada .vers', t: $t('El poema en la hoja'), x: $t('Tocá una palabra, o deslizá de costado para marcar varias. Con otro toque se borra.') },
    { s: '#guiada .curva', t: $t('El dibujo'), x: $t('Lo que marques aparece acá, a la altura de su verso. Así se ve la forma del poema.') },
    { s: '#guiada footer [data-g=sigue]', t: $t('Para seguir'), x: $t('Te lleva a la próxima pregunta. Respondé solo las que te interesen.') },
    { s: '#guiada footer [data-g=mio]', t: $t('Tu propio poema'), x: $t('Este es de muestra. Cuando quieras, escribí o pegá uno tuyo.') },
    { s: '#guiada .ayu, #guiada .desh', todos: true, t: $t('Ayuda y deshacer'), x: $t('El signo de pregunta repite este recorrido. La flecha quita lo último que marcaste.') },
    { s: '#guiada .vistas', t: $t('Dos vistas del mismo poema'), x: $t('Guiada va de a una pregunta. Completa muestra todo junto. Podés ir y volver: lo que marcaste está en las dos.') },
  ],
  // p: principal; b: en el teléfono está dentro de «Más», que se abre para mostrarlo
  completa: [
    { p: true, s: '#pistas .verso', t: $t('El poema, acostado'), x: $t('Corre de izquierda a derecha, como una canción. Tocá una palabra y vas a ver ese mismo lugar en todos los renglones de abajo.') },
    { s: '#medida', t: $t('Cuánto abarca un toque'), x: $t('Una palabra, una frase, un verso o una estrofa. Lo que elijas acá es lo que queda marcado al tocar.') },
    { s: '#pistas .numv', t: $t('El número del verso'), x: $t('Tocalo para trabajar con el verso entero: dejarle una nota, moverlo o escribirle otra variante.') },
    { p: true, s: '#pistas .pista[data-pista]', t: $t('Un carril'), x: $t('Cada renglón mira una sola cosa: el sonido, la tensión, la función de cada verso. Tocá su nombre y te explica qué es y cómo se marca.') },
    { s: '#pistas .mano', t: $t('Los tres puntos'), x: $t('Las opciones de ese carril: cambiarlo de lugar, compararlo con otro o sacarlo de la vista.') },
    { s: '#pistas .asa', t: $t('Mover un carril'), x: $t('Arrastralo desde estos puntos para ponerlo al lado de otro. Juntos se comparan mejor.') },
    { s: '#pistas .capa .nombre', t: $t('Una familia de carriles'), x: $t('Agrupa los que miran cosas parecidas. Tocá el nombre para plegarlos o desplegarlos.') },
    { s: '#pistas .mas1', t: $t('Sumar carriles'), x: $t('Muestra los que todavía no ves de esa parte, para agregar solo los que te sirvan.') },
    { p: true, s: '#nivel', t: $t('Cuántos carriles ves'), x: $t('Conviene empezar por Inicial, que trae pocos. Cuando quieras más, subís de nivel.') },
    { p: true, s: '#explorar', t: $t('Explorar'), x: $t('Elegís una pregunta y quedan a la vista solo los carriles que ayudan a responderla. Es la mejor manera de empezar.') },
    { b: true, s: '#verpagina', t: $t('Página'), x: $t('El poema como queda impreso, al lado de los carriles.') },
    { b: true, s: '#verperfil', t: $t('Perfil'), x: $t('Varios carriles en un solo dibujo, para ver por dónde sube y por dónde baja el poema.') },
    { b: true, s: '#vercomparar', t: $t('Comparar'), x: $t('Dos o tres poemas, uno encima del otro: avances, traducciones, un modelo o dos respuestas a la misma consigna.') },
    { b: true, s: '#vergrafo', t: $t('Red'), x: $t('Las palabras en círculo, unidas por sus vínculos. Tocá una y se ven los suyos.') },
    { b: true, s: '#verpanel', t: $t('Panel'), x: $t('La parte de abajo, donde se cambia lo que elegiste. Este botón la abre y la cierra.') },
    { b: true, s: '#glosas', t: $t('Glosas'), x: $t('Con las glosas puestas, al tocar una palabra o un signo una ventanita lo explica.') },
    { p: true, s: '#borrador', t: $t('Borrador'), x: $t('El texto entero, para escribir, pegar o corregir.') },
    { b: true, s: '#verpdf', t: $t('PDF'), x: $t('Una hoja con las capas que elijas, para guardar o imprimir.') },
    { p: true, s: '#leerpoema', t: $t('Leer'), x: $t('Leés en voz alta y marcás lo que vas sintiendo.') },
    { s: '#ahojas', t: $t('Una hoja para enviar'), x: $t('Tres partes breves, con su lugar en el poema, para mandarle a quien lo escribió o para guardar.') },
    { p: true, s: '#poemas', t: $t('Tus poemas'), x: $t('Tocá el título para empezar uno nuevo, abrir otro o guardar una copia. Todo queda en este aparato.') },
    { s: '#avance', t: $t('Avances'), x: $t('Guardá cómo está el poema hoy, para volver a esa versión o compararla más adelante.') },
    { s: '.vistas', t: $t('Guiada y Completa'), x: $t('Las dos vistas del mismo poema. Guiada hace una pregunta por vez.') },
    { b: true, s: '#aguiada2', t: $t('Guiada'), x: $t('El mismo poema, con una pregunta por vez.') },
    { p: true, s: '#modo', t: $t('Para qué lo abrís'), x: $t('Un texto tuyo, el de un compañero, el de un alumno o uno de referencia. Según lo que elijas, cambian las preguntas.') },
    { p: true, s: '#deshacer, #rehacer', todos: true, t: $t('Deshacer y rehacer'), x: $t('Un paso atrás o uno adelante. Podés probar lo que quieras.') },
    { s: '#lejos, #cerca', todos: true, t: $t('Alejar y acercar'), x: $t('Más lejos entran más versos; más cerca se ve cada sílaba.') },
    { s: '#entero', t: $t('El poema entero, en chico'), x: $t('Arrastrá el recuadro para ir a otro verso. La flecha lo agranda.') },
    { s: '#alconvivio', t: $t('Volver al Convivio'), x: $t('Devuelve el poema a su grupo, con lo que marcaste y escribiste.') },
    { s: '#barra .arevisar, #barra .algrupo', todos: true, t: $t('Las otras aplicaciones'), x: $t('Llevan este poema a Revisar o a un grupo del Convivio.') },
    { s: '#lengua', t: $t('Español o inglés'), x: $t('Cambia el idioma de la aplicación. Tu poema queda como está.') },
    { p: true, b: true, s: '#ayuda, #ayuda2', t: $t('Ayuda'), x: $t('Repite este recorrido y te explica todos los carriles, nivel por nivel.') },
  ],
};

/**
 * Dónde va el globo para no tapar lo iluminado: abajo, arriba, a un costado o, si no entra en ninguno, al pie.
 * r: lo iluminado { left, top, right, bottom }; W, H: la pantalla; w, h: el globo. → { left, top, lado, flecha }: flecha, a cuánto del borde del globo.
 */
export function lugarGlobo(r, W, H, w, h, aire = 14, borde = 12) {
  const entre = (v, a, b) => Math.max(a, Math.min(b, v)), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, left = entre(cx - w / 2, borde, W - w - borde), top = entre(cy - h / 2, borde, H - h - borde);
  const fx = entre(cx - left, 18, w - 18), fy = entre(cy - top, 18, h - 18);
  if (H - r.bottom >= h + aire + borde) return { left, top: r.bottom + aire, lado: 'abajo', flecha: fx }; if (r.top >= h + aire + borde) return { left, top: r.top - h - aire, lado: 'arriba', flecha: fx };
  if (W - r.right >= w + aire + borde) return { left: r.right + aire, top, lado: 'derecha', flecha: fy }; if (r.left >= w + aire + borde) return { left: r.left - w - aire, top, lado: 'izquierda', flecha: fy };
  return { left, top: H - h - borde, lado: '', flecha: 0 };
}
/** La parte de pantalla que abarcan varias cajas, con un margen y sin salirse. */
export function abarcar(cajas, W, H, m = 6) {
  return { left: Math.max(3, Math.min(...cajas.map((c) => c.left)) - m), top: Math.max(3, Math.min(...cajas.map((c) => c.top)) - m), right: Math.min(W - 3, Math.max(...cajas.map((c) => c.right)) + m), bottom: Math.min(H - 3, Math.max(...cajas.map((c) => c.bottom)) + m) };
}

const seVe = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
const cosas = (p) => { const es = [...document.querySelectorAll(p.s)].filter(seVe); return p.todos ? es : es.slice(0, 1); };
// de un renglón de texto se ilumina lo escrito, no el ancho entero
const caja = (e) => { if (!e.matches('h2, p')) return e.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
let abierto = null;
/**
 * pasos: de PASOS. invita: { t, x, partes }, lo que se pregunta antes de empezar; con partes se elige entre lo principal y todo.
 * prepara(paso): deja a la vista lo que ese paso explica. fin(completo): al cerrar, con si se llegó al último.
 * Un paso de carril trae además g: su familia; lee: cómo se lee; q: qué preguntarse; marcas: [nombre, qué quiere decir]. desde: en cuál empezar; cada: al mostrar uno.
 */
export function recorrer(pasos, { invita, prepara = () => {}, fin = () => {}, desde = 0, cada = () => {} } = {}) {
  abierto?.(); const aVer = (ps) => ps.filter((p) => { if (p.p?.length) return true; prepara(p); return cosas(p).length; }); let van = invita ? [] : aVer(pasos), resto = []; if (!invita && !van.length) return false;
  let i = invita ? -1 : desde; const antes = document.activeElement, capa = document.createElement('div'); capa.id = 'recorrido';
  capa.innerHTML = `<div class="haz"></div><div class="globor" role="dialog" aria-modal="true" aria-labelledby="recT" aria-describedby="recX"><i></i><div class="rtexto"><div class="familia"></div><h2 id="recT"></h2><p id="recX"></p><div class="leerlo"></div></div><div class="fila"><span class="cuenta"></span><button data-r="salir"></button><button data-r="atras" aria-label="${$t('Atrás')}" title="${$t('Atrás')}"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button data-r="todo"></button><button data-r="sigue" class="fuerte"></button></div></div>`;
  document.body.append(capa); const $ = (s) => capa.querySelector(s), haz = $('.haz'), globo = $('.globor'), ultimo = () => i === van.length - 1;
  function poner() {
    const W = innerWidth, H = innerHeight, w = Math.min(van[i]?.lee ? 420 : 350, W - 24); globo.style.width = `${w}px`; globo.style.maxHeight = ''; const es = i < 0 ? [] : cosas(van[i]);
    if (es.length && van[i].lee) { const r = abarcar(es.map(caja), W, H), hay = Math.max(H - r.bottom, r.top) - 26; if (hay >= 270) globo.style.maxHeight = `${hay}px`; } // lo que no entra se desliza adentro del cuadro: el carril no se tapa
    const h = globo.offsetHeight;
    if (!es.length) { Object.assign(haz.style, { left: `${W / 2}px`, top: `${H / 2}px`, width: 0, height: 0 }); haz.classList.add('nada'); Object.assign(globo.style, { left: `${(W - w) / 2}px`, top: `${Math.max(12, (H - h) / 2)}px` }); globo.dataset.lado = ''; return; }
    const r = abarcar(es.map(caja), W, H), g = lugarGlobo(r, W, H, w, h); if (!g.lado && van[i].lee) g.left = W - w - 12; haz.classList.remove('nada');
    Object.assign(haz.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${Math.max(0, r.right - r.left)}px`, height: `${Math.max(0, r.bottom - r.top)}px` }); Object.assign(globo.style, { left: `${g.left}px`, top: `${g.top}px` }); globo.dataset.lado = g.lado; globo.style.setProperty('--f', `${g.flecha}px`);
  }
  function mostrar() {
    const p = i < 0 ? invita : van[i]; if (i >= 0) { prepara(p); const e = cosas(p)[0], r = e?.getBoundingClientRect(); if (r && (r.top < 0 || r.bottom > innerHeight) && r.height < innerHeight) e.scrollIntoView({ block: 'nearest' }); }
    const gs = [...new Set(van.map((x) => x.g).filter(Boolean))]; $('.familia').innerHTML = i < 0 || !p.g ? '' : gs.length < 2 ? `<small>${esc(p.g)}</small>` : `<select aria-label="${$t('Ir a otra familia')}">${gs.map((g) => `<option ${g === p.g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>`;
    const ms = p.marcas || [], largas = ms.some((m) => m[1]); $('.leerlo').innerHTML = !p.lee ? '' : `<p>${esc(p.lee)}</p>${p.q ? `<p class="pregr">${esc(p.q)}</p>` : ''}${ms.length ? `<details><summary>${$t('Qué significa cada marca')}</summary>${largas ? `<dl>${ms.map(([n, d]) => `<dt>${esc(n)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>` : `<p>${ms.map((m) => esc(m[0])).join(' · ')}</p>`}</details>` : ''}${p.teoria ? `<small>${$t`En teoría se llama ${esc(p.teoria)}.`}</small>` : ''}`; $(".rtexto").scrollTop = 0; if (i >= 0) cada(p);
    $('h2').textContent = p.t; $('p').textContent = p.x; $('.cuenta').textContent = i < 0 ? '' : $t`${i + 1} de ${van.length}`; $('[data-r=atras]').hidden = i < 1;
    const s = $('[data-r=salir]'), q = $('[data-r=sigue]'), o = $('[data-r=todo]'), elige = i < 0 && invita.partes; s.textContent = i < 0 ? $t('Ahora no') : $t('Cerrar'); s.hidden = i >= 0 && ultimo(); o.hidden = !(elige || (i >= 0 && ultimo() && resto.length)); o.textContent = i < 0 ? $t('Ver todos') : $t('Ver el resto');
    q.textContent = elige ? $t('Lo principal') : i < 0 ? $t('Mostrame') : ultimo() ? $t('Listo') : $t('Siguiente'); poner(); q.focus({ preventScroll: true });
  }
  function cerrar() { const todo = i >= 0 && ultimo(); abierto = null; capa.remove(); removeEventListener('resize', poner); removeEventListener('keydown', tecla, true); fin(todo); if (antes?.isConnected) antes.focus?.({ preventScroll: true }); }
  const empezar = (ps, otros = []) => { van = aVer(ps); resto = otros; i = 0; if (van.length) mostrar(); else cerrar(); };
  const sigue = () => { if (i < 0 && invita.va) { invita.va(); return cerrar(); } if (i < 0) return invita.partes ? empezar(pasos.filter((p) => p.p), pasos.filter((p) => !p.p)) : empezar(pasos); if (ultimo()) return cerrar(); i++; mostrar(); }, atras = () => { if (i > 0) { i--; mostrar(); } };
  function tecla(e) {
    e.stopImmediatePropagation(); const k = e.key, b = document.activeElement; if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (b?.matches?.('#recorrido select') && k !== 'Tab' && k !== 'Escape') return;
    if (k === 'Tab') { e.preventDefault(); const bs = [...globo.querySelectorAll('button, select, summary')].filter((x) => !x.hidden); bs[(bs.indexOf(b) + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); return; }
    if (k === 'Escape') { e.preventDefault(); cerrar(); } else if (k === 'ArrowRight') { e.preventDefault(); sigue(); } else if (k === 'ArrowLeft') { e.preventDefault(); atras(); } else if ((k === 'Enter' || k === ' ') && !globo.contains(b)) { e.preventDefault(); sigue(); }
  }
  // un toque en la sombra pasa al siguiente; en la invitación no, para que empezar sea una decisión
  capa.onclick = (e) => { e.stopPropagation(); const r = e.target.closest('[data-r]')?.dataset.r; if (r === 'salir') return cerrar(); if (r === 'atras') return atras(); if (r === 'todo') return empezar(i < 0 ? pasos : resto); if (r === 'sigue' || (i >= 0 && !e.target.closest('.globor'))) sigue(); };
  capa.onchange = (e) => { i = van.findIndex((p) => p.g === e.target.value); mostrar(); }; capa.addEventListener('toggle', poner, true);
  addEventListener('resize', poner); addEventListener('keydown', tecla, true); abierto = cerrar; mostrar(); document.fonts?.ready.then(() => { if (capa.isConnected) poner(); }); return true;
}
/** Un menú en el mismo cuadro: { t, x, ops: [{ n, d, f, fuerte, g }] }. g: un título que abre un grupo. */
export function elegir({ t, x, ops }) {
  abierto?.(); const antes = document.activeElement, capa = document.createElement('div'); capa.id = 'recorrido';
  capa.innerHTML = `<div class="haz nada"></div><div class="globor opciones" role="dialog" aria-modal="true" aria-labelledby="recT"><div class="rtexto"><h2 id="recT">${esc(t)}</h2><p>${esc(x)}</p>${ops.map((o, i) => `${o.g ? `<h3>${esc(o.g)}</h3>` : ''}<button data-i="${i}" class="${o.fuerte ? 'fuerte' : ''}"><span>${esc(o.n)}</span><small>${esc(o.d)}</small></button>`).join('')}</div><div class="fila"><button data-r="salir">${$t('Cerrar')}</button></div></div>`;
  document.body.append(capa); const cerrar = (f) => { abierto = null; capa.remove(); removeEventListener('keydown', tecla, true); if (f) f(); else if (antes?.isConnected) antes.focus?.({ preventScroll: true }); };
  function tecla(e) { e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); return cerrar(); } const d = { Tab: e.shiftKey ? -1 : 1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const bs = [...capa.querySelectorAll('button')]; bs[(bs.indexOf(document.activeElement) + d + bs.length) % bs.length].focus(); }
  capa.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('button'); if (b?.dataset.i) cerrar(ops[b.dataset.i].f); else if (b || !e.target.closest('.globor')) cerrar(); };
  addEventListener('keydown', tecla, true); abierto = () => cerrar(); capa.querySelector('button').focus({ preventScroll: true });
}
