// Quien lee: verso por verso, qué le pide el poema y qué le queda para dar. Módulo puro (sin DOM).
// Cinco rasgos: atención (cuánta queda), memoria (qué hay que recordar), espera (qué falta que llegue), saber (quién sabe más) y si lo que pesa llega.
// La carga de un verso tiene dos caras: cuánto pide ser atendido y cuánto pide que algo siga. Es una estimación: no dice si está bien o mal, señala dónde mirar.
import { $t } from './idioma.js';
import { densidades, repeticiones } from './grafo.js';
import { enRecta } from './escala.js';
import { resumen } from './planos.js';
import { pares, seEsperan } from './efectos.js';

const entre = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Desde cuánto pesa algo (de 0 a 1), cuánta atención hay al empezar y cuánto devuelve un blanco entre estrofas. */
const PESA = 0.7, INICIO = 0.9, BLANCO = 0.2;
/** Cuánto cansa un verso cargado (o repone uno llano), y desde qué diferencia vale la pena avisar. */
const CANSA = 0.3;
export const MARGEN = 0.12;

/** Los hilos que hay que recordar: una palabra o un anticipo que vuelve más adelante. [{ t, a, b, w }], con versos; b: dónde vuelve. */
export function hilos(c) {
  const de = new Map(c.versos.flatMap((f, i) => f.ws.map((w) => [w.id, [i, w.t]]))), out = [], ya = new Set(), pon = (t, a, b) => { const k = `${t.toLowerCase()}/${a}/${b}`; if (b - a > 1 && !ya.has(k)) { ya.add(k); out.push({ t, a, b }); } };
  for (const r of repeticiones(c.versos)) { const vs = [...new Set(r.ws.map((w) => de.get(w)?.[0]))].filter((i) => i != null).sort((x, y) => x - y); for (let j = 1; j < vs.length; j++) pon(r.nombre, vs[j - 1], vs[j]); }
  for (const q of pares(c)) if (['sie', 'fori', 'pre', 'rev'].includes(q.c) && q.llega != null) pon(de.get(q.w)[1], q.a, q.llega);
  return out.sort((x, y) => x.a - y.a || x.b - y.b);
}

/** Cada verso de una zona: { i, atiende, sigue, pide, da, peso, llega, memoria, vuelven, guarda, espera, abren, cierran, siguen, sabe }. Las medidas van de 0 a 1. */
export function lector(c, is = c.versos.map((_, i) => i)) {
  const d = densidades(c), H = hilos(c), E = seEsperan(pares(c)), med = (i, campo) => { const xs = resumen(c.versos[i], c.doc[campo] || {}).map((w) => enRecta(c.doc, campo, w.id)).filter((x) => x != null); return xs.length ? Math.max(...xs) / 10 : null; };
  let da = INICIO; return is.map((i, j) => {
    if (j && c.versos[i].estrofa !== c.versos[i - 1]?.estrofa) da = entre(da + BLANCO, 0.1);
    const marcas = [med(i, 'imp'), med(i, 'oigo')].filter((x) => x != null), peso = marcas.length ? Math.max(...marcas) : null, lleno = entre((d[i].cosas.length - 1) / 5), abiertas = E.filter((q) => q.a <= i && q.b > i);
    const atiende = peso == null ? lleno * 0.8 : 0.5 * lleno + 0.5 * peso, sigue = entre(abiertas.length / 4 + (c.frases?.sigue?.includes(i) ? 0.3 : 0)), pide = entre(0.8 * atiende + 0.3 * sigue);
    const abren = E.filter((q) => q.a === i), cierran = E.filter((q) => q.b === i), siguen = E.filter((q) => q.a < i && q.b > i), vuelven = H.filter((h) => h.b === i), guarda = H.filter((h) => h.a < i && h.b > i), sabe = [...abren, ...siguen, ...cierran].map((q) => q.sabe).find(Boolean) || '';
    const r = { i, atiende, sigue, pide, da, peso, llega: (peso ?? 0) >= PESA ? pide <= da + MARGEN : null, vuelven, guarda, memoria: vuelven.length ? 'pasa' : guarda.length ? 'dura' : '', abren, cierran, siguen, espera: abren.length || cierran.length ? 'pasa' : siguen.length ? 'dura' : '', sabe };
    da = entre(da + CANSA * (0.4 - pide), 0.1); return r;
  });
}

