// Lo que busco y lo que oigo. Módulo puro (sin DOM).
// En algunas capas, lo que se quiso hacer y lo que el texto hace pueden no coincidir. Cada una guarda dos lecturas: la que está en el
// poema es siempre lo que se oye; la otra espera en d.bus. Para marcar lo que se busca, las dos cambian de lugar (girar) y todo el resto
// de la aplicación trabaja igual, sin saber cuál está mirando. d.cara dice qué capa está girada; al guardar, ninguna.

/** Las capas con dos lecturas, y dónde vive cada una. La intensidad ya tenía dos curvas propias: no gira. */
export const DOBLES = { valencia: 'val', relevancia: 'imp', subtexto: 'sub', tension: 'ten', estructura: 'fun', energia: '' };
export const busDe = (d) => { const b = (d.bus ||= {}); for (const k of ['val', 'imp', 'sub', 'gra', 'ten', 'fun', 'ok']) b[k] ||= {}; for (const k of ['funs', 'laz']) b[k] ||= []; return b; };
const partes = (d) => [...d.lineas.filter((l) => !l.corte), ...(d.planos || [])];
/** Cambia de lugar la cualidad k de un verso o de una parte, con su grado. */
function trocar(o, k, caja) {
  const v = o[k] ?? null, g = o.gra?.[k] ?? null, x = caja[o.id];
  if (x?.v != null) o[k] = x.v; else delete o[k];
  if (x?.g != null) (o.gra ||= {})[k] = x.g; else if (o.gra) delete o.gra[k];
  if (v != null || g != null) caja[o.id] = { ...(v != null ? { v } : {}), ...(g != null ? { g } : {}) }; else delete caja[o.id];
}
/** Las dos lecturas de una capa cambian de lugar. Dos veces seguidas la deja como estaba. */
export function girar(d, p, mirar) { // mirar: solo para leer, sin mover las flechas
  const b = busDe(d), c = DOBLES[p]; if (!c) return;
  if (c === 'ten') for (const o of partes(d)) trocar(o, 'ten', b.ten);
  else if (c === 'fun') {
    for (const l of d.lineas) if (!l.corte) trocar(l, 'fun', b.fun);
    [d.funs, b.funs] = [b.funs, d.funs || []]; if (mirar) return; const suyos = (d.lazos || []).filter((q) => q.c === 'fun'); d.lazos = [...(d.lazos || []).filter((q) => q.c !== 'fun'), ...b.laz]; b.laz = suyos;
  } else { [d[c], b[c]] = [b[c], d[c] || {}]; if (c !== 'imp') { d.gra ||= {}; const g = d.gra[c]; if (b.gra[c]) d.gra[c] = b.gra[c]; else delete d.gra[c]; if (g) b.gra[c] = g; else delete b.gra[c]; } }
}
/** Pone a la vista lo que se busca en una capa, o lo que se oye en todas (null). */
export function mostrar(d, p) { const q = DOBLES[p] ? p : null, era = d.cara || null; if (era === q) return; if (era) { girar(d, era); delete d.cara; } if (q) { girar(d, q); d.cara = q; } }
/** Hace algo con el poema como se guarda, sin nada girado, y lo deja como estaba. */
export function derecho(d, fn) { const p = d.cara; if (!p) return fn(d); mostrar(d, null); try { return fn(d); } finally { mostrar(d, p); } }

