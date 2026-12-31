// Guardar en Drive: cada poema va solo a la carpeta de su tipo, dentro de «Revisar el poema»,
// en el Drive de quien usa la aplicación. Permiso de Google: drive.file (la aplicación solo ve
// lo que ella misma crea). El archivo tiene el formato de la copia de seguridad: se vuelve a
// abrir con «Recuperar una copia».
//
// La parte de arriba es pura (sin red ni DOM) y tiene pruebas; la clase Drive habla con Google.

import { FORMAT, clone, plain, verseNumbers, lineText } from './model.js';
import { strokeRegister } from './registro.js';
import { citaMLA, fechaLarga } from './cita.js';
import * as MAT from './materiales.js';

export { fechaLarga };

export const CLIENT_ID = '657825494685-8kisbgg6og1n92kn7uhjtoeequb7gp5k.apps.googleusercontent.com';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file';
export const RAIZ = 'Revisar el poema';
/** Nombre fijo de cada carpeta (no cambia con el idioma de la interfaz). */
export const CARPETAS = { visitante: 'Visitantes', alumno: 'Alumnos', mentor: 'Propios', autor: 'Autores' };
const FOLDER = 'application/vnd.google-apps.folder';
const API = 'https://www.googleapis.com/drive/v3/files';
const UP = 'https://www.googleapis.com/upload/drive/v3/files';

