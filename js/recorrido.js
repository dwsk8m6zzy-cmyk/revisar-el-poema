// El recorrido: la primera vez, una luz va mostrando para qué es cada cosa y lo demás queda en una sombra
// suave. Es el mismo de Partitura y El Convivio. Un toque en la sombra, Enter o la flecha pasan al
// siguiente; la flecha izquierda vuelve; Cerrar o Escape salen. Las cuentas de dónde va cada cosa son
// puras (lugarGlobo, abarcar); la pantalla está en `recorrer`.
import { t } from './i18n.js';

/**
 * s: qué se ilumina (un selector; con todos, lo que abarcan juntos); k: la clave de su texto en i18n
 * (rc_<k>_t, el nombre; rc_<k>_x, para qué es); p: está entre lo principal. Un paso cuyo lugar no está
 * a la vista no se muestra (el de Clase, el de Enviar al mentor o lo que en el celular va en «Más»).
 */
export const PASOS = [
  { p: true, s: '.poem[data-which=cur] .line:not(.empty) .w', k: 'palabra' },
  { s: '.poem[data-which=cur] .line:not(.empty) .num', k: 'num' },
  { p: true, s: '#puntero', k: 'puntero' },
  { p: true, s: '#pen', k: 'lapiz' },
  { p: true, s: '#marcar', k: 'marcar' },
  { p: true, s: '#conceptoRail', k: 'concepto' },
  { s: '#cuadernoRail', k: 'cuaderno' },
  { s: '#capasRail', k: 'capas' },
  { s: '#lecturaRail', k: 'lectura' },
  { s: '#veil', k: 'veil' },
  { s: '#claseRail', k: 'claseRail' },
  { p: true, s: '#alMentor', k: 'alMentor' },
  { s: '#masRail', k: 'mas' },
  { p: true, s: '#undo, #redo', todos: true, k: 'deshacer' },
  { s: '#restore', k: 'restaurar' },
  { p: true, s: '#views', k: 'vistas' },
  { s: '.fcol', k: 'columna' },
  { s: '.tray:not(.elab)', k: 'espera' },
  { s: '.tray.elab', k: 'elaborar' },
  { s: '.tipobox', k: 'tipo' },
  { s: '#autor', k: 'autor' },
  { s: '#prev, #next', todos: true, k: 'navegar' },
  { s: '#clase', k: 'clase' },
  { p: true, s: '#devolucion', k: 'devolucion' },
  { s: '#alConvivio', k: 'convivio' },
  { p: true, s: '#save', k: 'guardar' },
  { s: '#drive', k: 'drive' },
  { s: '#toList', k: 'biblioteca' },
  { p: true, s: '#ayuda, #ayudaRail', k: 'ayuda' },
];

/**
 * Dónde va el globo para no tapar lo iluminado: abajo, arriba, a un costado o, si no entra en ninguno, al pie.
 * r: lo iluminado { left, top, right, bottom }; W, H: la pantalla; w, h: el globo. → { left, top, lado, flecha }.
 */
export function lugarGlobo(r, W, H, w, h, aire = 14, borde = 12) {
  const entre = (v, a, b) => Math.max(a, Math.min(b, v)), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
  const left = entre(cx - w / 2, borde, W - w - borde), top = entre(cy - h / 2, borde, H - h - borde);
  const fx = entre(cx - left, 18, w - 18), fy = entre(cy - top, 18, h - 18);
  if (H - r.bottom >= h + aire + borde) return { left, top: r.bottom + aire, lado: 'abajo', flecha: fx };
  if (r.top >= h + aire + borde) return { left, top: r.top - h - aire, lado: 'arriba', flecha: fx };
  if (W - r.right >= w + aire + borde) return { left: r.right + aire, top, lado: 'derecha', flecha: fy };
  if (r.left >= w + aire + borde) return { left: r.left - w - aire, top, lado: 'izquierda', flecha: fy };
  return { left, top: H - h - borde, lado: '', flecha: 0 };
}

/** La parte de pantalla que abarcan varias cajas, con un margen y sin salirse. */
export function abarcar(cajas, W, H, m = 6) {
  return {
    left: Math.max(3, Math.min(...cajas.map((c) => c.left)) - m), top: Math.max(3, Math.min(...cajas.map((c) => c.top)) - m),
    right: Math.min(W - 3, Math.max(...cajas.map((c) => c.right)) + m), bottom: Math.min(H - 3, Math.max(...cajas.map((c) => c.bottom)) + m),
  };
}

const seVe = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.hidden && getComputedStyle(e).visibility !== 'hidden'; };
const cosas = (p) => { const es = [...document.querySelectorAll(p.s)].filter(seVe); return p.todos ? es : es.slice(0, 1); };
const texto = (p) => ({ t: t('rc_' + p.k + '_t'), x: t('rc_' + p.k + '_x') });
let abierto = null;

/**
 * invita: si se pregunta antes de empezar («¿Primera vez acá?»), con la opción de ver lo principal o todo.
 * fin(): al cerrar. Devuelve false si no había nada que mostrar.
 */
