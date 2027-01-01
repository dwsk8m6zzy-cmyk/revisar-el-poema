// Qué se hizo, para qué y qué produjo: una cadena por verso, de Operaciones a Función y de ahí a la tensión. Módulo puro (sin DOM).
// Nunca dice que algo está mal: donde lo que se hizo y lo que pasó no van para el mismo lado, pregunta.
import { $t } from './idioma.js';
import { DE_FUNCION, OPERACION } from './operaciones.js';
import { FUNCION } from './funciones.js';

/** Lo que una operación suele hacer con la tensión. Solo las que de verdad suelen: las demás no esperan nada. */
const SUELE = {
  sube: 'intensificar acumular saturar acelerar impulsar desbordar polarizar desestabilizar quebrar irrumpir preguntar preparar sembrar anticipar ocultar impedir umbral interrumpir culminar competir rechazar tensar densificar discrepar plantear anunciar partir plazo exigir',
  deja: 'suspender demorar postergar contener anteponer distanciar dejarabierto insinuar', // no la sueltan: sostenerla o subirla es lo mismo
  quieta: 'aquietar apagar neutralizar aligerar', // la dejan donde está o la bajan
  baja: 'cumplir completar responder descargar atenuar airear disolver cerrar equilibrar solucionar conciliar soltar',
};
const VALE = { sube: ['sube'], deja: ['igual', 'sube'], quieta: ['igual', 'baja'], baja: ['baja'] };
export const ESPERA = Object.fromEntries(Object.entries(SUELE).flatMap(([e, ks]) => ks.split(' ').map((k) => [k, e])));
const DICE = { sube: $t('suele hacer subir la tensión'), deja: $t('suele mantener la tensión'), quieta: $t('suele aquietar la tensión'), baja: $t('suele aflojar la tensión') };
export const PASA = { sube: $t('la tensión sube'), igual: $t('la tensión se sostiene'), baja: $t('la tensión baja') };

/** Para qué suele servir una operación: la función esencial y, si hay una más justa, también esa. */
const PARA = {}; for (const [f, k] of Object.entries(DE_FUNCION)) { const e = FUNCION[f].es, xs = (PARA[k] ||= []); for (const x of [e, f]) if (!xs.includes(x)) xs.push(x); }
export const paraQue = (ks) => [...new Set(ks.flatMap((k) => PARA[k] || []))].slice(0, 4);

/**
 * La cadena de cada verso: { i, l, ops: [{ k, propia }], funs, ten, estado, corte: { k, e, fun } | null, falta, firma, dejada }.
 * Si en Operaciones no hay nada, la función dice también qué se hizo (propia: false). estado: 'vacia', 'falta', 'corte' o 'entera'.
 */
export function cadenas(c) {
  const de = new Map(c.versos.flatMap((f, i) => f.ws.map((w) => [w.id, i]))), ten = c.versos.map((f) => f.ten ?? null), usos = [];
  for (const q of c.usos || []) { const is = [...new Set(q.ws.map((w) => de.get(w)).filter((i) => i != null))].sort((a, b) => a - b); if (OPERACION[q.k] && is.length) usos.push({ k: q.k, is }); }
  const esperan = [...usos, ...c.versos.flatMap((f, i) => (f.funs || []).filter((z) => DE_FUNCION[z]).map((z) => ({ k: DE_FUNCION[z], is: [i], fun: z })))].filter((q) => ESPERA[q.k]);
  const cortes = new Map(); // si abarca varios versos, alcanza con que pase en alguno; si no pasa en ninguno, se pregunta en el último
  for (const q of esperan) { const e = ESPERA[q.k], con = q.is.filter((i) => ten[i]), i = con.at(-1); if (con.length && !con.some((j) => VALE[e].includes(ten[j])) && !cortes.has(i)) cortes.set(i, { k: q.k, e, ...(q.fun ? { fun: q.fun } : {}) }); }
  return c.versos.map((f, i) => {
    const funs = f.funs || [], mias = [...new Set(usos.filter((q) => q.is.includes(i)).map((q) => q.k))], ops = mias.length ? mias.map((k) => ({ k, propia: true })) : [...new Set(funs.map((z) => DE_FUNCION[z]).filter(Boolean))].map((k) => ({ k, propia: false }));
    const corte = esperan.some((q) => q.is.includes(i) && VALE[ESPERA[q.k]].includes(ten[i])) ? null : cortes.get(i) || null; // si otra de ahí va para ese lado, se compensan
    const falta = [!ops.length && 'hace', !funs.length && 'para', !ten[i] && 'pasa'].filter(Boolean), firma = `${ops.map((o) => o.k).sort()}|${[...funs].sort()}|${ten[i] || ''}`, l = f.l ?? null;
    return { i, l, ops, funs, ten: ten[i], corte, falta, firma, dejada: !!corte && c.doc?.cad?.[l] === firma, estado: falta.length === 3 ? 'vacia' : corte ? 'corte' : falta.length ? 'falta' : 'entera' };
  });
}
/** Lo que se ve donde no van para el mismo lado, y la pregunta. */
export const decirCorte = (q) => $t`«${q.corte.fun ? FUNCION[q.corte.fun].n : OPERACION[q.corte.k].n}» ${DICE[q.corte.e]}, y acá ${PASA[q.ten]}.`;
export const preguntaCorte = (leyendo) => (leyendo ? $t('¿Qué gana el poema con eso?') : $t('¿Era lo que buscabas?'));
/** Cuántas hay de cada clase. Las que se dejaron a propósito cuentan como enteras. */
export const cuentaCadenas = (xs) => ({ enteras: xs.filter((q) => q.estado === 'entera' || q.dejada).length, cortes: xs.filter((q) => q.estado === 'corte' && !q.dejada).length, faltan: xs.filter((q) => q.estado === 'falta').length, vacias: xs.filter((q) => q.estado === 'vacia').length });
