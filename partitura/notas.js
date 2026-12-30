// Notas al margen: lo que alguien escribe sobre una palabra, un verso o el poema entero. Módulo puro (sin DOM).
// No son parte del poema: un avance no las guarda ni las borra, y viajan en la copia. nota: { id, w | l | nada, cita, t, firma, fecha, ok }

export function ponerNota(d, { id, w, l, cita = '', t, firma = '', fecha }) {
  const tx = t.trim(); if (!tx) return null; const n = { id, ...(w ? { w } : l ? { l } : {}), cita, t: tx, firma: firma.trim(), fecha }; (d.notas ||= []).push(n); return n;
}
/** Dónde está cada nota en los versos de ahora: { ...nota, i: verso | null, ido: si aquello de lo que habla ya no está }. En orden de lectura; primero las del poema entero. */
export function ubicar(notas, versos) {
  return (notas || []).map((n) => { const i = n.w ? versos.findIndex((f) => f.ws.some((w) => w.id === n.w)) : n.l ? versos.findIndex((f) => f.l === n.l) : -2; return { ...n, i: i < 0 ? null : i, ido: i === -1 }; })
    .sort((a, b) => (a.ido - b.ido) || (a.i ?? -1) - (b.i ?? -1) || a.fecha - b.fecha);
}
/** Suma a un poema las notas que llegan con una copia igual a él. → cuántas son nuevas o cambiaron */
export function sumarNotas(d, otras) {
  let n = 0; for (const o of otras || []) {
    if (typeof o?.id !== 'string' || typeof o.t !== 'string') continue; const ya = (d.notas ||= []).find((x) => x.id === o.id);
    if (!ya) { d.notas.push({ ...o }); n++; } else if (ya.t !== o.t || !!ya.ok !== !!o.ok) { ya.t = o.t; if (o.ok || ya.ok) ya.ok = true; n++; }
  } return n;
}
