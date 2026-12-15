// Trayectoria de la revisión: el registro genético de las observaciones
// (docs/DISENO.md, «Lápiz»). Cada sesión de trabajo deja una instantánea del
// Registro; comparándolas se ve cómo nace, cambia, se quita o vuelve cada marca.
// Módulo puro: recibe el Registro ya calculado y devuelve datos.

/** Una sesión termina tras una hora sin cambios (lo mismo que en Elaborar). */
export const GAP = 3600e3;
/** Tope de instantáneas por poema: las más viejas se funden en la primera. */
export const MAX = 120;
/** Clave reservada para la forma temática. */
export const THEMES = '#temas';

const shot = (reg) => {
  const lines = {};
  for (const x of reg.lines) if (x.id) lines[x.id] = x.text;
  if (reg.themes) lines[THEMES] = reg.themes;
  return lines;
};

const same = (a = {}, b = {}) => {
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => a[k] === b[k]);
};

/**
 * Suma el estado actual del Registro a la trayectoria `tr` (sin modificarla).
 * Dentro de una misma sesión la última instantánea se reemplaza; una sesión
 * nueva solo se abre si algo cambió respecto de la anterior.
 */
export function record(tr = [], reg, now = new Date()) {
  const at = new Date(now).toISOString();
  const lines = shot(reg);
  const last = tr.at(-1);
  if (!last) return Object.keys(lines).length ? [{ at, upd: at, lines }] : tr;
  const open = Date.parse(at) - Date.parse(last.upd) < GAP;
  if (open) {
    if (same(last.lines, lines)) return tr;
    // si la sesión deja todo como estaba en la anterior, no queda rastro de ella
    const prev = tr.at(-2);
    if (prev && same(prev.lines, lines)) return tr.slice(0, -1);
    return [...tr.slice(0, -1), { ...last, upd: at, lines }];
  }
  if (same(last.lines, lines)) return tr;
  const out = [...tr, { at, upd: at, lines }];
  // tope: la segunda instantánea se funde con la primera (se pierde un paso intermedio, nunca el origen)
  while (out.length > MAX) out.splice(1, 1);
  return out;
}

/**
 * Historia de cada marca a lo largo de las sesiones.
 * Devuelve [{ id, steps: [{ s, at, kind, text }] }]; kind es
 * 'nace' | 'cambia' | 'se quita' | 'vuelve'. Las marcas vigentes van primero,
 * en el orden del Registro final; después, las que se quitaron.
 */
export function trajectory(tr = []) {
  const hist = new Map();
  const seen = new Map(); // último texto conocido; null si se quitó
  tr.forEach((snap, i) => {
    const s = i + 1;
    for (const [id, text] of Object.entries(snap.lines)) {
      if (!hist.has(id)) hist.set(id, []);
      const before = seen.get(id);
      if (before === undefined) hist.get(id).push({ s, at: snap.at, kind: 'nace', text });
      else if (before === null) hist.get(id).push({ s, at: snap.at, kind: 'vuelve', text });
      else if (before !== text) hist.get(id).push({ s, at: snap.at, kind: 'cambia', text });
      seen.set(id, text);
    }
    for (const [id, text] of seen) {
      if (text !== null && !(id in snap.lines)) {
        hist.get(id).push({ s, at: snap.at, kind: 'se quita', text: null });
        seen.set(id, null);
      }
    }
  });
  const final = tr.at(-1)?.lines || {};
  const order = Object.keys(final);
  const live = order.map((id) => ({ id, steps: hist.get(id) }));
  const gone = [...hist].filter(([id]) => !(id in final)).map(([id, steps]) => ({ id, steps }));
  return [...live, ...gone];
}

/** Cuántas sesiones hay y cuántas marcas cambiaron alguna vez. */
export function summary(tr = []) {
  const t = trajectory(tr);
  const moved = t.filter((x) => x.steps.length > 1 || x.steps[0].s > 1);
  return { sessions: tr.length, marks: t.filter((x) => x.id !== THEMES).length, moved: moved.length };
}
