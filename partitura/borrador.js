// El borrador en pantalla: se escribe como en cualquier editor y, además, las cosas se levantan y se mueven.
//   tocar                    elige la palabra; tocar lo elegido (o dos toques) escribe ahí
//   Enter                    deja el verso listo y cierra el recuadro
//   apoyar y quedarse quieto levanta la palabra, el tramo elegido o, desde el número, el verso
//   deslizar de costado      elige un tramo, que puede seguir en los versos de abajo o de arriba
//   deslizar en vertical     elige versos enteros; cada barrido suma a lo elegido
//   la zona blanca del renglón vale lo mismo que el número: el verso entero
//   recorrer un poema largo  deslizando desde el número o la zona blanca
// En el lugar de origen queda la sombra; una barra muestra dónde va a caer. La lógica está en renglones.js.
import { $t } from './idioma.js';
import { texto } from './motor.js';
import { moverTramos, meterTramos, quitarTramos, escribir, partir, unir, limpiar, renglon } from './renglones.js';

const ESPERA = 320, UMBRAL = 8, CURVA = 'cubic-bezier(.2,.8,.2,1)';
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const junto = (w) => (w.pre || '') + w.t + (w.post || '');

export function crearBorrador(caja, alCambiar = () => {}) {
  let rs = [], sel = null, ed = null, g = null, sinClic = false, toque = { i: -1, t: 0 }, atras = [], adelante = []; // sel: { renglón: [de, a] }, uno o varios; ed: renglón que se escribe; g: gesto
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const fila = (i) => caja.querySelector(`.rg[data-i="${i}"]`), pals = (i) => [...(fila(i)?.querySelectorAll('.pb') || [])];
  /** Qué palabra se tocó: la que está debajo o, entre dos, la más cercana. Fuera del texto, ninguna: es el verso. */
  function palabraEn(f, e) {
    const p = e.target.closest('.pb'); if (p) return p; if (e.target.closest('.nr')) return null;
    const ps = pals(+f.dataset.i).map((q) => [q, q.getBoundingClientRect()]).filter(([, r]) => e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4); if (!ps.length || e.clientX < ps[0][1].left || e.clientX > ps.at(-1)[1].right) return null;
    return ps.map(([q, r]) => [Math.max(0, r.left - e.clientX, e.clientX - r.right), q]).sort((a, b) => a[0] - b[0])[0][1];
  }
  const dentro = (i, j) => !!sel?.[i] && j >= sel[i][0] && j <= sel[i][1], filas = () => Object.keys(sel || {}).map(Number), completo = (i) => [0, (rs[i].ws?.length || 0) - 1];

  const tecleado = () => { const t = campo(); return !!t && ed != null && t.value !== (rs[ed].corte ? '' : texto(rs[ed].ws)); };
  const avisa = () => alCambiar({ atras: atras.length || tecleado(), adelante: adelante.length, sel, escribe: ed != null });
  const piezas = (r, i) => (r.corte ? '' : r.ws.map((w, j) => `<span class="pb${dentro(i, j) ? ' el' : ''}${dentro(i, j) && !dentro(i, j - 1) ? ' ini' : ''}${dentro(i, j) && !dentro(i, j + 1) ? ' fin' : ''}" data-j="${j}" data-id="${w.id}">${esc(junto(w))}</span>`).join(' ') || '<i class="vacio"></i>');
  function dibujar(volar) {
    const antes = volar && !quieto.matches ? new Map([...caja.querySelectorAll('[data-id]')].map((e) => [e.dataset.id, e.getBoundingClientRect()])) : null, y = caja.scrollTop;
    let n = 0;
    caja.innerHTML = rs.map((r, i) => {
      const num = r.corte ? '' : ++n, nombre = r.corte ? $t('Blanco entre estrofas') : $t`Verso ${num}`;
      const cuerpo = ed === i ? `<textarea class="ed" rows="1" enterkeyhint="done" spellcheck="true" aria-label="${nombre}"></textarea>` : piezas(r, i);
      return `<div class="rg${r.corte ? ' corte' : ''}${r.corte && sel?.[i] ? ' el' : ''}" data-i="${i}"><button type="button" class="nr" data-id="${r.id}" aria-label="${nombre}" title="${$t('Mantené apretado para mover')}">${num || '·'}</button><div class="tx" style="padding-left:${(r.sang || 0) * 0.33}em">${cuerpo}</div></div>`;
    }).join('') + `<button type="button" class="otro">${$t('Agregar verso')}</button>`;
    caja.scrollTop = y; caja.classList.toggle('corto', caja.scrollHeight <= caja.clientHeight + 1); // si entra entero no hay nada que recorrer: todo barrido elige
    if (antes) for (const e of caja.querySelectorAll('[data-id]')) { const a = antes.get(e.dataset.id), b = e.getBoundingClientRect(); if (a && (Math.abs(a.left - b.left) > 1 || Math.abs(a.top - b.top) > 1)) e.animate({ translate: [`${a.left - b.left}px ${a.top - b.top}px`, '0 0'] }, { duration: 260, easing: CURVA }); }
    avisa();
  }
  /** Cada estado recuerda de qué avance viene (foto), también al deshacer. */
  const pasar = (n) => { n.foto ??= rs.foto; atras.push(rs); if (atras.length > 200) atras.shift(); adelante = []; rs = n; };
  function cambiar(n, volar) { if (n === rs) return dibujar(); if (!n.length) n = [renglon()]; pasar(n); sel = null; dibujar(volar); }

  // ---------- escribir ----------
  const campo = () => caja.querySelector('.ed');
  const crecer = (t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; };
  function escribirEn(i, c) {
    guardar(); sel = null; ed = i; dibujar(); const t = campo(); if (!t) return;
    t.value = rs[i].corte ? '' : texto(rs[i].ws); crecer(t); t.focus({ preventScroll: true }); const k = Math.max(0, Math.min(t.value.length, c ?? t.value.length)); t.setSelectionRange(k, k); fila(i).scrollIntoView({ block: 'nearest' });
  }
  /** Pasa al poema lo que se estaba escribiendo. */
  function guardar() {
    const t = campo(), i = ed; ed = null; if (!t || i == null) return;
    if (rs[i].corte ? t.value.trim() : t.value !== texto(rs[i].ws)) pasar(escribir(rs.map((r, x) => (x === i ? { ...r, corte: undefined, ws: r.ws || [] } : r)), i, t.value));
  }
  /** Cierra el renglón que se escribía sin rehacer los demás: si desaparece lo que el dedo está tocando, el navegador da el gesto por terminado. */
  function cerrar() {
    const i = ed; if (i == null) return; guardar(); fila(i).querySelector('.tx').innerHTML = piezas(rs[i], i); let n = 0;
    rs.forEach((r, x) => { const f = fila(x); f.classList.toggle('corte', !!r.corte); f.querySelector('.nr').textContent = r.corte ? '·' : ++n; }); avisa();
  }
  /** El verso queda decidido: se va el recuadro y vuelve a ser palabras que se eligen y se levantan. Si quedó vacío, se quita. */
  function terminar() {
    const i = ed; if (i == null) return; guardar(); const r = rs[i];
    if (!r.corte && !r.ws.length && rs.length > 1) cambiar(rs.filter((_, x) => x !== i), true); else { dibujar(); if (!quieto.matches) fila(i).animate({ background: ['color-mix(in srgb, var(--sello) 45%, transparent)', 'transparent'] }, { duration: 500, easing: 'ease-out' }); }
    caja.focus({ preventScroll: true });
  }
  /** Corta el verso donde está el cursor y sigue en el nuevo. */
  function cortar() {
    const t = campo(), i = ed; if (!t) return; const v = t.value.slice(0, t.selectionStart) + t.value.slice(t.selectionEnd), n = partir(rs, i, v, t.selectionStart);
    ed = null; cambiar(n); escribirEn(i + 1, 0);
  }
  function tecla(e) {
    const t = e.target, i = ed, c = t.selectionStart, solo = c === t.selectionEnd; if (!t.classList?.contains('ed') || e.isComposing) return;
    const ir = (n, k, lugar) => { e.preventDefault(); ed = null; cambiar(n); escribirEn(k, lugar); };
    if (e.key === 'Enter') { e.preventDefault(); return e.shiftKey ? cortar() : terminar(); }
    if (e.key === 'Backspace' && !c && solo) {
      if (rs[i].sang) { guardar(); return ir(rs.map((r, x) => (x === i ? { ...r, sang: Math.max(0, r.sang - 2) } : r)), i, 0); }
      if (!i) return; guardar(); const l = rs[i - 1].corte ? 0 : texto(rs[i - 1].ws).length; return ir(unir(rs, i), i - 1, l && rs[i].ws?.length ? l + 1 : l);
    }
    if (e.key === 'Delete' && c === t.value.length && solo && rs[i + 1]) { guardar(); return rs[i + 1].corte ? ir(rs.filter((_, x) => x !== i + 1), i, c) : ir(unir(rs, i + 1), i, c); }
    if (e.key === 'ArrowUp' && i && c <= t.value.length && !t.value.slice(0, c).includes('\n') && enBorde(t, -1)) { e.preventDefault(); return escribirEn(i - 1, c); }
    if (e.key === 'ArrowDown' && i < rs.length - 1 && enBorde(t, 1)) { e.preventDefault(); return escribirEn(i + 1, c); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); terminar(); }
  }
  /** En un verso que ocupa varias líneas de pantalla, las flechas recorren primero esas líneas. */
  const enBorde = (t, d) => { const una = parseFloat(getComputedStyle(t).lineHeight) * 1.6; return t.clientHeight < una || (d < 0 ? !t.selectionStart : t.selectionStart === t.value.length); };
  function pegar(e) {
    const tx = e.clipboardData?.getData('text/plain') || ''; if (!e.target.classList?.contains('ed') || !/\n/.test(tx.trim())) return;
    e.preventDefault(); const t = e.target, i = ed, v = t.value, ts = (v.slice(0, t.selectionStart) + tx.replace(/\r/g, '') + v.slice(t.selectionEnd)).split('\n');
    ed = null; let n = escribir(rs.map((r, x) => (x === i ? { ...r, corte: undefined, ws: r.ws || [] } : r)), i, ts[0]);
    n = [...n.slice(0, i + 1), ...ts.slice(1).flatMap((x) => { const r = [renglon()]; return x.trim() ? escribir(r, 0, x) : [{ id: r[0].id, corte: true }]; }), ...n.slice(i + 1)]; cambiar(n); escribirEn(i + ts.length - 1);
  }

  // ---------- levantar y mover ----------
  const hojaXY = (x, y) => { const r = caja.getBoundingClientRect(); return [x - r.left, y - r.top + caja.scrollTop]; };
  function levantar() {
    if (!g) return; cerrar();
    g.va = true; g.elige = false; sinClic = true; const i = g.i; if (g.tramo && filas().length > 1) g.varios = { ...sel }; const es = g.varios ? filas().flatMap((x) => (pals(x).length && (sel[x][0] > 0 || sel[x][1] < pals(x).length - 1) ? pals(x).slice(sel[x][0], sel[x][1] + 1) : [fila(x)])) : g.j == null ? [fila(i)] : pals(i).slice(g.de, g.a + 1); if (!es[0]) return soltar(false);
    es.forEach((e) => e.classList.add('sombra')); const r = es[0].getBoundingClientRect();
    g.copia = document.createElement('div'); g.copia.className = `enmano${g.varios ? ' varios' : g.j == null ? ' entero' : ''}`; const lineas = g.varios && filas().filter((x) => !rs[x].corte).map((x) => rs[x].ws.slice(sel[x][0], sel[x][1] + 1).map(junto).join(' ')); g.copia.textContent = g.varios ? [...lineas.slice(0, 4), ...(lineas.length > 4 ? [$t`y ${lineas.length - 4} más`] : [])].join('\n') : g.j == null ? (rs[i].corte ? $t('Blanco entre estrofas') : texto(rs[i].ws)) : rs[i].ws.slice(g.de, g.a + 1).map(junto).join(' ');
    g.dice = [g.copia.textContent, lineas ? lineas.join(' ') : g.copia.textContent]; g.solo = !g.varios && !!rs[i].corte; caja.closest('dialog').append(g.copia); if (g.varios) g.j = null; g.dx = g.j == null ? Math.min(60, Math.max(0, g.x - r.left)) : g.copia.offsetWidth / 2;
    g.barra = caja.appendChild(Object.assign(document.createElement('div'), { className: 'cae' }));
    try { caja.setPointerCapture(g.id); } catch { /* el puntero ya no está */ } navigator.vibrate?.(8); seguir(); requestAnimationFrame(andar);
  }
  /** El lugar decide: sobre las palabras de un verso, entra ahí; en la juntura de dos versos, o al margen, null: va como verso. */
  function entrePalabras(fs) {
    if (g.solo) return null;
    const f = fs.find((q) => { const r = q.getBoundingClientRect(); return g.y >= r.top && g.y < r.bottom; }); if (!f || f.classList.contains('corte')) return null;
    const R = f.getBoundingClientRect(), k = +f.dataset.i, borde = Math.min(8, R.height / 4) + (g.a_?.j == null ? 2 : -2); if (g.y < R.top + borde || g.y > R.bottom - borde) return null; // el borde cede un poco según de dónde se viene, así no titila
    const ps = pals(k).map((e, j) => ({ j, r: e.getBoundingClientRect() })), T = f.querySelector('.tx').getBoundingClientRect(); if (g.x < T.left - 10) return null; if (!ps.length) return { k, j: 0, x: T.left, r: T };
    const lejos = ({ r }) => Math.max(0, r.top - g.y, g.y - r.bottom), cerca = Math.min(...ps.map(lejos)), li = ps.filter((p) => lejos(p) <= cerca + 1), sig = li.find(({ r }) => g.x < r.left + r.width / 2), u = li.at(-1); // en un verso que ocupa dos líneas, la más cercana
    if (!sig && !g.palabra && g.x > u.r.right + 40) return null; // tomado del margen, por el margen sigue siendo un verso
    return sig ? { k, j: sig.j, x: sig.r.left - 4, r: sig.r } : { k, j: u.j + 1, x: u.r.right + 1, r: u.r };
  }
  function seguir() {
    const fs = [...caja.querySelectorAll('.rg')], zy = caja.getBoundingClientRect().top - caja.scrollTop, zx = caja.getBoundingClientRect().left, en = entrePalabras(fs); let b;
    if (en) { g.a_ = { k: en.k, j: en.j }; b = [en.x - zx, en.r.top - zy + 1, 3, en.r.height - 2]; } else {
      let k = fs.findIndex((f) => { const r = f.getBoundingClientRect(); return g.y < r.top + r.height / 2; }); if (k < 0) k = fs.length; g.a_ = { k };
      const y = k < fs.length ? fs[k].getBoundingClientRect().top : fs.at(-1).getBoundingClientRect().bottom; b = [40, y - zy - 2, caja.clientWidth - 52, 4];
    }
    const dice = g.dice[en ? 1 : 0]; if (g.copia.textContent !== dice) g.copia.textContent = dice; // lo que se lleva se ve como va a quedar: en versos o corrido
    g.copia.style.translate = `${Math.max(6, Math.min(window.innerWidth - g.copia.offsetWidth - 6, g.x - g.dx))}px ${Math.max(6, g.y - g.copia.offsetHeight - (g.dedo ? 26 : 18))}px`; // crece hacia arriba: no tapa dónde cae
    const [x, y, w, h] = b; g.barra.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  }
  function andar() { // cerca del borde, el poema se desplaza solo
    if (!g?.va && !g?.elige) return; const r = caja.getBoundingClientRect(), v = g.y < r.top + 34 ? g.y - r.top - 34 : g.y > r.bottom - 34 ? g.y - r.bottom + 34 : 0;
    if (v) { caja.scrollTop += Math.max(-14, Math.min(14, v / 3)); if (g.va) seguir(); else barrer(); } requestAnimationFrame(andar);
  }
  function soltar(si) {
    const q = g; g = null; clearTimeout(q?.t); if (!q) return; if (q.va || q.elige) setTimeout(() => { sinClic = false; }, 60);
    q.copia?.remove(); if (!q.va) return; if (!si || !q.a_) return dibujar();
    const va = q.varios || { [q.i]: q.j == null ? [0, (rs[q.i].ws?.length || 0) - 1] : [q.de, q.a] }; cambiar(q.a_.j == null ? moverTramos(rs, va, q.a_.k) : meterTramos(rs, va, q.a_), true);
  }
  caja.addEventListener('pointerdown', (e) => {
    sinClic = false; const f = e.target.closest('.rg'); if (!f || g || e.button || !e.isPrimary || e.target.closest('.ed')) return;
    const p = palabraEn(f, e), i = +f.dataset.i, j = p ? +p.dataset.j : null, numero = !!e.target.closest('.nr'), corto = caja.classList.contains('corto');
    g = { i, j, de: j, a: j, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, dedo: e.pointerType === 'touch', numero, palabra: !!p, antes: sel || {}, recorre: !p && !corto }; // recorre: desde ahí, en vertical, se desplaza
    if (p ? dentro(i, j) : sel?.[i] && filas().length > 1) { g.tramo = true; if (p) [g.de, g.a] = sel[i]; }
    g.t = setTimeout(levantar, ESPERA);
  });
  window.addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return; g.x = e.clientX; g.y = e.clientY; if (g.va) return seguir();
    const dx = Math.abs(g.x - g.x0), dy = Math.abs(g.y - g.y0);
    if (!g.elige) {
      if (Math.hypot(dx, dy) <= UMBRAL) return; clearTimeout(g.t);
      if (e.pointerType === 'mouse' && (g.numero || g.tramo)) return levantar(); // con mouse, arrastrar lo ya elegido o el número lo levanta
      if (dy > dx && g.recorre && e.pointerType !== 'mouse') { g = null; return; }
      g.modo = dy > dx || rs[g.i].corte ? 'versos' : 'texto'; if (g.j == null) { const q = pals(g.i)[0]?.getBoundingClientRect(); g.j0 = q && g.x0 < q.left ? 0 : (rs[g.i].ws?.length || 1) - 1; } else g.j0 = g.j;
      cerrar(); g.elige = true; sinClic = true; requestAnimationFrame(andar);
    }
    barrer();
  });
  /** Lo elegido va del punto donde empezó el barrido a donde está el dedo: versos enteros si es vertical, como en un texto si es de costado. */
  function barrer() {
    const fs = [...caja.querySelectorAll('.rg')], lejos = (f, holgura = 0) => { const r = f.getBoundingClientRect(); return Math.max(0, r.top - holgura - g.y, g.y - r.bottom - holgura); }, n = {};
    const k = g.modo === 'texto' && lejos(fs[g.i], 9) === 0 ? g.i : +fs.map((f) => [lejos(f), f]).sort((a, b) => a[0] - b[0])[0][1].dataset.i, a = Math.min(g.i, k), b = Math.max(g.i, k); // un pulso tembloroso no cambia de verso
    for (let x = a; x <= b; x++) n[x] = completo(x);
    if (g.modo === 'texto') {
      const ps = pals(k).map((q, j) => ({ j, r: q.getBoundingClientRect() })), c = ps.length ? ps.map(({ j, r }) => [Math.hypot(Math.max(0, r.left - g.x, g.x - r.right), 3 * Math.max(0, r.top - g.y, g.y - r.bottom)), j]).sort((x, y) => x[0] - y[0])[0][1] : 0;
      if (k === g.i) n[k] = [Math.min(g.j0, c), Math.max(g.j0, c)]; else { n[g.i] = k > g.i ? [g.j0, n[g.i][1]] : [0, g.j0]; if (!rs[k].corte) n[k] = k > g.i ? [0, c] : [c, n[k][1]]; }
    }
    const t = { ...g.antes, ...n }; if (JSON.stringify(t) === JSON.stringify(sel)) return; sel = t;
    for (const f of fs) { const i = +f.dataset.i; if (rs[i].corte) f.classList.toggle('el', !!sel[i]); pals(i).forEach((q, j) => { const d = dentro(i, j); q.classList.toggle('el', d); q.classList.toggle('ini', d && !dentro(i, j - 1)); q.classList.toggle('fin', d && !dentro(i, j + 1)); }); } avisa();
  }
  window.addEventListener('pointerup', (e) => { if (e.pointerId === g?.id) soltar(true); });
  window.addEventListener('pointercancel', (e) => { if (e.pointerId === g?.id) soltar(false); });
  caja.addEventListener('touchmove', (e) => { if (e.cancelable && g && (g.va || g.elige || !g.recorre)) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (g?.va || sel) && caja.offsetParent) { e.preventDefault(); e.stopPropagation(); if (g?.va) soltar(false); else { sel = null; dibujar(); } } }, true);
  caja.addEventListener('click', (e) => {
    if (sinClic) { sinClic = false; return; } if (e.target.closest('.ed')) return;
    if (e.target.closest('.otro')) { guardar(); cambiar([...rs, renglon()]); return escribirEn(rs.length - 1, 0); }
    const f = e.target.closest('.rg'); if (!f) { guardar(); sel = null; return dibujar(); } const i = +f.dataset.i, p = palabraEn(f, e);
    const elegir = (de, a) => { guardar(); sel = { [i]: [de, a] }; dibujar(); }, elegido = (de, a) => filas().length === 1 && sel[i]?.[0] === de && sel[i][1] === a, dos = toque.i === i && e.timeStamp - toque.t < 400; toque = { i, t: e.timeStamp };
    if (!p && rs[i].ws?.length) return dos || elegido(0, rs[i].ws.length - 1) ? escribirEn(i) : elegir(0, rs[i].ws.length - 1); // el número y la zona blanca eligen el verso
    if (!p) return escribirEn(i);
    if (!dos && !elegido(+p.dataset.j, +p.dataset.j)) return elegir(+p.dataset.j, +p.dataset.j);
    const r = p.getBoundingClientRect(), j = +p.dataset.j, t = junto(rs[i].ws[j]); escribirEn(i, texto(rs[i].ws.slice(0, j)).length + (j ? 1 : 0) + Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * t.length));
  });
  document.addEventListener('keydown', (e) => { // sin escribir: Suprimir quita lo elegido
    if (!caja.offsetParent || !caja.closest('dialog').open || e.target.closest?.('input, textarea, select')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); cambiar(quitarTramos(rs, sel), true); } else if (e.key === 'a' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); sel = Object.fromEntries(rs.map((_, i) => [i, completo(i)])); dibujar(); }
  });
  caja.addEventListener('keydown', tecla); caja.addEventListener('paste', pegar);
  // Tocar fuera del recuadro, o guardar el teclado, también deja el verso listo.
  caja.addEventListener('focusout', (e) => { const t = e.target; if (t.classList?.contains('ed')) setTimeout(() => { if (campo() === t && document.activeElement !== t) cerrar(); }); });
  caja.addEventListener('input', (e) => { if (e.target.classList.contains('ed')) { crecer(e.target); avisa(); } });

  const volver = (de, a) => { guardar(); if (!de.length) return dibujar(); a.push(rs); rs = de.pop(); sel = null; dibujar(true); };
  return {
    /** w: palabra que ya entra elegida y a la vista. */
    abrir(n, w) {
      rs = n; ed = null; atras = []; adelante = []; const i = w ? rs.findIndex((r) => r.ws?.some((x) => x.id === w)) : -1, j = i < 0 ? 0 : rs[i].ws.findIndex((x) => x.id === w);
      sel = i < 0 ? null : { [i]: [j, j] }; dibujar(); caja.scrollTop = 0; if (i >= 0) fila(i)?.scrollIntoView({ block: 'nearest' });
    },
    poner(n, foto) { guardar(); if (foto) n.foto = foto; cambiar(n, true); },
    /** Lo mismo que hay, ya guardado: no suma un paso para deshacer. */
    fijar(n, foto) { n.foto = foto; rs = n; dibujar(); },
    leer() { guardar(); dibujar(); const n = limpiar(rs); n.foto = rs.foto; return n; },
    crudo: () => rs, deshacer: () => volver(atras, adelante), rehacer: () => volver(adelante, atras),
    cortar,
    quitar() { if (sel) cambiar(quitarTramos(rs, sel), true); },
    todo() { guardar(); sel = Object.fromEntries(rs.map((_, i) => [i, completo(i)])); dibujar(); },
  };
}
