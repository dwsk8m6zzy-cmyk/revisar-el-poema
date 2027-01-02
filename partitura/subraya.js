// La vista guiada en pantalla: el poema, una pregunta, el subrayado con el dedo y el dibujo al costado. Las cuentas están en guiada.js.
import { $t } from './idioma.js';
import { NOMBRES } from './capas.js';
import { HOJA } from './hojas.js';
import { crearDedo, enBotones, enfocar, vecina } from './dedo.js';
import { GRUPOS_G, PREGUNTAS_G, PREGUNTA_G, contestadas, dibujo, eje, enHoja, flechasDe, leer, marcar, ordenadas, ordenar } from './guiada.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const JUNTAS = 3, AIRE = 10;

/**
 * A: lo que la app le presta. doc(), C() (versos, ids, lengua), X() (la muestra, si es ella), hoja() → { titulo, ls: [{ l, ws, sang, blanco }] },
 * cambiar(fn), deshacer(), nid(), mio(), completa(), carriles(ks), escribir() (la hoja de un texto ajeno).
 */
export function crearGuiada(caja, A) {
  let pant, k, lado, junto, sola, hechos, C, X, us, G, pal, nacen = new Set(), dedonde = false;
  const $ = (s) => caja.querySelector(s), q = () => PREGUNTA_G[k], marcado = (x) => leer(A.doc(), C, x, X), ya = () => contestadas(A.doc(), C, X);
  const color = (x, s) => (x === 'juntas' ? A.doc().isos.find((g) => g.id === s)?.color || 'var(--metrica)' : `var(--${PREGUNTA_G[x].c})`);

  // ---------- el dibujo ----------
  const capa = (x, g, nace) => `<g class="capa c-${x} ${nace ? 'nace' : ''}" style="--c:${color(x)}${nace ? `;--t:${nace - 1}` : ''}">${dibujo(C, x, marcado(x), g, flechasDe(A.doc(), C, x), { valor: (w) => A.doc().oigo[w], color: (s) => color('juntas', s) })}</g>`;
  const mini = (x) => { const g = enHoja(C, 100, 128); return `<svg class="mini" viewBox="0 0 100 128" aria-hidden="true">${eje(g)}${capa(x, g)}</svg>`; };
  function medir() {
    const r0 = $('.curva').getBoundingClientRect(), y = new Map(); let a = 42;
    const v = [...caja.querySelectorAll('.vers p')].map((p) => { const r = p.getBoundingClientRect(); for (const b of p.children) { const z = b.getBoundingClientRect(); a = z.height; y.set(b.dataset.w, z.top + z.height / 2 - r0.top + ((z.left + z.width / 2 - r.left) / (r.width || 1) - 0.5) * z.height * 0.5); } return { y0: r.top - r0.top, y1: r.bottom - r0.top }; });
    G = { W: r0.width, H: r0.height, a, y, v };
  }
  /** En una pregunta, la suya y una más; al final, todas juntas y, si son muchas, cada grupo en su columna. */
  function trazar() {
    if (pant === 'menu') return; if (!G) medir(); const xs = pant === 'todo' ? (sola ? [sola] : ya()) : [junto, k].filter((x) => x && marcado(x).length);
    const nace = (x) => (nacen.has(x) ? (pant === 'todo' ? xs.indexOf(x) + 1 : 1) : 0), gs = xs.length > JUNTAS ? GRUPOS_G.map(([g]) => xs.filter((x) => PREGUNTA_G[x].g === g)).filter((g) => g.length) : [xs], W = (G.W - AIRE * (gs.length - 1)) / gs.length, g = { ...G, W };
    $('.curva').innerHTML = `<svg class="${W < 60 ? 'angosto' : ''}" width="${G.W}" height="${G.H}" aria-hidden="true">${gs.map((q, i) => `<g transform="translate(${i * (W + AIRE)} 0)">${eje(g)}${q.map((x) => capa(x, g, nace(x))).join('')}</g>`).join('')}</svg>`; nacen = new Set();
  }

  // ---------- lo que se dice ----------
  const unoSolo = (s) => us.filter((u) => u.s === s).flatMap((u) => u.ws).length;
  function dice() {
    const x = q(); if (pant === 'menu') { const n = ya().length; return [n ? $t('¿Qué más te gustaría mirar?') : $t('¿Qué te gustaría mirar?'), n > 1 ? $t`Ya hay ${n} respuestas en el dibujo. Podés seguir, o verlas en los carriles.` : n ? $t('Elegí otra: se suma al dibujo.') : $t('Empezá con una pregunta. Las demás se suman cuando quieras.')]; }
    if (pant === 'todo') return [$t('Esto es lo que viste en el poema'), sola ? PREGUNTA_G[sola].ley : $t('Cada color es una respuesta tuya. Tocá una para verla sola.')];
    if (pant === 'orden') {
      const o = ordenadas(A.doc(), C), v = o.length ? C.versos.findIndex((f) => f.ws.some((w) => w.id === o[0])) + 1 : 0;
      return [[$t('De todas esas, ¿cuál es la más fuerte?'), $t('¿Y cuál le sigue?'), $t('¿Y la tercera?')][us.flatMap((u) => u.ws).length > o.length ? o.length : 9] || $t('Esta es tu curva'), v ? $t`El punto más alto está en el verso ${v} de ${C.versos.length}.` : $t('Por ahora la curva es pareja: falta el punto más alto.'), v && x.ley];
    }
    const a = us.length && (!x.lados || unoSolo('a')), b = us.length && (!x.lados || unoSolo('b'));
    if (!us.length) return [x.q, x.pide]; if (k === 'fuerte') return [x.q, $t`${new Set(us.flatMap((u) => u.ws).map((w) => C.versos.findIndex((f) => f.ws.some((z) => z.id === w)))).size} de ${C.versos.length} versos. Cuando termines, seguí.`];
    if (!a || !b) { const o = x.lados[a ? 'b' : 'a']; return [x.q, lado === (a ? 'b' : 'a') ? $t`Ahora marcá lo que va con «${o}». Si no hay, seguí.` : $t`Después elegí «${o}» y marcalo. Si no hay, seguí.`]; }
    if (x.sigue && (k === 'juntas' ? unoSolo(lado) === 1 : us.length < 2)) return [x.q, x.sigue]; return [x.q, '', x.ley];
  }
  const muestraDe = (s) => `<i class="tinta ${s === 'b' ? 'b' : ''}"></i>`;
  function lapices() {
    const x = q(); if (pant === 'todo') return ya().map((y) => `<button data-g="sola" data-k="${y}" aria-pressed="${sola === y}" style="--c:${color(y)}">${muestraDe('a')}${PREGUNTA_G[y].q}</button>`).join('');
    if (pant !== 'pregunta') return ''; if (x.lados) return Object.entries(x.lados).map(([s, n]) => `<button data-g="lado" data-s="${s}" aria-pressed="${lado === s}" style="--c:${color(k)}">${muestraDe(s)}${n}</button>`).join('');
    if (k !== 'juntas' || !us.length) return ''; const gs = [...new Set(us.map((u) => u.s))];
    return gs.map((s) => `<button data-g="lado" data-s="${esc(s)}" aria-pressed="${lado === s}" style="--c:${color(k, s)}">${muestraDe('a')}${esc(A.doc().isos.find((g) => g.id === s)?.nombre || '')}</button>`).join('') + `<button data-g="lado" data-s="nuevo" aria-pressed="${lado === 'nuevo'}">${$t('Otro grupo')}</button>`;
  }
  function pie() {
    const n = ya(), resto = n.filter((x) => x !== k); if (pant === 'menu') return `<button data-g="mio">${$t('Usar un poema mío')}</button><span></span>${n.length > 1 ? `<button data-g="todo">${$t('Ver todo junto')}</button>` : ''}${n.length ? `<button data-g="carriles" class="${n.length > 1 ? 'fuerte' : ''}">${$t('Verlo en los carriles')}</button>` : ''}`;
    if (pant === 'todo') { const o = HOJA[A.doc().modo]; return `<button data-g="menu">${$t('Otra pregunta')}</button><span></span><button data-g="carriles" class="${o ? '' : 'fuerte'}">${$t('Verlo en los carriles')}</button>${o ? `<button data-g="escribir" class="fuerte">${o.n}</button>` : ''}`; } // de un texto ajeno, lo visto se cuenta en una hoja
    const minis = resto.length ? `<div class="minis" role="group" aria-label="${$t('Lo que ya respondiste')}">${resto.map((x) => `<button data-g="junto" data-k="${x}" aria-pressed="${junto === x}" aria-label="${esc(PREGUNTA_G[x].q)}" title="${esc(PREGUNTA_G[x].q)}">${mini(x)}</button>`).join('')}</div>` : '';
    return `${pant === 'orden' ? `<button data-g="atras">${$t('Volver')}</button>` : !resto.length && k === 'fuerte' ? `<button data-g="mio">${$t('Usar un poema mío')}</button>` : ''}${minis}<span></span><button data-g="sigue" class="${us.length ? 'fuerte' : ''}">${us.length ? $t('Seguir') : $t('Otra pregunta')}</button>`;
  }
  const menu = () => { const n = ya(); return GRUPOS_G.map(([g, t]) => `<section><h3>${t}</h3>${PREGUNTAS_G.filter((x) => x.g === g).map((x) => `<button data-g="pregunta" data-k="${x.k}" class="${n.includes(x.k) ? 'hecha' : ''}"><span>${x.q}</span>${n.includes(x.k) ? mini(x.k) : ''}</button>`).join('')}</section>`).join(''); };

  // ---------- en pantalla ----------
  function pintar() {
    const [t, b, ley] = dice(), x = q(); caja.dataset.pant = pant; $('h2').textContent = t; $('.entra').hidden = !(pant === 'pregunta' && k === 'fuerte' && !ya().some((y) => y !== k));
    const h = `${b ? `<span>${esc(b)}</span> ` : ''}${ley ? `<em>${esc(ley)}</em> <button data-g="dedonde" aria-expanded="${dedonde}">${$t('¿De dónde sale esto?')}</button>` : ''}`; if ($('.bajo').dataset.h !== h) { $('.bajo').innerHTML = h; $('.bajo').dataset.h = h; }
    $('.de').hidden = !(dedonde && ley); if (!$('.de').hidden) $('.de').innerHTML = `<h3>${x.n}</h3><p>${x.de}</p><p class="tenue">${$t`En la vista completa está en el carril «${NOMBRES[x.p]}».`}</p><button data-g="dedonde" class="cruz" aria-label="${$t('Cerrar')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    $('.lapices').innerHTML = lapices(); $('footer').innerHTML = pie(); $('.desh').disabled = !hechos; $('.desh').hidden = pant === 'menu' && !hechos;
    $('.hojap').hidden = pant === 'menu'; $('.menug').hidden = pant !== 'menu'; $('.menug').innerHTML = pant === 'menu' ? menu() : ''; if (pant !== 'menu') { palabras(); trazar(); } const m = $('.minis [aria-pressed=true]'); if (m) { const c = m.parentElement; c.scrollLeft = Math.max(0, m.offsetLeft - c.offsetLeft - (c.clientWidth - m.offsetWidth) / 2); }
  }
  /** Las palabras, con lo que está marcado y lo que se está marcando. */
  function palabras(va) {
    const ver = pant === 'todo' ? sola : k, m = new Map(); for (const u of ver ? (pant === 'todo' ? marcado(sola) : us) : []) for (const w of u.ws) if (!m.has(w) || u.s === lado) m.set(w, u.s);
    const o = pant === 'orden' ? ordenadas(A.doc(), C) : []; if (va) for (const w of va.ws) { if (va.pon) m.set(w, lado); else m.delete(w); }
    for (const [w, e] of pal) { const s = m.get(w), n = o.indexOf(w); e.dataset.m = s == null ? '' : s === 'b' ? 'b' : 'a'; e.style.setProperty('--c', s == null ? '' : color(ver, s)); e.setAttribute('aria-pressed', s != null); e.disabled = pant === 'orden' && s == null; e.dataset.n = n < 0 ? '' : n + 1; if (s != null && q().lados && pant === 'pregunta') e.setAttribute('aria-label', `${e.textContent}: ${q().lados[s]}`); else e.removeAttribute('aria-label'); }
  }
  function refrescar() { C = A.C(); X = A.X(); us = k ? marcado(k) : []; if (k === 'juntas' && lado !== 'nuevo' && !us.some((u) => u.s === lado)) lado = us[0]?.s || 'nuevo'; pintar(); }
  function ir(p, x) {
    pant = p; dedonde = false; sola = null; if (x) { k = x; us = marcado(k); lado = k === 'juntas' ? us.at(-1)?.s || 'nuevo' : 'a'; junto = ya().filter((y) => y !== k).at(-1) || null; nacen = new Set([junto]); } if (p === 'todo') nacen = new Set(ya());
    G = null; refrescar(); $('.centro').scrollTop = 0; $('h2').focus({ preventScroll: true });
  }
  function aplicar(ws, pon) {
    if (!ws.length) return; if (!us.length) nacen.add(k); A.cambiar(() => { lado = marcar(A.doc(), C, k, lado, ws, pon, A.nid, X); }); hechos++; refrescar();
  }

  // ---------- el dedo ----------
  const esta = (w) => us.some((u) => u.s === lado && u.ws.includes(w));
  // lo que sale de esta vista espera el clic: si no, el toque seguiría en lo que aparece debajo
  const dedo = crearDedo(caja, { puede: () => pant === 'pregunta', pal: () => pal, esta, muestra: (t) => palabras(t), aplicar, hacer: (b) => hacer(b), clic: (b) => ['completa', 'carriles', 'mio', 'escribir', 'ayuda'].includes(b.dataset.g) });

  const HACE = {
    completa: () => { cerrar(); A.completa(); }, carriles: () => { const n = ya(); cerrar(); A.carriles(n); }, mio: () => A.mio(), ayuda: () => A.ayuda(), escribir: () => { cerrar(); A.escribir(); }, menu: () => ir('menu'), todo: () => ir('todo'), pregunta: (d) => ir('pregunta', d.k), atras: () => ir('pregunta', 'fuerte'),
    sigue: () => { if (pant === 'pregunta' && k === 'fuerte' && us.length) { const w = us.flatMap((u) => u.ws); if (w.length === 1 && !ordenadas(A.doc(), C).length) { A.cambiar(() => ordenar(A.doc(), C, w[0])); hechos++; } return ir('orden'); } ir('menu'); },
    lado: (d) => { lado = d.s; pintar(); }, junto: (d) => { junto = junto === d.k ? null : d.k; nacen.add(junto); pintar(); }, sola: (d) => { sola = sola === d.k ? null : d.k; nacen.add(sola); pintar(); }, dedonde: () => { dedonde = !dedonde; pintar(); }, deshacer: () => { if (!hechos) return; hechos--; A.deshacer(); refrescar(); },
  };
  function hacer(b) {
    if (b.disabled) return; if (b.dataset.g) { const a = b.dataset, foco = `[data-g="${a.g}"]${a.k ? `[data-k="${a.k}"]` : ''}${a.s ? `[data-s="${CSS.escape(a.s)}"]` : ''}`; HACE[a.g]({ ...a }); if (!caja.hidden && !b.isConnected && !['sigue', 'menu', 'todo', 'pregunta', 'atras'].includes(a.g)) $(foco)?.focus({ preventScroll: true }); return; }
    const w = b.dataset.w; if (!w) return; enfocar(pal, w);
    if (pant === 'orden') { A.cambiar(() => ordenar(A.doc(), C, w)); hechos++; refrescar(); } else if (pant === 'pregunta') aplicar([w], !esta(w));
  }
  caja.addEventListener('keydown', (e) => {
    const w = e.target.dataset?.w;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (dedonde) HACE.dedonde(); else if (pant === 'menu') HACE.completa(); else ir('menu'); return; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); HACE.deshacer(); }
    e.stopPropagation(); if (!w || !e.key.startsWith('Arrow')) return; e.preventDefault(); const n = vecina(C.versos, w, e.key);
    if (!n) return; if (e.shiftKey && pant === 'pregunta') aplicar(dedo.entre(w, n), true); enfocar(pal, n)?.scrollIntoView({ block: 'nearest' });
  });

  const otra = () => { if (caja.hidden || pant === 'menu') return; G = null; trazar(); };
  function cerrar() { caja.hidden = true; caja.innerHTML = ''; removeEventListener('resize', otra); }
  return {
    /** x: con qué pregunta; sin ella, la primera, o el menú si esa ya tiene respuesta. */
    abrir(x) {
      const h = A.hoja(); C = A.C(); X = A.X(); hechos = 0; dedo.limpiar(); caja.hidden = false; k = 'fuerte';
      caja.innerHTML = `<div class="sobre"><div class="vistas" role="group" aria-label="${$t('Qué vista usar')}"><button aria-pressed="true" disabled>${$t('Guiada')}</button><button data-g="completa" aria-pressed="false">${$t('Completa\u200b')}</button></div><div class="fila"><button data-g="ayuda" class="ayu" aria-label="${$t('Ayuda')}" title="${$t('Para qué es cada cosa')}">?</button><button data-g="deshacer" class="desh" aria-label="${$t('Deshacer')}" title="${$t('Deshacer')}"><svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2"/></svg></button></div></div>
        <header><p class="entra">${$t('Empezá con una pregunta. Las demás se suman cuando quieras.')}</p><h2 tabindex="-1"></h2><p class="bajo" aria-live="polite"></p><div class="lapices" role="group"></div></header>
        <div class="centro"><div class="hojap"><h3>${esc(h.titulo)}</h3><div class="conc"><div class="vers">${enBotones(h.ls, esc)}</div><div class="curva"></div></div></div><div class="menug"></div></div><div class="de" hidden></div><footer></footer>`;
      pal = new Map([...caja.querySelectorAll('[data-w]')].map((b) => [b.dataset.w, b])); if (pal.size) [...pal.values()][0].tabIndex = 0; addEventListener('resize', otra); document.fonts?.ready.then(otra);
      if (x === 'todo' && ya().length > 1) ir('todo'); else if (x && x !== 'todo') ir('pregunta', x); else if (ya().length) ir('menu'); else ir('pregunta', 'fuerte');
    },
    get abierta() { return !caja.hidden; },
  };
}
