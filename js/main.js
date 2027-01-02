// Arranque y pantalla. Une el modelo, el historial, el guardado, el dibujo y los gestos.

import * as M from './model.js';
import { History } from './history.js';
import { Store, pickBackend, askPersistence, watchTabs } from './store.js';
import { t, getLang } from './i18n.js';
const getLangSafe = () => (getLang() === 'en' ? 'en' : 'es');
import { poem, tray, elabZone, versoAVerso, homeLines, registro, trayectoria, leyendaVista, hilos, sups, h, rotulos, bordes, conceptosVista, notasVista } from './render.js';
import * as CC from './conceptos.js';
import * as CA from './capas.js';
import { registroLatex, nombreTex } from './latex.js';
import { marcar, borrarMarcas, capas, enUso, marcasRegister } from './marcas.js';
import * as FU from './fundamentos.js';
import * as ESQ from './esquema.js';
import { createCuaderno } from './cuaderno.js';
import { OPERATORS } from './diff.js';
import { COLORS, STYLES, LEYENDAS, leyenda, mergeLegend, colorLabel } from './legend.js';
import { strokeRegister } from './registro.js';
import * as TR from './trayectoria.js';
import * as B from './biblioteca.js';
import { attachGestures } from './gestures.js';
import { createPencil } from './pencil.js';
import { Drive, CARPETAS, fechaLarga } from './drive.js';
import { PICKER_KEY } from './config.js';
import { preguntar, pedir, elegir } from './dialogo.js';
import * as MAT from './materiales.js';
import * as DV from './devolucion.js';
import { entregaHTML, BLOQUES, esPropio } from './entrega.js';
import { cargarPDF, nombrePDF, cargarLibreria, revisionTieneAlgo } from './entregapdf.js';
import { lecturaVisual, escritoPorMentor, lecturaTexto, tareasDevolucion } from './lectura.js';
import { agregarTarea } from './lista.js';
import { repeticiones } from './repeticiones.js';
import { avancesPDF, avancesConAhora, huella, nombreAvances, unirPDF } from './avancespdf.js';
import { capturar } from './escena.js';
import { crearEjemplario } from './ejemplariovista.js';
import * as CV from './convivio.js';
import { crearPuntero } from './puntero.js';
import { recorrer } from './recorrido.js';

const $ = (s) => document.querySelector(s);
const main = $('#main');
const puntero = crearPuntero(main, { area: () => curPoem(), evitar: () => [$('#rail'), document.querySelector('.top')], alCambiar: (si) => { $('#puntero').setAttribute('aria-pressed', String(si)); document.querySelector('.lectura-puntero')?.setAttribute('aria-pressed', String(si)); } });
/** Otra herramienta que usa el poema (lápiz, marcar, concepto…) apaga el puntero: si no, la capa la tapa. */
const sinPuntero = () => { if (puntero.activo()) puntero.poner(false); };
// tocar cualquier otro botón apaga el puntero: no hace falta volver a él para desactivarlo
document.addEventListener('click', (e) => {
  if (!puntero.activo()) return;
  const b = e.target.closest?.('button, select, a, [role=tab]');
  if (b && !b.matches('#puntero, .lectura-puntero')) sinPuntero();
}, true);
const app = $('#app');

// mk: la paleta de Marcar (resaltado y subrayado); legend: la leyenda del navegador
// cc: la paleta de Concepto (clase de anotación, concepto elegido y, en una conexión, la primera parte)
const ui = { mk: { on: false, type: 'resaltado', color: 'amarillo', style: 'continuo', solo: null, quitar: false, nombres: false }, cc: { on: false, kind: 'titulillo', concepto: 'anafora', a: null }, conceptosPropios: [], conceptosOrden: [], conceptosQuitados: [], usoConceptos: {}, capasOcultas: [], legend: null, uso: {}, propias: [], etiquetasCategoria: {}, anchoCol: null, modoCol: 'lista', glosaAbierta: null, soloLeer: null, lectura: false, ocultas: [], listaUso: false, abiertos: {},
  tipo: B.TIPO_INICIAL, view: 'cur', veil: false, focus: 0, size: 19, night: false, sel: { lines: new Set(), words: new Set() }, stack: [] };
// ui.stack: cuando se abre un segmento en elaboración, el historial del poema queda guardado acá.
const rootDoc = () => (ui.stack.length ? ui.stack[0].hist.doc : hist?.doc);
const clearSel = () => { ui.sel.lines.clear(); ui.sel.words.clear(); };
let store, hist, tabs, drive, ejemplario;
let avancesPendientes = false;
const pencil = createPencil({
  doc: () => hist.doc,
  apply: (label, fn) => { apply(label, fn); }, // los gestos esperan lo de siempre: sin valor
  toast: (msg, action) => toast(msg, action),
  redraw: () => { if (pencil?.pen.on) { ui.mk.on = false; ui.cc.on = false; ui.cc.a = null; } draw(); },
});
const curPoem = () => main.querySelector('.poem[data-which=cur]');

// ---------- avisos e informe de errores ----------

let toastTimer;
function toast(msg, action) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, msg);
  if (action) {
    const b = h('button', { text: action.label });
    b.onclick = () => { el.remove(); action.run(); }; // el aviso se cierra al usar su botón
    el.append(b);
  }
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), action ? 9000 : 2600);
}

function report(err) {
  console.error(err);
  const info = { msg: String(err?.message || err), stack: String(err?.stack || '').slice(0, 1500), ua: navigator.userAgent, at: new Date().toISOString(), store: store?.kind };
  toast(info.msg, { label: t('errorCopia'), run: () => navigator.clipboard?.writeText(JSON.stringify(info, null, 2)) });
}
addEventListener('error', (e) => report(e.error || e.message));
addEventListener('unhandledrejection', (e) => report(e.reason));

// ---------- textos fijos ----------

/** «‹ Biblioteca»: en pantallas muy angostas queda solo la flecha (el nombre sigue para VoiceOver). */
function setBack(x) {
  const b = $('#toList');
  b.replaceChildren('‹ ', h('span', { class: 'lbl', text: x }));
  b.setAttribute('aria-label', x);
}

/**
 * «Más»: las herramientas que la barra no muestra ahora, con su nombre a la vista. En el teléfono, las de
 * uso ocasional; en el iPad y la computadora, repeticiones, letra, noche, llevar y restaurar.
 */
const NOMBRE_MAS = { smaller: 'letraMenos', bigger: 'letraMas', alMentor: 'am_enviar' };
const QUEDA_ABIERTO = new Set(['smaller', 'bigger']); // la letra se ajusta de a varios toques
function menuMas() {
  const previo = document.querySelector('.rail-mas');
  const b = $('#masRail');
  if (previo) { previo.remove(); b.setAttribute('aria-expanded', 'false'); return; }
  const ocultos = [...$('#rail').querySelectorAll(':scope > button[id]')].filter((x) => !x.hidden && !['masRail', 'undo', 'redo'].includes(x.id) && !x.hasAttribute('data-nomas') && !(x.hasAttribute('data-solocelu') && innerWidth > 700) && getComputedStyle(x).display === 'none');
  const items = ocultos.map((x) => [x.id, NOMBRE_MAS[x.id] ? t(NOMBRE_MAS[x.id]) : x.title || x.getAttribute('aria-label'), !QUEDA_ABIERTO.has(x.id)]);
  const caja = h('div', { class: 'rail-mas', role: 'menu' }, items.map(([id, nombre, cierra]) => {
    const orig = $('#' + id);
    const x = h('button', { type: 'button', role: 'menuitem', 'aria-pressed': orig.getAttribute('aria-pressed') }, orig.querySelector('svg').cloneNode(true), h('span', { text: nombre }));
    x.onclick = () => {
      if (cierra) cerrar();
      orig.click();
      if (!cierra) x.closest('.rail-mas')?.querySelectorAll('button').forEach((y, i) => y.setAttribute('aria-pressed', $('#' + items[i][0]).getAttribute('aria-pressed')));
    };
    return x;
  }));
  const cerrar = () => { caja.remove(); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', fuera, true); };
  const fuera = (e) => { if (!e.target.closest('.rail-mas, #masRail')) cerrar(); };
  document.addEventListener('pointerdown', fuera, true);
  document.body.append(caja);
  // al lado de la barra (iPad y computadora), sin salirse de la pantalla por abajo
  if (matchMedia('(min-width: 701px)').matches) {
    const r = b.getBoundingClientRect();
    caja.style.left = Math.round(r.right + 8) + 'px';
    caja.style.top = Math.round(Math.max(8, Math.min(r.top, innerHeight - caja.offsetHeight - 8))) + 'px';
  }
  b.setAttribute('aria-expanded', 'true');
}

function labels() {
  setBack(t('biblioteca'));
  $('#prev').setAttribute('aria-label', t('poemaAnterior')); $('#prev').title = t('poemaAnterior');
  $('#next').setAttribute('aria-label', t('poemaSiguiente')); $('#next').title = t('poemaSiguiente');
  $('#tipo').setAttribute('aria-label', t('tipoDelPoema'));
  $('#autor').setAttribute('aria-label', t('autorOpc'));
  const v = { orig: t('inicio'), both: t('losDos'), cur: t('final') };
  document.querySelectorAll('#views button').forEach((b) => { b.textContent = v[b.dataset.view]; });
  $('#save').textContent = t('guardar');
  $('#alConvivio').innerHTML = `<span class="largo">${t('conv_volver')} </span>${t('conv_nombre')}`;
  $('#clase span').textContent = t('clase');
  $('#clase').title = t('claseAyuda');
  $('#devolucion span').textContent = t('devolucion');
  $('#devolucion').title = t('devolucionAyuda');
  driveState(drive?.on ? 'ok' : 'off');
  const r = { pen: 'lapiz', marcar: 'marcar', conceptoRail: 'concepto', capasRail: 'capas', cuadernoRail: 'cuaderno', lecturaRail: 'lectura', veil: 'versoAVerso', repesRail: 'repeticiones', smaller: 'letra', bigger: 'letra', night: 'noche', puntero: 'puntero', alMentor: 'am_corto', llevar: 'llevar', restore: 'restaurar', ayuda: 'rc_ayuda_t', ayudaRail: 'rc_ayuda_t', masRail: 'mas', undo: 'deshacer', redo: 'rehacer', claseRail: 'clase', devRail: 'devolucion' };
  for (const [id, k] of Object.entries(r)) {
    const b = $('#' + id);
    const sp = b.querySelector('span'); if (sp) sp.textContent = id === 'smaller' || id === 'bigger' ? '' : t(k);
    b.setAttribute('aria-label', t(k));
    b.title = t(k);
  }
  $('#alMentor').title = t('am_enviar'); $('#alMentor').setAttribute('aria-label', t('am_enviar'));
}

// ---------- pantalla de inicio ----------

async function showStart(tipo = ui.tipo, elegido = false) {
  hist = null;
  ui.lectura = false; document.body.classList.remove('lectura', 'enfoque');
  // el Cuaderno es del poema: en la Biblioteca no se muestra (vuelve al abrir un poema si estaba abierto)
  document.getElementById('cuaderno')?.remove(); document.body.classList.remove('con-cuaderno');
  ui.tipo = B.tipoValido(tipo) || B.TIPO_INICIAL;
  store.setSettings({ tipo: ui.tipo });
  tabs?.open(null);
  history.replaceState(null, '', location.pathname);
  app.classList.add('norail');
  $('#rail').hidden = true;
  $('#views').hidden = $('#save').hidden = $('#ayuda').hidden = $('#toList').hidden = $('#nav').hidden = $('#drive').hidden = $('#clase').hidden = $('#claseRail').hidden = $('#devolucion').hidden = $('#alConvivio').hidden = $('#alMentor').hidden = true;
  puntero.poner(false);
  document.body.classList.remove('con-convivio');
  cerrarClase();
  $('#title').textContent = t('biblioteca');
  document.title = t('app');

  // tipo de participante: ‹ › en ronda, o directo
  let index = await store.list();
  // los poemas guardados antes de que el índice anotara su estado: se mira cada uno una sola vez
  if (index.some((d) => !d.estado)) {
    for (const d of index.filter((x) => !x.estado)) { const doc = await store.load(d.id); if (doc) await store.put(doc); }
    index = await store.list();
  }
  const n = B.cuenta(index);
  // si la pestaña recordada está vacía y hay poemas en otra, se abre la primera que tenga (salvo que se haya tocado)
  if (!elegido && !n[ui.tipo] && index.length) { ui.tipo = B.TIPOS.find((x) => n[x]) || ui.tipo; store.setSettings({ tipo: ui.tipo }); }
  const cnt = (k) => (k === 1 ? t('unPoema') : t('nPoemas', { n: k }));
  const arrow = (paso, label, d) => {
    const b = h('button', { class: 'ib', 'aria-label': label, title: label });
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
    b.onclick = () => showStart(B.otroTipo(ui.tipo, paso));
    return b;
  };
  void arrow; void cnt; // la ronda ‹ › se quitó: las pestañas hacen lo mismo con un toque
  const chips = h('div', { class: 'tipos', role: 'group', 'aria-label': t('tipoDelPoema') },
    B.TIPOS.map((x) => { const b = h('button', { 'aria-pressed': String(x === ui.tipo) }, t('tps_' + x), h('small', { text: String(n[x]) })); b.onclick = () => showStart(x, true); return b; }));

  // «31 dic.», y la hora solo si es de hoy
  const fechaCorta = (iso) => {
    const f = new Date(iso), hoy = new Date();
    if (isNaN(f)) return '';
    const lang = getLangSafe();
    return f.toDateString() === hoy.toDateString() ? f.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
      : f.toLocaleDateString(lang, { day: 'numeric', month: 'short', ...(f.getFullYear() !== hoy.getFullYear() ? { year: 'numeric' } : {}) });
  };
  const fila = (d, conTipo = false) => {
    const est = h('span', { class: 'estado e-' + (d.estado || 'nuevo'), text: t('est_' + (d.estado || 'nuevo')) });
    const b = h('button', { class: 'open' }, d.title || '—', ' ', est, ' ', h('small', { text: (conTipo ? t('tp_' + (B.tipoValido(d.tipo) || B.TIPO_INICIAL)) + ' · ' : '') + (d.author ? d.author + ' · ' : '') + fechaCorta(d.updated) }));
    b.onclick = async () => open(await store.load(d.id));
    // abrirlo directo en Lectura, para la clase o para mostrárselo al alumno
    const leer = h('button', { type: 'button', class: 'leer', title: t('abrirEnLectura'), 'aria-label': t('abrirEnLectura') + ': ' + (d.title || '—') });
    leer.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 6.5c-2-1.6-4.7-2-8-1.5v13c3.3-.5 6 0 8 1.5 2-1.5 4.7-2 8-1.5V5c-3.3-.5-6-.1-8 1.5z"/><path d="M12 6.5V19.5" opacity=".5"/></svg>';
    leer.onclick = async () => { ui.lectura = true; ui.view = 'cur'; open(await store.load(d.id)); };
    return h('li', {}, b, leer);
  };
  const list = h('ul', { class: 'list' }, B.deTipo(index, ui.tipo).map((d) => fila(d)));
  // arriba: seguir con el último poema abierto, y lo que espera devolución (el que más espera, primero)
  const cfgIni = await store.settings();
  const ult = index.find((d) => d.id === cfgIni.ultimo);
  const seguir = ult ? h('button', { class: 'btn seguir' }, t('seguirCon'), ' ', h('b', { text: '«' + (ult.title || '—') + '»' })) : null;
  if (seguir) seguir.onclick = async () => open(await store.load(ult.id));
  // la copia de seguridad: aviso solo si hay cambios que llevan días guardados únicamente en este navegador
  const dcfg = cfgIni.drive || {};
  const av = B.avisoCopia(index, { files: dcfg.files, driveOn: !!dcfg.on, ultimaCopia: cfgIni.ultimaCopia, posponer: cfgIni.copiaPosponer });
  let zonaCopia = null;
  if (av) {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const instalada = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    const ya = h('button', { class: 'btn primary', text: t('copia_descargar') });
    const luego = h('button', { class: 'btn', text: t('copia_luego') });
    ya.onclick = async () => { await descargarCopia(); zonaCopia.remove(); };
    luego.onclick = async () => { await store.setSettings({ copiaPosponer: new Date(Date.now() + 3 * 86400000).toISOString() }); zonaCopia.remove(); };
    zonaCopia = h('section', { class: 'aviso-copia', role: 'status' },
      h('p', { text: av.dias == null ? t(av.n === 1 ? 'copia_sinNunca1' : 'copia_sinNunca', { n: av.n }) : t(av.n === 1 ? 'copia_vieja1' : 'copia_vieja', { n: av.n, d: av.dias }) }),
      ios && !instalada ? h('p', { class: 'hint', text: t('copia_inicio') }) : null,
      h('div', { class: 'row' }, ya, luego));
  }
  const pend = B.pendientes(index); // la copia que recibe el alumno llega con devueltoAt: no figura acá
  const zonaPend = pend.length ? h('section', { class: 'pendientes' },
    h('h2', {}, t('pendientes'), ' ', h('small', { text: String(pend.length) })),
    h('ul', { class: 'list' }, pend.map((d) => fila(d, true)))) : null;

  const ta = h('textarea', { 'aria-label': t('pegaPoema'), placeholder: t('pegaPoema') });
  const ti = h('input', { class: 'btn', style: 'flex:1;min-width:180px', placeholder: t('tituloOpc') });
  const au = h('input', { class: 'btn', style: 'flex:1;min-width:180px', placeholder: t('autorOpc') });
  // el tipo del poema nuevo se elige acá (Propio, salvo que se cambie), no depende de la pestaña de arriba
  const tipoNuevo = h('select', { class: 'btn', 'aria-label': t('tipoDelPoema') }, B.TIPOS.map((x) => h('option', { value: x, text: t('tp_' + x) })));
  tipoNuevo.value = 'mentor';
  const go = h('button', { class: 'btn primary', text: t('empezar') });
  go.onclick = async () => {
    if (!ta.value.trim()) return toast(t('poemaVacio'));
    const doc = M.createDoc(ta.value, { title: ti.value.trim(), author: au.value.trim(), tipo: tipoNuevo.value, origen: 'pegado' });
    await store.put(doc);
    askPersistence();
    open(doc);
  };

  const nEj = await ejemplario.cuantas();
  const abrirEj = h('button', { class: 'btn' }, t('ej_abrir'), ' ', h('small', { text: nEj === 1 ? t('ej_1') : t('ej_n', { n: nEj }) }));
  abrirEj.onclick = () => ejemplario.abrir();
  const desc = h('button', { class: 'btn', text: t('driveDesconectar') });
  desc.onclick = async () => { await drive.desconectar(); toast(t('driveDesconectado')); showStart(); };
  const zonaDrive = drive.on ? await seccionDrive() : null;
  // tu nombre, para la cita (MLA) de cada revisión: «revisado por…»
  const mentor = h('input', { class: 'btn', style: 'flex:1;min-width:240px', placeholder: t('tuNombre'), 'aria-label': t('tuNombre'), value: (await store.settings()).mentor || '' });
  mentor.onchange = () => store.setSettings({ mentor: mentor.value.trim() }).then(() => toast(t('nombreGuardado')));
  const verGuia = h('button', { class: 'btn', text: t('guia_ver') });
  verGuia.onclick = async () => { await store.setSettings({ guiaPedida: true }); toast(t('guia_alAbrir')); };
  const rend = h('button', { class: 'btn', text: t('rendCopiar') });
  rend.onclick = informeRendimiento;
  const dl = h('button', { class: 'btn', text: t('descargarCopia') });
  dl.onclick = descargarCopia;
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
  const up = h('button', { class: 'btn', text: t('recuperarCopia') });
  up.onclick = () => file.click();
  file.onchange = async () => {
    try {
      const k = await store.restoreBackup(JSON.parse(await file.files[0].text()));
      toast(t('copiaRecuperada', { n: k }));
      showStart();
    } catch { toast(t('copiaMala')); }
  };

  main.replaceChildren(h('div', { class: 'start' },
    zonaCopia,
    seguir ? h('div', { class: 'row' }, seguir) : null,
    zonaPend,
    h('h2', { text: t('todosLosPoemas'), style: zonaPend ? 'margin-top:28px' : '' }),
    chips,
    n[ui.tipo] ? list : h('p', { style: 'color:var(--mute)', text: t('ningunoDeTipo') }),
    h('h2', { text: t('poemaNuevo'), style: 'margin-top:32px' }), ta, h('div', { class: 'row' }, ti, au), h('div', { class: 'row' }, h('label', { class: 'tipo-nuevo' }, h('span', { text: t('tipoDelPoema') }), tipoNuevo), go),
    h('h2', { text: t('ej_nombre'), style: 'margin-top:32px' }),
    h('p', { class: 'hint', text: t('ej_ayuda') }),
    h('div', { class: 'row' }, abrirEj),
    h('h2', { text: t('paraCitas'), style: 'margin-top:32px' }),
    h('p', { class: 'hint', text: t('paraCitasAyuda') }),
    h('div', { class: 'row' }, mentor),
    zonaDrive,
    h('div', { class: 'row', style: 'margin-top:28px' }, dl, up, file, drive.on ? desc : null),
    h('div', { class: 'row' }, verGuia, rend),
    h('p', { class: 'hint tambien' }, t('lv_tambien'), ' ', h('a', { href: '/partitura/', text: 'Partitura' }), ' · ', h('a', { href: '/convivio/', text: 'El Convivio' })),
    store.durable ? null : h('p', { style: 'color:var(--del)', text: t('sinGuardarDurable') })));
}

/** Biblioteca › Drive: los alumnos con carpeta compartida y la clave del selector de Google. */
async function seccionDrive() {
  const cfg = await drive.cfg();
  const al = (ui.alumnos = cfg.alumnos || []);
  const fila = (a) => {
    const b = h('button', { class: 'btn chico', text: a.activo === false ? t('volverAlumno') : t('yaNoAlumno') });
    b.onclick = async () => { ui.alumnos = await drive.archivarAlumno(a.id, a.activo === false); showStart(); };
    return h('li', { class: a.activo === false ? 'antes' : null }, h('span', { text: a.nombre }), b);
  };
  const add = h('button', { class: 'btn', text: t('agregarAlumno') });
  add.onclick = () => { drive.preparar(); nuevoAlumno().then((f) => f && showStart()); };
  const ini = cfg.inicioAlumnos;
  const elegirIni = h('button', { class: 'btn chico', text: ini ? t('cambiarInicio') : t('elegirInicio') });
  elegirIni.onclick = () => { drive.preparar(); elegirInicio().then((f) => f && showStart()); };
  const inicio = h('p', { class: 'hint' },
    ini ? (ini.nombre ? t('inicioEs', { x: ini.nombre }) : t('inicioSinNombre')) : t('inicioFalta'), ' ', elegirIni);
  const clave = h('input', { class: 'btn', style: 'flex:1;min-width:220px', placeholder: t('claveSelector'), 'aria-label': t('claveSelector'), autocomplete: 'off', spellcheck: 'false' });
  const guardarClave = h('button', { class: 'btn', text: t('guardarClave') });
  guardarClave.onclick = async () => {
    const v = clave.value.trim();
    if (!/^AIza[0-9A-Za-z_-]{20,}$/.test(v)) return toast(t('claveRara'));
    await drive.setCfg({ clave: v });
    toast(t('claveGuardada'));
    showStart();
  };
  const cambiar = h('button', { class: 'btn chico', text: t('cambiarClave') });
  cambiar.onclick = async () => { await drive.setCfg({ clave: '' }); showStart(); };
  return h('section', { class: 'zdrive' },
    h('h2', { text: t('alumnosDrive'), style: 'margin-top:32px' }),
    h('p', { class: 'hint', text: t('alumnosDriveAyuda') }),
    al.length ? h('ul', { class: 'alumnos' }, al.filter((a) => a.activo !== false).map(fila), al.filter((a) => a.activo === false).map(fila)) : null,
    PICKER_KEY || cfg.clave ? inicio : null,
    h('div', { class: 'row' }, PICKER_KEY || cfg.clave ? add : null),
    PICKER_KEY ? null
      : cfg.clave ? h('p', { class: 'hint' }, t('claveLista'), ' ', cambiar)
        : h('div', { class: 'row' }, clave, guardarClave));
}

/** Un poema que llega del sitio por la dirección (#nuevo=…) o por mensaje desde la página que la inserta. */
async function receive(e) {
  if (!e) return false;
  const docs = await store.list();
  const dup = B.repetido(docs, { texto: e.texto, autor: e.autor });
  if (dup) {
    const d = await store.load(dup.id);
    // abierto desde el Tablero: la entrega queda anotada, para poder enviarle la devolución
    // una entrega nueva del mismo poema vuelve a quedar pendiente de devolución
    if (e.entrega && d.entregaSitio !== e.entrega) { d.entregaSitio = e.entrega; delete d.devueltoAt; await store.put(d); }
    // el mismo poema puede llegar otra vez con su nota de intención, su ensayo o su diario
    if (e.materiales && MAT.firma(e.materiales) !== MAT.firma(d.materiales)) {
      d.materiales = MAT.limpiar({ ...d.materiales, ...e.materiales });
      await store.put(d);
      open(d); toast(t('materialesActualizados'));
    } else { open(d); toast(t('yaEstaba')); }
    return d;
  }
  if (e.entrega) await marcarMentor(); // abierto desde el Tablero: este es el navegador del mentor
  const doc = M.createDoc(e.texto, { title: e.titulo, author: e.autor, tipo: e.tipo, origen: 'sitio', materiales: e.materiales, entregaSitio: e.entrega });
  await store.put(doc);
  askPersistence();
  ui.tipo = doc.tipo;
  open(doc);
  toast(t('llegoPoema', { x: t('tp_' + doc.tipo) }));
  return doc;
}

// ---------- El Convivio: entrada y vuelta por el # (js/convivio.js, docs/CONVIVIO.md) ----------
// La dirección de vuelta se recuerda por pestaña junto con el poema que trajo, así sobrevive a recargar.
const CONVIVIO = 'rp-convivio';
const vueltaGuardada = () => { try { return JSON.parse(sessionStorage.getItem(CONVIVIO) || 'null'); } catch { return null; } };

/** Si el # trae un poema del Convivio, lo abre y recuerda adónde volver. */
async function desdeConvivio(hash) {
  const e = CV.entradaConvivio(hash);
  if (!e) return false;
  const doc = await receive({ texto: e.texto, tipo: 'visitante', autor: e.autor, titulo: e.titulo });
  if (doc && e.volver) { try { sessionStorage.setItem(CONVIVIO, JSON.stringify({ id: doc.id, volver: e.volver })); } catch { /* sin lugar */ } }
  convivioUpdate();
  return true;
}

/** «Volver al Convivio»: solo con el poema que vino del Convivio y una vuelta segura. */
// ---------- Enviar al mentor: un poema trabajado acá va al Tablero, con sus anotaciones (docs/ENVIO.md) ----------
// Se ofrece en el sitio, para un poema escrito o pegado acá (no uno que llegó del sitio ni del Convivio), y no en
// el navegador del mentor: el que ya abrió un poema desde el Tablero (ui.esMentor) no lo ve.
const AL_MENTOR = '/api/entregas/herramienta';
function mentorUpdate() {
  const doc = hist && rootDoc();
  $('#alMentor').hidden = !(doc && envioDisponible() && !ui.esMentor && doc.origen !== 'sitio' && !document.body.classList.contains('con-convivio'));
}
const correoValido = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x);

