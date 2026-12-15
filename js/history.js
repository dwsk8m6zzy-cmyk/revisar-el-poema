// Historial único de deshacer y rehacer: texto, marcas, lápiz y cuaderno
// comparten la misma línea de tiempo. Guarda copias completas del documento
// (los poemas son pequeños: una copia ocupa pocos kilobytes).

import { clone } from './model.js';

export class History {
  constructor(doc, limit = 200) {
    this.doc = doc;
    this.limit = limit;
    this.past = [];
    this.future = [];
    this.listeners = new Set();
  }

  /** Aplica una operación como un paso deshacible. `fn(doc)` modifica el documento. */
  apply(label, fn) {
    const before = clone(this.doc);
    let result;
    try {
      result = fn(this.doc);
    } catch (e) {
      this.doc = before; // la operación no deja el documento a medias
      throw e;
    }
    if (result === false) { this.doc = before; return false; }
    this.past.push({ label, doc: before });
    if (this.past.length > this.limit) this.past.shift();
    this.future = [];
    this.doc.updated = new Date().toISOString();
    this.emit(label);
    return result;
  }

  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
  get undoLabel() { return this.past.at(-1)?.label ?? ''; }
  get redoLabel() { return this.future.at(-1)?.label ?? ''; }

  undo() {
    const s = this.past.pop();
    if (!s) return false;
    this.future.push({ label: s.label, doc: this.doc });
    this.doc = s.doc;
    this.emit('undo:' + s.label);
    return true;
  }

  redo() {
    const s = this.future.pop();
    if (!s) return false;
    this.past.push({ label: s.label, doc: this.doc });
    this.doc = s.doc;
    this.emit('redo:' + s.label);
    return true;
  }

  /** Reemplaza el documento (abrir otro poema): el historial empieza de cero. */
  reset(doc) {
    this.doc = doc;
    this.past = [];
    this.future = [];
    this.emit('reset');
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(label) { for (const fn of this.listeners) fn(this.doc, label); }
}
