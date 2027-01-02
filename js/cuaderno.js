// Cuaderno (docs/DISENO.md): panel inferior, pantalla dividida, con una línea
// divisoria que se arrastra. Tres pestañas: Esquema, Registro y Lista.
// La lógica está en módulos puros (esquema.js, lista.js, registro.js, marcas.js,
// fundamentos.js); acá solo se dibuja y se conectan los toques con History.apply.

import { t } from './i18n.js';
import { h } from './render.js';
import * as E from './esquema.js';
import * as L from './lista.js';

const PESTANAS = ['esquema', 'registro', 'lista'];
const FILTROS = ['todo', 'lapiz', 'marcas', 'conceptos', 'fundamentos', 'esquemas'];

/**
 * api: { doc(), apply(label, fn), draw(), toast(msg), selWords(), clearSel(),
 *        registroLineas(doc) → [{ v, id, text, color?, tipo }], fundamentos(doc) → Element|null,
 *        flash(ws), quitar(id), store }
 */
export function createCuaderno(api) {
  const ui = { on: false, tab: 'esquema', alto: 42, filtro: 'todo', esq: null, foco: null };

  function toggle(on = !ui.on) { ui.on = on; api.draw(); }

  // ---------- divisoria ----------
  function divisoria() {
    const d = h('div', { class: 'cu-div', role: 'separator', 'aria-orientation': 'horizontal', 'aria-label': t('cuadernoAlto'), tabindex: '0' }, h('span'));
    d.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      d.setPointerCapture(e.pointerId);
      const mover = (ev) => {
        ui.alto = Math.max(18, Math.min(80, ((innerHeight - ev.clientY) / innerHeight) * 100));
        document.documentElement.style.setProperty('--cuaderno', ui.alto + 'dvh');
      };
      const fin = () => { d.removeEventListener('pointermove', mover); api.store?.setSettings({ cuadernoAlto: Math.round(ui.alto) }); };
      d.addEventListener('pointermove', mover);
      d.addEventListener('pointerup', fin, { once: true });
      d.addEventListener('pointercancel', fin, { once: true });
    });
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      ui.alto = Math.max(18, Math.min(80, ui.alto + (e.key === 'ArrowUp' ? 5 : -5)));
      document.documentElement.style.setProperty('--cuaderno', ui.alto + 'dvh');
    });
    return d;
  }

  const boton = (txt, fn, extra = {}) => { const b = h('button', { type: 'button', class: 'chip', ...extra }, txt); b.onclick = fn; return b; };

  /**
   * Un botón junto a cajas de texto: al tocarlo, la caja que se estaba escribiendo pierde el foco,
   * guarda y el panel se redibuja antes del clic, que se perdería. Por eso actúa al soltar el dedo
   * (o el mouse), después de guardar lo pendiente; el clic solo sirve para el teclado.
   */
  function botonFijo(txt, fn, extra = {}) {
    const b = h('button', { type: 'button', class: 'chip', ...extra }, txt);
    b.addEventListener('mousedown', (ev) => ev.preventDefault()); // con mouse, la caja no pierde el foco
    b.addEventListener('pointerup', (ev) => { if (b.disabled || ev.button > 0) return; ultimoFijo = performance.now(); asentar(); fn(); });
    // el clic que sigue cae sobre el botón ya redibujado (otro): no cuenta
    b.addEventListener('click', () => { if (performance.now() - ultimoFijo > 600) { asentar(); fn(); } });
    return b;
  }
  let ultimoFijo = 0;
  /** Guarda lo que se estaba escribiendo en una caja del Cuaderno (una sola vez). */
  function asentar() {
    const a = document.activeElement;
    if (!a?.closest?.('#cuaderno') || typeof a.onchange !== 'function') return;
    const f = a.onchange;
    a.onchange = null;
    f();
  }

  // ---------- Esquema ----------
  function esquema(doc) {
    if (!doc.schemas.length) {
      return h('div', { class: 'cu-vacio' }, h('p', { text: t('esquemaVacio') }),
        boton(t('nuevoEsquema'), () => { let id; api.apply(t('op_esquema'), (d) => { id = E.nuevoEsquema(d, ''); }); ui.esq = id; ui.foco = 'nombre'; api.draw(); }, { class: 'chip ok' }));
    }
    const e = E.esquemaDe(doc, ui.esq) || doc.schemas[0];
    ui.esq = e.id;
    const hacer = (fn) => api.apply(t('op_esquema'), (d) => fn(E.esquemaDe(d, e.id)) !== false);
    const pestanas = h('div', { class: 'cu-esqs' },
      doc.schemas.map((x, i) => boton(x.nombre || t('esquemaN', { n: i + 1 }), () => { ui.esq = x.id; api.draw(); }, { 'aria-pressed': String(x.id === e.id), class: 'chip' })),
      boton('+', () => { let id; api.apply(t('op_esquema'), (d) => { id = E.nuevoEsquema(d, ''); }); ui.esq = id; ui.foco = 'nombre'; api.draw(); }, { title: t('nuevoEsquema'), 'aria-label': t('nuevoEsquema') }));
    const nombre = h('input', { class: 'cu-nombre', value: e.nombre, placeholder: t('nombreEsquema'), 'aria-label': t('nombreEsquema'), 'data-foco': 'nombre' });
    nombre.onchange = () => hacer((x) => { const v = nombre.value.trim().slice(0, 120); if (v === x.nombre) return false; x.nombre = v; });
    nombre.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); ui.foco = e.nodos[0].id; nombre.blur(); api.draw(); } };
    // una coma en el nombre abre las ramas de primer nivel; sin coma, el dibujo sigue lo que se escribe
    nombre.addEventListener('input', () => {
      if (nombre.value.includes(',')) {
        nombre.onchange = null; // al redibujar, la caja pierde el foco: que no guarde otra vez
        let u;
        api.apply(t('op_esquema'), (d) => { u = E.ramasDesdeNombre(E.esquemaDe(d, e.id), nombre.value); });
        ui.foco = u; api.draw();
      } else vistaPrevia({ ...e, nombre: nombre.value });
    });
    const vista = h('select', { 'aria-label': t('vistaEsquema') }, E.VISTAS.map((v) => h('option', { value: v, text: t('vista_' + v) })));
    vista.value = e.vista;
    vista.onchange = () => hacer((x) => { x.vista = vista.value; });
    const estricto = h('label', { class: 'cu-check' }, h('input', { type: 'checkbox', checked: e.estricto || null }), t('binarioEstricto'));
    estricto.querySelector('input').onchange = (ev) => hacer((x) => { x.estricto = ev.target.checked; });
    const quitar = boton(t('quitarEsquema'), () => { api.apply(t('op_esquema'), (d) => { d.schemas = d.schemas.filter((x) => x.id !== e.id); }); ui.esq = null; api.draw(); }, { class: 'chip sutil' });

    // la lista: se escribe con Enter, Tab y Mayúscula + Tab
    const { binarios, fuera } = E.binarios(e);
    const lista = h('ol', { class: 'cu-nodos' }, e.nodos.map((n) => {
      const i = h('input', { value: n.t, placeholder: t('nodoVacio'), 'aria-label': t('nodo'), 'data-foco': n.id, autocomplete: 'off' });
      i.onchange = () => hacer((x) => E.renombrarNodo(x, n.id, i.value));
      // coma: rama nueva debajo, con el cursor ya en ella (también al pegar «a, b, c»)
      i.addEventListener('input', () => {
        if (/^\s/.test(i.value)) i.value = i.value.trimStart(); // el espacio que sigue a la coma no queda adelante
        if (i.value.includes(',')) {
          i.onchange = null; // al redibujar, la caja pierde el foco: que no guarde otra vez
          let u;
          api.apply(t('op_esquema'), (d) => { u = E.repartirComa(E.esquemaDe(d, e.id), n.id, i.value); });
          ui.foco = u; api.draw();
        } else vistaPrevia({ ...e, nodos: e.nodos.map((x) => (x.id === n.id ? { ...x, t: i.value } : x)) });
      });
      // en el teléfono no hay Tab: colgar de la de arriba y subir, con dos botones
      const mover = (sube) => {
        api.apply(t('op_esquema'), (d) => { const x = E.esquemaDe(d, e.id); const a = E.renombrarNodo(x, n.id, i.value); const b = sube ? E.desangrar(x, n.id) : E.sangrar(x, n.id); return a || b ? undefined : false; });
        api.draw();
      };
      const k = e.nodos.indexOf(n);
      const colgar = botonFijo('›', () => mover(false), { class: 'chip nivel', title: t('colgarRama'), 'aria-label': t('colgarRama'), disabled: k > 0 && n.nivel <= e.nodos[k - 1].nivel ? null : true });
      const subir = botonFijo('‹', () => mover(true), { class: 'chip nivel', title: t('subirRama'), 'aria-label': t('subirRama'), disabled: n.nivel > 0 ? null : true });
      i.onkeydown = (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          i.onchange = null;
          let nid;
          api.apply(t('op_esquema'), (d) => { const x = E.esquemaDe(d, e.id); E.renombrarNodo(x, n.id, i.value); nid = E.agregarDespues(x, n.id); });
          ui.foco = nid; api.draw();
        } else if (ev.key === 'Tab') {
          ev.preventDefault();
          i.onchange = null;
          api.apply(t('op_esquema'), (d) => { const x = E.esquemaDe(d, e.id); const a = E.renombrarNodo(x, n.id, i.value); const b = ev.shiftKey ? E.desangrar(x, n.id) : E.sangrar(x, n.id); return a || b ? undefined : false; });
          ui.foco = n.id; api.draw();
        } else if (ev.key === 'Backspace' && !i.value && e.nodos.length > 1) {
          ev.preventDefault();
          i.onchange = null;
          const k = e.nodos.findIndex((x) => x.id === n.id);
          api.apply(t('op_esquema'), (d) => E.quitarNodo(E.esquemaDe(d, e.id), n.id));
          ui.foco = e.nodos[Math.max(0, k - 1)]?.id; api.draw();
        }
      };
      const vs = E.versosNodo(doc, n);
      const ancla = botonFijo(vs || t('anclar'), () => {
        const ws = api.selWords();
        if (!ws.length && !n.ws.length) { api.toast(t('anclarAyuda')); return; }
        hacer((x) => E.anclar(x, n.id, ws));
        api.clearSel(); api.draw();
      }, { class: 'chip ancla' + (vs ? ' con' : ''), title: vs ? t('anclaCambiar') : t('anclarAyuda') });
      const marca = binarios.includes(n.id) ? h('span', { class: 'cu-bin', text: t('binario') }) : fuera.includes(n.id) ? h('span', { class: 'cu-bin fuera', text: t('noBinario') }) : null;
      return h('li', { style: `margin-left:${n.nivel * 1.4}em` }, subir, colgar, i, ancla, marca);
    }));
    let lienzo = null;
    // el dibujo se rehace mientras se escribe, sin tocar la historia ni las cajas
    function vistaPrevia(x) { const nuevo = dibujo(doc, x); lienzo?.replaceWith(nuevo); lienzo = nuevo; }
    return h('div', { class: 'cu-esquema' },
      pestanas,
      h('div', { class: 'cu-fila' }, nombre, vista, estricto, quitar),
      h('div', { class: 'cu-dos' }, h('div', {}, lista, h('p', { class: 'cu-ayuda', text: t('esquemaAyuda') })), (lienzo = dibujo(doc, e))));
  }

  /** El dibujo: árbol, llaves o cadena, desde la misma disposición. */
  function dibujo(doc, e) {
    const D = E.disponer(e);
    const { binarios, fuera } = E.binarios(e);
    const lienzo = document.createElement('canvas').getContext('2d');
    lienzo.font = '14px Outfit, system-ui, sans-serif';
    const etiqueta = (n) => (n.t || (n.raiz ? t('esquema') : '…'));
    const ancho = (n) => lienzo.measureText(etiqueta(n)).width + (n.ws?.length ? lienzo.measureText('  ' + E.versosNodo(doc, n)).width : 0);
    if (e.vista === 'arbol') return arbolVertical(doc, e, D, binarios, fuera, etiqueta, ancho);
    const FILA = 30, GAP = e.vista === 'llaves' ? 40 : 34, PAD = 10;
    const colAncho = Array(D.cols).fill(0);
    D.nodos.forEach((n) => { colAncho[n.col] = Math.max(colAncho[n.col], ancho(n)); });
    const colX = []; let x = PAD;
    colAncho.forEach((w, i) => { colX[i] = x; x += (e.vista === 'cadena' ? ancho(D.nodos.find((n) => n.col === i)) : w) + GAP; });
    const W = x, H = (e.vista === 'cadena' ? D.filas : D.filas) * FILA + PAD * 2;
    const pos = new Map(D.nodos.map((n) => [n.id, { x: colX[n.col], y: PAD + n.fila * FILA + FILA / 2, w: ancho(n), n }]));
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'cu-svg ' + e.vista);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', E.esquemaTexto(doc, e));
    const el = (tag, at, txt) => { const z = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) z.setAttribute(k, v); if (txt != null) z.textContent = txt; svg.append(z); return z; };
    // conexiones
    if (e.vista === 'llaves') {
      for (const p of D.nodos.filter((n) => n.desde != null)) {
        const a = pos.get(p.id), y0 = PAD + p.desde * FILA + 4, y1 = PAD + p.hasta * FILA + FILA - 4, xb = colX[p.col + 1] - 10, m = (y0 + y1) / 2;
        // llave: dos medias curvas que se encuentran en el pico, a la altura del nodo
        el('path', { d: `M${xb + 6} ${y0} Q${xb} ${y0} ${xb} ${y0 + 6} L${xb} ${m - 6} Q${xb} ${m} ${xb - 6} ${m} Q${xb} ${m} ${xb} ${m + 6} L${xb} ${y1 - 6} Q${xb} ${y1} ${xb + 6} ${y1}`, class: 'cu-llave' });
        a.y = m;
      }
    } else {
      for (const [pa, hi] of D.aristas) {
        const a = pos.get(pa), b = pos.get(hi);
        if (e.vista === 'cadena') el('path', { d: `M${a.x + a.w + 4} ${a.y} C${a.x + a.w + 20} ${a.y} ${b.x - 16} ${b.y} ${b.x - 4} ${b.y}`, class: 'cu-arista' });
        else { const xm = colX[b.n.col] - GAP / 2; el('path', { d: `M${a.x + a.w + 4} ${a.y} H${xm} V${b.y} H${b.x - 4}`, class: 'cu-arista' }); }
      }
    }
    // nodos
    for (const { x: nx, y, n } of pos.values()) {
      const g = el('text', { x: nx, y: y + 5, class: 'cu-t' + (n.raiz ? ' raiz' : '') + (fuera.includes(n.id) ? ' fuera' : '') + (n.ws?.length ? ' anclado' : ''), 'data-nodo': n.id }, etiqueta(n));
      if (n.ws?.length) { const v = document.createElementNS(NS, 'tspan'); v.setAttribute('class', 'cu-v'); v.textContent = '  ' + E.versosNodo(doc, n); g.append(v); g.addEventListener('click', () => api.flash(n.ws)); }
      if (binarios.includes(n.id) && e.vista !== 'cadena') el('text', { x: nx, y: y + 17, class: 'cu-bin-t' }, t('binario'));
    }
    return h('div', { class: 'cu-dibujo' }, svg);
  }

  /**
   * El árbol de arriba abajo, como los diagramas arbóreos de la sintaxis: la raíz arriba, cada nivel
   * una fila más abajo, las hojas repartidas a lo ancho y cada rama en línea recta (de izquierda a
   * derecha ya están las llaves).
   */
  function arbolVertical(doc, e, D, binarios, fuera, etiqueta, ancho) {
    const NIVEL = 64, PAD = 14;
    const hojas = Math.max(1, D.filas);
    const celda = Math.max(70, ...D.nodos.map((n) => ancho(n) + 18));
    const W = hojas * celda + PAD * 2, H = D.cols * NIVEL + PAD;
    const pos = new Map(D.nodos.map((n) => [n.id, { x: PAD + (n.fila + 0.5) * celda, y: PAD + 14 + n.prof * NIVEL, n }]));
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'cu-svg arbol vertical');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', E.esquemaTexto(doc, e));
    const el = (tag, at, txt) => { const z = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) z.setAttribute(k, v); if (txt != null) z.textContent = txt; svg.append(z); return z; };
    for (const [pa, hi] of D.aristas) {
      const a = pos.get(pa), b = pos.get(hi);
      const abajo = binarios.includes(pa) ? 22 : 10; // debajo del rótulo «binario», si lo tiene
      el('path', { d: `M${a.x} ${a.y + abajo} L${b.x} ${b.y - 16}`, class: 'cu-arista' });
    }
    for (const { x, y, n } of pos.values()) {
      const g = el('text', { x, y, 'text-anchor': 'middle', class: 'cu-t' + (n.raiz ? ' raiz' : '') + (fuera.includes(n.id) ? ' fuera' : '') + (n.ws?.length ? ' anclado' : ''), 'data-nodo': n.id }, etiqueta(n));
      if (n.ws?.length) { const v = document.createElementNS(NS, 'tspan'); v.setAttribute('class', 'cu-v'); v.textContent = '  ' + E.versosNodo(doc, n); g.append(v); g.addEventListener('click', () => api.flash(n.ws)); }
      if (binarios.includes(n.id)) el('text', { x, y: y + 14, 'text-anchor': 'middle', class: 'cu-bin-t' }, t('binario'));
    }
    return h('div', { class: 'cu-dibujo' }, svg);
  }

  // ---------- Registro ----------
  function registro(doc) {
    const todas = api.registroLineas(doc);
    const ver = ui.filtro === 'todo' ? todas : todas.filter((x) => x.tipo === ui.filtro);
    const filtros = h('div', { class: 'cu-filtros', role: 'group', 'aria-label': t('filtrar') },
      FILTROS.map((f) => boton(t('fl_' + f) + (f === 'todo' ? '' : ` ${todas.filter((x) => x.tipo === f).length}`), () => { ui.filtro = f; api.draw(); }, { 'aria-pressed': String(ui.filtro === f), class: 'chip' })));
    const items = ver.map((x) => {
      const li = h('li', { class: 'cu-r' + (x.ws?.length ? ' va' : '') },
        x.color ? h('span', { class: 'sw', style: `background:${x.color}` }) : null,
        h('span', { class: 'cu-rt' }, x.nodo ?? x.text),
        x.quitable ? boton(t('quitar'), (ev) => { ev.stopPropagation(); api.quitar(x.id); }, { class: 'chip sutil' }) : null);
      if (x.ws?.length) li.onclick = () => api.flash(x.ws);
      return li;
    });
    const exportar = api.latex ? h('div', { class: 'cu-fila cu-latex' },
      boton(t('bajarLatex'), () => api.latex.descargar(), { class: 'chip', title: t('latexAyuda') }),
      boton(t('copiarLatex'), () => api.latex.copiar(), { class: 'chip', title: t('latexAyuda') }),
      api.avances ? boton(t('bajarAvances'), () => api.avances(), { class: 'chip', title: t('avancesAyuda') }) : null) : null;
    return h('div', { class: 'cu-registro' }, filtros, exportar,
      items.length ? h('ol', { class: 'cu-rlista' }, items) : h('p', { class: 'cu-ayuda', text: t('registroVacio') }),
      ui.filtro === 'todo' || ui.filtro === 'fundamentos' ? api.fundamentos(doc) : null,
      h('p', { class: 'cu-ayuda', text: t('registroAyuda') }));
  }

  // ---------- Lista ----------
  function lista(doc) {
    const ts = doc.lista || [];
    const nueva = h('input', { class: 'cu-nueva', placeholder: t('nuevaTarea'), 'aria-label': t('nuevaTarea'), 'data-foco': 'tarea', autocomplete: 'off' });
    const agregar = () => {
      const ws = api.selWords();
      let id;
      api.apply(t('op_tarea'), (d) => { id = L.agregarTarea(d, { texto: nueva.value, ws }); return id !== null; });
      if (id) { api.clearSel(); ui.foco = 'tarea'; api.draw(); }
    };
    nueva.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); agregar(); } };
    const hacer = (fn) => api.apply(t('op_tarea'), fn);
    const items = ts.map((x) => {
      const lugar = L.lugarTarea(doc, x);
      // la tarea entera a la vista: un texto que crece con lo que dice (las consignas de la devolución son largas)
      const tx = h('textarea', { rows: '1', 'aria-label': t('tarea'), class: 'cu-ttx' + (x.estado === 'hecha' ? ' hecha' : '') });
      tx.value = x.texto;
      const alto = () => { tx.style.height = 'auto'; tx.style.height = tx.scrollHeight + 'px'; };
      tx.oninput = alto;
      requestAnimationFrame(alto);
      tx.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); tx.blur(); } };
      tx.onchange = () => hacer((d) => L.editarTarea(d, x.id, tx.value));
      return h('li', { class: 'cu-tarea' },
        boton(t('est_' + x.estado), () => hacer((d) => L.alternarEstado(d, x.id)), { class: 'chip estado ' + x.estado, 'aria-pressed': String(x.estado === 'hecha') }),
        tx,
        lugar ? boton(lugar, () => api.flash(L.palabrasTarea(doc, x)), { class: 'chip sutil' }) : null,
        boton(t('val_' + x.valoracion), () => hacer((d) => L.valorar(d, x.id)), { class: 'chip val ' + x.valoracion, title: t('valoracionAyuda') }),
        L.cambio(doc, x) ? boton(t('yaHecha'), () => hacer((d) => L.alternarEstado(d, x.id)), { class: 'chip ok', title: t('yaHechaAyuda') }) : null,
        boton(t('quitar'), () => hacer((d) => L.quitarTarea(d, x.id)), { class: 'chip sutil' }));
    });
    const hechas = ts.filter((x) => x.estado === 'hecha').length;
    return h('div', { class: 'cu-lista' },
      h('div', { class: 'cu-fila' }, nueva, boton(t('agregar'), agregar, { class: 'chip ok' })),
      h('p', { class: 'cu-ayuda', text: t('listaAyuda') }),
      items.length ? h('ol', { class: 'cu-tareas' }, items) : null,
      ts.length ? h('p', { class: 'cu-ayuda', text: t('listaResumen', { h: hechas, n: ts.length }) }) : null);
  }

  // ---------- panel ----------
  function panel(doc) {
    // si se estaba escribiendo en el Cuaderno, el foco sigue ahí después de redibujar
    const act = document.activeElement;
    if (!ui.foco && act?.closest?.('#cuaderno') && act.dataset.foco) ui.foco = act.dataset.foco;
    document.getElementById('cuaderno')?.remove();
    document.body.classList.toggle('con-cuaderno', ui.on);
    if (!ui.on || !doc) return;
    document.documentElement.style.setProperty('--cuaderno', ui.alto + 'dvh');
    const tabs = h('div', { class: 'cu-tabs', role: 'tablist' }, PESTANAS.map((p) => boton(t('cu_' + p), () => { ui.tab = p; api.draw(); }, { role: 'tab', 'aria-selected': String(ui.tab === p), class: 'cu-tab' })));
    const cerrar = boton(t('cerrar'), () => toggle(false), { class: 'chip sutil' });
    const cuerpo = h('div', { class: 'cu-cuerpo', role: 'tabpanel' }, ui.tab === 'esquema' ? esquema(doc) : ui.tab === 'registro' ? registro(doc) : lista(doc));
    const aside = h('aside', { id: 'cuaderno', 'aria-label': t('cuaderno') }, divisoria(), h('div', { class: 'cu-cab' }, tabs, cerrar), cuerpo);
    document.body.append(aside);
    // el foco vuelve a donde se estaba escribiendo (después de Enter o Tab se redibuja)
    if (ui.foco) {
      const f = aside.querySelector(`[data-foco="${ui.foco}"]`);
      ui.foco = null;
      if (f) { f.focus(); f.setSelectionRange?.(f.value.length, f.value.length); }
    }
    if (ui.scroll) cuerpo.scrollTop = ui.scroll;
    cuerpo.addEventListener('scroll', () => { ui.scroll = cuerpo.scrollTop; }, { passive: true });
  }

  return { ui, toggle, panel };
}
