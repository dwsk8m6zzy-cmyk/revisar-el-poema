// Lo que aparece: lee las marcas juntas y devuelve pocas observaciones, cada una con su lugar en el poema y una pregunta.
// Nunca dice si algo está bien o mal: señala dónde mirar. Módulo puro (sin DOM).
import { $t } from './idioma.js';
import { densidades, estados, repeticiones } from './grafo.js';
import { enRecta } from './escala.js';
import { curvaTension, final } from './forma.js';
import { resumen } from './planos.js';
import { FAM_OPE, OPERACION } from './operaciones.js';
import { cadenas, decirCorte, preguntaCorte } from './cadena.js';

const v = (i) => $t`verso ${i + 1}`;
const varios = (is) => (is.length === 1 ? $t`el verso ${is[0] + 1}` : $t`los versos ${is.slice(0, -1).map((i) => i + 1).join(', ')} y ${is.at(-1) + 1}`);
const lista = (xs) => (xs.length < 2 ? xs.join('') : $t`${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);
/** Los lugares del máximo; null si todos son iguales o hay menos de dos datos. */
const cima = (xs) => { const con = xs.flatMap((x, i) => (x == null ? [] : [[x, i]])); if (con.length < 2) return null; const M = Math.max(...con.map((q) => q[0])), m = Math.min(...con.map((q) => q[0])); return M === m ? null : con.filter((q) => q[0] === M).map((q) => q[1]); };
const media = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

/** Lo que valen las marcas de cada verso, en números. */
export function medidas(c) {
  const d = c.doc, est = estados(c, ['relieve', 'valencia', 'densidad', 'tension', 'estructura', 'relevancia', 'necesidad', 'isos', 'metrica', 'rima', 'fases', 'energia']), n = c.versos.length, por = (fn) => c.versos.map(fn);
  const hay = est.tension?.some((x) => x != null), gr = por((f) => f.gten ?? null);
  return {
    n, est, tension: hay ? curvaTension(est.tension, gr) : Array(n).fill(null), dir: est.tension || Array(n).fill(null),
    figuras: por((f) => { const xs = resumen(f, d.pla).map((w) => d.pla[w.id]).filter((x) => x != null); return { p: xs.filter((x) => x === 'p').length, f: xs.filter((x) => x === 'f').length, n: xs.length }; }),
    animo: por((f) => media(resumen(f, d.val).map((w) => enRecta(d, 'val', w.id)).filter((x) => x != null))), peso: est.relevancia || Array(n).fill(null), densidad: est.densidad || Array(n).fill(null), funcion: por((f) => f.funs || (f.fun ? [f.fun] : [])), fases: est.fases || Array(n).fill(null), energia: est.energia || Array(n).fill(null),
  };
}

/**
 * → [{ id, carriles, vs: versos, ws: palabras (si no son versos enteros), t: lo que aparece, q: la pregunta, peso }], de más a menos.
 * Con carriles, solo lo que se apoya en alguno de ellos.
 */
export function notar(c, { leyendo = false, funcion = (k) => k, carriles = null } = {}) {
  const d = c.doc, m = medidas(c), n = m.n, out = [], pon = (id, carriles, peso, vs, t, q, ws) => out.push({ id, carriles, peso, vs, t, q: leyendo ? q[1] : q[0], ...(ws ? { ws } : {}) }), todas = c.versos.flatMap((f, i) => f.ws.map((w) => ({ ...w, i }))), texto = (w) => $t`«${w.t}»`;
  if (!n) return [];
  // ---- el centro: ¿lo que se destaca, lo que tensa y lo que importa caen en el mismo lugar?
  const T = cima(m.tension), R = cima(m.peso), F = cima(m.figuras.map((x) => (x.n ? x.p - x.f : null))), altos = [['relieve', $t('la figura'), F], ['tension', $t('la tensión'), T], ['relevancia', $t('lo que más importa'), R]].filter((q) => q[2] && q[2].length <= Math.max(1, Math.ceil(n / 4)));
  if (altos.length > 1) {
    const junto = m.tension.map((_, i) => altos.filter((q) => q[2].includes(i))), M = Math.max(...junto.map((q) => q.length)), i = junto.findIndex((q) => q.length === M);
    if (M > 1) pon('centro', junto[i].map((q) => q[0]), 90 + M, [i], $t`En el ${v(i)} se juntan ${lista(junto[i].map((q) => q[1]))}: es el centro que dibujan las marcas.`, [$t('¿Es ahí donde querés que la lectura se detenga?'), $t('¿Qué hace el autor para que la lectura se detenga ahí?')]);
    else pon('sincentro', altos.map((q) => q[0]), 88, [...new Set(altos.map((q) => q[2][0]))].sort((a, b) => a - b), $t`Hay más de un centro: ${lista(altos.map((q) => $t`${q[1]} está en el ${v(q[2][0])}`))}.`, [$t('¿Compiten, o cada uno prepara al otro?'), $t('¿Compiten, o cada uno prepara al otro?')]);
  }
  // ---- figura y fondo
  const llenos = m.figuras.flatMap((x, i) => (x.p >= 3 && !x.f ? [i] : [])); if (llenos.length) pon('todofigura', ['relieve'], 80, llenos, $t`En ${varios(llenos)} todo se destaca y nada queda de fondo.`, [$t('¿Qué podría retroceder para que lo demás se vea?'), $t('¿Qué efecto produce que nada retroceda?')]);
  const conPla = m.figuras.filter((x) => x.n).length, sinF = conPla >= 3 && m.figuras.every((x) => !x.p); if (sinF) pon('sinfigura', ['relieve'], 78, m.figuras.flatMap((x, i) => (x.n ? [i] : [])), $t('Hay fondo marcado, pero ninguna figura.'), [$t('¿Qué debería verse primero?'), $t('¿Dónde termina apoyándose la mirada?')]);
  const nido = todas.filter((w) => d.pla[w.id] === 'p' && (c.en?.get(w.id) || []).some((q) => d.pla[q.id] === 'f')); if (nido.length) pon('nido', ['relieve'], 72, [...new Set(nido.map((w) => w.i))], $t`${lista(nido.slice(0, 3).map(texto))}: figura dentro de una parte que está de fondo.`, [$t('¿Querés que ese detalle se descubra recién al volver a leer?'), $t('¿Ese detalle se ve la primera vez, o recién al volver?')], nido.map((w) => w.id));
  // ---- tensión
  const dir = m.dir.flatMap((x, i) => (x == null ? [] : [i])), ult = dir.at(-1);
  if (dir.length >= 3) {
    const baja = dir.filter((i) => m.dir[i] === 'baja'), sube = dir.filter((i) => m.dir[i] === 'sube');
    if (!sube.length && !baja.length) pon('llano', ['tension'], 70, dir, $t('La tensión se sostiene de principio a fin: no sube ni baja.'), [$t('¿Buscás esa quietud, o falta un punto donde algo cambie?'), $t('¿De dónde sale entonces el movimiento?')]);
    else if (ult === n - 1 && T?.includes(ult)) pon('abierto', ['tension'], 84, [ult], $t('El poema termina en su punto más tenso: no se relaja.'), [$t('¿Querés dejarlo abierto, o el final quedó sin preparar?'), $t('¿Qué queda pendiente cuando el poema termina?')]);
    else if (baja.length && n - 1 - baja.at(-1) >= 2 && !sube.some((i) => i > baja.at(-1))) pon('cola', ['tension'], 82, Array.from({ length: n - 1 - baja.at(-1) }, (_, k) => baja.at(-1) + 1 + k), $t`La tensión se relaja en el ${v(baja.at(-1))} y todavía quedan ${n - 1 - baja.at(-1)} versos.`, [$t('¿Qué agregan los últimos? Probá leer el poema sin ellos.'), $t('¿Qué agregan los últimos versos?')]);
    // tensión y ánimo
    const cruza = dir.filter((i) => i && m.dir[i] === 'sube' && m.animo[i] != null && m.animo[i] < 0), alivia = dir.filter((i) => m.dir[i] === 'baja' && m.animo[i] != null && m.animo[i] > 0);
    if (cruza.length) pon('pesa', ['tension', 'valencia'], 76, cruza, $t`En ${varios(cruza)} la tensión sube y el ánimo pesa a la vez.`, [$t('¿Buscabas que coincidan?'), $t('¿Qué gana el poema con que coincidan?')]);
    if (alivia.length) pon('alivia', ['tension', 'valencia'], 68, alivia, $t`En ${varios(alivia)} la tensión afloja y el ánimo se aclara.`, [$t('¿El alivio llega preparado, o de golpe?'), $t('¿Cómo se preparó ese alivio?')]);
  }
  // ---- ánimo
  const an = m.animo.flatMap((x, i) => (x == null ? [] : [i]));
  if (an.length >= 3) {
    const s = (i) => Math.sign(m.animo[i]), a = an[0], z = an.at(-1);
    if (an.every((i) => s(i) === s(a)) && s(a)) pon('unanimo', ['valencia'], 74, an, s(a) > 0 ? $t('Todo el ánimo marcado es positivo.') : $t('Todo el ánimo marcado es negativo.'), [$t('¿Hay algún lugar donde la luz cambie? El contraste haría más fuerte lo que ya está.'), $t('¿Dónde está entonces el contraste?')]);
    else if (s(a) && s(z) && s(a) !== s(z)) pon('cambio', ['valencia'], 66, [a, z], s(z) > 0 ? $t`El ánimo empieza pesando (${v(a)}) y termina en claro (${v(z)}).` : $t`El ánimo empieza en claro (${v(a)}) y termina pesando (${v(z)}).`, [$t('¿Se ve en qué momento cambia?'), $t('¿En qué momento cambia?')]);
  }
  // ---- función
  const fun = m.funcion.flatMap((x, i) => (x.length ? [i] : [])), cierran = new Set(['cierra', 'completa', 'responde', 'cumple', 'revela', 'resume', 'vuelve', 'apaga', 'estabiliza', 'prolonga', 'desvia']);
  if (fun.length >= 3 && fun.at(-1) === n - 1 && !m.funcion[n - 1].some((k) => cierran.has(k))) pon('sincierre', ['estructura'], 79, [n - 1], $t`El último verso no cierra: ${m.funcion[n - 1].map(funcion).join(', ')}.`, [$t('¿Es un final abierto a propósito?'), $t('¿Qué hace el final en lugar de cerrar?')]);
  for (let i = 0; i < n; i++) { let j = i, k = null; for (const x of m.funcion[i]) { let z = i; while (m.funcion[z + 1]?.includes(x)) z++; if (z > j) { j = z; k = x; } } if (j - i >= 2) { const vs = Array.from({ length: j - i + 1 }, (_, k) => i + k); pon('mismafuncion', ['estructura'], 64, vs, $t`${vs.length} versos seguidos hacen lo mismo: ${funcion(k)}.`, [$t('¿Cada uno suma algo, o alcanza con menos?'), $t('¿Qué suma cada uno?')]); } i = j; }
  const esperan = (c.laz || []).filter((q) => q.c === 'fori' && q.esp === 'd'); if (esperan.length) { const ws = esperan.flatMap((q) => q.Bs || [q.b]); pon('desvio', ['foricidad'], 60, [...new Set(todas.filter((w) => ws.includes(w.id)).map((w) => w.i))], $t('Algo que el poema anuncia llega de otra manera.'), [$t('¿El desvío se siente como hallazgo?'), $t('¿Qué produce ese desvío?')], ws); }
  // ---- lo que sobra
  const pres = todas.filter((w) => d.nec[w.id] === 'p'), enteras = new Map(); for (const w of todas) for (const q of c.en?.get(w.id) || []) if (d.nec[q.id] === 'p') { if (!enteras.has(q.id)) enteras.set(q.id, []); enteras.get(q.id).push(w); }
  const versosP = [...enteras.values()].map((ws) => [...new Set(ws.map((w) => w.i))]), dichas = [...pres.slice(0, 5).map(texto), ...versosP.map(varios)];
  if (dichas.length) pon('sobra', ['necesidad'], 83, [...new Set([...pres.map((w) => w.i), ...versosP.flat()])].sort((x, y) => x - y), $t`Marcaste como prescindible: ${lista(dichas)}.`, [$t('¿Qué se pierde si lo leés sin eso?'), $t('¿Qué perdería el poema sin eso?')], [...pres, ...[...enteras.values()].flat()].map((w) => w.id));
  const choca = pres.filter((w) => d.imp[w.id] >= 7); if (choca.length) pon('choca', ['necesidad', 'relevancia'], 86, [...new Set(choca.map((w) => w.i))], $t`${lista(choca.map(texto))}: importa mucho y a la vez se puede sacar.`, [$t('¿Importa la palabra, o lo que ocurre a su lado?'), $t('¿Importa la palabra, o lo que ocurre a su lado?')], choca.map((w) => w.id));
  // ---- cuánto hay a la vez
  const cs = densidades(c).map((q) => q.cosas.length), cae = cs.map((x, i) => (i && x && x <= 2 ? cs[i - 1] - x : 0)), baja1 = cae.indexOf(Math.max(...cae));
  if (cae[baja1] >= 3) pon('sola', ['cuanto'], 61, [baja1], cs[baja1] === 1 ? $t`El verso ${baja1 + 1} deja sola una cosa, después de uno que nombra ${cs[baja1 - 1]}.` : $t`El verso ${baja1 + 1} nombra ${cs[baja1]} cosas, después de uno que nombra ${cs[baja1 - 1]}.`, [$t('¿Es lo que querés que quede sonando?'), $t('¿Por qué eso, y no otra cosa?')]);
  for (let i = 0; i < n; i++) { let j = i; while (cs[j + 1] > cs[j]) j++; if (j - i >= 2) pon('suma', ['cuanto'], 59, Array.from({ length: j - i + 1 }, (_, k) => i + k), $t`Del verso ${i + 1} al ${j + 1}, cada uno nombra más cosas que el anterior.`, [$t('¿Crece también la fuerza, o solo la cantidad?'), $t('¿Crece también la fuerza, o solo la cantidad?')]); i = j; }
  const E = cima(m.energia), poco = Math.min(...cs), mucho = Math.max(...cs);
  if (E?.length === 1 && mucho - poco >= 2) { const i = E[0]; if (cs[i] === poco) pon('fuerzapoca', ['energia', 'cuanto'], 69, [i], $t`El verso más intenso, el ${i + 1}, es de los que menos cosas nombran.`, [$t('¿La fuerza viene de haber sacado lo demás?'), $t('¿La fuerza viene de haber sacado lo demás?')]); else if (cs[i] === mucho) pon('fuerzamucha', ['energia', 'cuanto'], 60, [i], $t`El verso más intenso, el ${i + 1}, es también de los que más cosas nombran.`, [$t('Probá sacar una: ¿pierde fuerza, o la gana?'), $t('¿La fuerza viene de la cantidad, o de una sola de esas cosas?')]); }
  // ---- inicio, medio y final
  const tramo = (k) => m.fases.flatMap((x, i) => (x === k ? [i] : [])), ini = tramo('ini'), med = tramo('med'), fin = tramo('fin');
  if (ini.length && fin.length) {
    if (!med.length) pon('sinmedio', ['fases'], 66, [ini.at(-1), fin[0]].sort((a, b) => a - b), $t('Pasa del inicio al final sin un medio.'), [$t('¿Qué podría pasar entre uno y otro? ¿O el salto es el poema?'), $t('¿Qué tiene que imaginar quien lee para unirlos?')]);
    if (n >= 5 && ini.length > n / 2) pon('entrada', ['fases'], 71, ini, $t`El inicio ocupa ${ini.length} de ${n} versos.`, [$t('¿Qué pasa si empezás más adelante?'), $t('¿Qué gana el texto con una entrada tan larga?')]);
    if (n >= 6 && fin.length === 1) pon('finalbreve', ['fases'], 57, fin, $t('El final ocupa un solo verso.'), [$t('¿Llega preparado, o se corta de golpe?'), $t('¿Llega preparado, o se corta de golpe?')]);
    if (T?.length && ini.length > 1 && T.every((i) => m.fases[i] === 'ini')) pon('altoini', ['fases', 'tension'], 65, T, $t`Lo más tenso está en el inicio, en el ${v(T[0])}.`, [$t('¿Qué sostiene a lo que viene después?'), $t('¿Qué sostiene a lo que viene después?')]);
  }
  // ---- núcleo y adjuntos
  const papeles = [...todas.map((w) => ({ k: w.id, ws: [w] })), ...(c.abiertos || []).map(({ p, ws }) => ({ k: p.id, ws: todas.filter((w) => ws.includes(w.id)) }))].filter((q) => d.nuc[q.k] && q.ws.length), con = (k) => papeles.filter((q) => k.includes(d.nuc[q.k])), en = (qs) => [...new Set(qs.flatMap((q) => q.ws.map((w) => w.i)))].sort((a, b) => a - b), dichos = (qs) => lista(qs.slice(0, 3).map((q) => `«${q.ws.map((w) => w.t).join(' ')}»`));
  if (con('ad').length >= 2 && !con('n').length) pon('sinnucleo', ['nucleo'], 70, en(con('ad')), $t('Hay adjuntos marcados y ningún núcleo.'), [$t('¿A qué acompañan?'), $t('¿A qué acompañan?')], con('ad').flatMap((q) => q.ws.map((w) => w.id)));
  const suelto = con('n').filter((q) => d.nec[q.k] === 'p'); if (suelto.length) pon('nucleosuelto', ['nucleo', 'necesidad'], 85, en(suelto), $t`${dichos(suelto)}: lo marcaste como núcleo y también como prescindible.`, [$t('¿Sostiene algo, o solo parecía?'), $t('¿Sostiene algo, o solo parecía?')], suelto.flatMap((q) => q.ws.map((w) => w.id)));
  // ---- lo que se lee solo
  for (const r of repeticiones(c.versos).filter((r) => r.clase !== 'anáfora').sort((a, b) => b.ws.length - a.ws.length).slice(0, 1)) { const is = [...new Set(todas.filter((w) => r.ws.includes(w.id)).map((w) => w.i))]; pon('vuelve', ['repeticion'], 50 + Math.min(12, r.ws.length * 2), is, $t`«${r.nombre}» aparece ${r.ws.length} veces.`, [$t('¿Cada vez dice algo distinto?'), $t('¿Cambia de sentido al volver?')], r.ws); }
  if (n >= 4) {
    const ms = c.versos.map((f) => f.v.medida), cuenta = new Map(); for (const x of ms) cuenta.set(x, (cuenta.get(x) || 0) + 1); const [k, q] = [...cuenta].sort((a, b) => b[1] - a[1])[0], aparte = ms.flatMap((x, i) => (x !== k ? [i] : []));
    if (aparte.length && q >= n - 2 && q >= 3) pon('medida', ['metrica'], 62, aparte, $t`Casi todos los versos miden ${k} sílabas; ${varios(aparte)} ${aparte.length > 1 ? $t('se apartan') : $t('se aparta')}.`, [$t('¿Ese cambio de paso subraya algo?'), $t('¿Qué subraya ese cambio de paso?')]);
    const fs = c.versos.map((f) => final(f.v)), z = fs.at(-1); if (z && fs.slice(0, -1).every((x) => x && x !== z)) pon('ultimosuena', ['metrica', 'rima', 'cadencia'], 63, [n - 1], z === 'agudo' ? $t('El último verso es el único que termina en golpe.') : $t('El último verso termina con otra caída que los demás.'), [$t('¿Ayuda a que se sienta final?'), $t('¿Ayuda a que se sienta final?')]);
  }
  for (const s of d.isos) {
    const is = c.versos.flatMap((f, i) => (f.ws.some((w) => d.iso[w.id]?.includes(s.id)) ? [i] : [])); if (is.length < 2) continue;
    if (is[0] === 0 && is.at(-1) === n - 1 && is.length < n - 1) pon(`circulo${s.id}`, ['isos'], 58, [0, n - 1], $t`«${s.nombre}» está en el primer verso y en el último: el poema vuelve a su comienzo.`, [$t('¿Vuelve igual, o vuelve cambiado?'), $t('¿Vuelve igual, o vuelve cambiado?')]);
    else if (n >= 5 && n - 1 - is.at(-1) >= Math.ceil(n / 3)) pon(`calla${s.id}`, ['isos'], 56, is, $t`«${s.nombre}» deja de aparecer después del ${v(is.at(-1))}.`, [$t('¿Ya cumplió su parte, o queda suelto?'), $t('¿Qué ocupa su lugar?')]);
  }
  // ---- las operaciones: si casi todas son de la misma familia
  const ops = c.versos.flatMap((f, i) => (f.opes || []).map((k) => ({ i, f: OPERACION[k].fam }))), masF = FAM_OPE.map((f) => ({ f, is: ops.filter((q) => q.f === f.k).map((q) => q.i) })).sort((a, b) => b.is.length - a.is.length)[0];
  if (ops.length >= 4 && masF.is.length / ops.length >= 0.75) pon('unafamilia', ['operaciones'], 63, [...new Set(masF.is)], $t`Casi todas las operaciones son de una familia: ${masF.f.n.toLowerCase()}.`, [$t('¿Qué pasaría con una sola de otra familia?'), $t('¿Qué logra el poema con esa insistencia?')]);
  const cortes = cadenas(c).filter((q) => q.corte && !q.dejada), uno = cortes[0]; // lo que se hizo y lo que pasó no van para el mismo lado
  if (uno) pon('cadena', [uno.corte.fun ? 'estructura' : 'operaciones', 'tension'], 86, cortes.map((q) => q.i), cortes.length > 1 ? $t`En el ${v(uno.i)}: ${decirCorte(uno)} Pasa también en ${varios(cortes.slice(1).map((q) => q.i))}.` : $t`En el ${v(uno.i)}: ${decirCorte(uno)}`, [preguntaCorte(false), preguntaCorte(true)]);
  // ---- el relato: quién sostiene la acción, y qué funciones se juntan en uno
  const partes = new Map([...todas.map((w) => [w.id, [w]]), ...(c.abiertos || []).map(({ p, ws }) => [p.id, todas.filter((w) => ws.includes(w.id))])]), dicen = (ws) => `«${ws.map((w) => w.t).join(' ')}»`, donde = (ws) => [...new Set(ws.map((w) => w.i))];
  const JUNTAS = [['destinatario', $t('sujeto y destinatario: actúa para sí'), [$t('¿Lo sabe, o cree que actúa para otro?'), $t('¿Lo sabe, o cree que actúa para otro?')]], ['oponente', $t('sujeto y oponente: se opone a sí mismo'), [$t('¿Qué parte de sí quiere que gane?'), $t('¿Qué parte de sí termina ganando?')]], ['destinador', $t('sujeto y destinador: se mueve por impulso propio'), [$t('¿Lo mueve un deseo o un deber?'), $t('¿Lo mueve un deseo o un deber?')]]];
  for (const r of d.micro) {
    const con = Object.entries(r.roles).map(([k, rs]) => ({ ws: partes.get(k) || [], rs })).filter((q) => q.ws.length), de = (k) => con.filter((q) => q.rs.includes(k));
    for (const { ws, rs } of de('sujeto').slice(0, 1)) { const J = JUNTAS.find((q) => rs.includes(q[0])); if (J) pon(`doble${r.id}`, ['actantes'], 68, donde(ws), $t`En «${r.nombre}», ${dicen(ws)} es ${J[1]}.`, J[2], ws.map((w) => w.id)); }
    if (de('sujeto').length && de('objeto').length && !de('oponente').length) { const ws = [...de('sujeto')[0].ws, ...de('objeto')[0].ws]; pon(`libre${r.id}`, ['actantes'], 64, donde(ws).sort((a, b) => a - b), $t`En «${r.nombre}» hay sujeto y objeto, y nada se opone.`, [$t('¿Qué podría oponerse? ¿O conviene que todo fluya?'), $t('¿Qué gana el relato sin oponente?')], ws.map((w) => w.id)); }
  }
  for (const s of d.pers) {
    const ws = Object.entries(d.per).flatMap(([k, a]) => (a.includes(s.id) ? partes.get(k) || [] : [])), is = donde(ws).sort((a, b) => a - b);
    if (is.length && n >= 5 && n - 1 - is.at(-1) >= Math.ceil(n / 3)) pon(`seva${s.id}`, ['personajes'], 57 + Math.min(4, is.length), is, $t`«${s.nombre}» no vuelve a aparecer después del ${v(is.at(-1))}.`, [$t('¿Sigue ahí, sobreentendido, o dejó su lugar a otro?'), $t('¿Sigue ahí, sobreentendido, o dejó su lugar a otro?')], ws.map((w) => w.id));
  }
  const abs = m.densidad.flatMap((x, i) => (x > 0 ? [i] : [])), conc = m.densidad.filter((x) => x < 0).length; if (abs.length >= 2 && abs.length > conc) pon('idea', ['densidad'], 65, abs, $t`En ${varios(abs)} pesan más las ideas que las cosas.`, [$t('¿Qué se podría ver o tocar ahí?'), $t('¿Qué sostiene esas ideas?')]);
  const quiere = carriles && new Set(carriles); return out.filter((o) => o.vs.length && (!quiere || o.carriles.some((p) => quiere.has(p)))).sort((a, b) => b.peso - a.peso);
}

// ---------- recorridos: una pregunta abre solo los carriles que ayudan a responderla ----------

/** [clave, pregunta al revisar, pregunta al leer, pasos: [carril, medida, consigna]] */
export const RECORRIDOS = [
  ['centro', $t('¿Dónde está el centro del poema?'), $t('¿Dónde está el centro del poema?'), [
    ['relieve', 'palabra', $t('Marcá dos o tres palabras que se destacan (figura) y algunas que las sostienen desde atrás (fondo).')],
    ['tension', 'verso', $t('Verso por verso: ¿algo queda pendiente, se sostiene o se afloja?')],
    ['relevancia', 'palabra', $t('¿Qué palabras no se pueden cambiar? Subilas.')]]],
  ['sobra', $t('¿Qué sobra?'), $t('¿Qué es imprescindible?'), [
    ['necesidad', 'palabra', $t('Tapá cada palabra con el dedo: si no se pierde nada, marcala como prescindible.')],
    ['repeticion', null, $t('Esto se lee solo: lo que vuelve. Mirá si cada regreso agrega algo.')],
    ['estructura', 'verso', $t('¿Qué hace cada verso? Si dos hacen lo mismo, quizás alcance con uno.')]]],
  ['final', $t('¿Por qué no cierra el final?'), $t('¿Cómo cierra el poema?'), [
    ['tension', 'verso', $t('Marcá dónde tensa y dónde afloja, sobre todo en los últimos versos.')],
    ['estructura', 'verso', $t('¿Qué hace el último verso: cierra, gira, prolonga? ¿Y qué verso lo prepara?')],
    ['metrica', null, $t('Esto se lee solo: cuánto mide y dónde acentúa. Compará el último verso con los anteriores.')]]],
  ['cambia', $t('¿Qué cambia entre el principio y el final?'), $t('¿Qué cambia entre el principio y el final?'), [
    ['valencia', 'verso', $t('¿Cada verso aclara o pesa? Dejá en neutro lo que no hace ninguna de las dos cosas.')],
    ['isos', 'palabra', $t('Reuní las palabras que son de una misma familia y mirá cuál se va y cuál llega.')],
    ['tension', 'verso', $t('¿Dónde tensa y dónde afloja?')]]],
  ['imagen', $t('¿Se ve lo que digo?'), $t('¿Cómo hace para que se vea?'), [
    ['densidad', 'palabra', $t('Marcá lo que se puede tocar (concreta) y lo que solo se piensa (abstracta).')],
    ['sentidos', 'palabra', $t('¿Por dónde entra cada cosa: vista, oído, tacto?')],
    ['relieve', 'palabra', $t('De todo eso, ¿qué se ve primero?')]]],
  ['quien', $t('¿Quién sostiene la acción?'), $t('¿Quién sostiene la acción?'), [
    ['personajes', 'palabra', $t('Marcá quién o qué aparece, también cuando cambia de nombre o queda sobreentendido en un verbo.')],
    ['actantes', 'palabra', $t('En una historia mínima: ¿quién transforma algo, qué está en juego, quién ayuda y quién se opone? Uno solo puede cumplir varias funciones.')],
    ['enunciacion', 'verso', $t('¿Quién habla en cada verso? Mirá si coincide con quien actúa.')]]],
  ['hecho', $t('¿Cómo lo estoy haciendo?'), $t('¿Cómo está hecho?'), [
    ['operaciones', 'verso', $t('En cada verso: ¿qué se le hizo a lo que ya había? Elegí primero la familia y después la operación.')],
    ['estructura', 'verso', $t('Y eso, ¿para qué sirve en el poema? Una misma operación puede abrir, preparar o cerrar.')],
    ['tension', 'verso', $t('¿Y qué produjo? Marcá si la tensión sube, se sostiene o baja. En Explorar, «Qué produce» une las tres cosas.')]]],
  ['crece', $t('¿Por dónde crece?'), $t('¿Por dónde crece?'), [
    ['cuanto', null, $t('Esto se lee solo: cuántas cosas nombra cada verso. ¿Va sumando, o se va quedando con menos?')],
    ['energia', 'palabra', $t('Marcá la palabra más intensa de cada verso. ¿Coincide con donde hay más cosas?')],
    ['tension', 'verso', $t('¿Dónde tensa y dónde afloja? Un texto puede crecer sacando.')]]],
  ['sostiene', $t('¿Qué verso sostiene a los demás?'), $t('¿Qué verso sostiene a los demás?'), [
    ['fases', 'verso', $t('Marcá dónde termina el inicio y dónde empieza el final.')],
    ['nucleo', 'verso', $t('Si quedara un solo verso, ¿cuál sería? Ese es el núcleo. ¿Los demás lo completan, lo preparan o lo siguen?')],
    ['necesidad', 'verso', $t('Leé el poema salteando cada verso. ¿Cuál se puede sacar sin que se caiga nada?')]]],
  ['suena', $t('¿Cómo suena?'), $t('¿Cómo suena?'), [
    ['metrica', null, $t('Esto se lee solo: las barras altas son los acentos. Leelo en voz alta y mirá si coincide.')],
    ['sonido', null, $t('Esto se lee solo: los sonidos que vuelven. ¿Se juntan donde el sentido lo pide?')],
    ['tension', 'verso', $t('¿Dónde se apura el aire y dónde descansa?')]]],
].map(([k, p, pl, pasos]) => ({ k, p, pl, pasos: pasos.map(([p, m, t]) => ({ p, m, t })), carriles: [...new Set(pasos.map((q) => q[0]))] }));

/** Cuánto hay marcado en un carril: { n, de } en versos con alguna marca; de los que se leen solos, null. */
export function avanceDe(c, p) {
  if (['metrica', 'sonido', 'repeticion', 'rima', 'cadencia', 'sintaxis', 'cuanto'].includes(p)) return null;
  const e = estados(c, [p])[p]; return { n: e ? e.filter((x) => x != null && x !== '').length : 0, de: c.versos.length };
}