export function recorrer({ invita = false, pasos = PASOS, fin = () => {} } = {}) {
  abierto?.();
  const aVer = (ps) => ps.filter((p) => cosas(p).length);
  let van = invita ? [] : aVer(pasos), resto = [];
  if (!invita && !van.length) return false;
  let i = invita ? -1 : 0;
  const antes = document.activeElement, capa = document.createElement('div');
  capa.id = 'recorrido';
  capa.innerHTML = `<div class="haz"></div><div class="globor" role="dialog" aria-modal="true" aria-labelledby="recT" aria-describedby="recX"><i></i><h2 id="recT"></h2><p id="recX"></p><div class="fila"><span class="cuenta"></span><button class="btn" data-r="salir"></button><button class="btn" data-r="atras"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button class="btn" data-r="todo"></button><button class="btn primary" data-r="sigue"></button></div></div>`;
  document.body.append(capa);
  const $ = (s) => capa.querySelector(s), haz = $('.haz'), globo = $('.globor'), ultimo = () => i === van.length - 1;
  $('[data-r=atras]').setAttribute('aria-label', t('rc_atras')); $('[data-r=atras]').title = t('rc_atras');

  function poner() {
    const W = innerWidth, H = innerHeight, w = Math.min(350, W - 24);
    globo.style.width = `${w}px`;
    const h = globo.offsetHeight, es = i < 0 ? [] : cosas(van[i]);
    if (!es.length) {
      Object.assign(haz.style, { left: `${W / 2}px`, top: `${H / 2}px`, width: 0, height: 0 }); haz.classList.add('nada');
      Object.assign(globo.style, { left: `${(W - w) / 2}px`, top: `${Math.max(12, (H - h) / 2)}px` }); globo.dataset.lado = '';
      return;
    }
    const r = abarcar(es.map((e) => e.getBoundingClientRect()), W, H), g = lugarGlobo(r, W, H, w, h);
    haz.classList.remove('nada');
    Object.assign(haz.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${Math.max(0, r.right - r.left)}px`, height: `${Math.max(0, r.bottom - r.top)}px` });
    Object.assign(globo.style, { left: `${g.left}px`, top: `${g.top}px` });
    globo.dataset.lado = g.lado; globo.style.setProperty('--f', `${g.flecha}px`);
  }
  function mostrar() {
    const p = i < 0 ? { t: t('rc_invita_t'), x: t('rc_invita_x') } : texto(van[i]);
    if (i >= 0) { const e = cosas(van[i])[0], r = e?.getBoundingClientRect(); if (r && (r.top < 0 || r.bottom > innerHeight) && r.height < innerHeight) e.scrollIntoView({ block: 'center' }); }
    $('h2').textContent = p.t; $('p').textContent = p.x;
    $('.cuenta').textContent = i < 0 ? '' : t('rc_cuenta', { i: i + 1, n: van.length });
    $('[data-r=atras]').hidden = i < 1;
    const s = $('[data-r=salir]'), q = $('[data-r=sigue]'), o = $('[data-r=todo]');
    s.textContent = i < 0 ? t('rc_ahoraNo') : t('cerrar'); s.hidden = i >= 0 && ultimo();
    o.hidden = !(i < 0 || (ultimo() && resto.length)); o.textContent = i < 0 ? t('rc_todos') : t('rc_resto');
    q.textContent = i < 0 ? t('rc_principal') : ultimo() ? t('rc_listo') : t('rc_siguiente');
    poner(); q.focus({ preventScroll: true });
  }
  function cerrar() {
    abierto = null; capa.remove();
    removeEventListener('resize', poner); removeEventListener('keydown', tecla, true); removeEventListener('scroll', poner, true);
    fin(); if (antes?.isConnected) antes.focus?.({ preventScroll: true });
  }
  const empezar = (ps, otros = []) => { van = aVer(ps); resto = otros; i = 0; if (van.length) mostrar(); else cerrar(); };
  const sigue = () => {
    if (i < 0) return empezar(pasos.filter((p) => p.p), pasos.filter((p) => !p.p));
    if (ultimo()) return cerrar();
    i++; mostrar();
  };
  const atras = () => { if (i > 0) { i--; mostrar(); } };
  function tecla(e) {
    e.stopImmediatePropagation();
    const k = e.key, b = document.activeElement;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (k === 'Tab') { e.preventDefault(); const bs = [...globo.querySelectorAll('button')].filter((x) => !x.hidden); bs[(bs.indexOf(b) + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); return; }
    if (k === 'Escape') { e.preventDefault(); cerrar(); }
    else if (k === 'ArrowRight') { e.preventDefault(); sigue(); }
    else if (k === 'ArrowLeft') { e.preventDefault(); atras(); }
    else if ((k === 'Enter' || k === ' ') && !globo.contains(b)) { e.preventDefault(); sigue(); }
  }
  // un toque en la sombra pasa al siguiente; en la invitación no, para que empezar sea una decisión
  capa.onclick = (e) => {
    e.stopPropagation();
    const r = e.target.closest('[data-r]')?.dataset.r;
    if (r === 'salir') return cerrar();
    if (r === 'atras') return atras();
    if (r === 'todo') return empezar(i < 0 ? pasos : resto);
    if (r === 'sigue' || (i >= 0 && !e.target.closest('.globor'))) sigue();
  };
  capa.addEventListener('pointerdown', (e) => e.stopPropagation());
  addEventListener('resize', poner); addEventListener('keydown', tecla, true); addEventListener('scroll', poner, true);
  // si la página quedó agrandada, vuelve a su tamaño: el recorrido necesita verla entera
  if (window.visualViewport && window.visualViewport.scale > 1.01) { const m = document.querySelector('meta[name=viewport]'); if (m) { const o = m.content; m.content = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=0, viewport-fit=cover'; setTimeout(() => { m.content = o; poner(); }, 400); } }
  abierto = cerrar; mostrar();
  document.fonts?.ready.then(() => { if (capa.isConnected) poner(); });
  return true;
}

/** Hay un recorrido abierto. */
export const recorriendo = () => !!abierto;
