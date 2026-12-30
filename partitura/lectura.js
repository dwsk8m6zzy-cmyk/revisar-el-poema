// Leer: el poema vertical para la voz. Dos momentos en la misma pantalla.
//   Leo       el poema solo. Tocar una palabra deja una marca; deslizarla hacia arriba pide más, hacia abajo pide menos. Se puede grabar.
//   Decido    la grabación verso por verso, lo que hizo la voz, y al lado de cada marca las capas con su control.
// Nada cambia en el poema hasta que se decide. El análisis de la voz está en voz.js; el poema llega por el puente A.
import { $t, LENGUA } from './idioma.js';
import { HZ, envolvente, ubicar, medir, contrastes, signo, aWav } from './voz.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), junto = (w) => (w.pre || '') + w.t + (w.post || ''), id = () => Math.random().toString(36).slice(2, 9);
const seg = (x) => $t`${x.toLocaleString(LENGUA, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} s`, reloj = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const ICONO = { va: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', para: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', atras: '<svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2"/></svg>' };

/** Lo que se puede escuchar en una lectura: nombre, qué piden los dos sentidos del gesto, y las capas que después quedan a mano. */
const LENTES = {
  tension: { n: $t('Tensión'), mas: $t('más tensión'), menos: $t('menos tensión'), cs: ['tension', 'busco', 'val'] },
  intensidad: { n: $t('Intensidad'), mas: $t('más intensidad'), menos: $t('menos intensidad'), cs: ['busco', 'oigo', 'tension'] },
  relevancia: { n: $t('Relevancia'), mas: $t('más relevancia'), menos: $t('menos relevancia'), cs: ['imp', 'busco', 'tension'] },
  animo: { n: $t('Ánimo'), mas: $t('un ánimo más luminoso'), menos: $t('un ánimo más oscuro'), cs: ['val', 'tension', 'busco'] },
};
const CAPAS = { tension: { n: $t('Tensión del verso'), polar: true }, busco: { n: $t('Intensidad que busco') }, oigo: { n: $t('Intensidad que oigo') }, imp: { n: $t('Relevancia') }, val: { n: $t('Ánimo'), polar: true } };

// ---------- las grabaciones quedan en este dispositivo ----------

