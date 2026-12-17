// Esquema del Cuaderno (docs/DISENO.md, «Cuaderno»). Módulo puro.
// Una sola estructura, tres dibujos: árbol, llaves o cadena. Se guarda como una
// lista con niveles (así se escribe: Enter agrega, Tab sangra, Mayúscula + Tab
// desangra) y se lee como árbol. El nombre del esquema es la raíz.
//
// doc.schemas = [{ id, nombre, vista: 'arbol' | 'llaves' | 'cadena', estricto, nodos: [{ id, nivel, t, ws }] }]

import { uid } from './model.js';
import { versosDe } from './lista.js';

export const VISTAS = ['arbol', 'llaves', 'cadena'];

export function nuevoEsquema(doc, nombre = '') {
  const e = { id: uid('e'), nombre: String(nombre).trim().slice(0, 120), vista: 'arbol', estricto: false, nodos: [{ id: uid('n'), nivel: 0, t: '', ws: [] }] };
  doc.schemas.push(e);
  return e.id;
}

export const esquemaDe = (doc, id) => doc.schemas.find((e) => e.id === id) || null;
const idx = (e, nid) => e.nodos.findIndex((n) => n.id === nid);

/** Hasta dónde llega el subárbol del nodo i (índice siguiente al último descendiente). */
function finSub(e, i) {
  let j = i + 1;
  while (j < e.nodos.length && e.nodos[j].nivel > e.nodos[i].nivel) j++;
  return j;
}

/** Enter: un nodo nuevo, hermano del actual, después de sus descendientes. Devuelve su id. */
export function agregarDespues(e, nid, t = '') {
  const i = idx(e, nid);
  const nivel = i < 0 ? 0 : e.nodos[i].nivel;
  const at = i < 0 ? e.nodos.length : finSub(e, i);
  const n = { id: uid('n'), nivel, t: String(t).slice(0, 200), ws: [] };
  e.nodos.splice(at, 0, n);
  return n.id;
}

/** Tab: el nodo (con lo que cuelga de él) pasa a ser hijo del hermano de arriba. */
export function sangrar(e, nid) {
  const i = idx(e, nid);
  if (i <= 0 || e.nodos[i].nivel > e.nodos[i - 1].nivel) return false;
  const j = finSub(e, i);
  for (let k = i; k < j; k++) e.nodos[k].nivel++;
  return true;
}

/** Mayúscula + Tab: el nodo sube un nivel, con lo que cuelga de él. */
export function desangrar(e, nid) {
  const i = idx(e, nid);
  if (i < 0 || e.nodos[i].nivel === 0) return false;
  const j = finSub(e, i);
  for (let k = i; k < j; k++) e.nodos[k].nivel--;
  return true;
}

export function renombrarNodo(e, nid, t) {
  const n = e.nodos[idx(e, nid)];
  const s = String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!n || n.t === s) return false;
  n.t = s;
  return true;
}

const limpia = (x) => String(x ?? '').replace(/\s+/g, ' ').trim();

/**
 * Coma: lo escrito en una rama se reparte en ramas hermanas, en orden, debajo de ella
 * (después de lo que ya cuelga de ella). Devuelve el id de la última, donde sigue el cursor,
 * o null si no hay coma.
 */
export function repartirComa(e, nid, valor) {
  const partes = String(valor ?? '').split(',');
  if (partes.length < 2 || idx(e, nid) < 0) return null;
  renombrarNodo(e, nid, partes[0]);
  let ultimo = nid;
  for (const p of partes.slice(1)) ultimo = agregarDespues(e, ultimo, limpia(p));
  return ultimo;
}

/**
 * Coma en el nombre del esquema (la raíz): lo que sigue a la coma son ramas de primer nivel.
 * La rama vacía con la que nace un esquema se aprovecha; las demás van al final.
 * Devuelve el id de la última rama, o null si no hay coma.
 */
export function ramasDesdeNombre(e, valor) {
  const partes = String(valor ?? '').split(',');
  if (partes.length < 2) return null;
  e.nombre = limpia(partes[0]).slice(0, 120);
  let vacia = e.nodos.length === 1 && !e.nodos[0].t && !e.nodos[0].ws.length ? e.nodos[0] : null;
  let ultimo = null;
  for (const p of partes.slice(1)) {
    if (vacia) { vacia.t = limpia(p).slice(0, 200); ultimo = vacia.id; vacia = null; continue; }
    const n = { id: uid('n'), nivel: 0, t: limpia(p).slice(0, 200), ws: [] };
    e.nodos.push(n);
    ultimo = n.id;
  }
  return ultimo;
}

