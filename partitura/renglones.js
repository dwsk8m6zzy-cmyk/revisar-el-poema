// El borrador como renglones que se pueden mover. Módulo puro (sin DOM).
// Un renglón es { id, sang, ws: [palabra] } o { id, corte: true } (el blanco entre estrofas).
// Cada palabra conserva su identidad al cambiar de lugar, y con ella todas sus marcas.
import { palabras, texto, reescribir } from './motor.js';

const nid = () => 'r' + Math.random().toString(36).slice(2, 9);
export const renglon = (ws = [], sang = 0) => ({ id: nid(), ws, sang });
export const deLineas = (ls) => ls.map((l) => (l.corte ? { id: l.id, corte: true } : { id: l.id, sang: l.sang || 0, ws: l.va[l.act] }));
const sin = (a, i, n = 1) => [...a.slice(0, i), ...a.slice(i + n)], con = (a, i, ...x) => [...a.slice(0, i), ...x, ...a.slice(i)];

/** Lleva las palabras de..a del renglón i delante de la palabra j del renglón k. k = rs.length: a un renglón nuevo, al final. */
export function moverPalabras(rs, { i, de, a }, { k, j }) {
  const n = a - de + 1, ws = rs[i].ws.slice(de, a + 1); if (k === i && j >= de && j <= a + 1) return rs;
  let out = rs.map((r, x) => (x === i ? { ...r, ws: sin(r.ws, de, n) } : r));
  if (k >= rs.length) out.push(renglon(ws));
  else out = out.map((r, x) => (x === k ? { ...r, ws: con(r.ws, k === i && j > a ? j - n : j, ...ws) } : r));
  return out.filter((r, x) => x !== i || r.ws.length); // un verso que se queda sin palabras no deja un blanco
}
/** Lleva el renglón i delante del renglón k (k = rs.length: al final). */
export function moverRenglon(rs, i, k) {
  if (k === i || k === i + 1) return rs;
  return con(sin(rs, i), k > i ? k - 1 : k, rs[i]);
}
/** Una selección es { renglón: [de, a] }, tantos renglones como se quiera; un blanco entre estrofas va como [0, -1]. */
const entero = (r, t) => r.corte || (t[0] <= 0 && t[1] >= r.ws.length - 1);
export function quitarTramos(rs, sel) {
  return rs.flatMap((r, i) => (!sel[i] ? [r] : entero(r, sel[i]) ? [] : [{ ...r, ws: r.ws.filter((_, j) => j < sel[i][0] || j > sel[i][1]) }]));
}
/** Lleva lo elegido delante del renglón k, en su orden. El verso entero sigue siendo el mismo; una parte pasa a ser un verso. */
export function moverTramos(rs, sel, k) {
  const van = rs.flatMap((r, i) => (!sel[i] ? [] : entero(r, sel[i]) ? [r] : [renglon(r.ws.slice(sel[i][0], sel[i][1] + 1))])), n = [...quitarTramos(rs.slice(0, k), sel), ...van, ...quitarTramos(rs.slice(k), Object.fromEntries(Object.entries(sel).map(([i, t]) => [i - k, t])))];
  return n.length === rs.length && n.every((r, i) => r === rs[i]) ? rs : n;
}
/** Reescribe un renglón. Los espacios del comienzo suman sangría. */
export function escribir(rs, i, tx) {
  const n = tx.match(/^ */)[0].length; return rs.map((r, x) => (x === i ? { id: r.id, sang: (r.sang || 0) + n, ws: reescribir(r.ws || [], tx.trim()) } : r));
}
/** Enter en el lugar c del texto: lo que sigue pasa a un renglón nuevo. Con el cursor al comienzo, baja el renglón entero. */
export function partir(rs, i, tx, c) {
  const r = rs[i], a = tx.slice(0, c), b = tx.slice(c);
  if (!a.trim()) return con(rs.map((q, x) => (x === i ? { ...q, corte: undefined, ws: reescribir(r.ws || [], b.trim()) } : q)), i, renglon());
  const iz = reescribir(r.ws || [], a.trim()), usadas = new Set(iz.map((w) => w.id)), de = reescribir((r.ws || []).filter((w) => !usadas.has(w.id)), b.trim());
  return con(rs.map((q, x) => (x === i ? { ...q, corte: undefined, ws: iz } : q)), i + 1, renglon(de, r.sang || 0));
}
/** Retroceso al comienzo: el renglón se une al anterior. Un blanco simplemente se quita. */
export function unir(rs, i) {
  if (!i) return rs; if (rs[i - 1].corte) return sin(rs, i - 1);
  return sin(rs.map((r, x) => (x === i - 1 ? { ...r, ws: [...r.ws, ...(rs[i].ws || [])] } : r)), i);
}
export const comoTexto = (rs) => rs.map((r) => (r.corte ? '' : ' '.repeat(r.sang || 0) + texto(r.ws))).join('\n');
/** Texto corrido → renglones. Un verso igual, o que comparte al menos la mitad de sus palabras, sigue siendo el mismo. */
export function deTexto(tx, rs) {
  const ts = tx.replace(/\r/g, '').replace(/\t/g, '    ').split('\n'), libres = rs.filter((r) => !r.corte), out = ts.map(() => null);
  const comun = (a, b) => { const q = b.map((w) => w.t.toLowerCase()); return a.filter((w) => { const k = q.indexOf(w.t.toLowerCase()); if (k >= 0) q.splice(k, 1); return k >= 0; }).length; };
  ts.forEach((t, n) => { const i = t.trim() ? libres.findIndex((r) => texto(r.ws) === t.trim()) : -1; if (i >= 0) out[n] = { ...libres.splice(i, 1)[0], sang: t.search(/\S/) }; });
  ts.forEach((t, n) => {
    if (out[n]) return; const ws = palabras(t); if (!ws.length) { if (!t.trim()) out[n] = { id: nid(), corte: true }; return; }
    const m = libres.map((r, i) => [comun(ws, r.ws) / Math.max(ws.length, r.ws.length), i]).sort((a, b) => b[0] - a[0])[0];
    out[n] = m && m[0] >= 0.5 ? (([r]) => ({ ...r, sang: t.search(/\S/), ws: reescribir(r.ws, t.trim()) }))(libres.splice(m[1], 1)) : renglon(ws, t.search(/\S/));
  });
  return limpiar(out.filter(Boolean));
}
/** Sin blancos al comienzo, al final ni seguidos; un renglón sin palabras es un blanco. */
export function limpiar(rs) {
  const q = rs.map((r) => (r.corte || !r.ws.length ? { id: r.id, corte: true } : r)).filter((r, i, a) => !r.corte || (i && !a[i - 1].corte));
  while (q.length && q.at(-1).corte) q.pop(); return q;
}
/**
 * Renglones → versos del documento. El que cambió guarda su original y queda como variante; el que solo cambió
 * de lugar queda igual. nueva(ws, sang) crea un verso.
 */
export function aLineas(rs, lineas, nueva) {
  return limpiar(rs).map((r) => {
    if (r.corte) return { id: r.id, corte: true };
    const l = lineas.find((x) => x.id === r.id && !x.corte); if (!l) return nueva(r.ws, r.sang);
    if (r.sang) l.sang = r.sang; else delete l.sang;
    if (texto(l.va[l.act]) !== texto(r.ws)) { if (l.act) l.va[l.act] = r.ws; else { l.va.push(r.ws); l.act = l.va.length - 1; } }
    return l;
  });
}
