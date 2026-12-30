/**
 * Dibuja solo lo que cambió. Cada carril llega escrito como texto: si es igual al de antes y nadie lo tocó, se deja donde
 * está; si no, se hace de nuevo. En un poema largo, marcar una palabra rehace un carril y no los cuarenta y cuatro.
 */

/** Parte lo escrito en renglones de la mesa. Un texto ajeno llega con sus signos escapados, así que no puede abrir uno. */
const PISTA = '<div class="pista ';
export const renglonesDe = (html) => html.split(PISTA).map((s, i) => (i ? PISTA + s : s)).filter(Boolean);

/** Qué se conserva: por cada parte nueva, el lugar de la vieja que dice lo mismo, o -1. Cada vieja sirve una sola vez. */
export function parear(viejas, nuevas) {
  const donde = new Map(); viejas.forEach((s, i) => { if (s == null) return; if (!donde.has(s)) donde.set(s, []); donde.get(s).push(i); });
  return nuevas.map((s) => donde.get(s)?.shift() ?? -1);
}

export function crearRemiendo(el) {
  let partes = []; const tocadas = new Set();
  const raiz = (n) => { while (n && n.parentNode !== el) n = n.parentNode; return n; }, anotar = (ms) => { for (const m of ms) { const n = raiz(m.target); if (n) tocadas.add(n); } };
  // lo que un gesto cambia a mano (una clase, un trazo, un menú elegido) no está en el texto: esa parte se vuelve a hacer
  const mira = new MutationObserver(anotar); mira.observe(el, { subtree: true, childList: true, attributes: true, characterData: true });
  for (const t of ['input', 'change']) el.addEventListener(t, (e) => { const n = raiz(e.target); if (n) tocadas.add(n); }, true);
  return (nuevas) => {
    anotar(mira.takeRecords()); const sirve = (p) => p.nodos.length && p.nodos.every((n) => n.parentNode === el && !tocadas.has(n));
    const de = parear(partes.map((p) => (sirve(p) ? p.src : null)), nuevas), van = nuevas.map((src, i) => (de[i] < 0 ? { src, nodos: null } : partes[de[i]])), queda = new Set(van.flatMap((p) => p.nodos || []));
    for (const n of [...el.childNodes]) if (!queda.has(n)) n.remove();
    let r = el.firstChild;
    for (const p of van) {
      if (p.nodos) { for (const n of p.nodos) if (n === r) r = r.nextSibling; else el.insertBefore(n, r); continue; }
      const t = document.createElement('template'); t.innerHTML = p.src; p.nodos = [...t.content.childNodes]; el.insertBefore(t.content, r);
    }
    partes = van; tocadas.clear(); mira.takeRecords();
  };
}