/** «Título — Autor.json», sin caracteres que Drive o los sistemas de archivos toleran mal. */
export function nombreArchivo(doc, alumno = null) {
  const limpio = (s) => String(s || '').replace(/[\\/:*?"<>|\n\r\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  const t = limpio(doc.title) || 'Sin título';
  // primero la persona (así se agrupan en la carpeta), como en una referencia: autor, obra.
  // Si el poema es de un alumno de la lista, va su nombre tal como está en la lista.
  const a = limpio(alumno?.nombre || doc.author);
  return (a ? `${a} — ${t}` : t).slice(0, 120) + '.json';
}

/** El poema y sus guardados, con el formato de la copia de seguridad. */
export function paquete(doc, saves = []) {
  return {
    app: 'revisar-el-poema', format: FORMAT, at: new Date().toISOString(),
    data: { ['doc:' + doc.id]: clone(doc), ['saves:' + doc.id]: clone(saves) },
  };
}

/** Qué hay que hacer con el archivo de un poema: crearlo, o actualizarlo (y moverlo o renombrarlo). */
export function plan(prev, { name, parent }) {
  if (!prev?.id) return { op: 'crear', name, parent };
  return {
    op: 'actualizar', id: prev.id,
    name: prev.name !== name ? name : null,
    add: prev.parent !== parent ? parent : null,
    remove: prev.parent !== parent ? prev.parent : null,
  };
}

/**
 * Cuerpo multipart/related: metadatos y contenido en una sola subida. Un contenido binario
 * (los bytes del PDF) va en un Blob, con su tipo.
 */
export function multipart(meta, content, boundary = 'rep' + Math.random().toString(36).slice(2), mime = 'application/json; charset=UTF-8') {
  const head = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`;
  const tail = `\r\n--${boundary}--`;
  const body = typeof content === 'string' ? head + content + tail : new Blob([head, content, tail]);
  return { body, type: `multipart/related; boundary=${boundary}` };
}

const tipoParte = (mime = 'application/json') => (/^(text\/|application\/json)/.test(mime) ? `${mime}; charset=UTF-8` : mime);

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * La carpeta compartida del alumno de un poema: la elegida, o la de un alumno con el mismo nombre
 * que el autor (así un poema que llega del campus va solo a su carpeta).
 */
export function alumnoDe(doc, alumnos = []) {
  if (doc.tipo !== 'alumno') return null;
  const activos = alumnos.filter((a) => a.activo !== false);
  if (doc.alumno) return alumnos.find((a) => a.id === doc.alumno) || null;
  const n = norm(doc.author);
  return n ? activos.find((a) => norm(a.nombre) === n) || null : null;
}

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const legible = (s) => s.replace(/\^(\d+)/g, (_, n) => [...n].map((c) => SUP[c]).join('')).replace(/_\{([^}]*)\}/g, '_$1');

/** Versión que se lee en Drive sin la aplicación: el poema, el inicio si cambió y las anotaciones. */
export function lectura(doc, { mentor = '', version = 0 } = {}) {
  const verso = (lines) => {
    const nums = verseNumbers(lines);
    return lines.map((l) => (l.gap ? '' : l.slot ? '' : `${String(nums[l.id]).padStart(3)}  ${'    '.repeat(l.ind || 0)}${lineText(doc, l)}`)).join('\n');
  };
  const out = [doc.title || 'Sin título', doc.author || '', `Revisión del ${fechaLarga(doc.updated || new Date().toISOString())}${mentor ? ' · ' + mentor : ''} · Laboratorio del Poeta`, ''];
  out.push('AVANCE REVISADO', '', verso(doc.cur), '');
  if (plain(doc, 'orig') !== plain(doc, 'cur')) out.push('PRIMER AVANCE', '', verso(doc.orig), '');
  const r = strokeRegister(doc);
  if (r.lines.length) {
    out.push('ANOTACIONES', '');
    if (r.themes) out.push('Forma temática: ' + legible(r.themes), '');
    r.lines.forEach((x, i) => out.push(`${i + 1}. ${legible(x.text)}`));
    out.push('');
  }
  out.push('OBRA CITADA', '', citaMLA(doc, { mentor, version }), '');
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

// ---------- la conexión con Google ----------

export class Drive {
  /**
   * @param {object} o
   * @param {import('./store.js').Store} o.store
   * @param {(estado: string) => void} [o.onState]  'off' | 'subiendo' | 'ok' | 'pendiente'
   */
  constructor({ store, onState = () => {}, fetch: f = (...a) => globalThis.fetch(...a), win = globalThis, devolucion = null, avances = null }) {
    this.store = store;
    // (doc) => Promise<{ name, bytes }>: el PDF de la devolución (js/entregapdf.js); sin él, se entrega la versión .txt
    this.devolucion = devolucion;
    this.avances = avances;
    this.onState = onState;
    this.fetch = f;
    this.win = win;
    this.token = null;
    this.expira = 0;
    this.pedido = null;
    this.cola = Promise.resolve();
    this.on = false; // copia en memoria de cfg.on, para decidir sin esperar dentro de un toque
  }

  async iniciar() { this.on = !!(await this.cfg()).on; if (this.on) this.cargar().catch(() => {}); return this.on; }

  async cfg() { return (await this.store.settings()).drive || {}; }
  async setCfg(patch) {
    const d = { ...(await this.cfg()), ...patch };
    if ('on' in patch) this.on = !!patch.on;
    await this.store.setSettings({ drive: d });
    return d;
  }
  async activo() { return this.on; }

  /** Dentro de un toque, antes de cualquier espera: si hace falta, empieza a pedir el permiso. */
  preparar() { if (this.on && !this.vigente()) this.permiso().catch(() => {}); }

  /** Carga el programa de Google para pedir permiso. No espera: se llama apenas se abre un poema. */
  cargar() {
    if (this.gis) return this.gis;
    const w = this.win;
    if (w.google?.accounts?.oauth2) return (this.gis = Promise.resolve());
    this.gis = new Promise((res, rej) => {
      const s = w.document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => res();
      s.onerror = () => { this.gis = null; rej(new Error('google')); };
      w.document.head.append(s);
    });
    return this.gis;
  }

  vigente() { return !!this.token && Date.now() < this.expira - 60_000; }

  /**
   * Pide el permiso a Google. Tiene que empezar dentro del toque de la persona (Safari bloquea
   * ventanas que se abren después): por eso se llama antes de cualquier espera.
   */
  permiso(primera = false) {
    if (this.vigente()) return Promise.resolve(this.token);
    if (this.pedido) return this.pedido;
    const oauth = this.win.google?.accounts?.oauth2;
    if (!oauth) return Promise.reject(new Error('google'));
    this.pedido = new Promise((res, rej) => {
      const c = oauth.initTokenClient({
        client_id: CLIENT_ID, scope: SCOPE, prompt: primera ? 'consent' : '',
        callback: (r) => {
          if (r.error || !r.access_token) return rej(new Error(r.error || 'google'));
          this.token = r.access_token;
          this.expira = Date.now() + (Number(r.expires_in) || 3600) * 1000;
          res(this.token);
        },
        error_callback: (e) => rej(new Error(e?.type || 'google')),
      });
      c.requestAccessToken();
    }).finally(() => { this.pedido = null; });
    return this.pedido;
  }

  async api(method, url, { json, body, type } = {}) {
    const headers = { Authorization: 'Bearer ' + this.token };
    if (json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
    else if (type) headers['Content-Type'] = type;
    const r = await this.fetch(url, { method, headers, body });
    if (r.status === 401) { this.token = null; throw Object.assign(new Error('permiso'), { status: 401 }); }
    if (!r.ok) throw Object.assign(new Error('drive ' + r.status), { status: r.status });
    return r.status === 204 ? null : r.json();
  }

  /**
   * Busca una carpeta de la aplicación por su marca invisible (appProperties), así se la encuentra
   * aunque la persona la mueva o le cambie el nombre, desde cualquier dispositivo. Si no está, la
   * busca por nombre (carpetas creadas antes de la marca) y le pone la marca; si tampoco, la crea.
   */
  async carpeta(name, parent, marca) {
    const tag = `appProperties has { key='rep' and value=${q(marca)} } and trashed=false`;
    let r = await this.api('GET', `${API}?q=${encodeURIComponent(tag)}&fields=files(id)&spaces=drive`);
    if (r.files?.length) return r.files[0].id;
    const query = `name=${q(name)} and mimeType='${FOLDER}' and trashed=false` + (parent ? ` and ${q(parent)} in parents` : ` and 'root' in parents`);
    r = await this.api('GET', `${API}?q=${encodeURIComponent(query)}&fields=files(id)&spaces=drive`);
    if (r.files?.length) {
      await this.api('PATCH', `${API}/${r.files[0].id}?fields=id`, { json: { appProperties: { rep: marca } } });
      return r.files[0].id;
    }
    const c = await this.api('POST', `${API}?fields=id`, { json: { name, mimeType: FOLDER, appProperties: { rep: marca }, ...(parent ? { parents: [parent] } : {}) } });
    return c.id;
  }

  /** La carpeta del tipo (y la raíz), recordadas para no buscarlas cada vez. */
  async destino(tipo) {
    const c = await this.cfg();
    const folders = { ...(c.folders || {}) };
    if (!c.root) c.root = await this.carpeta(RAIZ, null, 'raiz');
    if (!folders[tipo]) folders[tipo] = await this.carpeta(CARPETAS[tipo] || CARPETAS.visitante, c.root, 'tipo:' + tipo);
    await this.setCfg({ root: c.root, folders });
    return folders[tipo];
  }

  async olvidarCarpetas() { await this.setCfg({ root: null, folders: {} }); }

  /** Crea o actualiza un archivo (y lo mueve o renombra si hace falta). Devuelve su registro. */
  /**
   * Un acceso directo, en la carpeta de la clase, al documento del alumno (su micro ensayo, su
   * diario). Si Drive no lo permite, queda un archivo con el enlace.
   */
  async atajo(prev, { name, parent, target, url }) {
    if (prev?.target === target && prev.parent === parent) return prev;
    try {
      const r = await this.api('POST', `${API}?fields=id`, { json: { name, mimeType: 'application/vnd.google-apps.shortcut', shortcutDetails: { targetId: target }, parents: [parent] } });
      return { id: r.id, parent, name, target };
    } catch {
      const r = await this.archivo(null, { name: `${name} (enlace).txt`, parent, content: `${name}\n${url}\n`, mime: 'text/plain' });
      return { ...r, target };
    }
  }

  async archivo(prev, { name, parent, content, mime }) {
    const p = plan(prev, { name, parent });
    if (p.op === 'crear') {
      const m = multipart({ name, parents: [parent], mimeType: mime, description: 'Revisar el poema · Laboratorio del Poeta' }, content, undefined, tipoParte(mime));
      const r = await this.api('POST', `${UP}?uploadType=multipart&fields=id`, m);
      return { id: r.id, parent, name };
    }
    const m = multipart(p.name ? { name: p.name } : {}, content, undefined, tipoParte(mime));
    const extra = (p.add ? `&addParents=${p.add}` : '') + (p.remove ? `&removeParents=${p.remove}` : '');
    try {
      const r = await this.api('PATCH', `${UP}/${p.id}?uploadType=multipart&fields=id${extra}`, m);
      return { id: r.id, parent, name };
    } catch (e) {
      if (e.status !== 404) throw e;
      return this.archivo(null, { name, parent, content, mime }); // lo borraron en Drive: se crea de nuevo
    }
  }

  /**
   * Sube o actualiza un poema. El archivo de trabajo (.json) va a la carpeta privada del tipo
   * (y, si es de un alumno con carpeta, a «Alumnos › nombre»); la versión que se lee (.txt) va
   * a la carpeta compartida con ese alumno.
   */
  /**
   * Sube el poema. El respaldo (.json, con todos los avances) va siempre a la carpeta privada de la
   * persona. La versión que se lee va a la carpeta compartida del alumno solo al entregar (`entregar`):
   * «Guardar» guarda avances; el alumno recibe lo que se le entrega, no cada avance.
   */
  async subir(doc, { entregar = false, avances = false } = {}) {
    const c = await this.cfg();
    const files = { ...(c.files || {}) };
    const prev = files[doc.id];
    const al = alumnoDe(doc, c.alumnos);
    const saves = await this.store.saves(doc.id);
    // cada guardado nuevo cuenta como cambio: el PDF de los avances tiene que sumarlo
    const firma = `${doc.updated}|${doc.tipo}|${al?.id || ''}|${al?.activo !== false}|${MAT.firma(doc.materiales)}|${saves.length}`;
    const entrega = entregar && al && al.activo !== false && prev?.entregado !== firma;
    // el PDF de los avances no se rehace en cada «Guardar» (congela la pantalla un momento): va al salir
    // del poema o tras un rato sin tocar nada (`avances`)
    // también sin ningún «Guardar»: lo que se sube a Drive tiene que poder leerse ahí mismo
    const faltanAvances = avances && this.avances && prev?.av?.n !== saves.length;
    if (prev && prev.firma === firma && !entrega && !faltanAvances) return 'igual';
    let parent = await this.destino(doc.tipo);
    if (al) parent = await this.carpeta(al.nombre, parent, 'alumno:' + al.id);
    const name = nombreArchivo(doc, al);
    const json = prev && prev.firma === firma ? { id: prev.id } : await this.archivo(prev, { name, parent, content: JSON.stringify(paquete(doc, saves)), mime: 'application/json' });
    let leg = prev?.leg || null, entregado = prev?.entregado || null;
    // la carpeta de la clase: en la carpeta compartida del alumno (o, sin ella, en la privada),
    // con la nota de intención, el micro ensayo y el diario; al entregar, también la devolución
    const compartida = al && al.activo !== false ? al.id : null;
    const lugarClase = compartida || parent;
    const nombreClase = MAT.carpetaClase(doc);
    let clase = prev?.clase && prev.clase.en === lugarClase && prev.clase.nombre === nombreClase ? prev.clase : null;
    const firmaMat = MAT.firma(doc.materiales);
    const mats = MAT.archivosClase(doc);
    if ((mats.length && clase?.firma !== firmaMat) || entrega) {
      if (!clase) clase = { id: await this.carpeta(nombreClase, lugarClase, 'clase:' + doc.id), en: lugarClase, nombre: nombreClase, archivos: {} };
      if (clase.firma !== firmaMat) {
        const archivos = { ...clase.archivos };
        for (const f of mats) archivos[f.clave] = f.atajo ? await this.atajo(archivos[f.clave], { name: f.nombre, parent: clase.id, target: f.atajo, url: f.url }) : await this.archivo(archivos[f.clave], { name: f.nombre, parent: clase.id, content: f.contenido, mime: 'text/plain' });
        clase = { ...clase, archivos, firma: firmaMat };
      }
    }
    // los avances, para leer: un PDF junto al respaldo, con cada guardado como se veía (colores,
    // subrayados, lápiz, conceptos) y el último por capas; se rehace cuando hay un guardado nuevo
    let av = prev?.av || null;
    if (avances && this.avances && (av?.n !== saves.length || av?.parent !== parent || av?.base !== name)) {
      const hecho = await this.avances(doc).catch((e) => { console.warn(e); return null; });
      if (hecho) av = { ...(await this.archivo(av?.id ? av : null, { name: name.replace(/\.json$/, ' · Avances.pdf'), parent, content: hecho.bytes, mime: 'application/pdf' })), base: name, n: saves.length };
    }
    let pdf = prev?.pdf || null;
    if (entrega) {
      // la devolución en PDF; si no se pudo producir, la versión que se lee en texto
      const hecho = this.devolucion ? await this.devolucion(doc).catch((e) => { console.warn(e); return null; }) : null;
      if (hecho) pdf = await this.archivo(pdf?.parent === clase.id ? pdf : null, { name: hecho.name, parent: clase.id, content: hecho.bytes, mime: 'application/pdf' });
      else {
        const mentor = (await this.store.settings()).mentor || '';
        leg = await this.archivo(leg, { name: name.replace(/\.json$/, '.txt'), parent: clase.id, content: lectura(doc, { mentor, version: saves.at(-1)?.n || 0 }), mime: 'text/plain' });
      }
      entregado = firma;
    }
    files[doc.id] = { ...prev, ...json, leg, pdf, av, entregado, firma, clase, at: new Date().toISOString() };
    await this.setCfg({ files });
    return entrega ? 'entregado' : 'subido';
  }

  // ---------- alumnos: sus carpetas compartidas ----------

  async alumnos() { return (await this.cfg()).alumnos || []; }

  async agregarAlumno({ id, nombre }) {
    const list = (await this.alumnos()).filter((a) => a.id !== id);
    list.push({ id, nombre, activo: true });
    list.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    await this.setCfg({ alumnos: list });
    return list;
  }

  /** «Ya no es alumno»: sale de los menús; lo que está en Drive queda donde está. */
  async archivarAlumno(id, activo = false) {
    const list = (await this.alumnos()).map((a) => (a.id === id ? { ...a, activo } : a));
    await this.setCfg({ alumnos: list });
    return list;
  }

  /**
   * El selector de Google, para elegir la carpeta compartida de un alumno. Necesita la clave del
   * selector (se guarda en este dispositivo, en la Biblioteca) y el permiso vigente.
   */
  /**
   * Abre el selector de Google para elegir carpetas. `inicio`: carpeta donde arranca (la de
   * Alumnos), para no buscar en todo el Drive. `varias`: se pueden marcar varias de una vez.
   * Devuelve [{id, nombre, padre}] o null si se cancela.
   */
  async elegirCarpeta(clave, { inicio = null, varias = true, titulo = 'Elegí las carpetas compartidas con tus alumnos' } = {}) {
    await this.permiso();
    const w = this.win;
    if (!w.google?.picker) {
      await new Promise((res, rej) => {
        const s = w.document.createElement('script');
        s.src = 'https://apis.google.com/js/api.js';
        s.onload = () => w.gapi.load('picker', { callback: res, onerror: rej });
        s.onerror = () => rej(new Error('google'));
        w.document.head.append(s);
      });
    }
    const P = w.google.picker;
    const vista = () => new P.DocsView(P.ViewId.FOLDERS).setIncludeFolders(true).setSelectFolderEnabled(true).setMimeTypes(FOLDER);
    return new Promise((res) => {
      const b = new P.PickerBuilder();
      if (inicio) b.addView(vista().setParent(inicio));
      b.addView(vista()).addView(vista().setOwnedByMe(false))
        .enableFeature(P.Feature.SUPPORT_DRIVES);
      if (varias) b.enableFeature(P.Feature.MULTISELECT_ENABLED);
      b.setOAuthToken(this.token).setDeveloperKey(clave).setAppId(CLIENT_ID.split('-')[0])
        .setLocale('es').setTitle(titulo)
        .setCallback((d) => {
          if (d.action === P.Action.PICKED) res(d.docs.map((f) => ({ id: f.id, nombre: f.name, padre: f.parentId || null })));
          else if (d.action === P.Action.CANCEL) res(null);
        })
        .build().setVisible(true);
    });
  }

  /** Carpeta de partida del selector de alumnos: {id, nombre} o null. */
  async inicioAlumnos() { return (await this.cfg()).inicioAlumnos || null; }
  async setInicioAlumnos(c) { await this.setCfg({ inicioAlumnos: c ? { id: c.id, nombre: c.nombre } : null }); }

  /**
   * Suma alumnos desde el selector, que arranca en la carpeta de partida. Si todavía no hay
   * carpeta de partida, toma la que contiene a las elegidas. Devuelve las carpetas sumadas.
   */
  async sumarAlumnos(clave) {
    const inicio = await this.inicioAlumnos();
    const fs = await this.elegirCarpeta(clave, { inicio: inicio?.id });
    if (!fs?.length) return null;
    for (const f of fs) await this.agregarAlumno(f);
    if (!inicio && fs[0].padre && fs.every((f) => f.padre === fs[0].padre)) {
      let nombre = '';
      try { nombre = (await this.api('GET', `${API}/${fs[0].padre}?fields=name&supportsAllDrives=true`))?.name || ''; } catch { /* sin permiso: queda sin nombre */ }
      await this.setInicioAlumnos({ id: fs[0].padre, nombre });
    }
    return fs;
  }

  /** Elige una sola carpeta como punto de partida para buscar alumnos. */
  async elegirInicio(clave) {
    const fs = await this.elegirCarpeta(clave, { varias: false, titulo: 'Elegí tu carpeta de alumnos' });
    if (!fs?.length) return null;
    await this.setInicioAlumnos(fs[0]);
    return fs[0];
  }

  async marcar(id, pendiente) {
    const set = new Set((await this.cfg()).pending || []);
    pendiente ? set.add(id) : set.delete(id);
    await this.setCfg({ pending: [...set] });
    return set.size;
  }

  /**
   * Guarda en Drive el poema (y lo que haya quedado pendiente). `toque`: viene de un toque de la
   * persona, así que se puede pedir permiso; si no, sin permiso vigente queda pendiente.
   */
  guardar(doc, { toque = false, primera = false, entregar = false, avances = false } = {}) {
    const acceso = !this.on ? null : this.vigente() ? Promise.resolve() : toque ? this.permiso(primera) : null;
    const tarea = async () => {
      if (!(await this.activo())) return 'off';
      if (doc) await this.marcar(doc.id, true);
      if (!acceso) { this.onState('pendiente'); return 'pendiente'; }
      try {
        await acceso;
        this.onState('subiendo');
        let entregado = false;
        for (const id of (await this.cfg()).pending || []) {
          const d = doc?.id === id ? doc : await this.store.load(id);
          if (d) {
            const o = { entregar: entregar && d === doc, avances: avances || (entregar && d === doc) };
            let r;
            try { r = await this.subir(d, o); } catch (e) {
              if (e.status === 404) { await this.olvidarCarpetas(); r = await this.subir(d, o); } else throw e;
            }
            if (r === 'entregado') entregado = true;
          }
          await this.marcar(id, false);
        }
        if ((await this.cfg()).ejPend) await this.subirEjemplario();
        this.onState('ok');
        return entregado ? 'entregado' : 'ok';
      } catch (e) {
        this.onState('pendiente');
        throw e;
      }
    };
    this.cola = this.cola.catch(() => {}).then(tarea);
    return this.cola;
  }

  /**
   * El Ejemplario va como un solo archivo, «Ejemplario.json», en la carpeta raíz privada. Antes de
   * subirlo se juntan las fichas que ya estén en Drive (de otro dispositivo), así no se pisan.
   */
  async subirEjemplario() {
    const c = await this.cfg();
    const root = c.root || await this.carpeta(RAIZ, null, 'raiz');
    let prev = c.ejArchivo || null;
    if (!prev) {
      const tag = `appProperties has { key='rep' and value='ejemplario' } and trashed=false`;
      const r = await this.api('GET', `${API}?q=${encodeURIComponent(tag)}&fields=files(id)&spaces=drive`);
      if (r.files?.length) prev = { id: r.files[0].id, parent: root, name: 'Ejemplario.json' };
    }
    if (prev?.id) {
      try {
        const remoto = await this.api('GET', `${API}/${prev.id}?alt=media`);
        if (remoto?.ejemplario) await this.store.juntarEjemplario(remoto.ejemplario.fichas, remoto.ejemplario.borradas);
      } catch (e) { if (e.status !== 404) throw e; prev = null; }
    }
    const e = await this.store.ejemplario();
    const content = JSON.stringify({ app: 'revisar-el-poema', ejemplario: e });
    let r;
    if (prev?.id) r = await this.archivo(prev, { name: 'Ejemplario.json', parent: root, content, mime: 'application/json' });
    else {
      const m = multipart({ name: 'Ejemplario.json', parents: [root], mimeType: 'application/json', appProperties: { rep: 'ejemplario' }, description: 'Ejemplario abierto · Revisar el poema · Laboratorio del Poeta' }, content, undefined, tipoParte('application/json'));
      const x = await this.api('POST', `${UP}?uploadType=multipart&fields=id`, m);
      r = { id: x.id, parent: root, name: 'Ejemplario.json' };
    }
    await this.setCfg({ root, ejArchivo: r, ejPend: false });
  }

  /** Marca el Ejemplario para subir y lo sube con la próxima tanda (sin pedir permiso fuera de un toque). */
  async ejemplario({ toque = false } = {}) {
    if (!this.on) return 'off';
    await this.setCfg({ ejPend: true });
    return this.guardar(null, { toque });
  }

  /** Primera vez: activa y pide permiso dentro del mismo toque. */
  conectar(doc) {
    const acceso = this.permiso(true);
    return acceso.then(async () => { await this.setCfg({ on: true }); return this.guardar(doc, { toque: true, avances: true }); });
  }

  async desconectar() {
    const t = this.token;
    this.token = null;
    if (t) try { this.win.google?.accounts?.oauth2?.revoke(t, () => {}); } catch { /* sin conexión: no importa */ }
    await this.setCfg({ on: false, pending: [] });
    this.onState('off');
  }
}
