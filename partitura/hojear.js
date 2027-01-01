// Las hojas en pantalla: el poema de un lado, una pregunta por vez y un lugar para escribir; al final, la hoja lista para enviar. Las cuentas están en hojas.js.
import { $t } from './idioma.js';
import { crearDedo, enBotones, enfocar, vecina } from './dedo.js';
import { COLOR_H, HOJA, LARGO, componerHoja, decirLugar, enHojas, enTexto, escribirEn, escritas, parteDe, subrayar } from './hojas.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CRUZ = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

/**
 * A: lo que la app le presta. doc(), poema() → { titulo, ls: [{ id, ws, sang, blanco }] }, cambiar(fn, unir), deshacer(), pasos() (cuántos cambios se pueden deshacer),
 * notas() (las propias, sin resolver: [{ id, t, ws }]), oido() (por verso), firma(), firmar(t), fecha(), letras() → { L, medir, enSvg, escribirPdf }, archivo(datos, nombre),
 * puede(f), guardar(f), enviar(f), copiar(t), convivio() (si vino de ahí, la función que vuelve), cerrar().
 */
export function crearHojas(caja, A) {
  let modo, k, h, pal = new Map(), base = 0, pdf = null, turno = 0;
  const $ = (s) => caja.querySelector(s), H = () => HOJA[modo], i = () => H().partes.findIndex((p) => p.k === k), x = () => parteDe(A.doc(), modo, k), ids = () => [...pal.keys()], ver = () => k === 'hoja';
  const color = (n) => COLOR_H[n][0], listas = () => enHojas(A.doc(), modo, h.ls);

  /** Las notas propias que todavía no están en ninguna parte. */
  const traibles = () => { const ya = H().partes.map((p) => parteDe(A.doc(), modo, p.k).t); return A.notas().filter((n) => !ya.some((t) => t.includes(n.t.trim()))); };
  function palabras(va) {
    const P = H().partes.map((p) => new Set(parteDe(A.doc(), modo, p.k).ws)), n = i(); if (va) for (const w of va.ws) if (va.pon) P[n].add(w); else P[n].delete(w);
    for (const [w, e] of pal) { const mia = P[n].has(w), o = P.findIndex((s) => s.has(w)); e.dataset.m = mia ? 'a' : o < 0 ? '' : 'o'; e.style.setProperty('--c', o < 0 ? '' : color(mia ? n : o)); e.setAttribute('aria-pressed', mia); }
  }
  function decir() { // lo que cambia mientras se escribe o se marca, sin tocar el campo
    const p = H().partes[i()], { t, ws } = x(), lugar = decirLugar(ws, h.ls), hay = !!t.trim(); $('.bajo').innerHTML = hay ? `<em>${esc(p.ley)}</em>` : `<span>${esc(p.pide)}</span>`; $('.lugar').textContent = lugar || $t('Sin un lugar marcado: habla del poema entero.'); $('.lugar').classList.toggle('tenue', !lugar);
    for (const b of caja.querySelectorAll('.pasosh [data-k]')) { const q = b.dataset.k; b.setAttribute('aria-pressed', q === k); if (q !== 'hoja') b.classList.toggle('hecha', !!parteDe(A.doc(), modo, q).t.trim()); }
    $('.desh').disabled = A.pasos() <= base; const ns = traibles(); $('.traer').hidden = !ns.length; const s = ns.map((n) => `<button data-g="traer" data-k="${esc(n.id)}">${esc(n.t)}</button>`).join(''); if ($('.traer').dataset.h !== s) { $('.traer').innerHTML = `<p>${$t('Tus notas en este poema. Tocá una para traerla.')}</p>${s}`; $('.traer').dataset.h = s; }
    const u = i() === 2; $('footer').innerHTML = `<span></span><button data-g="sigue" class="${hay ? 'fuerte' : ''}">${u ? $t('Ver la hoja') : hay ? $t('Seguir') : $t('Dejarla en blanco y seguir')}</button>`;
  }
  function pintar() {
    caja.dataset.pant = ver() ? 'hoja' : 'parte'; caja.style.setProperty('--c', ver() ? '' : color(i())); $('.vista').hidden = !ver(); $('.hojap').hidden = $('.escribe').hidden = ver();
    if (ver()) return pintarHoja(); const p = H().partes[i()], { t } = x(); $('h2').textContent = p.q; $('.cual').textContent = `: ${p.t.toLowerCase()}`; const c = $('textarea'); c.setAttribute('aria-label', p.t); c.setAttribute('aria-describedby', 'hojaLugar'); if (c.value !== t) c.value = t; decir(); palabras();
  }

  // ---------- la hoja ----------
  const datos = (ps) => ({ tipo: H().n, titulo: h.titulo, autor: h.autor, firma: A.firma(), fecha: A.fecha(), versos: h.ls, partes: ps, oido: A.oido() });
  async function pintarHoja() {
    const yo = ++turno, ps = listas(), n = ps.length; pdf = null; for (const b of caja.querySelectorAll('.pasosh [data-k]')) b.setAttribute('aria-pressed', b.dataset.k === k); $('.desh').disabled = A.pasos() <= base;
    $('.cual').textContent = ''; $('h2').textContent = n ? $t('Así queda la hoja') : $t('Todavía no hay nada escrito'); $('.bajo').innerHTML = `<span>${n ? esc(n < 3 ? $t('Lo que quedó en blanco no aparece. Podés enviarla así.') : $t('Queda guardada con el poema. Podés cambiarla cuando quieras.')) : esc($t('Con una sola parte escrita ya hay hoja.'))}</span>`;
    const vuelve = n && A.convivio(); $('footer').innerHTML = n ? `<label>${$t('Firma')} <input data-firma maxlength="40" value="${esc(A.firma())}" autocomplete="off"></label><span></span>${vuelve ? `<button data-g="convivio">${$t('Volver al Convivio')}</button>` : ''}<button data-g="copiar">${$t('Copiar como mensaje')}</button><button data-g="guardar" disabled>${$t('Guardar PDF')}</button><button data-g="enviar" class="fuerte" hidden>${$t('Enviar PDF')}</button>` : `<span></span><button data-g="parte" data-k="${H().partes[0].k}" class="fuerte">${$t('Empezar')}</button>`;
    if (!n) { $('.vista').innerHTML = ''; return; } await hojaYPdf(yo);
  }
  async function hojaYPdf(yo) {
    let e; try { e = await A.letras(); } catch { if (yo === turno) $('.vista').innerHTML = `<p class="nadie">${$t('La hoja no se pudo dibujar. Podés copiarla como mensaje.')}</p>`; return; } if (yo !== turno || caja.hidden || !ver()) return;
    const ps = listas(), hojas = componerHoja(datos(ps), e.medir); $('.vista').innerHTML = hojas.map((p, n) => e.enSvg(p, e.medir, `hj${n}`)).join('');
    const b = await e.escribirPdf(hojas, e.L, { titulo: `${H().n}, ${h.titulo}`, lengua: A.doc().lengua || 'es' }); if (yo !== turno || caja.hidden || !ver()) return; pdf = A.archivo(b, H().n); $('[data-g=guardar]').disabled = false; const pu = A.puede(pdf); $('[data-g=enviar]').hidden = !pu; $('[data-g=guardar]').classList.toggle('fuerte', !pu);
  }

  // ---------- lo que se hace ----------
  function ir(q) { k = q; pintar(); $('.centro').scrollTop = 0; $('h2').focus({ preventScroll: true }); if (!ver()) { const w = x().ws[0]; if (w) pal.get(w)?.scrollIntoView({ block: 'nearest' }); } }
  function aplicar(ws, pon) { if (!ws.length) return; A.cambiar(() => subrayar(A.doc(), modo, k, ws, pon, ids())); decir(); palabras(); }
  const dedo = crearDedo(caja, { puede: () => !ver(), pal: () => pal, esta: (w) => x().ws.includes(w), muestra: (t) => palabras(t), aplicar, hacer: (b) => hacer(b), clic: (b) => ['cerrar', 'traer', 'guardar', 'enviar', 'copiar', 'convivio'].includes(b.dataset.g) }); // los que salen de acá, o piden permiso al navegador, esperan el clic
  const HACE = {
    cerrar: () => { cerrar(); A.cerrar(); }, parte: (d) => ir(d.k), sigue: () => ir(H().partes[i() + 1]?.k || 'hoja'), deshacer: () => { if (A.pasos() <= base) return; A.deshacer(); pintar(); },
    traer: (d) => { const n = A.notas().find((q) => q.id === d.k); if (!n) return; A.cambiar(() => { const t = x().t.trim(); escribirEn(A.doc(), modo, k, t ? `${t}\n${n.t}` : n.t); if (n.ws.length) subrayar(A.doc(), modo, k, n.ws, true, ids()); }); pintar(); },
    copiar: () => A.copiar(enTexto({ tipo: H().n, titulo: h.titulo, partes: listas(), firma: A.firma() })), guardar: () => pdf && A.guardar(pdf), enviar: () => pdf && A.enviar(pdf), convivio: () => A.convivio()?.(listas()),
  };
  function hacer(b) { if (b.disabled) return; const { g, w, k: q } = b.dataset; if (g) { HACE[g]({ k: q }); if (!caja.hidden && !b.isConnected && !ver() && !caja.contains(document.activeElement)) $('h2').focus({ preventScroll: true }); return; } if (w && !ver()) { enfocar(pal, w); aplicar([w], !x().ws.includes(w)); } }
  caja.addEventListener('input', (e) => {
    if (e.target.matches('textarea')) { A.cambiar(() => escribirEn(A.doc(), modo, k, e.target.value), `hoja:${modo}:${k}`); decir(); }
    else if (e.target.matches('[data-firma]')) { A.firmar(e.target.value.trim()); const yo = ++turno; setTimeout(() => { if (yo === turno && ver() && !caja.hidden) hojaYPdf(yo); }, 350); }
  });
  caja.addEventListener('keydown', (e) => {
    const campo = e.target.matches('textarea, input'); e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (campo) $('h2').focus({ preventScroll: true }); else HACE.cerrar(); return; } if (campo) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return HACE.deshacer(); } const w = e.target.dataset?.w; if (!w || !e.key.startsWith('Arrow')) return; e.preventDefault(); const n = vecina(h.ls, w, e.key); if (!n) return; if (e.shiftKey) aplicar(dedo.entre(w, n), true); enfocar(pal, n)?.scrollIntoView({ block: 'nearest' });
  });
  /** Con el teclado del aparato abierto, la hoja ocupa solo lo que queda a la vista: se escribe viendo el poema. */
  const V = globalThis.visualViewport, cabe = () => { const c = V && innerHeight - V.height > 120; caja.style.top = c ? `${V.offsetTop}px` : ''; caja.style.height = c ? `${V.height}px` : ''; caja.style.bottom = c ? 'auto' : ''; caja.classList.toggle('teclado', !!c); };
  function cerrar() { turno++; pdf = null; caja.hidden = true; caja.innerHTML = ''; V?.removeEventListener('resize', cabe); V?.removeEventListener('scroll', cabe); }
  return {
    abrir() {
      modo = A.doc().modo; h = A.poema(); base = A.pasos(); dedo.limpiar(); caja.hidden = false; caja.setAttribute('aria-label', H().n);
      caja.innerHTML = `<div class="sobre"><div class="pasosh" role="group" aria-label="${esc(H().n)}">${H().partes.map((p, n) => `<button data-g="parte" data-k="${p.k}" style="--c:${color(n)}"><i>${n + 1}</i><span>${p.t}</span></button>`).join('')}<button data-g="parte" data-k="hoja">${$t('La hoja')}</button></div><div class="fila"><button data-g="deshacer" class="desh" aria-label="${$t('Deshacer')}" title="${$t('Deshacer')}"><svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2"/></svg></button><button data-g="cerrar" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${CRUZ}</button></div></div>
        <header><p class="entra">${H().n}<span class="cual"></span></p><h2 tabindex="-1"></h2><p class="bajo" aria-live="polite"></p></header>
        <div class="centro"><div class="hojap"><h3>${esc(h.titulo)}</h3><div class="vers">${enBotones(h.ls, esc)}</div></div><div class="vista" hidden></div></div>
        <div class="escribe"><p class="lugar" id="hojaLugar"></p><textarea rows="5" maxlength="${LARGO}" placeholder="${$t('Dos o tres líneas alcanzan')}"></textarea><div class="traer" hidden></div></div><footer></footer>`;
      pal = new Map([...caja.querySelectorAll('[data-w]')].map((b) => [b.dataset.w, b])); if (pal.size) [...pal.values()][0].tabIndex = 0; V?.addEventListener('resize', cabe); V?.addEventListener('scroll', cabe); cabe();
      ir(escritas(A.doc(), modo) ? 'hoja' : H().partes[0].k);
    },
    get abierta() { return !caja.hidden; },
  };
}
