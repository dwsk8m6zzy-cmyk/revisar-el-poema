// La pantalla para comparar: dos o tres poemas acostados, uno encima del otro, con sus carriles de a pares. Las cuentas están en enpar.js.
import { $t } from './idioma.js';
import { CASOS, columnas, cuantos, decirDiferencia, frenar, lugares, silabaDe, tocar } from './enpar.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), LETRA = 'ABC', CLAVE = 'partitura-par';
const ic = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, CRUZ = ic('M6 6l12 12M18 6L6 18'), SUBE = ic('M12 19V5M6 11l6-6 6 6'), FIJO = ic('M9 7H7a5 5 0 0 0 0 10h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8'), SUELTO = ic('M9 7H7a5 5 0 0 0 0 10h2M15 7h2a5 5 0 0 1 0 10h-2');

/**
 * A: lo que la app le presta. poemas() → [{ id, n: nombre, g: grupo }], porCaso(caso) → ids para empezar, doc(id), dibuja(doc, ps, U, xs) → { ancho, fila, versos: [{ id, x, sil, corte, ws }], pals: Map id → { t, x0, x1, verso }, carriles: { p: { h, html, sin } }, firmas },
 * iguales(p, a, b), carriles() → [[grupo, [[p, nombre]]]], nombre(p), pegar(titulo, texto) → id | null, avisar(t), parecido(), cerrar().
 */
