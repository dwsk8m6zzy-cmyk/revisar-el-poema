// Guardado local. Tres capas, de la más fuerte a la más débil:
// IndexedDB → localStorage → memoria (si el navegador no deja guardar nada,
// la aplicación sigue funcionando y avisa).
//
// Qué se guarda:
//   doc:<id>       el estado actual de cada poema (autoguardado)
//   saves:<id>     los guardados numerados del poema [{n, at, label, doc}]
//   index          lista de poemas [{id, title, author, updated, tipo, firma}]
//   settings       preferencias, leyendas, relaciones, sellos con nombre
//   ejemplario     las fichas del Ejemplario abierto { fichas, borradas } (de la persona, no de un poema)

import { clone, normalize, FORMAT, plain } from './model.js';
import { estadoDe } from './biblioteca.js';
import { firma } from './biblioteca.js';
import { limpiar as limpiarFichas, juntar as juntarFichas } from './ejemplario.js';

// lo que se compara para no abrir dos veces el mismo poema que llega del sitio
const firmaDe = (doc) => firma(plain(doc, 'orig'));

// ---------- backends ----------

export function memoryBackend() {
  const m = new Map();
  return {
    kind: 'memoria',
    async get(k) { return m.has(k) ? clone(m.get(k)) : undefined; },
    async set(k, v) { m.set(k, clone(v)); },
    async del(k) { m.delete(k); },
    async keys() { return [...m.keys()]; },
  };
}

export function localBackend(ls = globalThis.localStorage, prefix = 'rep:') {
  return {
    kind: 'localStorage',
    async get(k) { const s = ls.getItem(prefix + k); return s == null ? undefined : JSON.parse(s); },
    async set(k, v) { ls.setItem(prefix + k, JSON.stringify(v)); },
    async del(k) { ls.removeItem(prefix + k); },
    async keys() {
      const r = [];
      for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k.startsWith(prefix)) r.push(k.slice(prefix.length)); }
      return r;
    },
  };
}

export function idbBackend(name = 'revisar-el-poema') {
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open(name, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('IndexedDB bloqueado'));
  });
  let dbp;
  const db = () => (dbp ??= open());
  const tx = async (mode, fn) => {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction('kv', mode);
      const req = fn(t.objectStore('kv'));
      t.oncomplete = () => res(req?.result);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error('Transacción cancelada'));
    });
  };
  return {
    kind: 'IndexedDB',
    get: (k) => tx('readonly', (s) => s.get(k)),
    set: (k, v) => tx('readwrite', (s) => s.put(v, k)).then(() => undefined),
    del: (k) => tx('readwrite', (s) => s.delete(k)).then(() => undefined),
    keys: () => tx('readonly', (s) => s.getAllKeys()),
  };
}

/** Elige el mejor backend que funcione de verdad (prueba escribir y leer). */
export async function pickBackend() {
  const tries = [];
  if (globalThis.indexedDB) tries.push(idbBackend);
  if (globalThis.localStorage) tries.push(() => localBackend());
  for (const make of tries) {
    try {
      const b = make();
      await b.set('__probe', 1);
      if ((await b.get('__probe')) === 1) { await b.del('__probe'); return b; }
    } catch { /* probar el siguiente */ }
  }
  return memoryBackend();
}

// ---------- almacén ----------

export class Store {
  constructor(backend) {
    this.b = backend;
    this.timers = new Map();
  }

  get kind() { return this.b.kind; }
  get durable() { return this.b.kind !== 'memoria'; }

  async list() { return (await this.b.get('index')) || []; }

  async load(id) {
    const d = await this.b.get('doc:' + id);
    return d ? normalize(d) : null;
  }

  /** Guarda el estado actual del poema y actualiza la lista. */
  async put(doc) {
    await this.b.set('doc:' + doc.id, doc);
    const idx = (await this.list()).filter((x) => x.id !== doc.id);
    idx.unshift({ id: doc.id, title: doc.title, author: doc.author, updated: doc.updated, created: doc.created, tipo: doc.tipo, firma: firmaDe(doc), estado: estadoDe(doc) });
    await this.b.set('index', idx);
  }

  /** Autoguardado: espera a que se deje de trabajar `ms` milisegundos. */
  autosave(doc, ms = 800) {
    clearTimeout(this.timers.get(doc.id));
    return new Promise((res, rej) => {
      this.timers.set(doc.id, setTimeout(() => {
        this.timers.delete(doc.id);
        this.put(clone(doc)).then(res, rej);
      }, ms));
    });
  }

