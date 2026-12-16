// Guardar en Drive: cada poema va solo a la carpeta de su tipo, dentro de «Revisar el poema»,
// en el Drive de quien usa la aplicación. Permiso de Google: drive.file (la aplicación solo ve
// lo que ella misma crea). El archivo tiene el formato de la copia de seguridad: se vuelve a
// abrir con «Recuperar una copia».
//
// La parte de arriba es pura (sin red ni DOM) y tiene pruebas; la clase Drive habla con Google.

import { FORMAT, clone } from './model.js';

export const CLIENT_ID = '657825494685-8kisbgg6og1n92kn7uhjtoeequb7gp5k.apps.googleusercontent.com';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file';
export const RAIZ = 'Revisar el poema';
/** Nombre fijo de cada carpeta (no cambia con el idioma de la interfaz). */
export const CARPETAS = { visitante: 'Visitantes', alumno: 'Alumnos', mentor: 'Mentor', autor: 'Autores' };
const FOLDER = 'application/vnd.google-apps.folder';
const API = 'https://www.googleapis.com/drive/v3/files';
const UP = 'https://www.googleapis.com/upload/drive/v3/files';

/** «Título — Autor.json», sin caracteres que Drive o los sistemas de archivos toleran mal. */
export function nombreArchivo(doc) {
  const limpio = (s) => String(s || '').replace(/[\\/:*?"<>|\n\r\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  const t = limpio(doc.title) || 'Sin título';
  const a = limpio(doc.author);
  return (a ? `${t} — ${a}` : t).slice(0, 120) + '.json';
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

/** Cuerpo multipart/related: metadatos y contenido en una sola subida. */
export function multipart(meta, content, boundary = 'rep' + Math.random().toString(36).slice(2)) {
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${content}\r\n--${boundary}--`;
  return { body, type: `multipart/related; boundary=${boundary}` };
}

const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

// ---------- la conexión con Google ----------

export class Drive {
  /**
   * @param {object} o
   * @param {import('./store.js').Store} o.store
   * @param {(estado: string) => void} [o.onState]  'off' | 'subiendo' | 'ok' | 'pendiente'
   */
  constructor({ store, onState = () => {}, fetch: f = (...a) => globalThis.fetch(...a), win = globalThis }) {
    this.store = store;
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

  /** Sube o actualiza el archivo de un poema. */
  async subir(doc) {
    const c = await this.cfg();
    const files = { ...(c.files || {}) };
    const prev = files[doc.id];
    if (prev && prev.updated === doc.updated && prev.tipo === doc.tipo) return 'igual';
    const parent = await this.destino(doc.tipo);
    const name = nombreArchivo(doc);
    const content = JSON.stringify(paquete(doc, await this.store.saves(doc.id)));
    const p = plan(prev, { name, parent });
    let r;
    if (p.op === 'crear') {
      const m = multipart({ name, parents: [parent], mimeType: 'application/json', description: 'Revisar el poema · Laboratorio del Poeta' }, content);
      r = await this.api('POST', `${UP}?uploadType=multipart&fields=id`, m);
    } else {
      const m = multipart(p.name ? { name: p.name } : {}, content);
      const extra = (p.add ? `&addParents=${p.add}` : '') + (p.remove ? `&removeParents=${p.remove}` : '');
      try {
        r = await this.api('PATCH', `${UP}/${p.id}?uploadType=multipart&fields=id${extra}`, m);
      } catch (e) {
        if (e.status !== 404) throw e;
        delete files[doc.id]; // lo borraron en Drive: se crea de nuevo
        await this.setCfg({ files });
        return this.subir(doc);
      }
    }
    files[doc.id] = { id: r.id, parent, name, updated: doc.updated, tipo: doc.tipo, at: new Date().toISOString() };
    await this.setCfg({ files });
    return 'subido';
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
  guardar(doc, { toque = false, primera = false } = {}) {
    const acceso = !this.on ? null : this.vigente() ? Promise.resolve() : toque ? this.permiso(primera) : null;
    const tarea = async () => {
      if (!(await this.activo())) return 'off';
      if (doc) await this.marcar(doc.id, true);
      if (!acceso) { this.onState('pendiente'); return 'pendiente'; }
      try {
        await acceso;
        this.onState('subiendo');
        for (const id of (await this.cfg()).pending || []) {
          const d = doc?.id === id ? doc : await this.store.load(id);
          if (d) {
            try { await this.subir(d); } catch (e) {
              if (e.status === 404) { await this.olvidarCarpetas(); await this.subir(d); } else throw e;
            }
          }
          await this.marcar(id, false);
        }
        this.onState('ok');
        return 'ok';
      } catch (e) {
        this.onState('pendiente');
        throw e;
      }
    };
    this.cola = this.cola.catch(() => {}).then(tarea);
    return this.cola;
  }

  /** Primera vez: activa y pide permiso dentro del mismo toque. */
  conectar(doc) {
    const acceso = this.permiso(true);
    return acceso.then(async () => { await this.setCfg({ on: true }); return this.guardar(doc, { toque: true }); });
  }

  async desconectar() {
    const t = this.token;
    this.token = null;
    if (t) try { this.win.google?.accounts?.oauth2?.revoke(t, () => {}); } catch { /* sin conexión: no importa */ }
    await this.setCfg({ on: false, pending: [] });
    this.onState('off');
  }
}
