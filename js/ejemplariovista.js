// Ejemplario abierto en pantalla (docs/DISENO.md, «Ejemplario abierto»): guardar una ficha
// desde la selección del poema y recorrer el Ejemplario por recurso o por novedades.
// Las fichas viven en el almacén (store.ejemplario) y van a Drive como un solo archivo.

import { t, getLang } from './i18n.js';
import { h } from './render.js';
import * as E from './ejemplario.js';
import { fondo, subrayados } from './marcas.js';
import { preguntar, pedir } from './dialogo.js';
import { fechaLarga } from './cita.js';

const lang = () => (getLang() === 'en' ? 'en' : 'es');
const nombreGrupo = (g) => (g === 'operadores' ? t('ej_operadores') : g === 'propios' ? t('ej_propios') : g);

/** El fragmento con sus marcas, como se ve en el poema (número de verso al margen). */
export function vistaFragmento(f) {
  return h('div', { class: 'ej-frag' }, f.versos.map((v) => {
    const ps = [];
    v.ps.forEach((p, i) => {
      if (i) ps.push(' ');
      let dentro = document.createTextNode(p.t);
      const sts = subrayados(p.sub || []);
      for (let k = sts.length - 1; k >= 0; k--) dentro = h('span', { class: 'sub', style: sts[k] }, dentro);
      const w = h('span', { class: 'ej-w', style: fondo(p.res || []) || null });
      w.append(dentro);
      ps.push(w);
    });
    return h('div', { class: 'ej-verso' + (v.n === 0 ? ' tit' : '') },
      h('span', { class: 'ej-n', text: v.n === 0 ? '' : String(v.n) }),
      h('span', { class: 'ej-txt', style: v.ind ? `padding-left:${v.ind * 1.6}em` : null }, ps));
  }));
}

/** Dónde está el fragmento en el poema: «v. 2», «vv. 1–3» o «título». */
const donde = (f) => {
  const n = f.versos.map((v) => v.n).filter((x) => x > 0);
  return n.length ? (n.length > 1 ? `vv. ${n[0]}–${n.at(-1)}` : `v. ${n[0]}`) : t('ej_titulo');
};