const enMemoria = new Map();
const base = () => new Promise((si, no) => { const r = indexedDB.open('partitura', 1); r.onupgradeneeded = () => r.result.createObjectStore('lecturas'); r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); });
async function pedir(modo, f) { const b = await base(); try { return await new Promise((si, no) => { const t = b.transaction('lecturas', modo), r = f(t.objectStore('lecturas')); t.oncomplete = () => si(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { b.close(); } }
/** true si quedó guardada; si el navegador no lo permite, dura hasta cerrar la página. */
async function guardarAudio(k, x) { try { await pedir('readwrite', (s) => s.put(x, k)); return true; } catch { enMemoria.set(k, x); return false; } }
async function traerAudio(k) { try { return (await pedir('readonly', (s) => s.get(k))) || enMemoria.get(k); } catch { return enMemoria.get(k); } }
async function borrarAudio(k) { enMemoria.delete(k); try { await pedir('readwrite', (s) => s.delete(k)); } catch { /* no estaba */ } }

export function crearLectura(caja, A) {
  let vista = '', capa = 'tension', marcas = [], grab = null, gesto = null; // Leo
  let L = null, audio = null, onda = null, med = null, con = [], sel = null, todas = false, url = null, cuadro = 0; // Decido
  const $ = (q) => caja.querySelector(q), abierta = () => !caja.hidden, versos = (l) => l.versos.filter((v) => !v.corte), nMarcas = (n) => (n === 1 ? $t('una marca') : $t`${n} marcas`);
  const recordar = () => A.recordar(abierta() ? { capa, marcas: vista === 'leo' ? marcas : [], vista, L: L?.id } : null);

  // ---------- Leo ----------

  function verLeo() {
    parar(); vista = 'leo'; const p = A.poema(); marcas = marcas.filter((m) => p.versos.some((v) => v.ws?.some((w) => w.id === m.w)));
    caja.className = 'leo'; caja.innerHTML = `<header><button data-l="salir" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${ICONO.x}</button><span class="rot">${$t('Escucho')}</span><div class="lentes" role="group" aria-label="${$t('Qué escucho en esta lectura')}">${Object.entries(LENTES).map(([k, x]) => `<button data-l="lente" data-k="${k}" aria-pressed="${k === capa}">${x.n}</button>`).join('')}</div></header>
    <div class="poema"><div class="hojal"><h2>${esc(p.titulo)}</h2>${p.versos.map((v, i) => (v.corte ? '<div class="blanco"></div>' : `<p data-i="${i}" style="padding-left:${(v.sang || 0) * 0.33}em">${v.ws.map((w) => `<button class="lp" data-w="${w.id}">${esc(junto(w))}</button>`).join(' ')}</p>`)).join('')}${p.autor ? `<div class="autor">${esc(p.autor)}</div>` : ''}</div></div>
    <footer><p id="lAyuda"></p><div class="grupo"><button data-l="grabar" class="fuerte"><i class="luz"></i><span></span></button><button data-l="listo"></button>${A.lecturas().length ? `<button data-l="volver">${$t('Lecturas guardadas')}</button>` : ''}</div></footer>`;
    pintarMarcas(); decirLeo(); medirLetra(); recordar();
  }
  /** La letra más grande con la que el poema entra entero; si es muy largo, una cómoda y se desliza. */
  function medirLetra() {
    const h = $('.hojal'), z = $('.poema'); if (!h) return; h.classList.add('midiendo'); let a = 20, b = 44; const entra = (f) => { h.style.fontSize = `${f}px`; return h.scrollHeight <= z.clientHeight - 8 && h.scrollWidth <= z.clientWidth - 48; };
    if (entra(a)) { while (b - a > 1) { const m = Math.round((a + b) / 2); if (entra(m)) a = m; else b = m; } h.style.fontSize = `${a}px`; } else { h.classList.remove('midiendo'); h.style.fontSize = z.clientWidth < 500 ? '22px' : '25px'; }
  }
  const flechas = (m) => (m.d ? (m.d > 0 ? '↑' : '↓').repeat(m.g) : '');
  function pintarMarcas() {
    for (const e of caja.querySelectorAll('.leo .lp, .lp')) { const m = marcas.find((x) => x.w === e.dataset.w); e.dataset.f = m ? flechas(m) : ''; e.style.translate = m?.d ? `0 ${-m.d * m.g * 4}px` : ''; e.classList.toggle('mas', m?.d > 0); e.classList.toggle('menos', m?.d < 0); e.classList.toggle('aca', m?.d === 0); }
  }
  function decirLeo(t) {
    const x = LENTES[capa]; $('#lAyuda').textContent = t || $t`Tocá la palabra donde sientas algo. Deslizala hacia arriba para pedir ${x.mas}; hacia abajo, ${x.menos}. Tocar una marca la quita.`;
    const g = $('[data-l=grabar]'); g.lastElementChild.textContent = grab ? $t`Terminar ${reloj(grab.t0 ? (performance.now() - grab.t0) / 1000 : 0)}` : $t('Grabar mi voz'); g.classList.toggle('grabando', !!grab); g.disabled = grab === 'espera';
    const l = $('[data-l=listo]'); l.hidden = !!grab; l.disabled = !marcas.length; l.textContent = marcas.length ? $t`Decidir ${nMarcas(marcas.length)}` : $t('Sin marcas todavía');
  }
  function marcar(w, d, g, t) { marcas = marcas.filter((m) => m.w !== w); if (d != null) marcas.push({ w, d, g, ...(t != null ? { t } : {}) }); pintarMarcas(); if (!grab) decirLeo(); recordar(); }
  caja.addEventListener('pointerdown', (e) => {
    const p = e.target.closest('.lp'); if (vista !== 'leo' || !p || e.button || !e.isPrimary || gesto) return; const ya = marcas.find((m) => m.w === p.dataset.w);
    gesto = { p, w: p.dataset.w, x: e.clientX, y: e.clientY, id: e.pointerId, ya, t: grab?.t0 ? Math.round((performance.now() - grab.t0) / 10) / 100 : null, d: 0, g: 0 }; try { p.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ } p.classList.add('toca');
  });
  caja.addEventListener('pointermove', (e) => {
    if (!gesto || e.pointerId !== gesto.id) return; const dy = gesto.y - e.clientY, dx = Math.abs(e.clientX - gesto.x); if (!gesto.d && dx > 24 && dx > Math.abs(dy) * 1.5) return soltar(false);
    const z = Math.abs(dy), g = z < 14 ? 0 : z < 48 ? 1 : z < 90 ? 2 : 3, d = g ? Math.sign(dy) : 0; if (g !== gesto.g || d !== gesto.d) { if (g) navigator.vibrate?.(6); gesto.g = g; gesto.d = d; }
    const p = gesto.p; p.style.translate = `0 ${-Math.max(-16, Math.min(16, dy / 5))}px`; p.dataset.f = d ? (d > 0 ? '↑' : '↓').repeat(g) : ''; p.classList.toggle('mas', d > 0); p.classList.toggle('menos', d < 0);
  });
  function soltar(si) { const q = gesto; gesto = null; if (!q) return; q.p.classList.remove('toca'); if (!si) return pintarMarcas(); if (!q.d && q.ya) return marcar(q.w, null); marcar(q.w, q.d, q.g, q.t); }
  caja.addEventListener('pointerup', (e) => { if (e.pointerId === gesto?.id) soltar(true); }); caja.addEventListener('pointercancel', (e) => { if (e.pointerId === gesto?.id) soltar(false); });

  // ---------- grabar ----------

  async function grabar() {
    if (grab) return grab === 'espera' ? null : grab.rec.stop(); grab = 'espera'; decirLeo();
    let flujo; try { if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new DOMException('', 'NotSupportedError'); flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) {
      grab = null; if (!abierta() || vista !== 'leo') return; return decirLeo(e.name === 'NotFoundError' ? $t('No encontré ningún micrófono. Podés leer y marcar igual.') : $t('El micrófono no se abrió. Si acabás de permitirlo, tocá Grabar otra vez. Dentro de la aplicación de Claude no se puede: abrí Partitura en Safari o en otro navegador. Mientras tanto, podés leer y marcar igual.'));
    }
    if (!abierta() || vista !== 'leo') { flujo.getTracks().forEach((t) => t.stop()); grab = null; return; }
    const trozos = [], rec = new MediaRecorder(flujo), ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(), b = new Float32Array(an.fftSize = 1024); ctx.createMediaStreamSource(flujo).connect(an);
    marcas = marcas.map(({ t, ...m }) => m); // lo marcado antes de grabar no tiene momento en esta voz
    const g = { rec, flujo, ctx, t0: performance.now(), sirve: true }; grab = g; rec.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
    rec.onstop = async () => { flujo.getTracks().forEach((t) => t.stop()); clearInterval(g.r); grab = null; if (g.sirve) await terminar(new Blob(trozos, { type: rec.mimeType }), ctx); ctx.close(); };
    rec.start(1000); g.r = setInterval(() => { an.getFloatTimeDomainData(b); let s = 0; for (const x of b) s += x * x; const luz = $('.luz'); if (luz) luz.style.scale = 1 + Math.min(1.2, Math.sqrt(s / b.length) * 9); if (vista === 'leo') $('[data-l=grabar] span').textContent = $t`Terminar ${reloj((performance.now() - g.t0) / 1000)}`; if (performance.now() - g.t0 > 6e5) rec.stop(); }, 100);
    decirLeo($t`Leé con calma. Las marcas quedan en el momento en que las tocás.`);
  }
  async function terminar(blob, ctx) {
    if (vista === 'leo') decirLeo($t('Escuchando la grabación…')); const reg = { blob, env: null, dur: null };
    try { // a un solo canal y a una calidad de voz: pesa poco y se puede saltar a cualquier punto
      const d = await ctx.decodeAudioData(await blob.arrayBuffer()), tasa = 22050, off = new OfflineAudioContext(1, Math.ceil(d.duration * tasa), tasa), f = off.createBufferSource(); f.buffer = d; f.connect(off.destination); f.start(); const m = (await off.startRendering()).getChannelData(0);
      reg.env = envolvente(m, tasa); reg.dur = d.duration; reg.blob = new Blob([aWav(m, tasa)], { type: 'audio/wav' });
    } catch { /* se guarda como vino: suena, sin análisis */ }
    await cerrarLectura(reg);
  }
  async function cerrarLectura(reg) {
    const p = A.poema(), l = { id: id(), fecha: Date.now(), capa, av: p.av, marcas: marcas.map((m) => ({ ...m })), versos: p.versos.map((v) => (v.corte ? { corte: true } : { id: v.id, sang: v.sang || 0, sil: v.sil, pal: v.pal, ws: v.ws.map((w) => ({ id: w.id, x: junto(w), t: w.t, s: signo(w.post) })) })), ...(reg ? { voz: true, dur: reg.dur } : {}) };
    if (reg && !(await guardarAudio(l.id, { blob: reg.blob, env: reg.env }))) A.avisar($t('Este navegador no permitió guardar la grabación: dura hasta que cierres la página.'));
    A.guardarLecturas([...A.lecturas(), l]); marcas = []; if (abierta()) verDecido(l.id);
  }

  // ---------- Decido ----------

  async function verDecido(k) {
    parar(); const l = A.lecturas().find((x) => x.id === k) || A.lecturas().at(-1); if (!l) return verLeo(); L = l; vista = 'decido'; sel = null; todas = false; onda = med = null; con = []; audio = null; if (url) URL.revokeObjectURL(url); url = null;
    if (L.voz) { const r = await traerAudio(L.id); if (L !== l || vista !== 'decido') return; if (r) { url = URL.createObjectURL(r.blob); audio = new Audio(url); audio.preload = 'auto'; audio.onended = () => { pintarSonido(); }; audio.onplay = audio.onpause = () => pintarSonido(); onda = r.env; analizar(); } }
    const m = L.marcas.findIndex((x) => !x.hecha); if (m >= 0) irMarca(m, false); dibujar(); recordar();
  }
  const verso = (i) => versos(L)[i], indice = (w) => versos(L).findIndex((v) => v.ws.some((x) => x.id === w));
  function analizar() {
    const vs = versos(L), datos = L.versos.map((v, n) => (v.corte ? null : { sil: v.sil, pal: v.pal, cierre: v.ws.at(-1).s, corte: !!L.versos[n + 1]?.corte, signos: v.ws.map((w) => w.s), pide: Math.sign(L.marcas.filter((m) => v.ws.some((w) => w.id === m.w)).reduce((s, m) => s + m.d * m.g, 0)), busca: A.busca(v.id) })).filter(Boolean);
    const lu = onda && ubicar(onda, datos, L.marcas.filter((m) => m.t != null).map((m) => ({ i: indice(m.w), t: m.t })), L.anclas || {}); med = lu ? medir(onda, lu, datos) : null; con = med && vs.length ? contrastes(med, datos) : [];
  }
  function pregunta(c) {
    const v = verso(c.i), x = LENTES[L.capa];
    switch (c.clase) {
      case 'pidemas': return $t`Pediste ${x.mas} y es de los versos que leíste más bajo. ¿Está ahí, en la voz baja, o el verso todavía no lo sostiene?`;
      case 'pidemenos': return $t`Pediste ${x.menos} y la voz subió. ¿Qué palabra la empuja?`;
      case 'cortedentro': return $t`Te detuviste ${seg(c.d)} después de «${v.ws[c.j].t}», donde no hay signo. ¿Va ahí una coma, un corte de verso o nada?`;
      case 'sesuspende': return $t`Te quedaste ${seg(c.d)} al final, y ahí no hay signo. ¿El corte pide esa pausa, o falta algo?`;
      case 'delargo': return $t('Pasaste casi sin pausa por el final de la frase. ¿Ese signo hace falta?');
      case 'cima': return $t`Buscabas acá lo más intenso, y tu voz lo puso en el verso ${c.otro + 1}. ¿Cuál de los dos es?`;
    }
  }
  function trazo(i) { // la fuerza de la voz en el verso, con el ancho de lo que duró
    if (!med || !onda) return ''; const x = med[i], larga = Math.max(...med.map((q) => q.dur)), W = Math.max(8, 200 * x.dur / larga), n = Math.max(3, Math.floor(W / 4)), hi = Math.max(...onda) || 1; let b = '';
    for (let k = 0; k < n; k++) { const e = onda.slice(Math.floor((x.a + x.dur * k / n) * HZ), Math.max(1, Math.ceil((x.a + x.dur * (k + 1) / n) * HZ))), h = Math.max(1.5, 30 * Math.sqrt(Math.max(...e, 0) / hi)); b += `<rect x="${k * 4}" y="${(32 - h) / 2}" width="2.6" height="${h}" rx="1.3" data-t="${x.a + x.dur * k / n}"/>`; }
    return `<svg class="onda" width="${n * 4}" height="32" viewBox="0 0 ${n * 4} 32" aria-hidden="true">${b}</svg>`;
  }
  const nivel = (k, v) => (v == null ? '' : CAPAS[k].polar ? `<i style="left:${50 + Math.min(0, v) * 5}%;width:${Math.abs(v) * 5}%"></i>` : `<i style="left:0;width:${v * 10}%"></i>`);
  function mando(k) { const v = A.valor(k, verso(sel.i).id, sel.w); return `<div class="mando"><span>${CAPAS[k].n}</span><button data-l="paso" data-k="${k}" data-d="-1" aria-label="${$t`Menos: ${CAPAS[k].n}`}">–</button><span class="nivel ${CAPAS[k].polar ? 'polar' : ''}" data-k="${k}">${nivel(k, v)}<b>${v == null ? $t('sin marcar') : A.decir(k, v)}</b></span><button data-l="paso" data-k="${k}" data-d="1" aria-label="${$t`Más: ${CAPAS[k].n}`}">+</button></div>`; }
  function tarjeta(i) {
    const v = verso(i), hoy = A.verso(v.id); if (!hoy) return `<div class="tarjeta"><p>${$t('Este verso ya no está en el poema.')}</p></div>`;
    const m = L.marcas.find((x) => x.w === sel.w), viva = hoy.ws.find((w) => w.id === sel.w), x = LENTES[L.capa], ks = todas ? Object.keys(CAPAS) : x.cs, mia = x.cs[0]; let ped = '';
    if (m) { const pal = v.ws.find((w) => w.id === m.w).t, va = A.valor(mia, v.id, sel.w), a = m.d ? A.siguiente(mia, va, m.d, m.g) : null, tope = a != null && va != null && A.decir(mia, a) === A.decir(mia, va); ped = `<p class="pedido">${m.d ? $t`En «${esc(pal)}» pediste ${m.d > 0 ? x.mas : x.menos}.` : $t`Marcaste «${esc(pal)}».`}${m.hecha ? ` <small>${$t('ya decidida')}</small>` : `${a != null && viva && !tope ? ` <button data-l="aplicar" class="fuerte">${$t`${CAPAS[mia].n}: ${A.decir(mia, a)}`}</button>` : ''} <button data-l="dejar">${$t('Dejar como está')}</button>${tope ? `<span class="tope">${m.d > 0 ? $t('Ya está en lo más alto de la escala: lo que falta está en las palabras o en la voz.') : $t('Ya está en lo más bajo de la escala: lo que sobra está en las palabras o en la voz.')}</span>` : ''}`}</p>`; }
    return `<div class="tarjeta">${ped}${viva ? `<p class="sobre">${$t`Valores de «${esc(viva.t)}»`}</p><div class="mandos2">${ks.map(mando).join('')}</div>${todas ? '' : `<button data-l="mas" class="liso">${$t('Más capas')}</button>`}` : `<p>${$t('Esa palabra ya no está. Tocá otra del verso.')}</p>`}${A.fijo() ? '' : `<label>${$t('Reescribir el verso')}<input id="lTx" value="${esc(hoy.ws.map(junto).join(' '))}" enterkeyhint="done" autocomplete="off" spellcheck="true"></label>`}${med ? `<button data-l="aca" class="liso">${$t('El verso empieza donde está sonando ahora')}</button>` : ''}</div>`;
  }
  function dibujar() {
    if (vista !== 'decido') return; const z = $('.poema')?.scrollTop || 0, ls = A.lecturas(), falta = L.marcas.filter((m) => !m.hecha).length; let i = -1;
    const largas = med ? med.reduce((s, x) => s + x.dentro.length + (x.pausa >= 0.5 ? 1 : 0), 0) : 0, res = [med ? $t`${reloj(L.dur)} de lectura, ${largas === 1 ? $t('una pausa larga') : $t`${largas} pausas largas`}` : L.voz ? (audio ? $t('No pude separar los versos en esta grabación.') : $t('La grabación no está en este dispositivo.')) : $t('Lectura sin grabar'), L.av].filter(Boolean).join(' · ');
    caja.className = 'decido'; caja.innerHTML = `<header><button data-l="salir" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${ICONO.x}</button><select id="lCual" aria-label="${$t('Qué lectura')}">${ls.map((x, n) => `<option value="${x.id}" ${x === L || x.id === L.id ? 'selected' : ''}>${$t`Lectura ${n + 1}`}: ${LENTES[x.capa].n.toLowerCase()}, ${A.cuando(x.fecha)}</option>`).reverse().join('')}</select><button data-l="otra">${$t('Leer otra vez')}</button><button data-l="quitar">${$t('Quitar lectura')}</button><span class="hueco"></span><button data-l="deshacer" aria-label="${$t('Deshacer')}" title="${$t('Deshacer')}" ${A.hayAtras() ? '' : 'disabled'}>${ICONO.atras}</button><button data-l="avance">${$t('Guardar avance')}</button></header>
    <div class="poema"><div class="hojal"><p class="dicho">${esc(res)}</p>${L.versos.map((v) => {
      if (v.corte) return '<div class="blanco"></div>'; i++; const hoy = A.verso(v.id), leido = v.ws.map((w) => w.x).join(' '), tx = hoy ? hoy.ws.map(junto).join(' ') : leido, c = con.find((q) => q.i === i), p = med?.[i]?.pausa;
      const pal = (w, x) => { const m = L.marcas.find((q) => q.w === w.id); return `<button class="lp ${m ? (m.d > 0 ? 'mas' : m.d < 0 ? 'menos' : 'aca') : ''} ${m?.hecha ? 'hecha' : ''} ${sel?.i === i && sel.w === w.id ? 'sel' : ''}" data-w="${w.id}" data-f="${m ? flechas(m) : ''}">${esc(x)}</button>`; };
      return `<div class="lr ${sel?.i === i ? 'abierto' : ''} ${hoy ? '' : 'fue'}" data-i="${i}"><button class="nl" data-l="suena" ${med ? '' : 'disabled'} aria-label="${$t`Escuchar desde el verso ${i + 1}`}">${med ? ICONO.va : ''}<small>${i + 1}</small></button><div class="tx" style="padding-left:${(v.sang || 0) * 0.33}em">${(hoy || v).ws.map((w) => pal(w, hoy ? junto(w) : w.x)).join(' ')}${tx !== leido ? `<small class="leiste">${$t`Leíste: ${esc(leido)}`}</small>` : ''}</div>${trazo(i)}${c ? `<p class="preg">${esc(pregunta(c))}</p>` : ''}${sel?.i === i ? `<button data-l="plegar" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${ICONO.x}</button>${tarjeta(i)}` : ''}</div>${p >= 0.5 ? `<div class="pausa" style="height:${Math.min(44, 14 + p * 14)}px"><span>${$t`pausa de ${seg(p)}`}</span></div>` : ''}`;
    }).join('')}</div></div>
    <footer>${audio ? `<div class="fila"><button data-l="play" class="fuerte" aria-label="${$t('Escuchar')}"></button><input type="range" id="lDonde" min="0" max="${L.dur || 1}" step="0.05" value="${audio.currentTime}" aria-label="${$t('Lugar de la grabación')}"><output></output></div>` : ''}${L.marcas.length ? `<div class="fila"><span class="rot">${falta ? $t`Por decidir: ${nMarcas(falta)}` : $t('Marcas decididas')}</span><button data-l="marca" data-d="-1">${$t('Anterior')}</button><button data-l="marca" data-d="1">${$t('Siguiente')}</button></div>` : `<div class="fila"><span class="rot">${$t('Tocá una palabra para cambiar sus valores.')}</span></div>`}</footer>`;
    $('.poema').scrollTop = z; pintarSonido();
  }
  function pintarSonido() {
    cancelAnimationFrame(cuadro); if (!audio || vista !== 'decido' || !$('[data-l=play]')) return; const t = audio.currentTime, va = !audio.paused && !audio.ended, b = $('[data-l=play]'); if (b.dataset.va !== String(va)) { b.dataset.va = va; b.innerHTML = va ? ICONO.para : ICONO.va; }
    const d = $('#lDonde'); if (!d.matches(':active')) d.value = t; $('footer output').textContent = `${reloj(t)} / ${reloj(L.dur || audio.duration || 0)}`;
    if (med) { let k = med.findLastIndex((x) => t >= x.a - 0.05); if (!va && !t) k = -1; for (const r of caja.querySelectorAll('.lr')) { const es = +r.dataset.i === k; if (es && !r.classList.contains('suena') && va) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); r.classList.toggle('suena', es); if (es) for (const q of r.querySelectorAll('rect')) q.classList.toggle('ya', +q.dataset.t <= t); } }
    if (va) cuadro = requestAnimationFrame(pintarSonido);
  }
  function sonarDesde(t) { if (!audio) return; audio.currentTime = Math.max(0, t); audio.play().catch(() => A.avisar($t('El navegador no permitió reproducir el sonido.'))); }
  function parar() { cancelAnimationFrame(cuadro); audio?.pause(); }
  function irMarca(n, dib = true) { const m = L.marcas[n]; if (!m) return; sel = { i: indice(m.w), w: m.w }; if (dib) { dibujar(); $('.lr.abierto')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  const guardarL = () => A.guardarLecturas(A.lecturas().map((x) => (x.id === L.id ? L : x)));

  /** Cierra la tarjeta del verso; el foco vuelve a la palabra. */
  function plegar() { const w = sel?.w; sel = null; todas = false; dibujar(); caja.querySelector(`.lp[data-w="${w}"]`)?.focus({ preventScroll: true }); }

  // ---------- la barra de cada valor se lleva con el dedo ----------

  let barra = null, apretado = false; // barra: {k, el, id, v, x0}
  function llevar(e) {
    const r = barra.el.getBoundingClientRect(), p = CAPAS[barra.k].polar, f = (e.clientX - r.left) / r.width, x = p ? (f - 0.5) * 20 : f * 10, e_ = A.escalera(barra.k).filter((q) => q != null);
    const v = !p && x < -0.6 ? null : e_.reduce((m, q) => (Math.abs(q - x) < Math.abs(m - x) ? q : m)); if (v === barra.v) return;
    barra.v = v; navigator.vibrate?.(5); barra.el.innerHTML = `${nivel(barra.k, v)}<b>${v == null ? $t('sin marcar') : A.decir(barra.k, v)}</b>`;
  }
  caja.addEventListener('pointerdown', (e) => { apretado = true; const el = e.target.closest('.nivel'); if (!el || !sel || e.button || !e.isPrimary) return; barra = { k: el.dataset.k, el, id: e.pointerId, x0: e.clientX, v: undefined }; try { el.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ } });
  caja.addEventListener('pointermove', (e) => { if (barra?.id === e.pointerId && (barra.va ||= Math.abs(e.clientX - barra.x0) > 4)) llevar(e); });
  window.addEventListener('pointerup', (e) => { apretado = false; if (barra?.id !== e.pointerId) return; llevar(e); const { k, v } = barra, i = verso(sel.i).id; barra = null; if (v !== A.valor(k, i, sel.w)) A.poner(k, i, sel.w, v); if (med) analizar(); dibujar(); });
  window.addEventListener('pointercancel', (e) => { apretado = false; if (barra?.id === e.pointerId) { barra = null; dibujar(); } });

  // ---------- botones ----------

  let quitando = false;
  const HACER = {
    salir, grabar, lente: (b) => { capa = b.dataset.k; for (const x of caja.querySelectorAll('[data-l=lente]')) x.setAttribute('aria-pressed', x === b); if (!grab) decirLeo(); recordar(); },
    listo: () => cerrarLectura(null), volver: () => { if (!grab) verDecido(); }, otra: () => { capa = L.capa; marcas = []; verLeo(); },
    quitar: async (b) => { if (!quitando) { quitando = true; b.textContent = $t('Tocá otra vez para quitar'); return; } const k = L.id; A.guardarLecturas(A.lecturas().filter((x) => x.id !== k)); L = null; await borrarAudio(k); if (A.lecturas().length) verDecido(); else verLeo(); },
    plegar, deshacer: () => { A.deshacer(); dibujar(); }, avance: () => A.avance(),
    play: () => { if (audio.paused) sonarDesde(audio.currentTime >= (L.dur || audio.duration) - 0.05 ? 0 : audio.currentTime); else audio.pause(); }, suena: (b) => { const x = med?.[+b.closest('.lr').dataset.i]; if (x) sonarDesde(x.a - 0.08); },
    paso: (b) => { const v = verso(sel.i).id, k = b.dataset.k; A.poner(k, v, sel.w, A.siguiente(k, A.valor(k, v, sel.w), +b.dataset.d, 1)); if (med) analizar(); dibujar(); caja.querySelector(`[data-l=paso][data-k="${k}"][data-d="${b.dataset.d}"]`)?.focus({ preventScroll: true }); },
    aplicar: () => { const m = L.marcas.find((x) => x.w === sel.w), v = verso(sel.i).id, k = LENTES[L.capa].cs[0]; A.poner(k, v, sel.w, A.siguiente(k, A.valor(k, v, sel.w), m.d, m.g)); m.hecha = true; guardarL(); if (med) analizar(); dibujar(); },
    dejar: () => { L.marcas.find((x) => x.w === sel.w).hecha = true; guardarL(); dibujar(); }, mas: () => { todas = true; dibujar(); },
    marca: (b) => { const n = L.marcas.length, orden = L.marcas.map((m, k) => [indice(m.w) * 100 + verso(indice(m.w)).ws.findIndex((w) => w.id === m.w), k]).sort((x, y) => x[0] - y[0]).map((x) => x[1]), ya = orden.indexOf(L.marcas.findIndex((m) => m.w === sel?.w)); irMarca(orden[(ya < 0 ? (b.dataset.d > 0 ? 0 : n - 1) : ya + +b.dataset.d + n) % n]); },
    aca: () => { (L.anclas ||= {})[sel.i] = Math.round(audio.currentTime * 100) / 100; for (const k in L.anclas) if ((+k < sel.i && L.anclas[k] >= L.anclas[sel.i]) || (+k > sel.i && L.anclas[k] <= L.anclas[sel.i])) delete L.anclas[k]; guardarL(); analizar(); dibujar(); A.avisar($t`El verso ${sel.i + 1} empieza en ${reloj(L.anclas[sel.i])}. Los demás se acomodaron.`); },
  };
  caja.addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (b) { if (b.dataset.l !== 'quitar') quitando = false; return HACER[b.dataset.l](b); }
    const p = e.target.closest('.lp'); if (vista !== 'decido') return; if (!p) { if (sel && e.target.closest('.poema') && !e.target.closest('.lr.abierto')) plegar(); return; } const i = +p.closest('.lr').dataset.i; sel = sel?.i === i && sel.w === p.dataset.w ? null : { i, w: p.dataset.w }; dibujar(); $('.lr.abierto')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  // si se sale del campo tocando un botón, ese toque llega primero y recién después se redibuja
  caja.addEventListener('change', (e) => { if (e.target.id === 'lCual') return verDecido(e.target.value); if (e.target.id === 'lTx' && e.target.value.trim()) { A.reescribir(verso(sel.i).id, e.target.value); const h = A.verso(verso(sel.i).id); if (!h.ws.some((w) => w.id === sel.w)) sel.w = h.ws[0].id; if (apretado) window.addEventListener('pointerup', () => setTimeout(dibujar), { once: true }); else setTimeout(dibujar); } });
  caja.addEventListener('input', (e) => { if (e.target.id === 'lDonde' && audio) { audio.currentTime = +e.target.value; pintarSonido(); } });
  caja.addEventListener('keydown', (e) => {
    if (e.target.id === 'lTx' && e.key === 'Enter') { e.preventDefault(); return e.target.blur(); }
    const p = e.target.closest?.('.lp'); if (vista !== 'leo' || !p) return; const m = marcas.find((x) => x.w === p.dataset.w), t = grab?.t0 ? (performance.now() - grab.t0) / 1000 : null; // con teclado: flechas para pedir más o menos
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return m ? marcar(p.dataset.w, null) : marcar(p.dataset.w, 0, 0, t); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const n = Math.max(-3, Math.min(3, (m ? m.d * m.g : 0) + (e.key === 'ArrowUp' ? 1 : -1))); marcar(p.dataset.w, Math.sign(n), Math.abs(n), t); }
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !abierta() || e.defaultPrevented) return; if (gesto) soltar(false); else if (sel && vista === 'decido') { sel = null; dibujar(); } else salir(); });
  window.addEventListener('resize', () => { if (abierta() && vista === 'leo') medirLetra(); });

  function salir() { if (grab && grab !== 'espera') { grab.sirve = false; grab.rec.stop(); } gesto = null; parar(); const era = vista === 'leo' ? marcas : []; caja.hidden = true; vista = ''; marcas = era; A.recordar(null); A.alSalir(); }
  return {
    abrir(x) { caja.hidden = false; if (x) { capa = LENTES[x.capa] ? x.capa : 'tension'; marcas = x.marcas || []; } if (x?.vista === 'decido') verDecido(x.L); else verLeo(); },
    abierta,
  };
}