const racha = (xs, ok, n) => { let a = -1, m = null; xs.concat(null).forEach((x, j) => { if (x && ok(x)) { if (a < 0) a = j; } else { if (a >= 0 && j - a >= n && (!m || j - a > m[1] - m[0] + 1)) m = [a, j - 1]; a = -1; } }); return m && [xs[m[0]].i, xs[m[1]].i]; };
/** Lo que conviene mirar, de lo más fuerte a lo menos: [{ k, i, en, t, ks }]. i: a qué verso ir; ks: operaciones para decidir. */
export function mirar(xs) {
  const out = [], pon = (k, i, en, t, ks) => out.push({ k, i, en, t, ks }), v = (i) => i + 1;
  const no = xs.filter((x) => x.llega === false); if (no.length) { const x = no.sort((a, b) => (b.pide - b.da) - (a.pide - a.da))[0]; pon('nollega', x.i, [x.i], $t`El verso ${v(x.i)} tiene algo que pesa, y la atención viene gastada: puede no llegar.`, ['airear', 'aligerar', 'reservar']); }
  const mas = xs.filter((x) => x.llega !== false && x.pide > x.da + MARGEN); if (mas.length) pon('demas', mas[0].i, mas.map((x) => x.i), mas.length === 1 ? $t`El verso ${v(mas[0].i)} pide más de lo que queda para dar.` : $t`Hay ${mas.length} versos que piden más de lo que queda para dar. El primero es el ${v(mas[0].i)}.`, ['airear', 'aligerar', 'omitir']);
  const ab = xs.map((x) => [x, x.abren.length + x.siguen.length]).sort((a, b) => b[1] - a[1])[0]; if (ab?.[1] > 2) pon('muchas', ab[0].i, [ab[0].i], $t`En el verso ${v(ab[0].i)} se esperan ${ab[1]} cosas a la vez. ¿Alguna podría cerrarse antes?`, ['responder', 'solucionar', 'cosechar']);
  if (xs.some((x) => x.espera)) { const q = racha(xs, (x) => !x.espera, 3); if (q) pon('nada', q[0], rango(q), $t`Del verso ${v(q[0])} al ${v(q[1])} no se espera nada. ¿Qué lleva a seguir leyendo?`, ['preguntar', 'preparar', 'insinuar']); }
  const H = xs.flatMap((x) => x.vuelven).sort((a, b) => (b.b - b.a) - (a.b - a.a))[0]; if (H && H.b - H.a >= Math.max(4, xs.length / 2)) pon('lejos', H.b, [H.a, H.b], $t`«${H.t}» vuelve después de ${H.b - H.a} versos. ¿Quedó huella suficiente para reconocerlo?`, ['recordar', 'repetir', 'volver']);
  const q = racha(xs, (x) => x.pide < 0.3 && x.da >= 0.85, 3); if (q) pon('lugar', q[0], rango(q), $t`Del verso ${v(q[0])} al ${v(q[1])} se pide poco y sobra atención: hay lugar para algo fuerte.`, ['intensificar', 'renovar', 'enfocar']);
  return out;
}
const rango = ([a, b]) => Array.from({ length: b - a + 1 }, (_, j) => a + j);

/** De 0 a 1, en palabras: cuánto se pide y cuánta atención queda. */
export const cuantoPide = (x) => (x < 0.3 ? $t('Pide poco') : x < 0.6 ? $t('Pide algo') : $t('Pide mucho')), cuantaQueda = (x) => (x < 0.4 ? $t('queda poca atención') : x < 0.7 ? $t('queda bastante atención') : $t('queda mucha atención'));