const claveU = (u) => (u.v?.length === 1 ? u.v[0] : JSON.stringify(u));
function leer(d, p) { // lo que está a la vista: clave → { v: cualidad, g: grado }
  const m = new Map(), c = DOBLES[p], pon = (k, v, g) => m.set(k, { v: v ?? null, g: g ?? null });
  if (c === 'ten') { for (const o of partes(d)) if (o.ten != null) pon(o.id, o.ten, o.gra?.ten); }
  else if (c === 'fun') {
    const de = new Map(), suma = (k, f) => de.set(k, [...(de.get(k) || []), f]);
    for (const l of d.lineas) if (!l.corte && l.fun) suma(l.id, l.fun); for (const q of d.funs || []) suma(claveU(q.u), q.f);
    for (const [k, fs] of de) pon(k, [...new Set(fs)].sort().join(), null);
  } else for (const [k, v] of Object.entries(d[c] || {})) if (v != null) c === 'imp' ? pon(k, null, v) : pon(k, v, d.gra?.[c]?.[k]);
  return m;
}
/** Las dos lecturas de una capa: { busco, oigo }, cada una con sus marcas por clave. */
export function lecturas(d, p) {
  if (p === 'energia') { const m = (o) => new Map(Object.entries(o || {}).filter(([, v]) => v != null).map(([k, v]) => [k, { v: null, g: v / 10 }])); return { busco: m(d.busco), oigo: m(d.oigo) }; }
  const una = leer(d, p); girar(d, p, true); const otra = leer(d, p); girar(d, p, true);
  return d.cara === p ? { busco: una, oigo: otra } : { busco: otra, oigo: una };
}
export const hayBusca = (d, p) => p in DOBLES && lecturas(d, p).busco.size > 0;
const seña = (x) => `${x.v ?? ''}/${x.g == null ? '' : Math.round(x.g)}`;
/** ¿Dicen lo mismo? Cuenta la cualidad y, si las dos tienen grado, cuánto se separan: un punto de diez no es distancia; dos, sí. */
const iguales = (a, b) => a.v === b.v && (a.g == null || b.g == null || Math.abs(a.g - b.g) < 1.5);
/** Dónde no coinciden: [{ k, busco, oigo, dejada }]. dejada: se decidió conservar las dos, y ninguna cambió desde entonces. */
export function distancias(d, p) {
  const { busco, oigo } = lecturas(d, p), ok = busDe(d).ok[p] || {};
  return [...busco].filter(([k, x]) => oigo.has(k) && !iguales(x, oigo.get(k))).map(([k, x]) => ({ k, busco: x, oigo: oigo.get(k), dejada: ok[k] === `${seña(x)}|${seña(oigo.get(k))}` }));
}
/** Conserva las dos lecturas en ese lugar, o vuelve a contarlo. */
export function dejar(d, p, k) { const q = distancias(d, p).find((x) => x.k === k), ok = (busDe(d).ok[p] ||= {}); if (!q) return; if (q.dejada) delete ok[k]; else ok[k] = `${seña(q.busco)}|${seña(q.oigo)}`; }
/** Lo que se oye pasa a ser lo que se busca. */
export function adoptar(d, p, k) {
  const b = busDe(d), c = DOBLES[p], copia = (x) => JSON.parse(JSON.stringify(x));
  if (p === 'energia') { d.busco[k] = d.oigo[k]; return; }
  if (d.cara) return derecho(d, () => adoptar(d, p, k));
  if (c === 'ten') { const o = partes(d).find((x) => x.id === k); b.ten[k] = { v: o.ten, ...(o.gra?.ten != null ? { g: o.gra.ten } : {}) }; return; }
  if (c === 'fun') {
    const l = d.lineas.find((x) => x.id === k); if (l) { if (l.fun) b.fun[k] = { v: l.fun, ...(l.gra?.fun != null ? { g: l.gra.fun } : {}) }; else delete b.fun[k]; }
    b.funs = [...b.funs.filter((q) => claveU(q.u) !== k), ...(d.funs || []).filter((q) => claveU(q.u) === k).map((q) => ({ ...copia(q), id: `${q.id}b` }))]; return;
  }
  b[c][k] = d[c][k]; if (c !== 'imp') { const g = d.gra?.[c]?.[k]; b.gra[c] ||= {}; if (g == null) delete b.gra[c][k]; else b.gra[c][k] = g; }
}
/** Una parte sin marca a la vista puede tener una de las que esperan. */
export const espera = (d, i) => { const b = d.bus; return !!b && (['val', 'imp', 'sub', 'ten'].some((k) => b[k]?.[i] != null)); };
/** Una palabra que recibe otro nombre lleva también lo que se buscaba en ella. */
export function heredar(d, de, a) { const b = busDe(d); for (const o of [b.val, b.imp, b.sub, b.gra.val, b.gra.sub]) if (o?.[de] != null) o[a] = o[de]; }