export function crearEjemplario({ store, drive, toast, abrirPoema }) {
  const subir = () => drive?.on && drive.ejemplario({ toque: true }).catch(() => {});

  async function cambiar(fn) {
    const e = await store.ejemplario();
    const r = fn(e);
    await store.setEjemplario(r);
    subir();
    return r;
  }

  /** El menú de recursos, con «Otro recurso…» al final para sumar uno propio. */
  function selectorRecurso(propios, elegido) {
    const sel = h('select', { class: 'btn', 'aria-label': t('ej_recurso') });
    const llenar = (ps, v) => {
      sel.replaceChildren(...E.menuRecursos(ps, lang()).map((g) => h('optgroup', { label: nombreGrupo(g.grupo) },
        g.items.map((x) => h('option', { value: x.clave, text: x.nombre })))),
      h('option', { value: '__otro', text: t('ej_otro') }));
      if (v && E.valido(v)) sel.value = v;
      sel.dataset.v = sel.value;
    };
    llenar(propios, elegido);
    sel.onchange = async () => {
      if (sel.value !== '__otro') { sel.dataset.v = sel.value; return; }
      const n = (await pedir(t('ej_otroNombre')))?.trim();
      if (!n) { sel.value = sel.dataset.v; return; }
      const cfg = await store.settings();
      const ps = [...new Set([...(cfg.recursosPropios || []), n])];
      await store.setSettings({ recursosPropios: ps });
      llenar(ps, 'propio:' + n);
    };
    return sel;
  }

  /**
   * El formulario de una ficha: nueva (con doc y selección) o existente (para editarla).
   * Devuelve una promesa con la ficha guardada o null.
   */
  async function formulario({ doc = null, sel = null, ficha = null }) {
    const cfg = await store.settings();
    const nueva = !ficha;
    const borrador = nueva ? E.crearFicha(doc, sel, { recurso: 'op:corte' }) : ficha;
    if (!borrador) { toast(t('ej_sinFragmento')); return null; }
    const recurso = selectorRecurso(cfg.recursosPropios || [], nueva ? cfg.ejUltimo : ficha.recurso);
    const coment = h('textarea', { class: 'ej-coment', placeholder: t('ej_comentarioPh'), 'aria-label': t('ej_comentario') });
    coment.value = nueva ? '' : ficha.comentario;
    const cita = h('input', { class: 'btn', 'aria-label': t('ej_fuente') });
    cita.value = borrador.cita;
    return new Promise((res) => {
      const fondoEl = h('div', { class: 'dlg-fondo' });
      const cerrar = (v) => { fondoEl.remove(); document.removeEventListener('keydown', tecla, true); res(v); };
      const tecla = (e) => { if (e.key === 'Escape') { e.preventDefault(); cerrar(null); } };
      const no = h('button', { class: 'btn', text: t('cancelar') });
      const ok = h('button', { class: 'btn primary', text: t('ej_guardar') });
      no.onclick = () => cerrar(null);
      ok.onclick = async () => {
        const r = recurso.value === '__otro' ? recurso.dataset.v : recurso.value;
        let f;
        if (nueva) {
          f = E.crearFicha(doc, sel, { recurso: r, comentario: coment.value, cita: cita.value, autorFicha: cfg.mentor || '', idioma: lang() });
          await cambiar((e) => ({ ...e, fichas: [f, ...e.fichas] }));
          await store.setSettings({ ejUltimo: r });
        } else {
          f = E.editar(ficha, { recurso: r, comentario: coment.value, cita: cita.value });
          await cambiar((e) => ({ ...e, fichas: e.fichas.map((x) => (x.id === f.id ? f : x)) }));
        }
        cerrar(f);
      };
      fondoEl.addEventListener('pointerdown', (e) => { if (e.target === fondoEl) cerrar(null); });
      document.addEventListener('keydown', tecla, true);
      fondoEl.append(h('div', { class: 'dlg ej-form', role: 'dialog', 'aria-modal': 'true', 'aria-label': t(nueva ? 'ej_nueva' : 'ej_editar') },
        h('p', { class: 'ej-form-tit', text: t(nueva ? 'ej_nueva' : 'ej_editar') }),
        vistaFragmento(borrador),
        h('label', { class: 'ej-campo' }, h('span', { text: t('ej_recurso') }), recurso),
        h('label', { class: 'ej-campo' }, h('span', { text: t('ej_comentario') }), coment),
        h('label', { class: 'ej-campo' }, h('span', { text: t('ej_fuente') }), cita),
        h('div', { class: 'row' }, no, ok)));
      document.body.append(fondoEl);
      coment.focus();
    });
  }

  /** Guardar la selección del poema como ficha. */
  async function nuevaFicha(doc, sel) {
    const f = await formulario({ doc, sel });
    if (f) toast(t('ej_guardada', { r: E.nombreRecurso(f.recurso, lang()) }), { label: t('ej_ver'), run: () => abrir({ recurso: f.recurso }) });
    return f;
  }

  /** El Ejemplario: por recurso (índice y fichas de cada uno) o por novedades. */
  async function abrir({ recurso = null, pestana = recurso ? 'recurso' : 'recurso' } = {}) {
    let fichas = (await store.ejemplario()).fichas;
    let vista = pestana, actual = recurso;
    const fondoEl = h('div', { class: 'dlg-fondo cl-fondo ej-fondo' });
    const cuerpo = h('div', { class: 'cl-cuerpo ej-cuerpo' });
    const cerrar = () => { fondoEl.remove(); document.removeEventListener('keydown', tecla, true); };
    const tecla = (e) => { if (e.key === 'Escape' && !document.querySelector('.ej-form')) { e.preventDefault(); cerrar(); } };
    const tab = (k, label) => { const b = h('button', { class: 'btn', 'aria-pressed': String(vista === k), text: label }); b.onclick = () => { vista = k; actual = null; pintar(); }; return b; };
    const tabs = h('div', { class: 'cl-tabs ej-tabs' });
    const cerrarB = h('button', { class: 'btn', text: t('cerrar') });
    cerrarB.onclick = cerrar;

    const tarjeta = (f) => {
      const b = (k, fn) => { const x = h('button', { class: 'btn', text: t(k) }); x.onclick = fn; return x; };
      const copiar = async () => { try { await navigator.clipboard.writeText(E.textoFicha(f, lang())); toast(t('ej_copiada')); } catch { toast(t('dv_sinCopiar')); } };
      const editar = async () => { const g = await formulario({ ficha: f }); if (g) { fichas = (await store.ejemplario()).fichas; pintar(); } };
      const borrar = async () => {
        if (!(await preguntar(t('ej_borrarPregunta'), { si: t('ej_borrar') }))) return;
        await cambiar((e) => ({ fichas: e.fichas.filter((x) => x.id !== f.id), borradas: [...e.borradas, f.id] }));
        fichas = (await store.ejemplario()).fichas;
        pintar();
      };
      const ir = f.poema?.id ? b('ej_irAlPoema', async () => { if (await abrirPoema(f.poema.id)) cerrar(); else toast(t('ej_sinPoema')); }) : null;
      const rec = h('button', { class: 'ej-rec', text: E.nombreRecurso(f.recurso, lang()) });
      rec.onclick = () => { vista = 'recurso'; actual = f.recurso; pintar(); };
      return h('article', { class: 'ej-ficha' },
        h('div', { class: 'ej-ficha-cab' }, rec, h('small', { text: lang() === 'en' ? new Date(f.creada).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : fechaLarga(f.creada) })),
        vistaFragmento(f),
        f.comentario ? h('p', { class: 'ej-coment-txt', text: f.comentario }) : null,
        h('p', { class: 'ej-cita', text: `${f.cita} ${donde(f)}.` }),
        h('div', { class: 'row ej-acciones' }, b('ej_copiar', copiar), b('ej_editarB', editar), ir, b('ej_borrar', borrar)));
    };

    function pintar() {
      tabs.replaceChildren(tab('recurso', t('ej_porRecurso')), tab('novedades', t('ej_novedades')));
      if (!fichas.length) { cuerpo.replaceChildren(h('p', { class: 'hint', text: t('ej_vacio') })); return; }
      if (vista === 'novedades') { cuerpo.replaceChildren(...E.novedades(fichas).map(tarjeta)); return; }
      if (actual) {
        const volver = h('button', { class: 'btn ej-volver', text: '‹ ' + t('ej_recursos') });
        volver.onclick = () => { actual = null; pintar(); };
        const fs = E.delRecurso(fichas, actual);
        cuerpo.replaceChildren(volver, h('h3', { text: E.nombreRecurso(actual, lang()) }), ...(fs.length ? fs.map(tarjeta) : [h('p', { class: 'hint', text: t('ej_vacioRecurso') })]));
        return;
      }
      cuerpo.replaceChildren(...E.indice(fichas, lang()).map((g) => h('section', { class: 'ej-grupo' },
        h('h3', { text: nombreGrupo(g.grupo) }),
        h('div', { class: 'ej-recursos' }, g.items.map((x) => {
          const b = h('button', { class: 'btn' }, x.nombre, ' ', h('small', { text: String(x.n) }));
          b.onclick = () => { actual = x.clave; pintar(); };
          return b;
        })))));
    }
    pintar();
    fondoEl.addEventListener('pointerdown', (e) => { if (e.target === fondoEl) cerrar(); });
    document.addEventListener('keydown', tecla, true);
    fondoEl.append(h('div', { class: 'cl ej', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('ej_nombre') },
      h('div', { class: 'cl-cab ej-cab' }, h('h2', { class: 'dv-tit', text: t('ej_nombre') }), cerrarB, tabs),
      cuerpo));
    document.body.append(fondoEl);
  }

  return { nuevaFicha, abrir, cuantas: async () => (await store.ejemplario()).fichas.length };
}