  /** Guarda pendiente ya mismo (al cerrar o cambiar de pestaña). */
  async flush(doc) {
    if (this.timers.has(doc.id)) { clearTimeout(this.timers.get(doc.id)); this.timers.delete(doc.id); }
    await this.put(clone(doc));
  }

  async remove(id) {
    await this.b.del('doc:' + id);
    await this.b.del('saves:' + id);
    await this.b.set('index', (await this.list()).filter((x) => x.id !== id));
  }

  // --- guardados numerados (Guardar): cada uno es una foto completa ---

  async saves(id) { return (await this.b.get('saves:' + id)) || []; }

  async save(doc, label = '') {
    const list = await this.saves(doc.id);
    const n = (list.at(-1)?.n || 0) + 1;
    list.push({ n, at: new Date().toISOString(), label, doc: clone(doc) });
    await this.b.set('saves:' + doc.id, list);
    await this.put(doc);
    return n;
  }

  async openSave(id, n) {
    const s = (await this.saves(id)).find((x) => x.n === n);
    return s ? normalize(clone(s.doc)) : null;
  }

  // --- preferencias ---

  async settings() { return (await this.b.get('settings')) || {}; }
  async setSettings(patch) {
    const s = { ...(await this.settings()), ...patch };
    await this.b.set('settings', s);
    return s;
  }

  // --- Ejemplario abierto ---

  async ejemplario() {
    const e = (await this.b.get('ejemplario')) || {};
    return { fichas: limpiarFichas(e.fichas), borradas: Array.isArray(e.borradas) ? e.borradas : [] };
  }
  async setEjemplario({ fichas, borradas }) {
    const e = { fichas: limpiarFichas(fichas), borradas: [...new Set(borradas || [])].slice(-2000) };
    await this.b.set('ejemplario', e);
    return e;
  }
  /** Suma fichas que llegan de otro lado (Drive, una copia) sin perder las de acá. */
  async juntarEjemplario(otras, borradasOtras = []) {
    const e = await this.ejemplario();
    const borradas = [...new Set([...e.borradas, ...borradasOtras])];
    return this.setEjemplario({ fichas: juntarFichas(e.fichas, otras, borradas), borradas });
  }

  // --- copia de seguridad: todo en un archivo ---

  async backup() {
    const out = { app: 'revisar-el-poema', format: FORMAT, at: new Date().toISOString(), data: {} };
    for (const k of await this.b.keys()) if (k !== '__probe') out.data[k] = await this.b.get(k);
    return out;
  }

  /** Recupera una copia. No borra lo que ya hay: suma los poemas que falten y los guardados. */
  async restoreBackup(file) {
    if (file?.app !== 'revisar-el-poema' || !file.data) throw new Error('No es una copia de Revisar el poema');
    if (file.format > FORMAT) throw new Error('La copia es de una versión más nueva de la aplicación');
    let added = 0;
    for (const [k, v] of Object.entries(file.data)) {
      if (k.startsWith('doc:')) {
        const mine = await this.b.get(k);
        if (!mine || (v.updated || '') > (mine.updated || '')) { await this.put(normalize(v)); added++; }
      } else if (k.startsWith('saves:')) {
        const mine = (await this.b.get(k)) || [];
        const seen = new Set(mine.map((s) => s.at));
        const merged = [...mine, ...v.filter((s) => !seen.has(s.at))].sort((a, b) => (a.at < b.at ? -1 : 1));
        merged.forEach((s, i) => { s.n = i + 1; });
        await this.b.set(k, merged);
      } else if (k === 'ejemplario') {
        await this.juntarEjemplario(v?.fichas, v?.borradas);
      } else if (k === 'settings') {
        await this.b.set(k, { ...v, ...(await this.settings()) });
      }
    }
    return added;
  }
}

/** Pide al navegador que no borre lo guardado (Safari borra a los 7 días sin uso si no). */
export async function askPersistence() {
  try {
    if (!navigator.storage?.persist) return null;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch { return null; }
}

/** Avisa si el mismo poema está abierto en otra pestaña. */
export function watchTabs(onOther) {
  if (typeof BroadcastChannel !== 'function') return { open() {}, close() {} };
  const ch = new BroadcastChannel('revisar-el-poema');
  const me = Math.random().toString(36).slice(2);
  let current = null;
  ch.onmessage = (e) => {
    const m = e.data || {};
    if (m.from === me || !current || m.doc !== current) return;
    if (m.type === 'hello') ch.postMessage({ type: 'here', doc: current, from: me });
    if (m.type === 'here' || m.type === 'hello') onOther(current);
  };
  return {
    open(docId) { current = docId; ch.postMessage({ type: 'hello', doc: docId, from: me }); },
    close() { ch.close(); },
  };
}