export function crearPar(caja, A) {
  let E = null, D = [], cols = [], of = [], fijos = true, ronda = [], junta = true, suelta = null, menu = false, pega = null, U = 34, va = 0; const docs = new Map();
  const $ = (s) => caja.querySelector(s), chico = () => innerWidth < 700 || innerHeight < 500, caso = () => CASOS.find((c) => c.k === E.caso), doc = (i) => { if (!docs.has(i)) docs.set(i, A.doc(i)); return docs.get(i); };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ caso: E.caso, ids: E.ids, ps: E.ps })); } catch { /* sin almacenamiento */ } }, W = () => caja.clientWidth - ($('.cab')?.offsetWidth || 0), tope = () => cuantos(E.ids.length, chico());
  const vistos = () => E.ps.slice(0, tope());

  // ---------- qué se compara ----------
  function pintarMenu() {
    menu = true; const de = (g) => CASOS.filter((c) => c.g === g).map((c) => `<button data-r="caso" data-k="${c.k}" aria-pressed="${E?.caso === c.k}"><b>${esc(c.t)}</b><small>${esc(c.q)}</small></button>`).join('');
    caja.dataset.pant = 'menu'; caja.innerHTML = `<div class="sobre"><button data-r="parecido">${$t('Parecido entre versos')}</button><button data-r="cerrar" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${CRUZ}</button></div><div class="elige"><h2 tabindex="-1">${$t('¿Qué querés comparar?')}</h2><div class="casos"><section><h3>${$t('El mismo poema')}</h3>${de(1)}</section><section><h3>${$t('Poemas distintos')}</h3>${de(2)}</section></div></div>`;
    $('h2').focus({ preventScroll: true });
  }
  function empezar(k) { const c = CASOS.find((q) => q.k === k); E = { caso: k, ids: A.porCaso(k), ps: [...c.ps] }; junta = !!c.junta; fijos = true; ronda = []; of = E.ids.map(() => 0); guardar(); pintar(); }

  // ---------- el dibujo ----------
  const menuPoemas = (k) => { const ps = A.poemas(), gs = [...new Set(ps.map((p) => p.g))]; return `<select data-que="poema" data-k="${k}" aria-label="${$t`Poema ${LETRA[k]}`}">${gs.map((g) => `<optgroup label="${esc(g)}">${ps.filter((p) => p.g === g).map((p) => `<option value="${esc(p.id)}" ${p.id === E.ids[k] ? 'selected' : ''}>${esc(p.n)}</option>`).join('')}</optgroup>`).join('')}<option value="+">${$t('Pegar otro poema…')}</option></select>`; };
  const menuCarril = (p, i) => `<select data-que="carril" data-i="${i}" aria-label="${$t('Carril')}">${p ? '' : `<option value="" selected>${$t('Sumar un carril…')}</option>`}${A.carriles().map(([g, xs]) => `<optgroup label="${esc(g)}">${xs.map(([q, n]) => `<option value="${q}" ${q === p ? 'selected' : ''} ${q !== p && vistos().includes(q) ? 'disabled' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>`;
  function pintar() {
    const y = $('.mesap')?.scrollTop || 0, f = caja.contains(document.activeElement) ? document.activeElement : null, q = f?.dataset.r ? `[data-r="${f.dataset.r}"]` + (f.dataset.k ? `[data-k="${f.dataset.k}"]` : '') : f?.dataset.que ? `[data-que=${f.dataset.que}]` + (f.dataset.k ? `[data-k="${f.dataset.k}"]` : `[data-i="${f.dataset.i}"]`) : f?.dataset.w ? `.ventana[data-k="${f.closest('.ventana').dataset.k}"] [data-w="${f.dataset.w}"][tabindex="0"]` : ''; menu = false; caja.dataset.pant = 'par'; caja.dataset.n = E.ids.length; const ds = E.ids.map(doc), ps = vistos();
    D = ds.map((d) => A.dibuja(d, ps, U)); cols = columnas(D.map((x) => x.versos), caso().une === 'origen');
    if (junta) { const L = lugares(cols, D.map((x) => x.versos.map((v) => v.sil)), D.map((x) => x.versos.map((v) => v.corte)), U); D = ds.map((d, k) => A.dibuja(d, ps, U, { xs: L.xs[k], ancho: L.ancho })); }
    ronda = ronda.filter((q) => D[q.k]?.pals.has(q.w));
    const tira = (k, h, html, c = '') => `<div class="ventana ${c}" data-k="${k}" style="height:${h}px"><div class="tirap" style="--k:var(--x${k});width:${D[k].ancho}px;height:${h}px">${html}</div></div>`, letra = (k) => `<i class="letra l${k}">${LETRA[k]}</i>`;
    const versos = E.ids.map((_, k) => `<div class="filap poemap" data-k="${k}"><div class="cab">${letra(k)}${menuPoemas(k)}${k ? `<button class="chb" data-r="sube" data-k="${k}" aria-label="${$t`Poner ${LETRA[k]} arriba`}" title="${$t('Poner arriba')}">${SUBE}</button>` : ''}${k > 1 ? `<button class="chb" data-r="quitap" data-k="${k}" aria-label="${$t`Quitar ${LETRA[k]}`}" title="${$t('Quitar')}">${CRUZ}</button>` : ''}</div>${tira(k, 78, D[k].fila, 'voz')}</div>`).join('');
    const carriles = ps.map((p, i) => `<section class="grupop" aria-label="${esc(A.nombre(p))}">${E.ids.map((_, k) => { const c = D[k].carriles[p], velos = c.sin ? '' : tenues(p, k); return `<div class="filap pista ${p}" data-k="${k}"><div class="cab">${k ? '' : `<div class="cual">${menuCarril(p, i)}${ps.length > 1 ? `<button class="chb" data-r="quitac" data-i="${i}" aria-label="${$t`Quitar ${A.nombre(p)}`}" title="${$t('Quitar')}">${CRUZ}</button>` : ''}</div>`}${letra(k)}${c.sin ? `<small>${$t('sin marcas')}</small>` : ''}</div>${tira(k, Math.max(56, c.h), `<div class="carril" inert>${c.html}</div>${velos}`, 'pista-v')}</div>`; }).join('')}</section>`).join('');
    const mas = ps.length < tope() ? `<div class="masp">${menuCarril('', ps.length)}</div>` : '';
    caja.innerHTML = `<div class="sobre"><button data-r="menu" class="cualcaso"><small>${$t('Comparando')}</small> ${esc(caso().t)}</button><p class="preg">${esc(caso().q)}</p><div class="fila"><button data-r="lejos" aria-label="${$t('Alejar')}" title="${$t('Alejar')}">${ic('M5 12h14')}</button><button data-r="cerca" aria-label="${$t('Acercar')}" title="${$t('Acercar')}">${ic('M5 12h14M12 5v14')}</button>${E.ids.length < 3 ? `<button data-r="sumap">${$t('Sumar otro')}<span class="largo"> ${$t('poema\u200b')}</span></button>` : ''}<button data-r="cerrar" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${CRUZ}</button></div></div>
      <div class="mesap"><div class="arribap"><div class="techo"><div class="cab"><button data-r="fijos">${FIJO}<span></span></button></div><div class="viga"><span class="dice" aria-live="polite"></span><button data-r="junta">${$t('Alinear versos')}</button></div></div>${versos}</div>${carriles}${mas}<i class="plomada" hidden></i></div>
      <footer><span class="clave"><i></i>${E.ids.length > 2 ? $t('Tenue: igual en los tres versos. Pleno: cambia.') : $t('Tenue: igual en los dos versos. Pleno: cambia.')}</span>${caso().lenguas ? `<span>${$t('Las sílabas se cuentan en español y en inglés; en otra lengua son aproximadas.')}</span>` : ''}</footer>`;
    if (pega != null) pintarPega(); correr(); $('.mesap').scrollTop = y; decir(); if (pega == null) ((q && $(q)) || caja).focus({ preventScroll: true }); // lo que se estaba usando sigue a mano, también con teclado
  }
  /** Sobre los versos que dan lo mismo en ese carril, un velo: lo que cambia queda a pleno. */
  function tenues(p, k) {
    return cols.map((c) => { if (c[k] == null) return ''; const con = c.map((i, q) => ({ i, q })).filter((x) => x.q !== k && x.i != null && (k === 0 || x.q === 0)); if (!con.length || !con.every((x) => A.iguales(p, D[k].firmas[c[k]], D[x.q].firmas[x.i]))) return ''; const v = D[k].versos[c[k]]; return `<i class="velop" style="left:${v.x - 4}px;width:${v.sil * U + 8}px"></i>`; }).join('');
  }
  function decir() {
    const t = $('.techo'), b = $('[data-r=fijos]'); t.classList.toggle('suelto', !fijos); b.setAttribute('aria-pressed', fijos); b.innerHTML = `${fijos ? FIJO : SUELTO}<span>${fijos ? $t('Fijos') : $t('Sueltos')}</span>`; b.title = fijos ? $t('Los poemas se mueven juntos') : $t('Cada poema se mueve solo');
    $('[data-r=junta]').setAttribute('aria-pressed', junta && of.every((x) => x === of[0])); for (const e of caja.querySelectorAll('.voz .s')) e.classList.toggle('sel', ronda.some((q) => D[q.k].pals.has(e.dataset.w) && q.w === e.dataset.w && +e.closest('.ventana').dataset.k === q.k));
    const ps = [...ronda].sort((a, c) => a.k - c.k).map((q) => { const p = D[q.k].pals.get(q.w); return { letra: LETRA[q.k], t: p.t, s: silabaDe(p, U) }; }), faltan = E.ids.map((_, k) => k).filter((k) => !ronda.some((q) => q.k === k)).map((k) => LETRA[k]);
    $('.dice').textContent = ps.length > 1 ? `${$t`«${ps[0].t}»`}: ${((t) => t[0].toLowerCase() + t.slice(1))(decirDiferencia(ps))}` : ps.length ? $t`Ahora tocá la palabra de ${faltan.join($t(' o de '))} que va con «${ps[0].t}»` : !fijos ? $t('Deslizá cada fila por separado. Esta barra mueve todo.') : chico() ? $t('Alineá tocando una palabra de cada uno.') : $t('Para alinear por donde quieras, tocá una palabra de cada poema.');
    plomo();
  }
  function plomo() { const e = $('.plomada'); if (!e) return; const q = ronda.length > 1 && D[ronda[0].k].pals.get(ronda[0].w), x = q && q.x0 - of[ronda[0].k]; e.hidden = !q || x < 0 || x > W(); if (!e.hidden) { e.style.left = `${$('.cab').offsetWidth + x}px`; const y = $('.techo').offsetHeight; e.style.top = `${y}px`; e.style.height = `${$('.mesap').scrollHeight - y}px`; } }
  function correr() { of.forEach((x, k) => caja.style.setProperty(`--x${k}`, `${-x}px`)); plomo(); }

  // ---------- alinear ----------
  function alPunto(k, w) {
    const antes = ronda; ronda = tocar(ronda, k, w); if (junta && ronda.length > 1) { // al elegir el punto, cada poema vuelve a su largo: así se ve cuánto más llega a ocupar uno que otro
      const a = ronda[0], x = D[a.k].pals.get(a.w).x0 - of[a.k]; junta = false; pintar(); of[a.k] = D[a.k].pals.get(a.w).x0 - x;
    }
    if (ronda.length > 1) { const a = ronda[0], x = D[a.k].pals.get(a.w).x0 - of[a.k]; for (const q of ronda.slice(1)) of[q.k] = D[q.k].pals.get(q.w).x0 - x; fijos = true; caja.classList.add('ajusta'); setTimeout(() => caja.classList.remove('ajusta'), 320); navigator.vibrate?.(6); }
    if (antes !== ronda) { correr(); decir(); }
  }
  function mover(d, k) { const ks = k == null ? of.map((_, i) => i) : [k], q = frenar(d, ks.map((i) => of[i]), ks.map((i) => D[i].ancho), W()); for (const i of ks) of[i] += q; correr(); return q; }
  function soltarRonda() { if (ronda.length) { ronda = []; decir(); } }

  // ---------- pegar otro poema ----------
  function pintarPega() { const e = document.createElement('div'); e.className = 'pegap'; e.innerHTML = `<form role="dialog" aria-modal="true" aria-label="${$t('Otro poema')}"><h2>${$t('Otro poema')}</h2><input name="t" placeholder="${$t('Título')}" aria-label="${$t('Título')}"><textarea name="x" rows="8" placeholder="${$t('Pegá el poema, un verso por renglón')}" aria-label="${$t('El poema')}"></textarea><p>${$t('Queda guardado en Mis poemas. Recién pegado trae lo que se lee solo: métrica, sonido, pausas. Lo demás se marca abriéndolo.')}</p><div class="fila"><button type="button" data-r="nopega">${$t('Cancelar')}</button><button class="fuerte">${$t('Comparar')}</button></div></form>`; caja.append(e); e.querySelector('textarea').focus(); }
  caja.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, i = A.pegar(f.t.value.trim(), f.x.value); if (!i) return; const k = pega; pega = null; poner(k, i); });
  function poner(k, i) { E.ids[k] = i; docs.delete(i); ronda = []; of = E.ids.map(() => 0); guardar(); pintar(); }

  const HACE = {
    caso: (d) => empezar(d.k), menu: pintarMenu, cerrar: () => { caja.hidden = true; caja.innerHTML = ''; cancelAnimationFrame(va); A.cerrar(); }, parecido: () => { HACE.cerrar(); A.parecido(); },
    fijos: () => { fijos = !fijos; if (!fijos) ronda = []; decir(); }, junta: () => { const i = junta ? 0 : Math.max(0, D[0].versos.findIndex((v) => v.x + v.sil * U > of[0])); junta = true; fijos = true; ronda = []; pintar(); const x = i ? D[0].versos[i].x - 12 : 0; of = of.map(() => x); correr(); decir(); },
    lejos: () => zoom(1 / 1.2), cerca: () => zoom(1.2), sumap: () => { const i = A.poemas().map((p) => p.id).find((x) => !E.ids.includes(x)); if (!i) { pega = E.ids.length; return pintarPega(); } E.ids.push(i); poner(E.ids.length - 1, i); if (E.ps.length > tope() && !chico()) A.avisar($t('Con tres poemas entran dos carriles.')); },
    sube: (d) => { const [x] = E.ids.splice(+d.k, 1); E.ids.unshift(x); poner(0, x); }, quitap: (d) => { E.ids.splice(+d.k, 1); ronda = []; of = E.ids.map(() => 0); guardar(); pintar(); }, quitac: (d) => { E.ps = vistos().filter((_, i) => i !== +d.i); guardar(); pintar(); }, nopega: () => { pega = null; $('.pegap')?.remove(); caja.focus({ preventScroll: true }); for (const s of caja.querySelectorAll('[data-que=poema]')) s.value = E.ids[+s.dataset.k]; },
  };
  function zoom(f) { const n = Math.max(20, Math.min(64, Math.round(U * f))), r = n / U; U = n; const c = W() / 2, a = ronda[0], x = a ? D[a.k].pals.get(a.w).x0 - of[a.k] : 0; of = of.map((q) => (q + c) * r - c); pintar(); if (a && ronda.length > 1) for (const q of ronda) of[q.k] = D[q.k].pals.get(q.w).x0 - x; correr(); }
  caja.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) return HACE[b.dataset.r](b.dataset); if (Date.now() - (suelta?.fin || 0) < 90) return; const s = e.target.closest('.voz .s'); if (s) alPunto(+s.closest('.ventana').dataset.k, s.dataset.w); });
  caja.addEventListener('change', (e) => { const t = e.target; if (t.dataset.que === 'poema') { const k = +t.dataset.k; if (t.value === '+') { pega = k; return pintarPega(); } return poner(k, t.value); } if (t.dataset.que === 'carril') { const ps = [...vistos()]; ps[+t.dataset.i] = t.value; E.ps = ps; guardar(); pintar(); } });

  // ---------- mover ----------
  let m = null; // el dedo, el lápiz o el mouse que está moviendo
  caja.addEventListener('pointerdown', (e) => { if (menu || pega != null || !e.isPrimary || e.button || e.target.closest('.cab, .sobre, footer, .viga button, .masp')) return; const v = e.target.closest('.ventana'), t = e.target.closest('.techo'); if (!v && !t) return; cancelAnimationFrame(va); m = { id: e.pointerId, x: e.clientX, y: e.clientY, u: e.clientX, t: e.timeStamp, v: 0, k: fijos || t ? null : +v.dataset.k }; });
  caja.addEventListener('pointermove', (e) => {
    if (m?.id !== e.pointerId) return; const dx = e.clientX - m.x, dy = e.clientY - m.y; if (!m.anda) { if (Math.hypot(dx, dy) < 7) return; if (Math.abs(dy) > Math.abs(dx) && e.pointerType !== 'mouse') { m = null; return; } m.anda = true; if (m.k != null || !fijos) soltarRonda(); try { caja.setPointerCapture(e.pointerId); } catch { /* ya soltó */ } }
    const d = m.u - e.clientX, t = Math.max(1, e.timeStamp - m.t); m.v = 0.6 * m.v + 0.4 * (d / t); m.u = e.clientX; m.t = e.timeStamp; mover(d, m.k);
  });
  const fin = (e) => { if (m?.id !== e.pointerId) return; const q = m; m = null; if (!q.anda) return; suelta = { fin: Date.now() }; let v = e.type === 'pointerup' && e.timeStamp - q.t < 60 ? q.v * 16 : 0; const sigue = () => { v *= 0.94; if (Math.abs(v) < 0.4 || caja.hidden || menu || !mover(v, q.k)) return; va = requestAnimationFrame(sigue); }; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) sigue(); };
  caja.addEventListener('pointerup', fin); caja.addEventListener('pointercancel', fin);
  caja.addEventListener('wheel', (e) => { if (menu || pega != null) return; const d = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX; if (Math.abs(d) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return; const v = e.target.closest('.ventana'); e.preventDefault(); if (!fijos) soltarRonda(); mover(d, fijos || !v ? null : +v.dataset.k); }, { passive: false });
  caja.addEventListener('keydown', (e) => { e.stopPropagation(); // las teclas de acá no llegan al poema que quedó atrás
    if (e.key === 'Escape') { e.preventDefault(); return pega != null ? HACE.nopega() : HACE.cerrar(); } if (menu || e.target.closest('select, input, textarea')) return;
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const s = e.target.closest('.voz .s'); if (s) { const xs = [...s.closest('.tirap').querySelectorAll('.s[tabindex="0"]')], n = xs[xs.indexOf(s) + d]; if (n) { n.focus({ preventScroll: true }); const k = +n.closest('.ventana').dataset.k, p = D[k].pals.get(n.dataset.w), x = p.x0 - of[k]; if (x < 20 || x > W() - 90) mover(x - W() / 3, fijos ? null : k); } return; } mover(d * 3 * U, null);
  });
  let an = innerWidth; addEventListener('resize', () => { if (caja.hidden || menu || !E || pega != null || innerWidth === an) return; an = innerWidth; pintar(); });
  return {
    abrir(ids) {
      docs.clear(); U = chico() ? 28 : 34; caja.hidden = false; pega = null; let g = null; try { g = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin almacenamiento */ }
      const hay = new Set(A.poemas().map((p) => p.id)); E = g && CASOS.some((c) => c.k === g.caso) && Array.isArray(g.ids) && g.ids.length > 1 && g.ids.length < 4 && g.ids.every((i) => hay.has(i)) && Array.isArray(g.ps) ? g : null;
      if (ids) { E = { ...(E || { ps: [...CASOS[0].ps] }), caso: 'avances', ids }; } if (!E) return pintarMenu(); const ok = new Set(A.carriles().flatMap(([, xs]) => xs.map((x) => x[0]))); E.ps = E.ps.filter((p) => ok.has(p)); if (!E.ps.length) E.ps = [...caso().ps]; junta = !!caso().junta; fijos = true; ronda = []; of = E.ids.map(() => 0); pintar(); caja.focus({ preventScroll: true });
    },
  };
}