async function enviarAlMentor() {
  if (!hist) return;
  if (ui.stack.length) writeBack();
  const doc = rootDoc();
  const cfg = (await store.settings()).remitente || {};
  const nombre = (await pedir(t('am_nombre'), cfg.nombre || doc.author || ''))?.trim().replace(/\s+/g, ' ');
  if (!nombre) return;
  let correo = (await pedir(t('am_correo'), cfg.correo || ''))?.trim();
  if (!correo) return;
  if (!correoValido(correo)) { toast(t('am_correoMal')); return; }
  await store.setSettings({ remitente: { nombre, correo } });
  if (!(await preguntar(t('am_enviarP', { t: doc.title || t('sinTitulo') }), { si: t('am_enviar') }))) return;
  toast(t('am_enviando'));
  try {
    const r = await fetch(AL_MENTOR, {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, correo, titulo: doc.title || '', texto: CV.version(doc), documento: M.clone(doc) }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) return toast(t('am_mal'));
    toast(t('am_listo'));
  } catch { toast(t('am_mal')); }
}

/** #importar=<id>: el Tablero abre un poema que un alumno envió desde la herramienta, con sus anotaciones. */
async function desdeTablero(hash) {
  const id = (/(?:^#|&)importar=([A-Za-z0-9_-]{1,80})(?:&|$)/.exec(hash || '') || [])[1];
  if (!id) return false;
  let j;
  try {
    const r = await fetch(`/api/entregas/${id}/documento`, { credentials: 'same-origin' });
    if (r.status === 401 || r.status === 403) { toast(t('dv_envioSesion')); return false; }
    j = await r.json();
    if (!r.ok || !j?.documento) throw new Error('sin documento');
  } catch { toast(t('am_noLlego')); return false; }
  let d;
  try { d = M.normalize(j.documento); } catch { toast(t('am_noLlego')); return false; }
  // una copia propia: si ya estaba (el alumno lo mandó de nuevo), no pisa lo que el mentor anotó
  const previo = await store.load('e-' + id).catch(() => null);
  d.id = previo ? M.uid('d') : 'e-' + id;
  d.origen = 'sitio';
  d.entregaSitio = id;
  if (j.nombre) d.author = String(j.nombre).slice(0, 120);
  if (B.tipoValido(j.tipo)) d.tipo = j.tipo;
  await store.put(d);
  await marcarMentor();
  history.replaceState(null, '', location.pathname + location.search);
  ui.tipo = d.tipo;
  open(d);
  toast(previo ? t('am_otraVersion') : t('llegoPoema', { x: t('tp_' + d.tipo) }));
  return true;
}
async function marcarMentor() { if (!ui.esMentor) { ui.esMentor = true; await store.setSettings({ esMentor: true }); } }

function convivioUpdate() {
  const v = vueltaGuardada();
  const doc = hist && rootDoc();
  const si = !!(doc && v && v.id === doc.id && CV.volverSeguro(v.volver));
  $('#alConvivio').hidden = !si;
  document.body.classList.toggle('con-convivio', si);
  mentorUpdate();
}

/** «Llevar»: el poema, con su texto actual, a Partitura o a un grupo del Convivio. Lo que entregó un alumno no se ofrece para un grupo. */
function menuLlevar() {
  const previo = document.querySelector('.lleva');
  const b = $('#llevar');
  if (previo) return previo.cerrar();
  const doc = rootDoc();
  const v = vueltaGuardada();
  const delConvivio = document.body.classList.contains('con-convivio');
  const ir = (k) => async () => {
    caja.cerrar();
    const u = CV.llevar(doc, delConvivio ? v?.volver : '');
    if (!u) return toast(t('lv_largo'));
    await store.put(M.clone(doc)).catch(report);
    location.assign(u[k]);
  };
  const opcion = (k, nombre) => { const x = h('button', { type: 'button', role: 'menuitem', text: nombre }); x.onclick = ir(k); return x; };
  const caja = h('div', { class: 'lleva', role: 'menu' }, opcion('partitura', t('lv_partitura')), delConvivio || doc.entregaSitio ? null : opcion('convivio', t('lv_convivio')));
  const fuera = (e) => { if (!e.target.closest('.lleva, #llevar')) caja.cerrar(); };
  caja.cerrar = () => { caja.remove(); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', fuera, true); };
  document.addEventListener('pointerdown', fuera, true);
  document.body.append(caja);
  // si «Llevar» está dentro de «Más», el menú sale al lado de «Más»; en el teléfono, abajo, sobre la barra
  let r = b.getBoundingClientRect();
  if (!r.width && innerWidth > 700) r = $('#masRail').getBoundingClientRect();
  if (r.width) { caja.style.left = `${r.right + 6}px`; caja.style.top = `${Math.max(8, Math.min(r.top, innerHeight - caja.offsetHeight - 8))}px`; caja.style.bottom = 'auto'; }
  b.setAttribute('aria-expanded', 'true');
}

/** «Restaurar»: tres opciones pegadas al botón, sin llevar la mirada al centro de la pantalla. */
function menuRestaurar() {
  const previo = document.querySelector('.lleva.restaura');
  if (previo) return previo.cerrar();
  const b = $('#restore');
  const hacer = (q) => () => {
    caja.cerrar();
    if (q === 'texto') apply(t('op_restaurar'), (d) => { M.restore(d); return true; });
    else if (q === 'marcas') apply(t('op_sinMarcas'), (d) => CA.sinMarcas(d));
    else apply(t('op_soloOriginal'), (d) => { CA.soloOriginal(d); return true; });
    toast(t('rest_hecho'));
  };
  const opcion = (q, k) => { const x = h('button', { type: 'button', role: 'menuitem', text: t(k) }); x.onclick = hacer(q); return x; };
  const caja = h('div', { class: 'lleva restaura', role: 'menu', 'aria-label': t('restaurar') },
    opcion('marcas', 'rest_marcas'), opcion('texto', 'rest_texto'), opcion('ambos', 'rest_ambos'),
    h('p', { class: 'lleva-nota', text: t('rest_nota') }));
  const fuera = (e) => { if (!e.target.closest('.lleva, #restore')) caja.cerrar(); };
  caja.cerrar = () => { caja.remove(); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', fuera, true); };
  document.addEventListener('pointerdown', fuera, true);
  document.body.append(caja);
  const r = b.getBoundingClientRect(); // en el teléfono el botón está dentro de «Más»: el menú sale abajo, sobre la barra
  if (r.width) { caja.style.left = `${r.right + 6}px`; caja.style.top = `${Math.max(8, Math.min(r.bottom - caja.offsetHeight, innerHeight - caja.offsetHeight - 8))}px`; caja.style.bottom = 'auto'; }
  b.setAttribute('aria-expanded', 'true');
}

async function volverAlConvivio() {
  const v = vueltaGuardada();
  const doc = rootDoc();
  if (!v || !doc || v.id !== doc.id) return;
  const u = CV.vuelta(v.volver, doc);
  if (!u) return;
  await store.put(M.clone(doc)).catch(report);
  location.assign(u);
}

/** Flechas ‹ › y tipo del poema abierto, en la barra de arriba. */
async function navUpdate() {
  if (!hist || ui.stack.length) { $('#nav').hidden = true; return; }
  const doc = rootDoc();
  const v = B.vecinos(await store.list(), doc.id);
  $('#nav').hidden = false;
  $('#prev').disabled = !v.prev;
  $('#next').disabled = !v.next;
  $('#prev').dataset.id = v.prev || '';
  $('#next').dataset.id = v.next || '';
  $('#pos').textContent = v.total ? t('posicion', { i: v.pos, n: v.total }) : '';
  tipoMenu(doc);
}

async function goTo(id) {
  if (!id || !hist) return;
  await leave();
  open(await store.load(id));
}

// ---------- Clase: lo que el alumno dejó con el poema ----------

function cerrarClase() {
  document.getElementById('clase-panel')?.remove();
  app.classList.remove('con-clase');
  $('#clase')?.setAttribute('aria-pressed', 'false');
  $('#claseRail')?.setAttribute('aria-pressed', 'false');
}

/** La clase queda al lado del poema. Un toque abre los tres documentos; «Los cuatro» suma el poema en limpio. */
function verClase(pestana = null) {
  const doc = rootDoc();
  const m = doc?.materiales || {};
  if (!doc || !MAT.tiene(m)) return;
  if (!pestana && document.getElementById('clase-panel')) { cerrarClase(); return; }
  const mostrarPoema = pestana === 'cuatro' || pestana === 'poema';
  const pieza = (x, rot) => [
    x?.url ? h('a', { class: 'btn cl-abrir', href: x.url, target: '_blank', rel: 'noopener noreferrer', text: t(rot) }) : '',
    x?.texto ? h('div', { class: 'cl-prosa', text: x.texto }) : '',
  ];
  const intencion = () => {
    const parte = (tit, ks) => {
      const xs = ks.filter((k) => m.intencion[k]);
      return xs.length ? [h('h3', { text: t(tit) }), ...xs.map((k) => h('div', { class: 'cl-campo' }, h('p', { class: 'cl-rot', text: t('cl_' + k) }), h('p', { text: k === 'ayuda' ? t('ay_' + m.intencion[k]) : m.intencion[k] })))] : [];
    };
    return [...parte('cl_elPoema', MAT.INTENCION.poema), ...parte('cl_laSesion', MAT.INTENCION.sesion)];
  };
  const bloques = [
    ['poema', () => [h('h2', { class: 'cl-tit', text: doc.title || '' }), doc.author ? h('p', { class: 'cl-autor', text: doc.author }) : '', h('pre', { class: 'cl-poema', text: M.plain(doc, 'orig') })]],
    m.intencion && ['intencion', intencion],
    m.ensayo && ['ensayo', () => [h('h2', { class: 'cl-tit', text: m.ensayo.titulo || t('cl_ensayo') }), ...pieza(m.ensayo, 'abrirEnsayo')]],
    m.diario && ['diario', () => [m.diario.fecha ? h('p', { class: 'cl-rot', text: m.diario.fecha }) : '', ...pieza(m.diario, 'abrirDiario')]],
  ].filter(Boolean);
  const lista = mostrarPoema ? bloques : bloques.filter(([k]) => k !== 'poema');
  const cuerpo = h('div', { class: 'cl-cuerpo' });
  for (const [k, pintar] of lista) {
    cuerpo.append(h('section', { class: 'cl-bloque', 'data-k': k }, h('p', { class: 'cl-rot', text: t('cl_' + k) }), ...pintar().filter(Boolean)));
  }
  const menu = h('div', { class: 'seg cl-tabs', role: 'tablist' });
  const saltos = [
    ...bloques.filter(([k]) => k !== 'poema').map(([k]) => [k, t('cl_' + k)]),
    ['cuatro', t('cl_cuatro')],
  ];
  for (const [k, rot] of saltos) {
    const b = h('button', { type: 'button', 'data-k': k, role: 'tab', 'aria-pressed': String((mostrarPoema && k === 'cuatro') || k === pestana), text: rot });
    b.onclick = () => verClase(k);
    menu.append(b);
  }
  const x = h('button', { class: 'btn', type: 'button', text: t('cerrar') });
  x.onclick = cerrarClase;
  const cab = h('div', { class: 'cl-cab' }, menu, x);
  let panel = document.getElementById('clase-panel');
  if (!panel) {
    panel = h('aside', { id: 'clase-panel', 'aria-label': t('clase') });
    app.append(panel);
    app.classList.add('con-clase');
  }
  panel.replaceChildren(cab, cuerpo);
  $('#clase')?.setAttribute('aria-pressed', 'true');
  $('#claseRail')?.setAttribute('aria-pressed', 'true');
  const destino = pestana && pestana !== 'cuatro' ? cuerpo.querySelector('[data-k="' + pestana + '"]') : null;
  if (destino) destino.scrollIntoView({ block: 'start' });
}

/** El botón de Drive entrega: además del respaldo, la versión que se lee va a la carpeta del alumno. */
/**
 * Las consignas de la devolución pasan a la Lista del Cuaderno, como tareas enganchadas a las palabras
 * marcadas: el alumno va al verso, lo trabaja y la tilda. Las que ya estaban no se repiten.
 * Devuelve cuántas se sumaron.
 */
function pasarALista() {
  const d0 = rootDoc();
  const ya = new Set((d0.lista || []).map((x) => x.texto));
  const nuevas = tareasDevolucion(M.normalize(M.clone(d0)), legendOf(d0)).filter((x) => !ya.has(x.texto));
  if (!nuevas.length) return 0;
  let n = 0;
  apply(t('op_tarea'), (d) => { for (const x of nuevas) if (agregarTarea(d, x)) n++; return n > 0; });
  return n;
}
function aLista() {
  const n = pasarALista();
  const ver = { label: t('lista_ver'), run: () => { document.querySelector('.dv-fondo')?.remove(); cuaderno.ui.tab = 'lista'; cuaderno.toggle(true); } };
  toast(n ? t(n === 1 ? 'lista_sumada1' : 'lista_sumadas', { n }) : t('lista_yaEstaban'), ver);
}

async function entregarDrive() {
  drive.preparar();
  pasarALista(); // el alumno encuentra la devolución como tareas en su Cuaderno
  const doc = M.clone(rootDoc());
  doc.devueltoAt = new Date().toISOString(); // la copia del alumno llega como devuelta (acá se anota si la entrega sale bien)
  const ida = drive.guardar(doc, { toque: true, entregar: true });
  await store.flush(rootDoc());
  ida.then((r) => {
    if (r === 'entregado') apply(t('dv_entregar'), (d) => { d.devueltoAt = new Date().toISOString(); return true; });
    if (r === 'entregado') toast(t('driveEntregado', { x: (ui.alumnos || []).find((a) => a.id === doc.alumno)?.nombre || doc.author || t('tp_alumno') }));
    else if (r === 'ok') toast(t('driveListo', { x: 'Revisar el poema › ' + driveCarpeta(doc.tipo) }));
  }).catch(driveError);
}

// ---------- Devolución: se lee, se corrige y recién después se hace el PDF ----------

/** Los datos de la devolución de este poema, con lo que el mentor ya corrigió (js/devolucion.js). */
async function datosDevolucion(doc = rootDoc()) {
  const [cfg, saves] = await Promise.all([store.settings(), store.saves(doc.id)]);
  return DV.datosEntrega(doc, { mentor: cfg.mentor || '', version: saves.at(-1)?.n || 0 });
}

/**
 * El PDF de la devolución. Primero lo visual: el poema con la revisión y cada capa por separado, con
 * lo que muestra dicho en limpio (js/lectura.js). Después, la revisión comparada si el poema cambió,
 * y las páginas escritas (lectura, notas, foco, Kit) solo si el mentor escribió algo propio.
 */
async function pdfDevolucion(doc = rootDoc()) {
  const E = await datosDevolucion(doc);
  const escrito = escritoPorMentor(doc.entrega);
  const conRevision = revisionTieneAlgo(E);
  let visual = null;
  try { visual = await laminaDe(doc, { conRevision }); } catch (e) { console.warn(e); } // si falla, sale el resto igual
  let texto = escrito || conRevision ? await cargarPDF(E, { partes: escrito ? undefined : ['revision'] }) : null;
  if (!visual && !texto) texto = await cargarPDF(E);
  const bytes = visual && texto ? await unirPDF(visual, texto, { PDFLib: globalThis.PDFLib }) : visual || texto;
  return { name: nombrePDF(E), bytes };
}

/**
 * El PDF se adelanta: mientras el mentor mira la vista previa se prepara en segundo plano, y al tocar
 * PDF, Compartir o Enviar ya está. Se rehace solo si el poema o la devolución cambiaron.
 */
let pdfListo = null; // { clave, promesa }
let guardadosVer = 0; // cambia con cada guardado: el PDF de la devolución los incluye
let pasoVisible = false; // el mentor está esperando: se le dice por qué página va
const claveDev = (doc) => JSON.stringify([guardadosVer, doc.cur, doc.orig, doc.tit, doc.marks, doc.strokes, doc.notes, doc.entrega, doc.legend, doc.title, doc.author, doc.tipo, getLang()]);
function pdfDevolucionRapido(doc = rootDoc()) {
  const clave = claveDev(doc);
  if (pdfListo?.clave === clave) return pdfListo.promesa;
  const promesa = pdfDevolucion(doc);
  pdfListo = { clave, promesa };
  promesa.catch(() => { if (pdfListo?.promesa === promesa) pdfListo = null; });
  return promesa;
}
function adelantarPDF() {
  clearTimeout(adelantarPDF.t);
  adelantarPDF.t = setTimeout(() => { if (document.querySelector('.dv-fondo')) cargarLibreria().then(() => pdfDevolucionRapido()).catch(() => {}); }, 700);
}

/** El PDF producido, o null (si no se pudo, se abre para imprimir). */
async function prepararPDF() {
  const doc = rootDoc();
  if (pdfListo?.clave !== claveDev(doc)) toast(t('dv_preparando')); // si ya está listo, sale sin aviso
  pasoVisible = true;
  try { const x = await pdfDevolucionRapido(doc); return { ...x, file: new File([x.bytes], x.name, { type: 'application/pdf' }) }; }
  catch (e) { console.warn(e); toast(t('dv_sinPDF')); imprimir(entregaHTML(await datosDevolucion())); return null; }
  finally { pasoVisible = false; }
}

/**
 * PDF: se ve. Se abre en una pestaña con el visor del dispositivo (desde ahí también se guarda);
 * la pestaña se pide dentro del toque, para que Safari no la bloquee. Sin pestaña, se descarga.
 */
async function verPDF() {
  const w = window.open('', '_blank');
  const x = await prepararPDF();
  if (!x) { w?.close(); return; }
  const url = URL.createObjectURL(x.file);
  setTimeout(() => URL.revokeObjectURL(url), 10 * 60e3);
  if (w && !w.closed) { w.location.href = url; return; }
  const a = h('a', { href: url, download: x.name });
  document.body.append(a);
  a.click();
  a.remove();
}

// ---------- Enviar la devolución por correo a quien dejó el poema (docs/ENVIO.md) ----------
// La herramienta no conoce el correo: lo guarda el sitio con la entrega. Acá solo va el PDF, con el
// identificador de la entrega, al sitio (misma dirección, con la sesión del Tablero), que lo envía.
const ENVIO = '/api/devoluciones/enviar';
const envioDisponible = () => location.hostname === 'laboratoriodelpoeta.com' || localStorage.getItem('rp-envio-prueba') === '1';

/** «Devolucion-Titulo-del-poema.pdf»: sin acentos, signos ni espacios (el correo los volvía %C3%B3 y %20). */
function nombreAdjunto(titulo) {
  const base = String(titulo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  return (base ? 'Devolucion-' + base : 'Devolucion') + '.pdf';
}

async function enviarAlAlumno(cerrar) {
  const doc = rootDoc();
  if (!doc?.entregaSitio) return;
  const quien = doc.author?.trim() || t('dv_quienDejo');
  if (!(await preguntar(t('dv_enviarP', { x: quien, t: doc.title || '' }), { si: t('dv_enviar') }))) return;
  const x = await prepararPDF();
  if (!x) return;
  const datos = new FormData();
  datos.append('entrega', doc.entregaSitio);
  datos.append('titulo', doc.title || '');
  // el nombre del adjunto, solo con letras simples: los acentos y «» llegaban como %C3%B3 al correo
  datos.append('archivo', x.file, nombreAdjunto(doc.title));
  toast(t('dv_enviando'));
  try {
    const r = await fetch(ENVIO, { method: 'POST', body: datos, credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 || r.status === 403) return toast(t('dv_envioSesion'));
    // 404: la entrega no tiene correo (anterior al campo de correo) o ya no está
    if (r.status === 404) return toast(t('dv_sinCorreo'));
    if (!r.ok || !j.ok) return toast(t('dv_envioMal'));
    apply(t('dv_enviar'), (d) => { d.devueltoAt = new Date().toISOString(); return true; }); // en la Biblioteca pasa a «Devuelto»
    toast(t('dv_enviada', { x: j.para || quien }));
    cerrar?.();
  } catch { toast(t('dv_envioMal')); }
}

/** Compartir: el PDF adjunto, por la hoja de Compartir (Mail, Mensajes, Guardar en Archivos…). Sin ella, el texto. */
async function compartirPDF(texto) {
  const x = await prepararPDF();
  if (!x) return;
  if (navigator.canShare?.({ files: [x.file] })) {
    try { await navigator.share({ files: [x.file], title: x.name.replace(/\.pdf$/, '') }); return; }
    catch (e) { if (e?.name === 'AbortError') return; }
  }
  texto();
}

/** Imprime la devolución sin los recuadros de edición: «Guardar como PDF» en el diálogo de impresión. */
function imprimir(html) {
  const f = h('iframe', { class: 'dv-imprimir', 'aria-hidden': 'true', tabindex: '-1' });
  f.onload = () => {
    const w = f.contentWindow;
    const listo = () => { w.focus(); w.print(); setTimeout(() => f.remove(), 60e3); };
    (w.document.fonts?.ready || Promise.resolve()).then(listo, listo);
  };
  f.srcdoc = html;
  document.body.append(f);
}

/**
 * Qué categorías se ven en el menú Foco: las del Kit se ocultan o se vuelven a mostrar
 * (no se borran); las propias se ocultan o se borran. Se guarda en el navegador.
 */
async function ordenarCategorias(listo) {
  const cfg = await store.settings();
  let ocultas = new Set(cfg.bloquesOcultos || []);
  let propias = [...(cfg.bloquesPropios || [])];
  const guardar = () => store.setSettings({ bloquesOcultos: [...ocultas], bloquesPropios: propias });
  const fondo = h('div', { class: 'dlg-fondo' });
  const caja = h('div', { class: 'dlg cats', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('dv_catOrdenar') });
  const fila = (id, nombre, propia) => {
    const c = h('input', { type: 'checkbox', 'aria-label': t('dv_catVer', { x: nombre }) });
    c.checked = !ocultas.has(id);
    c.onchange = () => { c.checked ? ocultas.delete(id) : ocultas.add(id); guardar(); };
    const borrar = propia ? h('button', { class: 'chip sutil', text: t('dv_catBorrar') }) : null;
    if (borrar) borrar.onclick = async () => {
      if (!(await preguntar(t('dv_catBorrarP', { x: nombre })))) return;
      propias = propias.filter((x) => x.id !== id); ocultas.delete(id); guardar(); pintarLista();
    };
    return h('li', {}, h('label', {}, c, h('span', { text: nombre })), borrar);
  };
  const lista = h('ul', { class: 'cats-lista' });
  const pintarLista = () => lista.replaceChildren(
    h('li', { class: 'cats-grupo', text: t('dv_catKit') }),
    ...Object.entries(BLOQUES).map(([b, x]) => fila(b, `${b} · ${x.nombre}`, false)),
    h('li', { class: 'cats-grupo', text: t('dv_catPropias') }),
    ...(propias.length ? propias.map((x) => fila(x.id, x.nombre, true)) : [h('li', { class: 'cats-vacio', text: t('dv_catSinPropias') })]));
  pintarLista();
  const ok = h('button', { class: 'btn primary', text: t('aceptar') });
  const cerrar = () => { fondo.remove(); listo?.(); };
  ok.onclick = cerrar;
  fondo.addEventListener('pointerdown', (e) => { if (e.target === fondo) cerrar(); });
  caja.append(h('p', { text: t('dv_catAyuda') }), lista, h('div', { class: 'row' }, ok));
  fondo.append(caja);
  document.body.append(fondo);
}

/**
 * La devolución entera, en las cuatro páginas del PDF, con recuadros para escribir y corregir
 * (lectura devuelta, notas, relieve, foco, lectura modelo, patrón). Cada corrección es un paso
 * que se puede deshacer y queda con el poema (doc.entrega). Abajo: PDF, Compartir, Copiar y,
 * si viene de Drive, Entregar.
 */
/** Las capas que el mentor sacó del PDF de la devolución (doc.entrega.sinCapas: { resaltado: true, … }). */
const fueraDelPDF = (doc, c) => doc?.entrega?.sinCapas?.[c] === true;

/**
 * Arriba de la vista previa de la Devolución: lo que el alumno ve primero en el PDF (las vistas del
 * poema y su lectura automática, js/lectura.js). Así el mentor sabe qué va a decir sin generar el PDF.
 */
function visualPrevia(doc) {
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const d = M.normalize(M.clone(doc));
  const n = CA.cuantas(d);
  const hay = CA.CAPAS.filter((c) => n[c]);
  const L = lecturaVisual(d, legendOf(d), { consignas: true });
  const conRevision = L.cambios.length > 0;
  const secciones = hay.map((c) => [nombreCapa(c), L[c], c]);
  const css = '<style>.visual{min-height:0!important;font-family:Outfit,system-ui,sans-serif}.visual h1,.visual h2{text-align:left}.visual h1{font:600 20px Outfit,system-ui,sans-serif;margin:0 0 4px}.visual .vp-sub{color:#6e6e73;font-size:14px;margin:0 0 18px}.visual h2{font:600 15px Outfit,system-ui,sans-serif;margin:16px 0 6px;padding-top:10px;border-top:1px solid #e6e2da}.visual ul{margin:0;padding-left:18px}.visual li{font-size:14px;line-height:1.5;margin:3px 0}.visual .vp-vacia{color:#6e6e73;font-size:14px;font-style:italic}.visual .vp-pie{color:#6e6e73;font-size:13px;margin-top:18px}.visual h2{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.vp-va{font:400 13px Outfit,system-ui,sans-serif;color:#6e6e73;display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap}.vp-va input{width:18px;height:18px;margin:0;accent-color:#1f1b17}.vp-fuera ul,.vp-fuera .vp-vacia,.vp-fuera h2 span{opacity:.4}.vp-fuera h2 span{text-decoration:line-through}.vp-nada{font-family:Outfit,system-ui,sans-serif;color:#6e6e73}</style>';
  if (!secciones.length && !conRevision) return `${css}<section class="hoja visual"><p class="vp-nada">${esc(t('vp_nada'))}</p></section>`;
  const lista = (xs) => (xs.length ? `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="vp-vacia">${esc(t('vp_soloVista'))}</p>`);
  return `${css}<section class="hoja visual"><h1>${esc(t('vp_titulo'))}</h1><p class="vp-sub">${esc(t('vp_sub'))}</p>${
    secciones.map(([nom, xs, c]) => `<div class="vp-capa${fueraDelPDF(doc, c) ? ' vp-fuera' : ''}"><h2><span>${esc(nom)}</span><label class="vp-va"><input type="checkbox" data-capa="${c}"${fueraDelPDF(doc, c) ? '' : ' checked'}> ${esc(t('vp_va'))}</label></h2>${lista(xs)}</div>`).join('')}${
    conRevision ? `<h2>${esc(t('dvv_cambios'))}</h2>${lista(L.cambios)}` : ''}<p class="vp-pie">${esc(t('vp_pie'))}</p></section>`;
}

async function verDevolucion({ entregar = false } = {}) {
  if (!hist) return;
  if (ui.stack.length) writeBack();
  const fondo = h('div', { class: 'dlg-fondo cl-fondo dv-fondo' });
  const marco = h('iframe', { class: 'dv-hoja', title: t('devolucion') });
  const foco = h('select', { class: 'btn', 'aria-label': t('dv_foco') });
  // el menú de categorías: las del Kit que no se ocultaron, las propias, y cómo agregar u ordenar
  const menuFoco = async () => {
    const cfg = await store.settings();
    const ocultas = new Set(cfg.bloquesOcultos || []);
    const propias = (cfg.bloquesPropios || []).filter((x) => !ocultas.has(x.id));
    const actual = rootDoc().entrega?.foco?.bloque;
    const enDoc = esPropio(actual) && !propias.some((x) => x.id === actual) ? rootDoc().entrega?.bloques?.[actual] : null;
    foco.replaceChildren(h('option', { value: '', text: t('dv_focoAuto') }),
      h('optgroup', { label: t('dv_catKit') }, Object.entries(BLOQUES).filter(([b]) => !ocultas.has(b) || String(actual) === b).map(([b, x]) => h('option', { value: b, text: `${b} · ${x.nombre}` }))),
      propias.length || enDoc ? h('optgroup', { label: t('dv_catPropias') }, propias.map((x) => h('option', { value: x.id, text: x.nombre })), enDoc ? h('option', { value: actual, text: enDoc.nombre }) : null) : null,
      h('option', { value: '+', text: t('dv_catAgregar') }),
      h('option', { value: '=', text: t('dv_catOrdenar') }));
    foco.value = String(actual || '');
  };
  let E = null;
  // La hoja mide 21 cm: en pantallas angostas se achica entera para que se vea completa.
  const ajustarHoja = () => {
    const d = marco.contentDocument;
    if (!d?.documentElement) return;
    const z = Math.min(1, (marco.clientWidth - 8) / (21 / 2.54 * 96 + 24));
    d.documentElement.style.zoom = z < 1 ? String(z) : '';
  };
  window.addEventListener('resize', ajustarHoja);
  const pintar = async () => {
    E = await datosDevolucion();
    await menuFoco();
    const y = marco.contentWindow?.scrollY || 0;
    marco.onload = () => {
      const d = marco.contentDocument;
      ajustarHoja();
      marco.contentWindow.scrollTo(0, y);
      d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest?.('[data-campo]')) { e.preventDefault(); e.target.blur(); } if (e.key === 'Escape') cerrar(); });
      d.addEventListener('change', (e) => {
        const c = e.target.dataset?.capa;
        if (!c) return;
        apply(t('devolucion'), (doc) => { DV.anotar(doc, 'sinCapas.' + c, e.target.checked ? '' : true); return true; });
        pintar();
      });
      d.addEventListener('focusout', (e) => {
        const el = e.target.closest?.('[data-campo]');
        if (!el) return;
        const v = el.textContent.replace(/\s+/g, ' ').trim();
        if (v === el.dataset.v) return;
        el.dataset.v = v;
        apply(t('devolucion'), (doc) => { DV.anotar(doc, el.dataset.campo, v); return true; });
        E = null; // se recalcula al copiar, compartir o imprimir
        adelantarPDF();
      });
    };
    adelantarPDF();
    marco.srcdoc = entregaHTML(E, { editable: true }).replace('<body>', '<body>' + visualPrevia(rootDoc()));
  };
  const elegirFoco = async (v) => {
    const cfg = await store.settings();
    const propia = (cfg.bloquesPropios || []).find((x) => x.id === v);
    apply(t('dv_foco'), (doc) => {
      DV.anotar(doc, 'foco.bloque', !v ? '' : esPropio(v) ? v : Number(v));
      // la definición de una categoría propia viaja con el poema: el PDF sale igual en otro dispositivo
      if (propia) DV.anotar(doc, 'bloques.' + v, { nombre: propia.nombre, capacidad: propia.capacidad });
      return true;
    });
    pintar();
  };
  foco.onchange = async () => {
    const v = foco.value;
    if (v === '+') {
      const nombre = (await pedir(t('dv_catNombre')))?.trim().replace(/\s+/g, ' ');
      if (!nombre) { await menuFoco(); return; }
      const capacidad = (await pedir(t('dv_catCapacidad', { x: nombre }), `trabajar ${nombre.toLowerCase()}`))?.trim() || `trabajar ${nombre.toLowerCase()}`;
      const cfg = await store.settings();
      const nueva = { id: 'p-' + M.uid(), nombre, capacidad };
      await store.setSettings({ bloquesPropios: [...(cfg.bloquesPropios || []), nueva] });
      toast(t('dv_catAgregada', { x: nombre }));
      return elegirFoco(nueva.id);
    }
    if (v === '=') { await menuFoco(); return ordenarCategorias(() => menuFoco()); }
    elegirFoco(v);
  };
  const actual = async () => E || (E = await datosDevolucion());
  const b = (k, fn, cls = 'btn') => { const x = h('button', { class: cls, text: t(k) }); x.onclick = fn; return x; };
  const cerrar = () => { fondo.remove(); document.removeEventListener('keydown', tecla, true); window.removeEventListener('resize', ajustarHoja); };
  const tecla = (e) => { if (e.key === 'Escape' && !e.target.closest?.('input, select')) { e.preventDefault(); cerrar(); } };
  // el texto empieza, como el PDF, por lo que muestran las marcas; después, lo escrito
  const conVisual = (x) => {
    const d = M.normalize(M.clone(rootDoc()));
    const Lv = lecturaVisual(d, legendOf(d), { consignas: true });
    for (const c of CA.CAPAS) if (fueraDelPDF(d, c)) Lv[c] = [];
    const vis = lecturaTexto(Lv, { ...Object.fromEntries(CA.CAPAS.map((c) => [c, nombreCapa(c)])), cambios: t('dvv_cambios') });
    const base = DV.devolucionTexto(x);
    if (!vis) return base;
    const i = base.indexOf('\n\n');
    return i < 0 ? base + '\n\n' + vis + '\n' : base.slice(0, i + 2) + vis + '\n\n' + base.slice(i + 2);
  };
  const texto = async () => conVisual(await actual());
  const copiar = async () => { try { await navigator.clipboard.writeText(await texto()); toast(t('dv_copiado')); } catch { toast(t('dv_sinCopiar')); } };
  const ayuda = h('p', { class: 'dv-ayuda', text: t('dv_ayuda') });
  ayuda.onclick = () => ayuda.classList.toggle('abierta'); // en el celular, dos renglones que se abren
  const pie = h('div', { class: 'dv-pie' },
    ayuda,
    b('dv_pdf', () => verPDF()),
    b('dv_compartir', () => compartirPDF(async () => {
      const x = await actual();
      const datos = { title: `Devolución de «${x.titulo}»`, text: conVisual(x) };
      if (navigator.share) navigator.share(datos).catch((e) => { if (e?.name !== 'AbortError') copiar(); });
      else copiar();
    })),
    b('dv_copiar', copiar),
    b('dv_aLista', aLista),
    rootDoc()?.entregaSitio && envioDisponible() ? b('dv_enviar', () => enviarAlAlumno(cerrar), 'btn primary') : '',
    entregar && drive.on ? b('dv_entregar', () => { cerrar(); entregarDrive(); }, 'btn contorno') : '');
  fondo.append(h('div', { class: 'cl dv', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('devolucion') },
    h('div', { class: 'cl-cab' }, h('h2', { class: 'dv-tit', text: t('devolucion') }), h('label', { class: 'dv-foco' }, h('span', { text: t('dv_foco') }), foco), b('cerrar', cerrar)),
    marco, pie));
  fondo.addEventListener('pointerdown', (e) => { if (e.target === fondo) cerrar(); });
  document.addEventListener('keydown', tecla, true);
  document.body.append(fondo);
  await pintar();
}

// ---------- Drive ----------

const DRIVE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.4 9.1 4.5 4.5 0 0 0 7 18z"/><path d="M12 15V9m-2.5 2.5L12 9l2.5 2.5"/></svg>';

/** Muestra en la barra cómo está el poema respecto de Drive. */
function driveState(s) {
  const b = $('#drive');
  if (!b) return;
  const k = { off: 'driveConectar', subiendo: 'driveSubiendo', ok: 'driveEn', pendiente: 'drivePendiente' }[s] || 'driveConectar';
  b.dataset.state = s;
  b.innerHTML = DRIVE_ICON + `<span class="wide">${t(k)}</span>`;
  b.setAttribute('aria-label', t(k));
  b.title = t(k);
}

const driveCarpeta = (tipo) => CARPETAS[tipo] || CARPETAS.visitante;

function driveError(e) {
  console.warn(e);
  toast(String(e?.message) === 'google' ? t('driveSinGoogle') : t('driveError'));
}

/** Al dejar un poema (Biblioteca, anterior, siguiente): guardarlo y, si corresponde, subirlo. */
async function leave() {
  if (!hist) return;
  drive.preparar(); // dentro del toque, antes de esperar
  const doc = rootDoc();
  await store.flush(doc);
  if (drive.on) { avancesPendientes = false; drive.guardar(M.clone(doc), { toque: true, avances: true }).catch(driveError); }
}

// ---------- Registro en LaTeX (js/latex.js) ----------

async function latexDe(doc = hist.doc) {
  const [cfg, saves] = await Promise.all([store.settings(), store.saves(rootDoc().id)]);
  return registroLatex(doc, { legend: legendOf(doc), lang: getLangSafe(), mentor: cfg.mentor || '', version: saves.at(-1)?.n || 0, fecha: new Date().toISOString() });
}

/** Descarga un archivo de texto (en el iPad va a Archivos, en la carpeta Descargas). */
function bajarTexto(name, texto, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([texto], { type: type + ';charset=utf-8' }));
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const latex = {
  descargar: async () => { try { bajarTexto(nombreTex(hist.doc), await latexDe(), 'application/x-tex'); toast(t('latexBajado')); } catch (e) { report(e); } },
  // Safari solo deja copiar dentro del toque: se le da la promesa del texto, no el texto ya hecho
  copiar: async () => {
    const texto = latexDe();
    try {
      if (window.ClipboardItem && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': texto.then((x) => new Blob([x], { type: 'text/plain' })) })]);
      else await navigator.clipboard.writeText(await texto);
      toast(t('latexCopiado'));
    } catch { toast(t('dv_sinCopiar')); }
  },
};

/**
 * Primeros pasos: tres tarjetas cortas, una sola vez por navegador (el del alumno o el visitante),
 * cada una señalando su botón. Se vuelven a ver desde la Biblioteca.
 */
/** La copia de todo en un archivo, y se anota cuándo (para el recordatorio de la Biblioteca). */
async function descargarCopia() {
  download(`revisar-el-poema-copia-${new Date().toISOString().slice(0, 10)}.json`, await store.backup());
  await store.setSettings({ ultimaCopia: new Date().toISOString(), copiaPosponer: null });
  toast(t('copia_lista'));
}

function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---------- revisión ----------

function open(doc) {
  if (!doc) return showStart();
  store.setSettings({ ultimo: doc.id }); // «Seguí con…» en la Biblioteca
  ui.stack = [];
  hist = makeHist(doc);
  clearSel();
  ui.focus = 0;
  history.replaceState(null, '', '#p=' + encodeURIComponent(doc.id));
  tabs?.open(doc.id);
  app.classList.remove('norail');
  $('#rail').hidden = false;
  $('#views').hidden = $('#save').hidden = $('#ayuda').hidden = $('#toList').hidden = $('#drive').hidden = $('#devolucion').hidden = false;
  $('#clase').hidden = $('#claseRail').hidden = !MAT.tiene(doc.materiales);
  if (!MAT.tiene(doc.materiales)) cerrarClase();
  ui.tipo = doc.tipo;
  // el programa de Google se precarga para el mentor; un visitante (el alumno sin cuenta, el poema
  // que llega del Convivio) no contacta a Google si no toca Drive
  if (drive.on || doc.tipo !== 'visitante') drive.cargar().catch(() => {});
  drive.cfg().then((c) => driveState(!c.on ? 'off' : (c.pending || []).includes(doc.id) ? 'pendiente' : 'ok'));
  draw();
  // el alumno que abre su poema devuelto ve primero las tareas de la devolución (una sola vez por poema)
  if (!ui.esMentor && doc.devueltoAt && (doc.lista || []).some((x) => x.estado === 'pendiente')) {
    store.settings().then((c) => {
      const vistos = c.listaVista || [];
      if (vistos.includes(doc.id)) return;
      store.setSettings({ listaVista: [...vistos, doc.id].slice(-200) });
      cuaderno.ui.tab = 'lista'; cuaderno.toggle(true);
      toast(t('lista_llego'));
    });
  } else if (!document.body.classList.contains('con-convivio')) {
    // el recorrido: se ofrece una vez a quien entra por primera vez; a quien lo pidió, empieza directo
    store.settings().then((c) => {
      if (c.recorridoVisto && !c.guiaPedida) return;
      setTimeout(() => { if (!document.querySelector('.dlg-fondo')) recorrer({ invita: !c.guiaPedida, fin: () => store.setSettings({ recorridoVisto: true, guiaPedida: false }) }); }, 400);
    });
  }
  // el índice se pone al día antes de calcular el anterior y el siguiente
  convivioUpdate();
  store.put(M.clone(doc)).then(navUpdate).catch(report);
}

function makeHist(doc) {
  const hh = new History(doc);
  // la trayectoria no se deshace: deshacer cambia el Registro, y eso también queda anotado
  let genesis = doc.trayectoria || [];
  hh.on((d, label) => {
    ultimaAccion = label;
    if (label !== 'reset') { d.trayectoria = TR.record(genesis, strokeRegister(d)); genesis = d.trayectoria; }
    // dentro de un segmento, cada cambio se escribe en el poema que lo contiene
    if (ui.stack.length) writeBack();
    draw();
    store.autosave(rootDoc()).catch(report);
    if (label.startsWith('undo:')) toast(t('deshecho', { x: label.slice(5) }));
    if (label.startsWith('redo:')) toast(t('rehecho', { x: label.slice(5) }));
  });
  return hh;
}

function writeBack() {
  for (let i = ui.stack.length - 1; i >= 0; i--) {
    const child = i === ui.stack.length - 1 ? hist.doc : ui.stack[i + 1].hist.doc;
    const e = ui.stack[i].hist.doc.elab.find((x) => x.id === ui.stack[i].elabId);
    if (e) { e.doc = M.clone(child); e.doc.updated = new Date().toISOString(); }
  }
}

/** Abre un segmento en elaboración como un poema propio. */
function openElab(id) {
  const e = hist.doc.elab.find((x) => x.id === id);
  if (!e) return;
  const now = Date.now();
  if (e.lastOpen && now - Date.parse(e.lastOpen) > 3600e3) e.sessions = (e.sessions || 1) + 1;
  e.lastOpen = new Date(now).toISOString();
  ui.stack.push({ hist, elabId: id, title: hist.doc.title });
  hist = makeHist(M.clone(e.doc));
  clearSel();
  scrollTo(0, 0);
  draw();
  navUpdate();
}

function closeElab() {
  if (!ui.stack.length) return;
  writeBack();
  const top = ui.stack.pop();
  hist = top.hist;
  clearSel();
  draw();
  navUpdate();
  store.autosave(rootDoc()).catch(report);
}

async function reintegrate(id, at) {
  while (ui.stack.length && !hist.doc.elab.some((x) => x.id === id)) closeElab();
  const e = hist.doc.elab.find((x) => x.id === id);
  if (!e) return false;
  const keep = e.variant ? (await ask(t('reintegrarVariante')) ? 'nuevo' : 'original') : 'nuevo';
  let res;
  apply(t('op_reintegrar'), (d) => { res = M.reintegrate(d, id, { keep, at }); return res === true; });
  if (res === 'pendientes') toast(t('pendientes'));
  return res === true;
}

const ask = (msg) => preguntar(msg);

/** La vista Final se divide en dos columnas cuando hay lugar (el iPad apaisado, la computadora). */
const ANCHO_DIVIDIDA = 900;
function dividida() {
  return ui.view === 'cur' && main.clientWidth - 40 >= ANCHO_DIVIDIDA;
}

/** La barra entre el poema y la columna: se arrastra a izquierda o derecha; el ancho queda guardado. */
function divisor() {
  const d = h('div', { class: 'divisor', role: 'separator', 'aria-orientation': 'vertical', 'aria-label': t('moverDivisor'), tabindex: '0' }, h('span'));
  const fijar = (px) => {
    const hoja = d.parentElement;
    if (!hoja) return;
    const max = Math.max(260, hoja.clientWidth - 420);
    ui.anchoCol = Math.round(Math.min(max, Math.max(240, px)));
    hoja.style.setProperty('--ancho-col', ui.anchoCol + 'px');
  };
  const soltar = () => { store.setSettings({ anchoColumna: ui.anchoCol }); if (hist) { superpuestos(hist.doc); glosar(); ubicarSelbar(); } };
  d.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    d.setPointerCapture(e.pointerId);
    d.classList.add('activo');
    const derecha = d.parentElement.getBoundingClientRect().right;
    const mover = (ev) => fijar(derecha - ev.clientX - 6);
    const fin = () => { d.classList.remove('activo'); d.removeEventListener('pointermove', mover); d.removeEventListener('pointerup', fin); d.removeEventListener('pointercancel', fin); soltar(); };
    d.addEventListener('pointermove', mover);
    d.addEventListener('pointerup', fin);
    d.addEventListener('pointercancel', fin);
  });
  d.addEventListener('keydown', (e) => {
    const paso = e.key === 'ArrowLeft' ? 24 : e.key === 'ArrowRight' ? -24 : 0;
    if (!paso) return;
    e.preventDefault(); fijar((ui.anchoCol || d.nextElementSibling.getBoundingClientRect().width) + paso); soltar();
  });
  return d;
}

/** Tocar un cambio en Fundamentos muestra su verso en el poema (lo trae a la vista y lo marca un momento). */
function mostrarVerso(clave) {
  const fila = filaDelVerso(clave);
  if (!fila) return;
  const r = fila.getBoundingClientRect();
  if (r.top < 70 || r.bottom > innerHeight - 20) scrollBy({ top: r.top - innerHeight / 3, behavior: 'smooth' });
  fila.classList.remove('destello'); void fila.offsetWidth; fila.classList.add('destello');
}

/**
 * Al margen del poema final, en cada verso: el signo de la operación (↦ ↔ 𝆒 …), en gris si
 * todavía es la propuesta, y una barrita a la izquierda tanto más oscura cuantas más capas lo tocan
 * (resaltado, subrayado, lápiz, conceptos, operación): dónde se concentró la revisión.
 */
function margenDelPoema(doc) {
  const poema = curPoem();
  if (!poema || ui.view === 'orig') return;
  const dens = CA.densidad(CA.vista(doc, ui.capasOcultas, { blancos: true }));
  const ops = new Map();
  for (const x of FU.filas(doc)) {
    const fila = filaDelVerso(x.clave);
    if (!fila?.dataset.id || !x.ops.length) continue;
    const o = ops.get(fila.dataset.id) || { sig: [], prop: true, ops: [] };
    for (const op of x.ops) if (!o.ops.includes(op)) { o.ops.push(op); o.sig.push(OPERATORS[op].sym); }
    o.prop = o.prop && !x.confirmado;
    ops.set(fila.dataset.id, o);
  }
  const lang = getLangSafe();
  for (const l of poema.querySelectorAll('.line[data-id], .l0[data-id]')) {
    const id = l.dataset.id;
    const o = ops.get(id);
    if (o && l.classList.contains('line')) l.append(h('span', { class: 'opsig' + (o.prop ? ' propuesto' : ''), 'aria-hidden': 'true', title: o.ops.map((x) => OPERATORS[x][lang]).join(', '), text: o.sig.join('') }));
    const capas = [...(dens.get(id) || [])].map((c) => t('dens_' + c));
    if (o) capas.push(t('dens_operacion'));
    if (capas.length) l.append(h('span', { class: 'dens', 'data-n': String(Math.min(capas.length, 5)), title: capas.join(', '), 'aria-hidden': 'true' }));
  }
}

/** Con dos columnas, la barra de lo seleccionado va sobre el poema: no tapa la columna de la derecha. */
function ubicarSelbar() {
  const bar = main.querySelector(':scope > .selbar');
  if (!bar) return;
  const fp = main.querySelector('.final-dividida .fpoema');
  if (!fp) { bar.style.left = bar.style.maxWidth = ''; return; }
  const r = fp.getBoundingClientRect();
  bar.style.left = r.left + r.width / 2 + 'px';
  bar.style.maxWidth = r.width + 'px';
}

/** Lo seleccionado en el poema (un verso, palabras) enciende sus glosas: lo que se dijo de ese verso. */
function enfocarGlosas() {
  const col = main.querySelector('.fundamentos');
  if (!col) return;
  const poema = curPoem();
  const ids = new Set(ui.sel.lines);
  if (poema) for (const w of ui.sel.words) { const l = poema.querySelector(`.w[data-w="${w}"]`)?.closest('.line, .l0'); if (l?.dataset.id) ids.add(l.dataset.id); }
  let primera = null;
  for (const li of col.querySelectorAll('li.frow')) {
    const on = ids.size > 0 && ids.has(filaDelVerso(li.dataset.clave)?.dataset.id);
    li.classList.toggle('enfoco', on);
    if (on && !primera) primera = li;
  }
  // en Lista, la columna se desplaza sola hasta la glosa encendida (sin mover la página)
  const fcol = primera?.closest('.fcol:not(.glosa)');
  if (fcol) {
    const r = primera.getBoundingClientRect(), c = fcol.getBoundingClientRect();
    if (r.top < c.top || r.bottom > c.bottom) fcol.scrollTop += r.top - c.top - 40;
  }
}

/** Isotopía o color tocado en la columna: queda solo ese en el poema; tocarlo de nuevo vuelve todo. */
function soloEnLectura(color) {
  ui.soloLeer = ui.soloLeer === color ? null : color;
  draw();
}

function salirLectura() {
  const b = h('button', { type: 'button', class: 'btn', text: t('salirLectura') });
  b.onclick = () => alternarLectura(false);
  // en modo lectura no hay barras: el puntero, para señalar en clase, va junto a «Salir»
  const p = h('button', { type: 'button', class: 'btn lectura-puntero', text: t('puntero'), title: t('punteroAyuda'), 'aria-pressed': String(puntero.activo()) });
  p.onclick = () => { const si = !puntero.activo(); puntero.poner(si); if (si) toast(t('punteroAyuda')); };
  return h('div', { class: 'salir-lectura' }, p, b);
}

function alternarLectura(on = !ui.lectura) {
  ui.lectura = on;
  if (on) {
    ui.view = 'cur'; ui.mk.on = false; ui.cc.on = false; ui.glosaAbierta = null; clearSel();
    if (pencil.pen.on) pencil.toggle(false);
  }
  draw();
}

/**
 * El cambio dicho con lo justo, como un manuscrito corregido: lo que se tomó, tachado en gris, y
 * al lado lo que quedó. Un agregado, junto a su palabra vecina (en gris, sin tachar).
 * Sin flecha: → ya es el vértice de «crear» en el Registro (skill notacion).
 */
function tramoVista(x) {
  const T = (cls, text, tag = 'span') => h(tag, { class: cls, text });
  if (!x.despues) return h('span', { class: 'ftramo' }, T('fquita', FU.sinPunto(x.antes), 's'));
  const t = FU.tramo(FU.sinPunto(x.antes), FU.sinPunto(x.despues));
  if (!t.quita && !t.pone) return h('span', { class: 'ftramo' }, T('fpone', FU.sinPunto(x.despues)));
  if (!t.pone) return h('span', { class: 'ftramo' }, T('fquita', t.quita, 's'));
  if (!t.quita) return h('span', { class: 'ftramo' }, ...(t.lado === 'antes' ? [T('fctx', t.ctx), ' ', T('fpone', t.pone)] : [T('fpone', t.pone), ' ', T('fctx', t.ctx)]));
  return h('span', { class: 'ftramo' }, T('fquita', t.quita, 's'), ' ', T('fpone', t.pone));
}

// ---------- Informe de rendimiento: qué tardó y cuándo (se copia desde la Biblioteca) ----------
// Sin textos del poema: solo tiempos, la última acción y cuánto tiene el poema.
const lentos = [];
let ultimaAccion = 'inicio';
function anotarLento(ms, que) {
  const d = hist?.doc;
  const tam = d ? `${Object.keys(d.words || {}).length} pal., ${d.strokes?.length || 0} trazos, ${d.marks?.length || 0} marcas, ${d.notes?.length || 0} conceptos` : 'sin poema';
  lentos.push(`${new Date().toTimeString().slice(0, 8)}  ${String(Math.round(ms)).padStart(5)} ms  ${que} · tras «${ultimaAccion}» · vista ${ui.view}${ui.veil ? ' + verso a verso' : ''}${dividida?.() ? ' (dividida)' : ''} · ${tam}`);
  if (lentos.length > 80) lentos.shift();
}
function vigilarCongelamientos() {
  let antes = performance.now();
  setInterval(() => {
    const ahora = performance.now();
    if (!document.hidden && ahora - antes > 900) anotarLento(ahora - antes - 400, 'pantalla congelada');
    antes = ahora;
  }, 400);
}
async function informeRendimiento() {
  const n = (await store.list()).length;
  const texto = [
    'Informe de rendimiento · Revisar el poema',
    `${new Date().toISOString()} · ${navigator.userAgent}`,
    `pantalla ${innerWidth}×${innerHeight} · ${devicePixelRatio}x · ${n} poemas`,
    '',
    ...(lentos.length ? lentos : ['(nada lento anotado desde que se abrió la página)']),
  ].join('\n');
  try { await navigator.clipboard.writeText(texto); toast(t('rendCopiado')); } catch { bajarTexto('informe-rendimiento.txt', texto); }
}

function draw() {
  const t0 = performance.now();
  dibujar();
  const ms = performance.now() - t0;
  if (ms > 120) anotarLento(ms, 'dibujar');
}

function dibujar() {
  if (!hist) return;
  const doc = hist.doc;
  const inElab = ui.stack.length > 0;
  // el título y el autor van encima del poema (verso 0); la barra queda libre
  $('#title').textContent = inElab ? `${doc.title} · ${t('componenteDe', { t: ui.stack.at(-1).title })}` : '';
  document.title = (doc.title ? doc.title + ' · ' : '') + t('app');
  setBack(inElab ? t('volverAlPoema') : t('biblioteca'));
  document.querySelectorAll('#views button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === ui.view)));
  $('#undo').disabled = !hist.canUndo;
  $('#redo').disabled = !hist.canRedo;
  $('#veil').setAttribute('aria-pressed', String(ui.veil));
  $('#repesRail').setAttribute('aria-pressed', String(!!ui.repes));
  $('#pen').setAttribute('aria-pressed', String(pencil.pen.on));
  $('#marcar').setAttribute('aria-pressed', String(ui.mk.on));
  $('#conceptoRail').setAttribute('aria-pressed', String(ui.cc.on));
  $('#capasRail').setAttribute('aria-pressed', String(ui.capasOcultas.length > 0));

  const scroll = scrollY;
  const live = M.liveWords(doc);
  const home = homeLines(doc);
  const lg = legendOf(doc);
  const vd = CA.vista(doc, ui.capasOcultas, { blancos: true }); // las capas ocultas no se dibujan, pero siguen en el documento
  const blancos = new Set(CA.blancosVigentes(doc));
  const pOpts = { blancos, homeLine: home, sel: ui.sel, encabezado: !inElab, capas: capas(vd), solo: ui.mk.on ? ui.mk.solo : ui.soloLeer, rotulos: rotulos(vd), bordes: bordes(vd) };
  // el Registro dice el lápiz y las marcas, en el orden del poema
  const registroDe = (d) => { const r = strokeRegister(d); r.lines = [...r.lines, ...marcasRegister(d, lg), ...CC.conceptosRegister(d, getLangSafe())].sort((a, b) => a.v - b.v); return r; };
  let content;
  if (ui.view === 'both') {
    content = h('div', {},
      h('div', { class: 'cols two' },
        h('section', { class: 'col' }, h('h2', { text: t('inicio') }), poem(doc, 'orig', { live, blancos, encabezado: !inElab })),
        h('section', { class: 'col' }, h('h2', { text: t('final') }), poem(doc, 'cur', pOpts), leyendaVista(enUso(vd), lg, { ...pOpts, nombrar: ui.view === 'orig' ? null : nombrarIsotopia }), notasVista(vd), cuaderno.ui.on ? null : fundamentosPanel(doc), tray(doc), elabZone(doc), cuaderno.ui.on ? null : registro(doc, registroDe), trayectoria(doc, TR))),
      h('section', { class: 'sheet', style: 'margin-top:36px' }, h('h2', { class: 'col', style: 'font:500 12px var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--mute)', text: t('versoAVerso') }), versoAVerso(doc)));
  } else if (ui.view === 'orig') {
    content = h('div', { class: 'sheet' }, poem(doc, 'orig', { live, blancos, encabezado: !inElab }));
  } else if (ui.lectura) {
    // Lectura (para clase o para mostrarle al alumno): el poema con sus marcas y, al lado, lo que se
    // lee con él. Sin herramientas, sin En espera ni Elaborar, sin Registro ni Trayectoria.
    const col = [leyendaVista(enUso(vd), lg, pOpts), notasVista(vd), fundamentosPanel(doc, { glosa: ui.modoCol === 'glosa', lectura: true })].filter(Boolean);
    content = dividida()
      ? h('div', { class: 'sheet final-dividida lectura', style: ui.anchoCol ? `--ancho-col:${ui.anchoCol}px` : null },
        h('div', { class: 'fpoema' }, poem(doc, 'cur', pOpts)), divisor(),
        h('aside', { class: 'fcol' + (ui.modoCol === 'glosa' ? ' glosa' : ''), 'aria-label': t('columnaLectura') }, contenidoColumna(col, ui.modoCol === 'glosa')))
      : h('div', { class: 'sheet lectura' }, poem(doc, 'cur', pOpts), col);
  } else if (dividida()) {
    // Final con lugar a la derecha: el poema a la izquierda; a la derecha, quieta mientras se lee,
    // la columna de lo que se lee junto con el poema (marcas, notas, operadores y fundamentos).
    // Registro y Trayectoria, que no se leen a la par del poema, van abajo, uno junto al otro.
    const glosa = ui.modoCol === 'glosa';
    const col = [leyendaVista(enUso(vd), lg, { ...pOpts, nombrar: nombrarIsotopia }), notasVista(vd), cuaderno.ui.on ? null : fundamentosPanel(doc, { glosa })].filter(Boolean);
    content = h('div', { class: 'sheet final-dividida', style: ui.anchoCol ? `--ancho-col:${ui.anchoCol}px` : null },
      h('div', { class: 'fpoema' }, poem(doc, 'cur', pOpts), tray(doc), elabZone(doc), cuaderno.ui.on ? null : registro(doc, registroDe), trayectoria(doc, TR)),
      divisor(),
      h('aside', { class: 'fcol' + (glosa ? ' glosa' : ''), 'aria-label': t('columnaLectura') }, modoColumna(), col.length ? contenidoColumna(col, glosa) : h('p', { class: 'fcol-vacia', text: t('columnaVacia') })));
  } else {
    content = h('div', { class: 'sheet' }, poem(doc, 'cur', pOpts), leyendaVista(enUso(vd), lg, { ...pOpts, nombrar: ui.view === 'orig' ? null : nombrarIsotopia }), notasVista(vd), cuaderno.ui.on ? null : fundamentosPanel(doc), tray(doc), elabZone(doc), cuaderno.ui.on ? null : registro(doc, registroDe), trayectoria(doc, TR));
  }
  main.replaceChildren(...(ui.lectura ? [salirLectura(), content] : [elabBar(), ui.mk.on || ui.cc.on ? null : selBar(), ui.view === 'orig' ? null : pencil.panel(), ui.view === 'orig' ? null : marcarPanel(doc, lg), ui.view === 'orig' ? null : conceptoPanel(), content]).filter(Boolean));
  document.body.classList.toggle('lectura', ui.lectura);
  if (ui.view !== 'orig') document.body.classList.remove('enfoque');
  $('#lecturaRail').setAttribute('aria-pressed', String(ui.lectura));
  main.classList.toggle('marcando', ui.mk.on || ui.cc.on);
  avisoBlancos(doc, blancos);
  ubicarSelbar();
  plegables(main);
  superpuestos(doc, lg);
  margenDelPoema(doc);
  glosar();
  enfocarGlosas();
  cuaderno.panel(inElab ? null : doc);
  $('#cuadernoRail').setAttribute('aria-pressed', String(cuaderno.ui.on));
  applyVeil();
  verRepeticiones(doc);
  if (!inElab) tipoMenu(doc);
  scrollTo(0, scroll);
}

/**
 * Repeticiones a la vista: cada palabra con contenido que vuelve en el poema, con un recuadro de
 * color (no se confunde con resaltados ni subrayados), y debajo del poema la lista «agua ×3»; tocar
 * una la ilumina en todos sus lugares. Solo se mira: el poema no cambia.
 */
const TONOS_REP = ['#c2410c', '#0f766e', '#7c3aed', '#b45309', '#be185d', '#1d4ed8', '#4d7c0f', '#9f1239'];
function verRepeticiones(doc) {
  main.querySelector('.repes')?.remove();
  main.querySelectorAll('.w.rep').forEach((e) => { e.classList.remove('rep'); e.style.removeProperty('--rep'); });
  if (!ui.repes || ui.view === 'orig') return;
  const R = repeticiones(doc);
  const poema = main.querySelector('.poem[data-which=cur]');
  if (!poema) return;
  R.forEach((g, i) => {
    const c = TONOS_REP[i % TONOS_REP.length];
    for (const w of g.ws) { const e = poema.querySelector(`.w[data-w="${w}"]`); if (e) { e.classList.add('rep'); e.style.setProperty('--rep', c); } }
  });
  const lista = h('section', { class: 'repes', 'aria-label': t('repeticiones') },
    h('p', { class: 'repes-cab' }, h('b', { text: t('repeticiones') }), ' ', h('small', { text: R.length ? t('repes_ayuda') : t('repes_ninguna') })),
    R.length ? h('div', { class: 'repes-lista' }, R.map((g, i) => {
      const b = h('button', { class: 'chip', style: `--rep:${TONOS_REP[i % TONOS_REP.length]}` }, h('span', { class: 'repes-p', text: g.palabra }), ' ', h('small', { text: '×' + g.n }));
      b.onclick = () => destello(g.ws);
      return b;
    })) : null);
  poema.after(lista);
}

/**
 * Tipo del poema, en la barra: cerrado muestra solo el tipo y, debajo, muy chico, el nombre de
 * quien lo escribió. Abierto: Visitante, Alumno, Propio y Autor.
 */
function tipoMenu(doc) {
  const sel = $('#tipo');
  // Solo los cuatro tipos: lo que entrega un alumno llega por el Campus; las carpetas compartidas quedan en Biblioteca › Drive
  sel.replaceChildren(...B.TIPOS.map((x) => h('option', { value: x, text: t('tp_' + x) })));
  sel.value = doc.tipo;
  $('#tipoLbl').textContent = t('tp_' + doc.tipo);
  const quien = doc.author || (doc.alumno && (ui.alumnos || []).find((a) => a.id === doc.alumno)?.nombre) || '';
  $('#autor').textContent = quien || t('sinAutor');
  $('#autor').classList.toggle('vacio', !quien);
}

/** Elegir con el selector de Google la carpeta compartida de un alumno y sumarlo a la lista. */
async function nuevoAlumno() {
  const clave = PICKER_KEY || (await drive.cfg()).clave;
  if (!clave) { toast(t('faltaClave')); return null; }
  try {
    const fs = await drive.sumarAlumnos(clave);
    if (!fs) return null;
    ui.alumnos = await drive.alumnos();
    toast(fs.length === 1 ? t('alumnoAgregado', { x: fs[0].nombre }) : t('alumnosAgregados', { n: fs.length }));
    return fs[0];
  } catch (e) { driveError(e); return null; }
}

async function elegirInicio() {
  const clave = PICKER_KEY || (await drive.cfg()).clave;
  if (!clave) { toast(t('faltaClave')); return null; }
  try {
    const f = await drive.elegirInicio(clave);
    if (f) toast(t('inicioListo', { x: f.nombre }));
    return f;
  } catch (e) { driveError(e); return null; }
}

/** Barra del segmento en elaboración: de dónde salió y Reintegrar. */
function elabBar() {
  if (!ui.stack.length) return null;
  const top = ui.stack.at(-1);
  const b = h('button', { class: 'btn primary', text: t('reintegrar') });
  b.onclick = () => reintegrate(top.elabId);
  const back = h('button', { class: 'btn', text: t('volverAlPoema') });
  back.onclick = closeElab;
  return h('div', { class: 'elabbar' }, h('span', { text: t('componenteDe', { t: top.title }) + ' · ' + hist.doc.title }), back, b);
}

/** Las palabras de la selección (las de los versos elegidos, si se eligieron versos). */
function palabrasDeSel() {
  if (!ui.sel.lines.size) return [...ui.sel.words];
  const d = hist.doc;
  return [d.tit, ...d.cur].filter((l) => l && ui.sel.lines.has(l.id) && !l.gap).flatMap((l) => l.ws || []);
}

/** Bajo el poema, cuando hay palabras en blanco: cuántas y «Mostrar todo». */
function avisoBlancos(doc, blancos) {
  if (!blancos.size || ui.lectura) return;
  const poema = main.querySelectorAll('.poem');
  const ultimo = poema[poema.length - 1];
  if (!ultimo) return;
  const todo = h('button', { class: 'btn', text: t('mostrarTodo') });
  todo.onclick = () => apply(t('op_mostrarTodo'), (d) => CA.quitarBlancos(d));
  ultimo.after(h('div', { class: 'aviso-blancos' }, h('span', { text: t('enBlanco', { n: blancos.size }) }), todo));
}

/** Barra de la selección: lo mismo que los gestos, con botones, para quien no los conoce. */
function selBar() {
  const n = ui.sel.lines.size || ui.sel.words.size;
  if (!n || ui.view === 'orig') return null;
  const sel = ui.sel.lines.size ? { lines: [...ui.sel.lines] } : { words: [...ui.sel.words] };
  const b = (label, fn) => { const x = h('button', { class: 'btn', text: label }); x.onclick = fn; return x; };
  const done = () => { clearSel(); draw(); };
  return h('div', { class: 'selbar' },
    h('span', { text: t('seleccion', { n }) }),
    b(t('aEspera'), () => { apply(t('op_espera'), (d) => M.selectionToTray(d, sel) !== false); done(); }),
    b(t('elaborar'), () => { apply(t('op_elaborar'), (d) => M.elaborate(d, sel) !== null); done(); }),
    !ui.sel.lines.size && ui.sel.words.size === 1 ? b(t('reescribir'), () => { const w = [...ui.sel.words][0]; done(); const span = curPoem()?.querySelector(`.w[data-w="${w}"]`); if (span) edit(span); }) : null,
    ui.sel.lines.size === 1 ? b(t('escribirEnVerso'), () => { const l = [...ui.sel.lines][0]; done(); escribirEnVerso(l); }) : null,
    ui.sel.lines.size ? b(t('probarVariante'), () => { apply(t('op_elaborar'), (d) => M.elaborate(d, sel, { variant: true }) !== null); done(); }) : null,
    b(t('blanco'), () => { const ws = palabrasDeSel(); apply(t('op_blanco'), (d) => CA.blanco(d, ws) !== null); done(); }),
    b(t('blancoAlResto'), () => { const ws = palabrasDeSel(); apply(t('op_blanco'), (d) => CA.blancoAlResto(d, ws)); done(); }),
    b(t('ej_alEjemplario'), async () => { const f = await ejemplario.nuevaFicha(hist.doc, { ws: [...ui.sel.words], lines: [...ui.sel.lines] }); if (f) done(); }),
    b(t('quitarSeleccion'), done));
}

// ---------- Cuaderno ----------

/** Palabras de un trazo del lápiz (para mostrarlas desde el Registro). */
function palabrasTrazo(doc, s) {
  if (s.ws?.length) return s.ws;
  if (s.line) return [doc.tit, ...doc.cur].find((l) => l?.id === s.line)?.ws || [];
  if (s.type === 'nido') return [doc.tit, ...doc.cur].filter((l) => l && (l.id === s.la || l.id === s.lb)).flatMap((l) => l.ws);
  return [s.w, s.w0, s.w1, s.raw?.w].filter(Boolean);
}

/** Todas las líneas del Registro, con su tipo, para el Cuaderno (filtros y edición desde ahí). */
function registroLineas(doc) {
  const lg = legendOf(doc);
  const hex = (c) => COLORS.find((x) => x.id === c)?.hex;
  const out = [];
  const r = strokeRegister(doc);
  if (r.themes) out.push({ v: -1, tipo: 'lapiz', text: t('formaTematica') + ': ' + r.themes });
  for (const x of r.lines) {
    const s = doc.strokes.find((y) => y.id === x.id);
    out.push({ ...x, tipo: 'lapiz', nodo: sups(x.text), ws: s ? palabrasTrazo(doc, s) : [], quitable: !!s });
  }
  for (const x of marcasRegister(doc, lg)) {
    const m = doc.marks.find((y) => y.id === x.id);
    out.push({ ...x, tipo: 'marcas', color: hex(x.color), ws: m ? m.ws : [], quitable: !!m });
  }
  for (const x of CC.conceptosRegister(doc, getLangSafe())) out.push({ ...x, tipo: 'conceptos', quitable: true });
  for (const x of FU.registroFundamentos(doc, getLangSafe())) out.push({ ...x, tipo: 'fundamentos' });
  doc.schemas.forEach((e) => out.push({ v: Infinity, id: e.id, tipo: 'esquemas', text: ESQ.esquemaTexto(doc, e), ws: e.nodos.flatMap((n) => n.ws) }));
  return out.sort((a, b) => a.v - b.v);
}

/** Muestra en el poema las palabras de una anotación: un destello breve, a la vista. */
function destello(ws) {
  const els = ws.map((w) => main.querySelector(`.poem[data-which=cur] .w[data-w="${w}"]`)).filter(Boolean);
  if (!els.length) { toast(t('noEstaEnPoema')); return; }
  els[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
  els.forEach((e) => { e.classList.remove('destello'); void e.offsetWidth; e.classList.add('destello'); });
  setTimeout(() => els.forEach((e) => e.classList.remove('destello')), 1800);
}

const cuaderno = createCuaderno({
  doc: () => hist?.doc,
  apply: (label, fn) => { apply(label, fn); },
  draw: () => draw(),
  toast: (m) => toast(m),
  selWords: () => (hist ? palabrasSel(hist.doc) : []),
  clearSel: () => clearSel(),
  registroLineas,
  latex,
  avances: bajarAvances,
  fundamentos: (doc) => { const f = fundamentosPanel(doc); if (f) f.open = true; return f; },
  flash: destello,
  quitar: (id) => apply(t('quitar'), (d) => M.removeAnnotation(d, id)),
  get store() { return store; },
});

// ---------- operadores y fundamentos ----------

/** Suma al análisis de uso lo elegido y lo guarda en el navegador. */
function usar(sel) {
  ui.uso = FU.contarUso(ui.uso, sel);
  store.setSettings({ uso: ui.uso });
}

/**
 * Registro de fundamentos: por cada verso que cambió, los operadores (propuestos o
 * confirmados, con menú) y por qué (etiquetas de un menú y texto libre).
 */
function fundamentosPanel(doc, { glosa = false, lectura = false } = {}) {
  const fs = FU.filas(doc);
  if (!fs.length) return null;
  const lang = getLangSafe();
  const chip = (txt, title, fn, cls = '') => { const b = h('button', { type: 'button', class: 'chip ' + cls, title, text: txt }); b.onclick = fn; return b; };
  const menu = (label, opciones, fn) => {
    const s = h('select', { class: 'fmenu', 'aria-label': label }, h('option', { value: '', text: label }), opciones.map(([v, txt]) => h('option', { value: v, text: txt })));
    s.onchange = () => { const v = s.value; s.value = ''; if (v) fn(v); };
    return s;
  };
  // «+ Fundamento»: más usados, las nueve categorías (cada una entera o por una distinción), propios, Otro…
  const menuFundamento = (m, fn) => {
    const grupo = (label, items, fmt = (e) => e) => (items.length ? h('optgroup', { label }, items.map((e) => h('option', { value: e, text: fmt(e) }))) : null);
    const s = h('select', { class: 'fmenu', 'aria-label': t('agregarFundamento') }, h('option', { value: '', text: t('agregarFundamento') }),
      grupo(t('masUsados'), m.usadas),
      m.grupos.map((g) => grupo(g.nombre[0].toUpperCase() + g.nombre.slice(1), g.items, (e) => (e === g.nombre ? t('enGeneral', { x: e }) : e))),
      grupo(t('propios'), m.propias),
      h('option', { value: '+', text: t('otroFundamento') }));
    s.onchange = () => { const v = s.value; s.value = ''; if (v) fn(v); };
    return s;
  };
  const rows = fs.map((x) => {
    const ops = h('div', { class: 'fops' },
      x.ops.map((o) => chip(`${OPERATORS[o].sym} ${OPERATORS[o][lang]}`, t('quitarOperador'), () => apply(t('op_operador'), (d) => FU.alternarOp(d, x.clave, o)), x.confirmado ? 'op' : 'op propuesto')),
      x.confirmado ? null : h('span', { class: 'fprop', text: t('propuesto') }),
      x.confirmado ? null : chip(t('confirmar'), t('confirmarAyuda'), () => { apply(t('op_operador'), (d) => FU.confirmar(d, x.clave)); usar({ ops: x.propuestos }); }, 'ok'),
      menu(t('agregarOperador'), FU.MENU_OPS.filter((o) => !x.ops.includes(o)).map((o) => [o, `${OPERATORS[o].sym} ${OPERATORS[o][lang]}`]),
        (o) => { apply(t('op_operador'), (d) => FU.alternarOp(d, x.clave, o)); usar({ ops: [o] }); }),
      x.confirmado ? chip(t('volverPropuesto'), t('volverPropuesto'), () => apply(t('op_operador'), (d) => FU.restaurarOps(d, x.clave)), 'sutil') : null);
    const etiquetas = h('div', { class: 'fets' }, h('span', { class: 'flabel', text: t('fundamento') }),
      x.etiquetas.map((e) => { const c = FU.categoriaDe(e, ui.etiquetasCategoria); return chip(e, (c && c.nombre !== e ? c.nombre + ' · ' : '') + t('quitarFundamento'), () => apply(t('op_fundamento'), (d) => FU.alternarEtiqueta(d, x.clave, e)), 'et'); }),
      menuFundamento(FU.menuEtiquetas(ui.propias, ui.uso, x.etiquetas, ui.ocultas, ui.etiquetasCategoria),
        async (e) => {
          if (e === '+') {
            e = (await pedir(t('nuevoFundamento')))?.trim();
            if (!e) return;
            if (!ui.propias.includes(e) && !FU.ETIQUETAS.includes(e)) {
              const cat = await elegirCategoria(e);
              if (cat === null) return;
              ui.propias = [...ui.propias, e];
              if (cat) ui.etiquetasCategoria = { ...ui.etiquetasCategoria, [e]: cat };
              store.setSettings({ etiquetasPropias: ui.propias, etiquetasCategoria: ui.etiquetasCategoria });
            }
          }
          apply(t('op_fundamento'), (d) => FU.alternarEtiqueta(d, x.clave, e));
          usar({ etiquetas: [e] });
        }));
    const tx = h('textarea', { class: 'ftexto', rows: 1, placeholder: t('escribirFundamento'), 'aria-label': t('fundamento') });
    tx.value = x.texto;
    tx.onchange = () => apply(t('op_fundamento'), (d) => FU.escribir(d, x.clave, tx.value));
    const largo = x.despues ? t('pasaA', { a: FU.sinPunto(x.antes), b: FU.sinPunto(x.despues) }) : t('seSuprime', { a: FU.sinPunto(x.antes) });
    const opsTxt = x.ops.map((o) => `${OPERATORS[o].sym} ${OPERATORS[o][lang].toLowerCase()}`).join(' · ');
    const cambio = h('div', { class: 'fcambio', title: t('verEnPoema') + ' · v' + x.n + ': ' + largo }, h('b', { text: 'v' + x.n }), ' ', tramoVista(x));
    cambio.onclick = () => mostrarVerso(x.clave);
    const et = x.etiquetas.map((e) => { const c = FU.categoriaDe(e, ui.etiquetasCategoria); return h('span', { class: 'fet' }, e, c && c.nombre !== e ? h('span', { class: 'fcat', text: c.nombre }) : null); });
    const porque = et.length || x.texto
      ? [et.length ? h('span', { class: 'fres-et' }, et) : null, x.texto ? h('span', { class: 'fres-tx', text: x.texto }) : null]
      : h('span', { class: 'fres-falta', text: t('glosaFalta') });
    if (lectura || (glosa && ui.glosaAbierta !== x.clave)) {
      // glosa: un titulillo gris con el verso y la operación; debajo, lo que se tomó → lo que quedó; debajo, por qué
      const tit = h('div', { class: 'fres-tit' + (x.confirmado ? '' : ' propuesto') }, h('span', { class: 'fres-n', text: String(x.n) }), opsTxt || '—');
      const tramo = h('div', { class: 'fres-tramo' }, tramoVista(x));
      tramo.title = largo;
      const cuerpo = h(lectura ? 'div' : 'button', lectura ? { class: 'fres' } : { type: 'button', class: 'fres', title: t('glosaEditar') }, tit, tramo, h('div', { class: 'fres-porque' }, porque));
      if (!lectura) cuerpo.onclick = () => { ui.glosaAbierta = x.clave; draw(); };
      return h('li', { class: 'frow compacta', 'data-clave': x.clave }, cuerpo);
    }
    // el mismo porqué que otro verso: copia sus etiquetas y su texto
    const otros = fs.filter((y) => y.clave !== x.clave && (y.etiquetas.length || y.texto));
    const como = otros.length ? menu(t('comoEn'), otros.map((y) => [y.clave, `v${y.n} · ${[...y.etiquetas, y.texto].filter(Boolean).join(', ').slice(0, 40)}`]),
      (de) => { apply(t('op_fundamento'), (d) => FU.copiarPorque(d, de, x.clave)); usar({ etiquetas: fs.find((y) => y.clave === de)?.etiquetas || [] }); }) : null;
    const listo = glosa ? chip(t('glosaListo'), t('glosaListo'), () => { ui.glosaAbierta = null; draw(); }, 'sutil listo') : null;
    return h('li', { class: 'frow' + (glosa ? ' abierta' : ''), 'data-clave': x.clave }, cambio, ops, etiquetas, como, tx, listo);
  });
  const lista = lectura ? null : chip(t('listaEtiquetas'), t('listaEtiquetasAyuda'), () => { ui.listaUso = !ui.listaUso; draw(); }, 'sutil');
  const faltan = FU.sinPorque(fs);
  const propuestos = fs.filter((x) => !x.confirmado && x.ops.length);
  const siguiente = !lectura && faltan.length ? chip(t('sigSinPorque'), t('sigSinPorqueAyuda'), () => irAlSinPorque(faltan), 'sutil pend') : null;
  const todos = !lectura && propuestos.length > 1 ? chip(t('confirmarTodos'), t('confirmarTodosAyuda'), () => {
    apply(t('op_operador'), (d) => { propuestos.forEach((x) => FU.confirmar(d, x.clave)); return true; });
    usar({ ops: propuestos.flatMap((x) => x.propuestos) });
  }, 'ok') : null;
  const resumen = (fs.length === 1 ? t('fundResumen1') : t('fundResumen', { n: fs.length })) + (faltan.length && !lectura ? ' · ' + t('sinPorqueN', { n: faltan.length }) : '');
  return h('details', { class: 'registro plegable fundamentos' + (lectura ? ' lectura' : ''), 'data-pliegue': 'fundamentos', 'aria-label': t('fundamentos') },
    h('summary', {}, h('h3', { text: t('fundamentos') }), h('span', { class: 'tsum', text: resumen })),
    lectura ? null : h('div', { class: 'fcab' }, todos, siguiente, lista),
    ui.listaUso ? listaUso() : null,
    glosa || lectura ? null : h('p', { class: 'fayuda', text: t('fundamentosAyuda') }), h('ol', { class: glosa ? 'glosas' : null }, rows));
}

/**
 * Glosa: cada fundamento a la altura de su verso, como una nota al margen. Si dos se
 * pisarían, el de abajo baja lo justo; uno de un verso que ya no está va después del anterior.
 */
const altosGlosa = new Map();
function glosar(rehacer = true) {
  // el aire que se abrió antes en el poema se mide de nuevo cada vez
  const poema = curPoem();
  poema?.querySelectorAll('[data-aire-glosa]').forEach((l) => { l.style.marginTop = ''; l.style.removeProperty('--aire'); delete l.dataset.aireGlosa; });
  const ol = main.querySelector('.fcol.glosa ol.glosas');
  if (!ol) return;
  const base = () => ol.getBoundingClientRect().top;
  let piso = 0, abrio = false;
  for (const li of ol.children) {
    const fila = filaDelVerso(li.dataset.clave);
    // el renglón del tramo (lo tomado y lo que quedó) va a la altura de la letra del verso; el titulillo, encima
    const ancla = li.querySelector('.fres-tramo, .fcambio') || li.firstElementChild;
    const medir = () => {
      const w = fila?.querySelector('.w')?.getBoundingClientRect();
      if (!w) return piso;
      const a = ancla.getBoundingClientRect(), r = li.getBoundingClientRect();
      return w.top + w.height / 2 - base() - (a.top - r.top) - Math.min(a.height, 26) / 2;
    };
    let y = medir();
    // Si la glosa no entra a la par de su verso, el poema abre aire antes del verso (como un códice glosado).
    if (fila && y < piso - 2) {
      const d = Math.ceil(piso - y);
      fila.style.marginTop = d + 'px';
      fila.style.setProperty('--aire', d + 'px');
      fila.dataset.aireGlosa = '1';
      abrio = true;
      y = medir();
    }
    const top = Math.max(y, piso);
    li.style.top = top + 'px';
    li.classList.toggle('corrida', top - y > 12);
    // la glosa abierta se superpone a las de abajo: cuenta con el alto que tenía cerrada, así el poema no salta
    const abierta = li.classList.contains('abierta');
    if (!abierta) altosGlosa.set(li.dataset.clave, li.offsetHeight);
    piso = top + (abierta ? altosGlosa.get(li.dataset.clave) ?? 64 : li.offsetHeight) + 10;
  }
  ol.style.height = Math.max(piso, ...[...ol.children].map((li) => li.offsetTop + li.offsetHeight)) + 'px';
  // el lápiz y los conceptos siguen a las palabras: si el poema abrió aire, se vuelven a ubicar
  if (abrio && rehacer && hist) { superpuestos(hist.doc); glosar(false); }
  // si una glosa cambia de alto (se escribe en ella), las de abajo se acomodan
  if (!ol._obs && window.ResizeObserver) {
    let pend = 0;
    ol._obs = new ResizeObserver(() => { cancelAnimationFrame(pend); pend = requestAnimationFrame(() => glosar()); });
    for (const li of ol.children) ol._obs.observe(li);
  }
}

/** Lleva al siguiente cambio sin porqué (después del último visitado) y lo deja listo para escribir. */
function irAlSinPorque(faltan) {
  const i = faltan.findIndex((x) => x.clave === ui.ultimoSinPorque);
  const x = faltan[(i + 1) % faltan.length];
  ui.ultimoSinPorque = x.clave;
  if (ui.modoCol === 'glosa' && main.querySelector('.fcol.glosa')) { ui.glosaAbierta = x.clave; draw(); }
  mostrarVerso(x.clave);
  const li = main.querySelector(`.fundamentos li.frow[data-clave="${x.clave}"]`);
  if (!li) return;
  const fcol = li.closest('.fcol:not(.glosa)');
  if (fcol) { const r = li.getBoundingClientRect(), c = fcol.getBoundingClientRect(); fcol.scrollTop += r.top - c.top - 40; }
  else if (!main.querySelector('.fcol.glosa')) li.scrollIntoView({ block: 'center', behavior: 'smooth' });
  li.classList.remove('destello'); void li.offsetWidth; li.classList.add('destello');
}

/** El renglón del poema final donde quedó un verso del inicio (por sus palabras). */
function filaDelVerso(clave) {
  const l = hist?.doc?.orig.find((x) => x.id === clave);
  const poema = curPoem();
  if (!l || !poema) return null;
  const w = l.ws.map((id) => poema.querySelector(`.w[data-w="${id}"]`)).find(Boolean);
  return w?.closest('.line, .l0') || poema.querySelector(`.line[data-id="${clave}"]`);
}

/**
 * El contenido de la columna. En Glosa, las glosas van primero, a la altura de sus versos, y lo
 * demás (isotopías, notas, el encabezado de Fundamentos) después de la última, para no empujarlas.
 */
function contenidoColumna(partes, glosa) {
  if (!glosa) return partes;
  const fu = partes.find((x) => x.classList?.contains('fundamentos'));
  const ol = fu?.querySelector('ol.glosas');
  if (!ol) return partes;
  return [h('div', { class: 'fundamentos glosas-capa' }, ol), h('div', { class: 'fcol-pie' }, partes)];
}

/** Lista o Glosa: cómo se ve la columna de la derecha. */
function modoColumna() {
  const b = (modo) => {
    const x = h('button', { type: 'button', 'aria-pressed': String(ui.modoCol === modo), text: t('col_' + modo), title: t('col_' + modo + 'Ayuda') });
    x.onclick = () => { ui.modoCol = modo; ui.glosaAbierta = null; store.setSettings({ modoColumna: modo }); draw(); };
    return x;
  };
  return h('div', { class: 'seg modocol', role: 'group', 'aria-label': t('col_modo') }, b('lista'), b('glosa'));
}

/** Elegir la categoría de una etiqueta propia: las nueve en orden alfabético y «Sin categoría» (''). Null si se cancela. */
function elegirCategoria(e) {
  const ops = FU.categoriasOrdenadas().map((g) => ({ valor: g.id, texto: g.nombre }));
  return elegir(t('dondeVa', { x: e }), [...ops, { valor: '', texto: t('propios') }], ui.etiquetasCategoria[e] ?? null);
}

/**
 * Secciones plegables bajo el poema (Registro, Fundamentos, Trayectoria): cerradas
 * de entrada; cada una recuerda si quedó abierta, también al redibujar.
 */
function plegables(raiz) {
  for (const d of raiz.querySelectorAll('details[data-pliegue]')) {
    // en la columna de la derecha, Fundamentos está para leerse a la par del poema: abierto de entrada
    const k = d.dataset.pliegue + (d.closest('.fcol') ? '@col' : '');
    d.open = ui.abiertos[k] ?? !!d.closest('.fcol');
    d.addEventListener('toggle', () => {
      if ((ui.abiertos[k] ?? !!d.closest('.fcol')) === d.open) return;
      ui.abiertos = { ...ui.abiertos, [k]: d.open };
      store.setSettings({ abiertos: ui.abiertos });
    });
  }
}

/**
 * Lista de etiquetas, para ir decidiendo con el uso cuáles quedan: cada una con
 * cuántas veces se eligió; tocarla la saca del menú o la vuelve a poner.
 */
function listaUso() {
  const tb = FU.tablaUso(ui.propias, ui.uso, ui.ocultas, ui.etiquetasCategoria);
  const item = (x) => {
    const cat = x.propia ? h('span', { class: 'cat', role: 'button', tabindex: '0', title: t('cambiarCategoria'), 'aria-label': t('cambiarCategoria'), text: '⋯' }) : null;
    const b = h('button', { type: 'button', class: 'luso' + (x.visible ? '' : ' fuera') + (x.propia ? ' propia' : ''), 'aria-pressed': String(x.visible), title: t(x.visible ? 'sacarDelMenu' : 'ponerEnMenu') },
      h('span', { class: 'cuadro', 'aria-hidden': 'true' }), x.e, x.n ? h('span', { class: 'n', text: String(x.n) }) : null, cat);
    if (cat) cat.onclick = async (ev) => {
      ev.stopPropagation();
      const c = await elegirCategoria(x.e);
      if (c === null) return;
      const m = { ...ui.etiquetasCategoria };
      if (c) m[x.e] = c; else delete m[x.e];
      ui.etiquetasCategoria = m;
      store.setSettings({ etiquetasCategoria: m });
      draw();
    };
    b.onclick = () => {
      ui.ocultas = x.visible ? [...ui.ocultas, x.e] : ui.ocultas.filter((e) => e !== x.e);
      store.setSettings({ ocultas: ui.ocultas });
      draw();
    };
    return b;
  };
  const fila = (nombre, items) => h('div', { class: 'lgrupo' }, h('span', { class: 'lnombre', text: nombre }), items.map(item));
  const copiar = h('button', { type: 'button', class: 'chip', text: t('copiarLista') });
  copiar.onclick = async () => {
    try { await navigator.clipboard.writeText(FU.usoTexto(FU.tablaUso(ui.propias, ui.uso, ui.ocultas, ui.etiquetasCategoria), getLangSafe())); toast(t('listaCopiada')); }
    catch { toast(t('dv_sinCopiar')); }
  };
  const ops = h('div', { class: 'lgrupo' }, h('span', { class: 'lnombre', text: t('operadores') }),
    tb.ops.map((x) => h('span', { class: 'luso op' }, `${OPERATORS[x.o].sym} ${OPERATORS[x.o][getLangSafe()]}`, x.n ? h('span', { class: 'n', text: String(x.n) }) : null)));
  return h('div', { class: 'listauso' }, h('p', { class: 'fayuda', text: t('listaEtiquetasAyuda') }),
    tb.grupos.map((g) => fila(g.nombre, g.items)), tb.propias.length ? fila(t('propios'), tb.propias) : null, ops,
    h('div', { class: 'row' }, copiar));
}

// ---------- marcar: resaltado y subrayado ----------

/** La leyenda del poema: la que viaja con él o, si todavía no tiene, la del navegador (Revisión de partida). */
function legendOf(doc) {
  if (doc?.legend?.colors) return mergeLegend(doc.legend);
  return ui.legend ? mergeLegend(ui.legend) : leyenda('revision');
}

/** Cambia la leyenda del poema (se puede deshacer) y la deja como la del navegador para los próximos. */
function cambiarLeyenda(lg) {
  apply(t('op_leyenda'), (d) => { d.legend = M.clone(lg); });
  ui.legend = M.clone(lg);
  store.setSettings({ legend: ui.legend });
}

/** Cambia solo la leyenda de este poema (los nombres de sus isotopías no pasan a los demás). */
function leyendaDelPoema(lg, label = t('op_leyenda')) {
  apply(label, (d) => { d.legend = M.clone(lg); });
}

/** Nombre de una isotopía, escrito debajo del poema. */
function nombrarIsotopia(color, nombre) {
  const lg = legendOf(hist.doc);
  if ((lg.colors[color]?.label || '') === nombre) return;
  lg.colors[color] = { ...lg.colors[color], label: nombre };
  leyendaDelPoema(lg, t('op_nombreIsotopia'));
}

/** Paleta de Marcar: tipo, colores con su nombre, estilo del subrayado, quitar, solo este color, leyenda. */
function marcarPanel(doc, lg) {
  if (!ui.mk.on) return null;
  const mk = ui.mk;
  const set = (patch) => { Object.assign(mk, patch); draw(); };
  const pb = (label, pressed, fn, kids, extra = {}) => {
    const b = h('button', { type: 'button', class: 'pb wide', title: label, 'aria-pressed': pressed == null ? null : String(!!pressed), ...extra }, kids ?? label);
    b.onclick = fn;
    return b;
  };
  const row = (cls, ...kids) => h('div', { class: 'prow ' + cls }, ...kids);
  const tipos = row('tools',
    pb(t('resaltar'), mk.type === 'resaltado' && !mk.quitar, () => set({ type: 'resaltado', quitar: false })),
    pb(t('subrayar'), mk.type === 'subrayado' && !mk.quitar, () => set({ type: 'subrayado', quitar: false })),
    pb(t('borrarMarca'), mk.quitar, () => set({ quitar: !mk.quitar })),
    h('span', { class: 'psep' }),
    pb(t('soloEsteColor'), !!mk.solo, () => set({ solo: mk.solo ? null : mk.color })),
    // el color elegido forma una isotopía: sus palabras, en todo el poema, van bajo un nombre
    mk.type === 'resaltado' && !mk.quitar ? pb(t('esIsotopia'), lg.colors[mk.color]?.kind === 'isotopia', () => {
      const n = M.clone(lg);
      n.colors[mk.color] = { ...n.colors[mk.color], kind: n.colors[mk.color]?.kind === 'isotopia' ? 'libre' : 'isotopia' };
      leyendaDelPoema(n);
    }) : null,
    h('span', { class: 'psp' }),
    pb(t('cerrarMarcar'), null, () => set({ on: false, solo: null, nombres: false })));
  const colores = row('colores', COLORS.map((c) => {
    const nombre = colorLabel(lg, c.id);
    return pb(nombre, mk.color === c.id && !mk.quitar, () => set({ color: c.id, quitar: false, solo: mk.solo ? c.id : null }),
      [h('span', { class: 'sw', style: `background:${c.hex}` }), h('span', { class: 'cn', text: nombre })], { class: 'pb wide color' });
  }));
  const estilos = mk.type === 'subrayado' && !mk.quitar
    ? row('styles', h('span', { class: 'plabel', text: t('estilo') }), STYLES.map((st) => pb(t('st_' + st), mk.style === st, () => set({ style: st }))))
    : null;
  const sel = h('select', { 'aria-label': t('leyenda') }, LEYENDAS.map((id) => h('option', { value: id, text: t('ly_' + id) })));
  sel.value = lg.id || 'revision';
  sel.onchange = () => cambiarLeyenda(leyenda(sel.value));
  const ley = row('ley', h('span', { class: 'plabel', text: t('leyenda') }), sel,
    pb(t('nombres'), mk.nombres, () => set({ nombres: !mk.nombres })));
  const nombres = mk.nombres ? row('nombres', COLORS.map((c) => {
    const i = h('input', { value: lg.colors[c.id]?.label || '', placeholder: c.name.es, 'aria-label': t('nombreColor', { c: c.name.es }), autocomplete: 'off' });
    i.onchange = () => { const n = M.clone(lg); n.colors[c.id] = { ...n.colors[c.id], label: i.value.trim() }; cambiarLeyenda(n); };
    i.onkeydown = (e) => { if (e.key === 'Enter') i.blur(); };
    // qué hace el color: nada más que nombrar, elaborar una cadena isotópica o tender un hilo en el margen
    const k = h('select', { 'aria-label': t('usoColor', { c: c.name.es }) }, ['libre', 'isotopia', 'hilo'].map((x) => h('option', { value: x, text: t('kd_' + x) })));
    k.value = lg.colors[c.id]?.kind || 'libre';
    k.onchange = () => { const n = M.clone(lg); n.colors[c.id] = { ...n.colors[c.id], kind: k.value }; cambiarLeyenda(n); };
    return h('label', { class: 'nombre' }, h('span', { class: 'sw', style: `background:${c.hex}` }), i, k);
  })) : null;
  return h('div', { class: 'penpanel mkpanel', role: 'toolbar', 'aria-label': t('marcar') }, colores, tipos, estilos, ley, nombres,
    h('p', { class: 'mkayuda', text: t('marcarAyuda') }));
}

/** Palabras de la selección: los versos elegidos se marcan enteros (el título es el verso 0). */
function palabrasSel(doc) {
  if (ui.sel.words.size) return [...ui.sel.words];
  return [doc.tit, ...doc.cur].filter((l) => l && ui.sel.lines.has(l.id) && l.ws).flatMap((l) => l.ws);
}

/** Al soltar el dedo con Marcar abierto, lo seleccionado queda marcado (o se le quitan las marcas). */
function aplicarMarca(type = ui.mk.type) {
  const doc = hist.doc;
  const ws = palabrasSel(doc);
  clearSel();
  let cambio = false;
  if (ws.length) {
    const lg = legendOf(doc);
    if (ui.mk.quitar) cambio = apply(t('op_borrarMarca'), (d) => borrarMarcas(d, ws) > 0);
    else cambio = apply(t(type === 'subrayado' ? 'op_subrayar' : 'op_resaltar'), (d) => {
      if (!d.legend) d.legend = M.clone(lg); // la leyenda viaja con el poema
      return marcar(d, { type, color: ui.mk.color, style: ui.mk.style, ws }) !== null;
    });
  }
  if (!cambio) draw(); // si cambió, el historial ya redibujó: dibujar dos veces hacía lento cada marca
}

function abrirMarcar(on = !ui.mk.on) {
  if (on && ui.view === 'orig') ui.view = 'cur';
  if (on) mostrarCapas(['resaltado', 'subrayado']);
  ui.mk.on = on;
  if (on) Object.assign(ui.cc, { on: false, a: null });
  if (!on) Object.assign(ui.mk, { solo: null, nombres: false });
  if (on && pencil.pen.on) pencil.toggle(false);
  else draw();
}

/**
 * La selección cambia mientras el dedo recorre: se repinta solo lo seleccionado y la
 * barra de la selección, no la página entera (redibujar todo en cada movimiento trababa el iPad).
 */
function pintarSel() {
  const p = curPoem();
  if (!p) return draw();
  p.querySelectorAll('.w').forEach((e) => e.classList.toggle('sel', ui.sel.words.has(e.dataset.w)));
  p.querySelectorAll('.line').forEach((e) => e.classList.toggle('sel-line', ui.sel.lines.has(e.dataset.id)));
  enfocarGlosas();
  const vieja = main.querySelector(':scope > .selbar');
  const nueva = ui.mk.on || ui.cc.on ? null : selBar();
  if (vieja && nueva) vieja.replaceWith(nueva);
  else if (vieja) vieja.remove();
  else if (nueva) {
    const eb = main.querySelector(':scope > .elabbar');
    if (eb) eb.after(nueva); else main.prepend(nueva);
  }
  ubicarSelbar();
}

/** Lo que se dibuja encima del poema después de ubicar las palabras: lápiz, hilos y Concepto. */
function superpuestos(doc, lg = legendOf(doc)) {
  superponer(curPoem(), CA.vista(doc, ui.capasOcultas, { blancos: true }), lg, pencil, { tenue: ui.mk.on && !!ui.mk.solo });
}

/** Lápiz, hilos y conceptos sobre un poema ya ubicado (el de la pantalla o el del PDF). */
function superponer(p, doc, lg, lapiz, { tenue = false } = {}) {
  if (!p) return;
  // el aire que pidieron los nombres de Concepto se recalcula en cada dibujo
  for (const le of p.querySelectorAll('[data-rotaire]')) { le.style.paddingTop = ''; delete le.dataset.rotaire; }
  const margen = Object.values(lg?.colors || {}).filter((c) => c.kind === 'hilo').length;
  for (let k = 0; k < 2; k++) {
    lapiz.render(p, doc);
    hilos(p, doc, lg);
    const falta = conceptosVista(p, doc, { tenue, margen });
    if (!falta?.size || k) break;
    for (const [le, px] of falta) { le.style.paddingTop = parseFloat(getComputedStyle(le).paddingTop) + px + 'px'; le.dataset.rotaire = '1'; }
  }
}

// ---------- PDF de los avances ----------

// un lápiz aparte, solo para dibujar fuera de la pantalla (no toca el de la pantalla ni sus gestos)
let docPDF = null;
const pencilPDF = createPencil({ doc: () => docPDF, apply: () => {}, toast: () => {}, redraw: () => {} });

/** Dibuja un estado del poema fuera de la pantalla, con fondo claro, y toma su escena. */
async function escenaDe(doc, ocultas = []) {
  const vd = CA.vista(doc, ocultas);
  const lg = legendOf(doc);
  docPDF = vd;
  const cont = h('div', { class: 'escena-pdf', 'aria-hidden': 'true' },
    poem(vd, 'cur', { encabezado: true, capas: capas(vd), rotulos: rotulos(vd), bordes: bordes(vd), sel: { lines: new Set(), words: new Set() } }),
    leyendaVista(enUso(vd), lg, {}), notasVista(vd));
  document.body.append(cont);
  try {
    await document.fonts?.ready;
    superponer(cont.querySelector('.poem'), vd, lg, pencilPDF);
    return capturar(cont);
  } finally { cont.remove(); docPDF = null; }
}

const nombreCapa = (c) => t('capa_' + c).split(' (')[0];

/**
 * El PDF de los avances de un poema: cada guardado como se veía (sin repetir los que no cambian)
 * y, si el último tiene más de una capa, una página por capa. Sin guardados, el estado de ahora.
 */
async function avancesDe(doc = rootDoc()) {
  const saves = await store.saves(doc.id);
  // los guardados y, si cambió algo después del último (o no hay ninguno), lo que está en pantalla
  const lista = avancesConAhora(saves, M.clone(doc), (d) => huella(M.normalize(M.clone(d))));
  const paginas = [];
  const ahora = new Date().toISOString();
  const nombre = (sv) => (sv.ahora ? t('sinGuardar') : t('avanceN', { n: sv.n }));
  // entre página y página la pantalla respira: el armado no la deja congelada de un tirón
  const respirar = () => new Promise((r) => setTimeout(r, 30));
  for (const sv of lista) { await respirar(); paginas.push({ titulo: nombre(sv), sub: fechaLarga(sv.at || ahora), escena: await escenaDe(M.normalize(sv.doc)) }); }
  const ult = M.normalize(lista.at(-1).doc);
  const n = CA.cuantas(ult);
  const hay = CA.CAPAS.filter((c) => n[c]);
  if (hay.length > 1) {
    for (const c of hay) {
      await respirar();
      paginas.push({ titulo: nombre(lista.at(-1)) + ' · ' + nombreCapa(c), sub: t('vistaPorCapas'), escena: await escenaDe(ult, CA.CAPAS.filter((x) => x !== c)) });
    }
  }
  const bytes = await avancesPDF({ titulo: doc.title || t('sinTitulo'), autor: doc.author || '', anio: new Date().getFullYear(), paginas }, await cargarLibreria());
  return { name: nombreAvances(doc.title), bytes };
}

/**
 * La devolución visual: el poema con toda la revisión y, si hay más de un tipo de marca, una página
 * por cada uno; debajo de cada vista, lo que muestra. Sin marcas ni cambios, no hay nada que ver: null.
 * conRevision: los cambios ya van en la revisión comparada; si no, se dicen en la primera página.
 */
async function laminaDe(doc, { conRevision = false } = {}) {
  const d = M.normalize(M.clone(doc));
  const n = CA.cuantas(d);
  const hay = CA.CAPAS.filter((c) => n[c] && !fueraDelPDF(d, c));
  const lg = legendOf(d);
  const L = lecturaVisual(d, lg, { consignas: true });
  const cambios = conRevision ? [] : L.cambios;
  if (!hay.length && !cambios.length) return null;
  const fecha = fechaLarga(new Date().toISOString());
  const fuera = CA.CAPAS.filter((c) => fueraDelPDF(d, c));
  const primera = { titulo: t('laminaPoema'), sub: fecha, escena: await escenaDe(d, fuera.length ? fuera : undefined) };
  if (hay.length === 1) Object.assign(primera, { rotulo: t('dvv_vista'), notas: [...L[hay[0]], ...cambios] });
  // con varias capas, la primera página dice qué hay en cada una de las siguientes (un índice)
  else if (hay.length) Object.assign(primera, { rotulo: t('dvv_leer'), notas: [t('dvv_todo'), ...hay.map((c, i) => t(n[c] === 1 ? 'dvv_indice1' : 'dvv_indice', { p: i + 2, capa: nombreCapa(c), n: n[c] })), ...cambios] });
  else Object.assign(primera, { rotulo: t('dvv_cambios'), notas: cambios });
  const paginas = [primera];
  if (hay.length > 1) {
    for (const [i, c] of hay.entries()) {
      await new Promise((r) => setTimeout(r, 30)); // la pantalla respira entre página y página
      if (pasoVisible) toast(t('dvv_paso', { n: i + 2, m: hay.length + 1 }));
      paginas.push({ titulo: nombreCapa(c), sub: fecha, escena: await escenaDe(d, CA.CAPAS.filter((x) => x !== c)), rotulo: t('dvv_vista'), notas: L[c].length ? L[c] : [t('vp_soloVista')] });
    }
  }
  // al final, cada guardado del mentor como se veía: el recorrido de la revisión. Lo de pantalla ya
  // está en las primeras páginas, así que no se repite (ni el guardado que coincide con él).
  const previos = avancesConAhora(await store.saves(doc.id).catch(() => []), d, (x) => huella(M.normalize(M.clone(x)))).filter((x) => !x.ahora && huella(M.normalize(M.clone(x.doc))) !== huella(d));
  for (const [i, sv] of previos.entries()) {
    await new Promise((r) => setTimeout(r, 30));
    paginas.push({ titulo: t('avanceN', { n: sv.n }), sub: fechaLarga(sv.at), escena: await escenaDe(M.normalize(sv.doc), fuera.length ? fuera : undefined), rotulo: i ? undefined : t('dvv_avances'), notas: i ? undefined : [t(previos.length === 1 ? 'dvv_avances1' : 'dvv_avancesN', { n: previos.length })] });
  }
  return avancesPDF({ titulo: doc.title || t('sinTitulo'), nombre: `Devolución de «${doc.title || t('sinTitulo')}»`, autor: doc.author || '', anio: new Date().getFullYear(), paginas }, await cargarLibreria());
}

async function bajarAvances() {
  if (!hist) return;
  toast(t('avancesPreparando'));
  try {
    const { name, bytes } = await avancesDe();
    bajarTexto(name, bytes, 'application/pdf');
    toast(t('avancesListo'));
  } catch (e) { report(e); }
}

// ---------- Capas: ver, ocultar, borrar ----------

function mostrarCapas(cs) {
  if (!cs.some((c) => ui.capasOcultas.includes(c))) return;
  ui.capasOcultas = ui.capasOcultas.filter((c) => !cs.includes(c));
  store.setSettings({ capasOcultas: ui.capasOcultas });
}

/**
 * Panel de capas: cada una (resaltado, subrayado, lápiz, conceptos) se puede ocultar para mirar
 * otra cosa, sin perderla, o borrar entera (se deshace). Abajo, «Dejar solo el original».
 */
function panelCapas() {
  if (!hist) return;
  const fondo = h('div', { class: 'dlg-fondo' });
  const caja = h('div', { class: 'dlg capas', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('capas') });
  const lista = h('ul', { class: 'cats-lista' });
  const guardar = () => { store.setSettings({ capasOcultas: ui.capasOcultas }); draw(); };
  const pintar = () => {
    const n = CA.cuantas(hist.doc);
    lista.replaceChildren(...CA.CAPAS.map((c) => {
      const ver = h('input', { type: 'checkbox', 'aria-label': t('capaVer', { x: t('capa_' + c) }) });
      ver.checked = !ui.capasOcultas.includes(c);
      ver.onchange = () => { ui.capasOcultas = ver.checked ? ui.capasOcultas.filter((x) => x !== c) : [...ui.capasOcultas, c]; guardar(); };
      const borrar = h('button', { class: 'chip sutil', text: t('capaBorrar'), disabled: n[c] ? null : true });
      borrar.onclick = async () => {
        if (!(await preguntar(t('capaBorrarP', { x: t('capa_' + c), n: n[c] }), { si: t('capaBorrar') }))) return;
        apply(t('op_borrarCapa', { x: t('capa_' + c) }), (d) => CA.borrarCapa(d, c));
        pintar();
      };
      return h('li', {}, h('label', {}, ver, h('span', { text: t('capa_' + c) }), h('span', { class: 'cuenta', text: String(n[c]) })), borrar);
    }));
  };
  pintar();
  const original = h('button', { class: 'btn', text: t('soloOriginal') });
  original.onclick = async () => {
    if (!(await preguntar(t('soloOriginalP'), { si: t('soloOriginal') }))) return;
    if (ui.stack.length) closeElab();
    ui.capasOcultas = [];
    store.setSettings({ capasOcultas: [] });
    apply(t('op_soloOriginal'), (d) => { CA.soloOriginal(d); return true; });
    cerrar();
  };
  const ok = h('button', { class: 'btn primary', text: t('aceptar') });
  const cerrar = () => fondo.remove();
  ok.onclick = cerrar;
  fondo.addEventListener('pointerdown', (e) => { if (e.target === fondo) cerrar(); });
  caja.append(h('p', { text: t('capasAyuda') }), lista, h('div', { class: 'row' }, original, ok));
  fondo.append(caja);
  document.body.append(fondo);
}

// ---------- Concepto ----------

/** Menú de conceptos: primero los más usados, después el resto y los propios. */
/** El menú de conceptos como lo dejó la persona (orden, quitados, propios), con el uso. */
function menuConceptos() {
  return { orden: ui.conceptosOrden, quitados: ui.conceptosQuitados, propios: ui.conceptosPropios, uso: ui.usoConceptos };
}

function guardarMenuConceptos(m) {
  ui.conceptosOrden = m.orden || [];
  ui.conceptosQuitados = m.quitados || [];
  ui.conceptosPropios = m.propios || [];
  store.setSettings({ conceptosOrden: ui.conceptosOrden, conceptosQuitados: ui.conceptosQuitados, conceptosPropios: ui.conceptosPropios });
}

const nombreDe = (c) => (c ? CC.nombreConcepto(c, getLangSafe()) : t('sinConcepto'));

/**
 * Menú de conceptos: una lista que se acomoda a mano. Las tres barritas de la derecha se arrastran
 * para subir o bajar un concepto; deslizar un renglón hacia la izquierda lo quita (con Deshacer);
 * abajo se escribe uno nuevo. Tocar un nombre lo elige.
 */
function menuConceptosVista() {
  const cc = ui.cc;
  const lista = CC.listaConceptos(menuConceptos());
  const elegir = (c) => { cc.concepto = c; cc.menu = false; draw(); };
  const asa = () => h('span', { class: 'asa', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
  const ul = h('ul', { class: 'ccmenu-lista' },
    cc.kind === 'nota' ? h('li', { class: 'fijo' + (!cc.concepto ? ' actual' : ''), 'data-c': '' }, h('span', { class: 'nombre', text: t('sinConcepto') })) : null,
    lista.map((c) => h('li', { class: c === cc.concepto ? 'actual' : null, 'data-c': c }, h('span', { class: 'nombre', text: nombreDe(c) }), asa())));
  // el orden como se ve ahora (después de mover, sin esperar otro dibujo)
  const ordenVisto = () => [...ul.children].filter((x) => !x.classList.contains('fijo')).map((x) => x.dataset.c);
  let g = null;
  ul.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    g = { li, id: e.pointerId, x: e.clientX, y: e.clientY, modo: e.target.closest('.asa') && !li.classList.contains('fijo') ? 'mover' : null };
    li.setPointerCapture(e.pointerId);
    if (g.modo === 'mover') { li.classList.add('arrastrando'); e.preventDefault(); }
  });
  ul.addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (g.modo === 'mover') {
      // el renglón se pone donde está el dedo
      const otro = [...ul.children].find((x) => x !== g.li && !x.classList.contains('fijo') && (() => { const r = x.getBoundingClientRect(); return e.clientY > r.top && e.clientY < r.bottom; })());
      if (otro) { const r = otro.getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) otro.before(g.li); else otro.after(g.li); }
      return;
    }
    if (!g.modo && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) && dx < 0 && !g.li.classList.contains('fijo')) g.modo = 'quitar';
    if (!g.modo && Math.abs(dy) > 10) g.modo = 'nada'; // se desplaza la lista
    if (g.modo === 'quitar') { g.li.style.transform = `translateX(${Math.min(0, dx)}px)`; g.li.style.opacity = String(Math.max(0.25, 1 + dx / 220)); }
  });
  const fin = (e, cancelado) => {
    if (!g || e.pointerId !== g.id) return;
    const { li, modo } = g;
    const dx = e.clientX - g.x;
    g = null;
    e.stopPropagation();
    if (modo === 'mover') {
      li.classList.remove('arrastrando');
      guardarMenuConceptos({ ...menuConceptos(), orden: ordenVisto() });
      return;
    }
    if (modo === 'quitar') {
      if (cancelado || dx > -90) { li.style.transform = li.style.opacity = ''; return; }
      const antes = menuConceptos(), id = li.dataset.c;
      guardarMenuConceptos(CC.quitarConcepto({ ...antes, orden: ordenVisto() }, id));
      if (cc.concepto === id) cc.concepto = CC.listaConceptos(menuConceptos())[0] || '';
      draw();
      toast(t('conceptoQuitado', { x: nombreDe(id) }), { label: t('deshacer'), run: () => { guardarMenuConceptos(antes); draw(); } });
      return;
    }
    if (!modo && !cancelado) elegir(li.dataset.c);
  };
  ul.addEventListener('pointerup', (e) => fin(e, false));
  ul.addEventListener('pointercancel', (e) => fin(e, true));
  const nuevo = h('input', { class: 'ccnuevo', placeholder: t('escribirConcepto'), 'aria-label': t('escribirConcepto'), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  nuevo.onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const { m, id } = CC.agregarAlMenu(menuConceptos(), nuevo.value, ordenVisto());
    if (!id) return;
    guardarMenuConceptos(m);
    elegir(id);
  };
  return h('div', { class: 'ccmenu' }, ul, nuevo, h('p', { class: 'ccmenu-ayuda', text: t('menuConceptosAyuda') }));
}

/** Paleta de Concepto: qué se pone (titulillo, recuadro, conexión, nota) y con qué concepto. */
function conceptoPanel() {
  if (!ui.cc.on) return null;
  const cc = ui.cc;
  const set = (patch) => { Object.assign(cc, patch); draw(); };
  const pb = (label, pressed, fn) => { const b = h('button', { type: 'button', class: 'pb wide', title: label, 'aria-pressed': pressed == null ? null : String(!!pressed) }, label); b.onclick = fn; return b; };
  const row = (cls, ...kids) => h('div', { class: 'prow ' + cls }, ...kids);
  const clases = row('tools', CC.CLASES.map((k) => pb(t('cc_' + k), cc.kind === k, () => set({ kind: k, a: null, concepto: k === 'nota' ? '' : cc.concepto || CC.listaConceptos(menuConceptos())[0] || '' }))),
    h('span', { class: 'psp' }), pb(t('cerrarConcepto'), null, () => abrirConcepto(false)));
  const actual = cc.kind === 'nota' && !cc.concepto ? '' : cc.concepto;
  const boton = h('button', { type: 'button', class: 'ccelegir', 'aria-expanded': String(!!cc.menu), 'aria-label': t('concepto') }, h('span', { text: nombreDe(actual) }), h('span', { class: 'flecha', 'aria-hidden': 'true' }));
  boton.onclick = () => set({ menu: !cc.menu });
  const ayuda = cc.kind === 'conexion' && cc.a ? t('ccAyuda_conexion2') : t('ccAyuda_' + cc.kind);
  const cancelar = cc.a ? pb(t('cancelar'), null, () => set({ a: null })) : null;
  return h('div', { class: 'penpanel mkpanel ccpanel', role: 'toolbar', 'aria-label': t('concepto') }, clases,
    row('ley', h('span', { class: 'plabel', text: t('concepto') }), boton, cancelar),
    cc.menu ? menuConceptosVista() : null,
    h('p', { class: 'mkayuda', text: ayuda }));
}

function abrirConcepto(on = !ui.cc.on) {
  if (on && ui.view === 'orig') ui.view = 'cur';
  if (on) mostrarCapas(['conceptos']);
  Object.assign(ui.cc, { on, a: null });
  if (on) Object.assign(ui.mk, { on: false, solo: null, nombres: false });
  if (on && pencil.pen.on) pencil.toggle(false);
  else draw();
}

/** Al soltar el dedo con Concepto abierto: lo seleccionado recibe la anotación elegida. */
async function aplicarConcepto() {
  const doc = hist.doc;
  const ws = palabrasSel(doc);
  clearSel();
  if (!ws.length) { draw(); return; }
  const cc = ui.cc;
  const concepto = cc.kind === 'nota' ? cc.concepto || '' : cc.concepto || CC.listaConceptos(menuConceptos())[0] || '';
  if (cc.kind === 'conexion' && !cc.a) { cc.a = ws; draw(); destello(ws); return; }
  let texto;
  if (cc.kind === 'nota') {
    draw();
    texto = (await pedir(t('textoNota')))?.trim();
    if (!texto) return;
  }
  const datos = { kind: cc.kind, concepto, texto, ws: cc.kind === 'conexion' ? cc.a : ws, ws2: cc.kind === 'conexion' ? ws : undefined };
  cc.a = null;
  let hecho = false;
  apply(t('op_concepto'), (d) => (hecho = !!CC.agregarConcepto(d, datos)));
  if (hecho && concepto) {
    ui.usoConceptos = { ...ui.usoConceptos, [concepto]: (ui.usoConceptos[concepto] || 0) + 1 };
    store.setSettings({ usoConceptos: ui.usoConceptos });
  }
  draw();
}

/** Tocar un nombre de Concepto (o una nota) lo cambia. */
async function renombrarConcepto(id) {
  const n = (hist.doc.notes || []).find((x) => x.id === id);
  if (!n) return;
  const nota = n.kind === 'nota';
  const v = await pedir(t(nota ? 'textoNota' : 'nombreConcepto'), nota ? n.texto : CC.nombreConcepto(n.concepto, getLangSafe()));
  if (v == null) return;
  // un nombre del menú vuelve a su clave (así sigue traduciéndose)
  const clave = nota ? v : Object.keys(CC.CONCEPTOS).find((k) => CC.nombreConcepto(k, getLangSafe()) === v.trim()) || v;
  apply(t('op_concepto'), (d) => CC.renombrarConcepto(d, id, clave));
}

function applyVeil() {
  main.querySelectorAll('.poem').forEach((p) => {
    p.classList.toggle('veil', ui.veil);
    const lines = [...p.querySelectorAll('.line')];
    if (!lines.length) return;
    ui.focus = Math.max(0, Math.min(ui.focus, lines.length - 1));
    lines.forEach((l, i) => l.classList.toggle('focus', i === ui.focus));
  });
  if (ui.veil && soloEnFoco()) pintarSel();
}

/** El verso enfocado del poema actual, o null si Verso a verso está apagado. */
function versoEnFoco() {
  return ui.veil ? main.querySelector('.poem[data-which=cur] .line.focus') : null;
}

/**
 * En Verso a verso solo se trabaja sobre el verso enfocado: lo opacado no se selecciona,
 * ni se marca, ni se subraya. Quita de la selección lo que quedó afuera; dice si quitó algo.
 */
function soloEnFoco() {
  const l = versoEnFoco();
  if (!l) return false;
  const propias = new Set([...l.querySelectorAll('.w')].map((el) => el.dataset.w));
  const n = ui.sel.words.size + ui.sel.lines.size;
  ui.sel.words = new Set([...ui.sel.words].filter((w) => propias.has(w)));
  ui.sel.lines = new Set([...ui.sel.lines].filter((id) => id === l.dataset.id));
  return ui.sel.words.size + ui.sel.lines.size !== n;
}

/**
 * En Verso a verso, apoyar el dedo (o el lápiz) sobre otro verso solo cambia el foco:
 * no empieza ningún gesto, ni selección, ni trazo. Se decide por la altura, así también
 * cuenta el blanco entre versos y el que queda a los costados.
 */
function veloAlTocar(e) {
  if (!ui.veil || e.button > 0) return;
  if (e.target.closest?.('button, input, textarea, select, .penpanel, .mkpanel, .ccpanel, .rail, .top, .selbar, .tray, .cu-panel, .dlg-fondo')) return;
  // fuera del poema solo cuenta con el lápiz, que puede empezar un trazo en el margen
  const enMargen = pencil?.pen.on && main.contains(e.target) && !e.target.closest?.('[class*=panel], [class*=cu-], .card, .elab');
  const poem = e.target.closest?.('.poem') || (enMargen ? main.querySelector('.poem[data-which=cur]') : null);
  if (!poem) return;
  const pr = poem.getBoundingClientRect();
  if (e.clientY < pr.top - 20 || e.clientY > pr.bottom + 20 || e.clientX < pr.left - 160 || e.clientX > pr.right + 240) return;
  const lines = [...poem.querySelectorAll('.line')];
  if (!lines.length) return;
  let mejor = 0, dist = Infinity;
  lines.forEach((l, i) => {
    const r = l.getBoundingClientRect();
    const d = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
    if (d < dist) { dist = d; mejor = i; }
  });
  if (mejor === ui.focus) return; // sobre el verso enfocado se trabaja como siempre
  e.preventDefault();
  e.stopPropagation();
  ui.focus = mejor;
  ui.sel.words.clear(); ui.sel.lines.clear(); pintarSel();
  applyVeil();
  // el toque no sigue: ni el clic que viene después abre nada
  const tragar = (c) => { c.stopPropagation(); c.preventDefault(); };
  document.addEventListener('click', tragar, { capture: true, once: true });
  setTimeout(() => document.removeEventListener('click', tragar, true), 600);
}

/** Devuelve si el documento cambió (entonces ya se redibujó). */
function apply(label, fn) {
  try {
    return hist.apply(label, fn) !== false;
  } catch (e) { report(e); return false; }
}

// ---------- reescribir una palabra ----------

/** Título o autor: se tocan y se escriben ahí mismo. Se puede deshacer. */
function editCampo(el) {
  const campo = el.dataset.campo;
  const r = el.getBoundingClientRect();
  const actual = hist.doc[campo] || '';
  const input = h('input', { class: 'editor campo', value: actual, 'aria-label': t(campo === 'title' ? 'tituloOpc' : 'autorOpc'), autocomplete: 'off' });
  input.style.left = r.left + scrollX - 5 + 'px';
  input.style.top = r.top + scrollY - 3 + 'px';
  input.style.width = Math.max(220, r.width + 60) + 'px';
  document.body.append(input);
  input.focus();
  input.select();
  let done = false;
  const finish = (ok) => {
    if (done) return;
    done = true;
    input.remove();
    const v = input.value.trim();
    if (!ok || v === actual) return;
    apply(t(campo === 'title' ? 'op_titulo' : 'op_autor'), (d) => { if (campo === 'title') M.setTitle(d, v); else d[campo] = v; });
    store.flush(rootDoc()).catch(report);
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

function edit(span) {
  const wid = span.dataset.w;
  const r = span.getBoundingClientRect();
  const input = h('input', { class: 'editor', value: span.textContent, 'aria-label': t('op_editar'), autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false' });
  input.style.left = r.left + scrollX - 5 + 'px';
  input.style.top = r.top + scrollY - 3 + 'px';
  input.style.width = Math.max(90, r.width + 40) + 'px';
  document.body.append(input);
  input.focus();
  input.select();
  let done = false;
  const finish = (ok) => {
    if (done) return;
    done = true;
    input.remove();
    if (!ok || input.value === span.textContent) return;
    apply(t('op_editar'), (d) => (input.value.trim() ? M.editWord(d, wid, input.value).length > 0 : M.toTray(d, wid)));
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

/**
 * Escribir palabras nuevas al final de un verso (o en un verso vacío). Varias palabras separadas
 * por espacios entran como palabras distintas. Se deshace como cualquier cambio.
 */
function escribirEnVerso(lineId) {
  const lineEl = curPoem()?.querySelector(`.line[data-id="${lineId}"]`);
  if (!lineEl) return;
  const ws = [...lineEl.querySelectorAll('.w')];
  const ref = (ws.at(-1) || lineEl.querySelector('.ws') || lineEl).getBoundingClientRect();
  const input = h('input', { class: 'editor', value: '', placeholder: t('escribirAca'), 'aria-label': t('escribirEnVerso'), autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false' });
  input.style.left = (ws.length ? ref.right + 8 : ref.left) + scrollX - 5 + 'px';
  input.style.top = ref.top + scrollY - 3 + 'px';
  input.style.width = '220px';
  document.body.append(input);
  input.focus();
  let done = false;
  const finish = (ok) => {
    if (done) return;
    done = true;
    input.remove();
    if (!ok || !input.value.trim()) return;
    apply(t('op_escribir'), (d) => { const l = d.cur.find((x) => x.id === lineId); return !!l && M.insertWords(d, lineId, l.ws.length, input.value).length > 0; });
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

// ---------- botones, teclado, toques con varios dedos ----------

/**
 * Sin zoom accidental en el iPad. `touch-action: manipulation` (en el CSS) debería bastar, pero
 * Safari a veces igual agranda con dos toques rápidos. Acá, el segundo toque rápido fuera del
 * poema se toma como un toque común: se cancela el zoom y, si fue sobre un botón, se aprieta.
 * El poema, En espera y Elaborar tienen sus propios gestos de doble toque (por pointer events, que ya
 * ocurrieron cuando llega este touchend): ahí solo se cancela el zoom. Safari no entiende
 * `touch-action: pan-y pinch-zoom` de los versos y por eso agrandaba al tocar rápido sobre el poema.
 * Tampoco acerca el pellizco desde el tamaño normal (el texto se agranda con Aa); si la página quedó acercada, se puede alejar.
 */
function sinZoomDobleToque() {
  let ultimo = 0;
  document.addEventListener('touchend', (e) => {
    const ahora = e.timeStamp;
    const rapido = ahora - ultimo < 500;
    ultimo = ahora;
    if (!rapido || e.touches.length || e.changedTouches.length !== 1) return;
    const el = e.target instanceof Element ? e.target : e.target.parentElement;
    if (!el || el.closest('input, textarea, select, .editor')) return;
    e.preventDefault();
    // en el poema, En espera y Elaborar los gestos van por pointer events: ya ocurrieron, solo se cancela el zoom
    if (el.closest('.poem, [data-unit], [data-ecard], .tray, .elab')) return;
    const control = el.closest('button, a[href], label, [role=button]');
    if (control && !control.disabled) control.click();
  }, { passive: false, capture: true }); // en captura: ningún botón que detenga el evento lo deja pasar de largo
  // respaldo: si la página se agranda sin un pellizco de dos dedos (un doble toque que Safari tomó igual), vuelve sola
  let pellizco = 0;
  document.addEventListener('touchstart', (e) => { if (e.touches.length > 1) pellizco = e.timeStamp; }, { passive: true, capture: true });
  const revisar = () => { if (window.visualViewport.scale > 1.01 && performance.now() - pellizco > 1500) desacercar(); };
  window.visualViewport?.addEventListener('resize', revisar);
  window.visualViewport?.addEventListener('scroll', revisar);
  // si el trackpad o un doble clic acercan la página, también vuelve
  document.addEventListener('dblclick', (e) => { if (!e.target.closest?.('.poem, [data-unit], [data-ecard], input, textarea')) e.preventDefault(); setTimeout(revisar, 350); }, true);
  // Safari no hace caso de maximum-scale: un segundo dedo o la palma apoyada acercan la página.
  // Sin acercar desde el tamaño normal; si ya quedó acercada, se puede volver a alejar.
  const normal = () => !window.visualViewport || window.visualViewport.scale <= 1.01;
  // desde el tamaño normal no se acerca; ya acercada, el pellizco va libre en los dos sentidos
  for (const tipo of ['gesturestart', 'gesturechange']) {
    document.addEventListener(tipo, (e) => { if (normal()) e.preventDefault(); }, { passive: false });
  }
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && normal() && !e.target.closest?.('.poem.pen-finger')) e.preventDefault(); }, { passive: false });
  // si igual quedó acercada: las palabras dejan pellizcar y desplazar (sus gestos se apagan mientras tanto)
  // y aparece «Tamaño normal», que la devuelve de un toque
  const vv = window.visualViewport;
  if (!vv) return;
  const volver = h('button', { type: 'button', class: 'zoom-volver' });
  volver.onclick = () => desacercar();
  const seguir = () => {
    const acercada = vv.scale > 1.01;
    document.body.classList.toggle('ampliado', acercada);
    if (!acercada) { volver.remove(); return; }
    if (!volver.isConnected) {
      volver.title = t('tamanoNormal'); volver.setAttribute('aria-label', t('tamanoNormal'));
      volver.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6"/></svg>';
      document.body.append(volver);
    }
    // discreto, a tamaño real, en la esquina de abajo a la derecha de lo que se ve: lejos de los
    // nombres y del título; en el teléfono, encima de la barra de herramientas de abajo
    const L = 40, m = 12 / vv.scale;
    let piso = vv.pageTop + vv.height;
    const rail = $('#rail')?.getBoundingClientRect();
    if (rail && rail.width > rail.height && rail.top > window.innerHeight / 2) piso = Math.min(piso, rail.top + window.scrollY);
    const x = vv.pageLeft + vv.width - m - L / vv.scale, y = piso - m - L / vv.scale;
    volver.style.transform = `translate(${x}px, ${y}px) scale(${1 / vv.scale})`;
  };
  vv.addEventListener('resize', seguir);
  vv.addEventListener('scroll', seguir);
}

/** Safari vuelve al tamaño normal si la página cambia su viewport: se cambia un instante y se restituye. */
function desacercar() {
  const m = document.querySelector('meta[name=viewport]');
  if (!m) return;
  const orig = m.getAttribute('content');
  // Safari solo se reacomoda si el ajuste cambia de verdad: se pone uno distinto (escala 1.0 escrita de otra forma) y se restituye
  m.setAttribute('content', 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=0, viewport-fit=cover');
  setTimeout(() => m.setAttribute('content', orig), 400);
}

function wire() {
  sinZoomDobleToque();
  vigilarCongelamientos();
  // El PDF de los avances se arma sin apuro: al salir del poema o tras un minuto sin tocar nada
  // (armarlo en cada «Guardar» congelaba la tableta un momento).
  let ultimoToque = performance.now();
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, () => { ultimoToque = performance.now(); }, true);
  setInterval(() => {
    if (!avancesPendientes || !hist || !drive.on || !drive.vigente() || document.hidden || performance.now() - ultimoToque < 60e3) return;
    avancesPendientes = false;
    drive.guardar(M.clone(rootDoc()), { avances: true }).catch(driveError);
  }, 15e3);
  $('#toList').onclick = async () => {
    if (ui.stack.length) return closeElab();
    await leave();
    showStart();
  };
  $('#prev').onclick = () => goTo($('#prev').dataset.id);
  $('#next').onclick = () => goTo($('#next').dataset.id);
  $('#tipo').onchange = async () => {
    const v = $('#tipo').value;
    if (!hist || ui.stack.length) return;
    let [tipo, alumno] = v.split(':');
    if (alumno === '+') {
      drive.preparar();
      tipoMenu(hist.doc);
      const f = await nuevoAlumno();
      if (!f) return;
      alumno = f.id;
    }
    const nombre = alumno ? (ui.alumnos || []).find((a) => a.id === alumno)?.nombre : '';
    apply(t('op_tipo'), (d) => {
      const antes = d.tipo + ':' + (d.alumno || '') + ':' + (d.author || '');
      // el nombre que se puso solo al elegir un alumno sigue a la elección: si se cambia de alumno o
      // de tipo de participante, se cambia o se quita; el que escribió la persona no se toca
      const previo = d.alumno ? (ui.alumnos || []).find((a) => a.id === d.alumno)?.nombre : '';
      const automatico = !d.author || (previo && d.author === previo);
      d.tipo = tipo;
      d.alumno = tipo === 'alumno' ? alumno || '' : '';
      if (automatico) d.author = nombre || '';
      return antes !== d.tipo + ':' + (d.alumno || '') + ':' + (d.author || '');
    });
    ui.tipo = tipo;
    store.flush(rootDoc()).then(navUpdate).catch(report);
  };
  $('#autor').onclick = (e) => { if (hist && !ui.stack.length) editCampo(e.currentTarget); };
  // Registro: «Aplicar» una tachadura del lápiz (sus palabras salen del texto; el inicio las guarda)
  main.addEventListener('click', (e) => {
    const b = e.target.closest?.('button[data-aplicar]');
    if (!b || !hist) return;
    apply(t('op_aplicarTachado'), (d) => M.aplicarTachado(d, b.dataset.aplicar));
    toast(t('tachadoAplicado'));
  });
  addEventListener('hashchange', () => {
    if (/(^#|&)importar=/.test(location.hash)) return desdeTablero(location.hash).catch(report);
    const e = B.entrada(location.hash);
    if (e) receive(e).catch(report);
    else desdeConvivio(location.hash).catch(report);
  });
  $('#alConvivio').onclick = () => volverAlConvivio().catch(report);
  $('#alMentor').onclick = () => enviarAlMentor().catch(report);
  $('#llevar').onclick = menuLlevar;
  // si la página del sitio inserta la aplicación en un marco, puede mandar el poema por mensaje
  addEventListener('message', (ev) => {
    if (!/^https:\/\/(www\.)?laboratoriodelpoeta\.com$/.test(ev.origin)) return;
    const m = ev.data;
    if (m?.tipo !== 'revisar-el-poema:nuevo' || typeof m.texto !== 'string') return;
    const e = B.entrada(B.enlace('', { texto: m.texto, tipo: m.participante, autor: m.autor || '', titulo: m.titulo || '', materiales: m.materiales }));
    receive(e).catch(report);
  });
  $('#clase').onclick = () => { if (hist) verClase(); };
  $('#claseRail').onclick = () => { if (hist) verClase(); };
  $('#views').onclick = (e) => { const b = e.target.closest('button'); if (b) { ui.view = b.dataset.view; draw(); } };
  $('#save').onclick = async () => {
    drive.preparar();
    try { if (ui.stack.length) writeBack(); toast(t('guardadoN', { n: await store.save(rootDoc()) })); guardadosVer++; } catch (e) { return report(e); }
    if (drive.on) { avancesPendientes = true; drive.guardar(M.clone(rootDoc()), { toque: true }).catch(driveError); }
  };
  $('#drive').onclick = async () => {
    if (!hist) return;
    if (ui.stack.length) writeBack();
    const doc = M.clone(rootDoc());
    if (!drive.on) {
      // sin el programa de Google cargado no se puede pedir el permiso dentro del toque: se carga y se vuelve a tocar
      if (!window.google?.accounts?.oauth2) { drive.cargar().catch(() => {}); return toast(t('drivePreparando')); }
      const ida = drive.conectar(doc); // el permiso se pide ya, dentro del toque
      await store.flush(rootDoc());
      return ida.then(() => { draw(); toast(t('driveListo', { x: 'Revisar el poema › ' + driveCarpeta(doc.tipo) })); }).catch(driveError);
    }
    // a un alumno se le entrega la devolución: antes se lee y se corrige entera, después se entrega
    if (doc.alumno || doc.tipo === 'alumno') return verDevolucion({ entregar: true });
    entregarDrive();
  };
  $('#devolucion').onclick = () => verDevolucion({ entregar: drive.on && (!!rootDoc()?.alumno || rootDoc()?.tipo === 'alumno') });
  $('#undo').onclick = () => hist?.undo();
  $('#redo').onclick = () => hist?.redo();
  $('#veil').onclick = () => { sinPuntero(); ui.veil = !ui.veil; draw(); };
  $('#repesRail').onclick = () => { sinPuntero(); ui.repes = !ui.repes; draw(); if (ui.repes) main.querySelector('.repes')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  $('#pen').onclick = () => { sinPuntero(); if (ui.view === 'orig') ui.view = 'cur'; if (!pencil.pen.on) mostrarCapas(['lapiz']); pencil.toggle(); };
  $('#capasRail').onclick = () => { sinPuntero(); panelCapas(); };
  $('#lecturaRail').onclick = () => alternarLectura();
  $('#devRail').onclick = () => $('#devolucion').click();
  // Enfoque: en Inicio, doble toque sobre el poema; el encabezado sube, la botonera baja y queda
  // solo el texto con su numeración. Otro doble toque los devuelve.
  let previo = null;
  main.addEventListener('pointerup', (e) => {
    if (!hist || ui.view !== 'orig' || !e.target.closest?.('.sheet') || e.target.closest('button, a, input, select, textarea')) { previo = null; return; }
    const ahora = { at: e.timeStamp, x: e.clientX, y: e.clientY };
    if (previo && ahora.at - previo.at < 400 && Math.hypot(ahora.x - previo.x, ahora.y - previo.y) < 30) {
      previo = null;
      const on = !document.body.classList.contains('enfoque');
      document.body.classList.toggle('enfoque', on);
      if (on && !ui.enfoqueVisto) { ui.enfoqueVisto = true; store.setSettings({ enfoqueVisto: true }); toast(t('enfoqueAyuda')); }
    } else previo = ahora;
  });
  // en la columna (y bajo el poema), tocar la esfera de una isotopía o el color de la leyenda deja solo ese
  main.addEventListener('click', (e) => {
    const x = e.target.closest?.('.leyendas [data-color]');
    if (!x || ui.mk.on || e.target.closest('input')) return;
    soloEnLectura(x.dataset.color);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (ui.lectura) { alternarLectura(false); return; }
    // Escape va cerrando de a una cosa: el menú abierto, el puntero, la herramienta, la selección
    if (document.querySelector('.dlg-fondo') || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const menu = document.querySelector('.lleva');
    if (menu?.cerrar) { menu.cerrar(); return; }
    if ($('#puntero')?.getAttribute('aria-pressed') === 'true') { $('#puntero').click(); return; }
    if (pencil?.pen.on) { pencil.toggle(false); return; }
    if (ui.mk.on) { $('#marcar').click(); return; }
    if (ui.sel.lines.size || ui.sel.words.size) { clearSel(); draw(); }
  });
  $('#marcar').onclick = () => { sinPuntero(); abrirMarcar(); };
  $('#cuadernoRail').onclick = () => { sinPuntero(); cuaderno.toggle(); };
  $('#conceptoRail').onclick = () => { sinPuntero(); abrirConcepto(); };
  // el dibujo sigue a las palabras: si cambia el ancho o llegan las letras, se vuelve a ubicar
  let rz;
  // si al girar el iPad cambia si hay lugar para la columna de la derecha, se vuelve a dibujar la vista
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!hist) return; if (dividida() !== !!main.querySelector('.final-dividida')) draw(); else { superpuestos(hist.doc); glosar(); ubicarSelbar(); } }, 120); });
  document.fonts?.ready.then(() => { if (hist) superpuestos(hist.doc); });
  $('#night').onclick = () => setNight(!ui.night);
  $('#puntero').onclick = () => { const si = !puntero.activo(); puntero.poner(si); if (si) toast(t('punteroAyuda')); };
  $('#smaller').onclick = () => setSize(ui.size - 1);
  $('#bigger').onclick = () => setSize(ui.size + 1);
  // en el teléfono no entran trece botones: los de uso ocasional van en «Más», que se abre sobre la barra
  $('#masRail').onclick = () => menuMas();
  // Restaurar: el texto como llegó, sin marcas, o las dos cosas (punto de partida limpio). Todo se deshace.
  for (const id of ['ayuda', 'ayudaRail']) $('#' + id).onclick = () => { document.querySelector('.rail-mas')?.remove(); recorrer(); };
  $('#restore').onclick = menuRestaurar;

  addEventListener('keydown', (e) => {
    if (!hist || e.target.closest('input, textarea')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? hist.redo() : hist.undo(); }
    else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); hist.redo(); }
    else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); $('#save').click(); }
    // con teclado (computadora o iPad con teclado): Alt + flechas pasa al poema anterior o siguiente
    else if (e.altKey && !mod && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
      const b = $(e.key === 'ArrowLeft' ? '#prev' : '#next');
      if (b && !b.disabled && b.offsetParent) { e.preventDefault(); b.click(); }
    }
    else if (!mod && !e.altKey && (e.key === 'r' || e.key === 's') && !e.target.closest('select, [contenteditable]') && ui.view !== 'orig') {
      // R resalta, S subraya: con algo seleccionado lo marca ya; si no, abre Marcar con ese tipo
      const type = e.key === 'r' ? 'resaltado' : 'subrayado';
      Object.assign(ui.mk, { type, quitar: false });
      if (ui.sel.words.size || ui.sel.lines.size) aplicarMarca(type);
      else abrirMarcar(true);
    }
    else if (ui.veil && (e.key === 'ArrowDown' || e.key === 'ArrowRight')) { ui.focus++; applyVeil(); }
    else if (ui.veil && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) { ui.focus--; applyVeil(); }
  });

  // Toque con dos dedos: deshacer. Con tres: rehacer.
  let multi = null;
  main.addEventListener('touchstart', (e) => {
    if (e.touches.length >= 2) multi = { n: e.touches.length, at: performance.now(), moved: false, x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  main.addEventListener('touchmove', (e) => {
    if (multi && Math.hypot(e.touches[0].clientX - multi.x, e.touches[0].clientY - multi.y) > 12) multi.moved = true;
  }, { passive: true });
  main.addEventListener('touchend', (e) => {
    if (!multi || e.touches.length) return;
    const m = multi;
    multi = null;
    if (m.moved || performance.now() - m.at > 300 || !hist) return;
    m.n === 2 ? hist.undo() : hist.redo();
  });

  // En verso a verso, tocar otro verso lo enfoca y nada más (antes que el lápiz y los gestos).
  document.addEventListener('pointerdown', veloAlTocar, true);

  addEventListener('visibilitychange', () => {
    if (!document.hidden || !hist) return;
    const doc = rootDoc();
    store.flush(doc).then(() => drive.on && drive.guardar(M.clone(doc))).catch(() => {});
  });
  addEventListener('pagehide', () => { if (hist) store.flush(rootDoc()).catch(() => {}); });

  main.addEventListener('click', (e) => {
    const c = e.target.closest('[data-campo]');
    // al marcar, el título se marca como un verso: no se abre para reescribirlo
    if (c && hist && !(ui.mk.on || ui.cc.on || ui.lectura)) editCampo(c);
  });

  // Botones de las tarjetas de Elaborar
  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'abrir') openElab(b.dataset.id);
    if (b.dataset.act === 'reintegrar') reintegrate(b.dataset.id);
  });

  pencil.attach(main);
  attachGestures(main, {
    apply,
    doc: () => hist.doc,
    sel: () => ui.sel,
    setSel: (s) => {
      const igual = (a, b) => a.size === b.length && b.every((x) => a.has(x));
      if (igual(ui.sel.lines, s.lines) && igual(ui.sel.words, s.words)) return; // el dedo se movió sin cambiar nada
      ui.sel.lines = new Set(s.lines); ui.sel.words = new Set(s.words); soloEnFoco(); pintarSel();
    },
    clearSel: () => { clearSel(); pintarSel(); },
    toggleLine: (id) => { ui.sel.words.clear(); ui.sel.lines.has(id) ? ui.sel.lines.delete(id) : ui.sel.lines.add(id); soloEnFoco(); pintarSel(); },
    select: (w) => { ui.sel.lines.clear(); ui.sel.words.has(w) ? ui.sel.words.delete(w) : ui.sel.words.add(w); soloEnFoco(); pintarSel(); },
    confirm: ask,
    reintegrate,
    edit,
    escribir: escribirEnVerso,
    marcando: () => ui.mk.on || ui.cc.on,
    contacto: () => ui.cc.on && ui.cc.kind === 'recuadro',
    lectura: () => ui.lectura,
  });
  // con Marcar abierto, lo que se selecciona (un toque, un recorrido, un verso) se marca al soltar
  main.addEventListener('pointerup', (e) => {
    if (!hist || e.target.closest?.('.mkpanel, .crot')) return;
    if (!ui.sel.words.size && !ui.sel.lines.size) return;
    if (ui.mk.on) aplicarMarca();
    else if (ui.cc.on) aplicarConcepto();
  });
  // los nombres de Concepto se tocan para cambiarlos; no empiezan un gesto sobre el poema
  main.addEventListener('pointerdown', (e) => { if (e.target.closest?.('.crot')) e.stopPropagation(); }, true);
  main.addEventListener('click', (e) => {
    const x = e.target.closest?.('[data-concepto]');
    if (x && hist) renombrarConcepto(x.dataset.concepto);
  });
}

async function setSize(n) {
  ui.size = Math.max(15, Math.min(32, n));
  document.documentElement.style.setProperty('--poem-size', ui.size + 'px');
  if (hist) superpuestos(hist.doc);
  store.setSettings({ size: ui.size });
}
async function setNight(on) {
  ui.night = on;
  document.documentElement.dataset.theme = on ? 'dark' : 'light';
  $('#night').setAttribute('aria-pressed', String(on));
  store.setSettings({ night: on });
}

// ---------- arranque ----------

async function boot() {
  labels();
  store = new Store(await pickBackend());
  drive = new Drive({ store, onState: driveState, devolucion: (doc) => pdfDevolucion(doc), avances: (doc) => avancesDe(doc) });
  ejemplario = crearEjemplario({ store, drive, toast, abrirPoema: async (id) => {
    const d = await store.load(id);
    if (!d) return false;
    if (hist) await leave();
    open(d);
    return true;
  } });
  await drive.iniciar();
  ui.alumnos = await drive.alumnos();
  const s = await store.settings();
  if (s.size) { ui.size = s.size; document.documentElement.style.setProperty('--poem-size', s.size + 'px'); }
  if (s.night) setNight(true);
  if (s.legend?.colors) ui.legend = s.legend;
  if (s.uso) ui.uso = s.uso;
  if (Array.isArray(s.etiquetasPropias)) ui.propias = s.etiquetasPropias;
  if (Array.isArray(s.ocultas)) ui.ocultas = s.ocultas;
  if (s.etiquetasCategoria) ui.etiquetasCategoria = s.etiquetasCategoria;
  if (s.abiertos) ui.abiertos = s.abiertos;
  if (s.cuadernoAlto) cuaderno.ui.alto = s.cuadernoAlto;
  if (s.anchoColumna) ui.anchoCol = s.anchoColumna;
  if (s.modoColumna) ui.modoCol = s.modoColumna;
  if (s.enfoqueVisto) ui.enfoqueVisto = true;
  if (Array.isArray(s.conceptosPropios)) ui.conceptosPropios = s.conceptosPropios;
  if (s.usoConceptos) ui.usoConceptos = s.usoConceptos;
  if (Array.isArray(s.conceptosOrden)) ui.conceptosOrden = s.conceptosOrden;
  if (Array.isArray(s.conceptosQuitados)) ui.conceptosQuitados = s.conceptosQuitados;
  if (Array.isArray(s.capasOcultas)) ui.capasOcultas = s.capasOcultas.filter((c) => CA.CAPAS.includes(c));
  // la primera vez en un navegador sin poemas (un alumno o un visitante que abre el enlace): Visitante;
  // donde ya hay poemas (el mentor), queda Mentor, como siempre
  if (B.tipoValido(s.tipo)) ui.tipo = s.tipo;
  else ui.tipo = (await store.list()).length ? B.TIPO_INICIAL : 'visitante';
  tabs = watchTabs(() => toast(t('otraPestana')));
  wire();
  if (s.esMentor) ui.esMentor = true;
  if (await desdeTablero(location.hash)) return;
  if (await receive(B.entrada(location.hash))) return;
  if (await desdeConvivio(location.hash)) return;
  const id = decodeURIComponent((location.hash.match(/p=([^&]+)/) || [])[1] || '');
  const doc = id ? await store.load(id) : null;
  doc ? open(doc) : showStart();
}

boot().catch(report);