/** Quita un nodo; sus hijos suben un nivel (no se pierden). Siempre queda uno. */
export function quitarNodo(e, nid) {
  const i = idx(e, nid);
  if (i < 0) return false;
  const j = finSub(e, i);
  for (let k = i + 1; k < j; k++) e.nodos[k].nivel--;
  e.nodos.splice(i, 1);
  if (!e.nodos.length) e.nodos.push({ id: uid('n'), nivel: 0, t: '', ws: [] });
  return true;
}

/** Ancla un nodo a palabras del poema (vacío lo suelta). */
export function anclar(e, nid, ws = []) {
  const n = e.nodos[idx(e, nid)];
  if (!n) return false;
  n.ws = [...new Set(ws)];
  return true;
}

/** La lista como árbol: { id, t, ws, hijos }, con la raíz = el nombre del esquema. */
export function arbol(e) {
  const raiz = { id: e.id, t: e.nombre, ws: [], hijos: [], raiz: true };
  const pila = [{ nivel: -1, n: raiz }];
  for (const x of e.nodos) {
    while (pila.at(-1).nivel >= x.nivel) pila.pop();
    const n = { id: x.id, t: x.t, ws: x.ws, hijos: [] };
    pila.at(-1).n.hijos.push(n);
    pila.push({ nivel: x.nivel, n });
  }
  return raiz;
}

/**
 * Rótulos que aparecen solos: «binario» en cada nodo con exactamente dos ramas.
 * Con el binario estricto, `fuera` son los nodos con ramas que no son dos.
 */
export function binarios(e) {
  const bin = [], fuera = [];
  const rec = (n) => {
    if (n.hijos.length === 2) bin.push(n.id);
    else if (n.hijos.length) fuera.push(n.id);
    n.hijos.forEach(rec);
  };
  rec(arbol(e));
  return { binarios: bin, fuera: e.estricto ? fuera : [] };
}

/**
 * Disposición para dibujar: cada nodo con su profundidad (columna) y su fila
 * (las hojas ocupan una fila cada una; un nodo con ramas queda en el medio de
 * ellas). En la cadena, los nodos van en orden de lectura, uno por columna.
 */
export function disponer(e) {
  const r = arbol(e);
  const nodos = [], aristas = [];
  if (e.vista === 'cadena') {
    let col = 0;
    // la cadena une cada nodo con el siguiente en orden de lectura; la profundidad es la altura
    const rec = (n, prof) => {
      if (nodos.length) aristas.push([nodos.at(-1).id, n.id]);
      nodos.push({ id: n.id, t: n.t, ws: n.ws, raiz: !!n.raiz, prof, col: col++, fila: prof });
      n.hijos.forEach((h) => rec(h, prof + 1));
    };
    rec(r, 0);
    return { nodos, aristas, filas: Math.max(...nodos.map((n) => n.fila)) + 1, cols: col };
  }
  let hoja = 0;
  const rec = (n, prof) => {
    const hs = n.hijos.map((h) => rec(h, prof + 1));
    const fila = hs.length ? (hs[0].fila + hs.at(-1).fila) / 2 : hoja++;
    const x = { id: n.id, t: n.t, ws: n.ws, raiz: !!n.raiz, prof, col: prof, fila, desde: hs[0]?.fila, hasta: hs.at(-1)?.fila };
    nodos.push(x);
    hs.forEach((h) => aristas.push([n.id, h.id]));
    return x;
  };
  rec(r, 0);
  return { nodos, aristas, filas: hoja, cols: Math.max(...nodos.map((n) => n.prof)) + 1 };
}

/** «vv. 2–3» de un nodo anclado (con el título como 0). */
export function versosNodo(doc, n) {
  const ns = versosDe(doc, n.ws || []).map((x) => x.n);
  if (!ns.length) return '';
  const a = Math.min(...ns), b = Math.max(...ns);
  return a === b ? `v${a}` : `v${a}–v${b}`;
}

/**
 * El esquema escrito para el Registro, con corchetes rotulados como en la
 * deducción natural: «nombre»[A[a1, a2], B]. Los textos van entre « » si son
 * del mentor; los anclados, con sus versos.
 */
export function esquemaTexto(doc, e) {
  const nom = (n) => (n.t ? `«${n.t}»` : '…') + (n.ws?.length ? ` (${versosNodo(doc, n)})` : '');
  const rec = (n) => nom(n) + (n.hijos.length ? '[' + n.hijos.map(rec).join(', ') + ']' : '');
  const r = arbol(e);
  return (e.nombre ? `«${e.nombre}»` : 'esquema') + '[' + r.hijos.map(rec).join(', ') + ']';
}

export { limpiarEsquemas } from './model.js';
