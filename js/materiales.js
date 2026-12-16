// Materiales de la clase: lo que el alumno deja junto con el poema (docs/CAMPUS.md).
//   - la nota de intención, en dos partes: el poema (qué quiso hacer, qué efecto
//     busca, dónde duda) y la sesión (qué ayuda pide, qué espera);
//   - el micro ensayo;
//   - la entrada del diario de la semana.
// Llegan del campus con el poema y viajan en el documento (`doc.materiales`).
// Módulo puro.

export const MAX = 20000;

/** La nota de intención: campos cortos, en el orden en que se leen. */
export const INTENCION = {
  poema: ['quiso', 'efecto', 'dudas'],
  sesion: ['ayuda', 'espera'],
};
export const AYUDAS = ['creativa', 'editorial', 'ambas'];

/** Nombres fijos de los campos en la dirección (contrato con el campus). */
export const PARAMETROS = {
  quiso: 'intencion_quiso', efecto: 'intencion_efecto', dudas: 'intencion_dudas',
  ayuda: 'sesion_ayuda', espera: 'sesion_espera',
  ensayo: 'ensayo', ensayoTitulo: 'ensayo_titulo', diario: 'diario', diarioFecha: 'diario_fecha', clase: 'clase',
};

const txt = (x, n = MAX) => String(x ?? '').replace(/\r\n?/g, '\n').trim().slice(0, n);
const fecha = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(String(x || '')) ? String(x) : '');

/**
 * Deja solo lo que vale y descarta lo vacío. Devuelve null si no hay nada:
 * un poema sin materiales no lleva la clave.
 */
export function limpiar(m) {
  if (!m || typeof m !== 'object') return null;
  const i = m.intencion || {};
  const intencion = {};
  for (const k of INTENCION.poema) if (txt(i[k], 2000)) intencion[k] = txt(i[k], 2000);
  if (AYUDAS.includes(i.ayuda)) intencion.ayuda = i.ayuda;
  if (txt(i.espera, 2000)) intencion.espera = txt(i.espera, 2000);
  const out = {};
  if (Object.keys(intencion).length) out.intencion = intencion;
  if (txt(m.ensayo?.texto)) out.ensayo = { titulo: txt(m.ensayo.titulo, 200), texto: txt(m.ensayo.texto) };
  if (txt(m.diario?.texto)) out.diario = { fecha: fecha(m.diario.fecha), texto: txt(m.diario.texto) };
  if (fecha(m.clase)) out.clase = fecha(m.clase);
  return out.intencion || out.ensayo || out.diario ? out : null;
}

/** Los materiales que vienen en los parámetros de la dirección (`q`: nombre → valor ya decodificado). */
export function desdeParametros(q = {}) {
  const P = PARAMETROS;
  return limpiar({
    intencion: { quiso: q[P.quiso], efecto: q[P.efecto], dudas: q[P.dudas], ayuda: q[P.ayuda], espera: q[P.espera] },
    ensayo: { titulo: q[P.ensayoTitulo], texto: q[P.ensayo] },
    diario: { fecha: q[P.diarioFecha], texto: q[P.diario] },
    clase: q[P.clase],
  });
}

/** Los parámetros de la dirección para unos materiales (los usa `enlace`, y el campus). */
export function aParametros(m) {
  const l = limpiar(m);
  if (!l) return '';
  const P = PARAMETROS, c = encodeURIComponent, out = [];
  const put = (k, v) => { if (v) out.push(`${P[k]}=${c(v)}`); };
  for (const k of [...INTENCION.poema, ...INTENCION.sesion]) put(k, l.intencion?.[k]);
  put('ensayoTitulo', l.ensayo?.titulo); put('ensayo', l.ensayo?.texto);
  put('diarioFecha', l.diario?.fecha); put('diario', l.diario?.texto);
  put('clase', l.clase);
  return out.length ? '&' + out.join('&') : '';
}

export const tiene = (m) => !!(m && (m.intencion || m.ensayo || m.diario));

/** Fecha de la clase: la que manda el campus, o el día en que llegó el poema. */
export const fechaClase = (doc) => doc.materiales?.clase || String(doc.created || '').slice(0, 10);

/** Carpeta de la clase en Drive: «2026-12-16 · Semilla» (la fecha primero, así se ordenan solas). */
export const carpetaClase = (doc) => `${fechaClase(doc)} · ${String(doc.title || 'Sin título').replace(/[\\/]/g, '-').trim()}`;

const ROTULOS = {
  quiso: 'Qué quise hacer con el poema',
  efecto: 'Qué efecto busco en el lector',
  dudas: 'Dónde tengo dudas',
  ayuda: 'Qué ayuda pido',
  espera: 'Qué espero de la sesión',
};
const AYUDA_TEXTO = { creativa: 'revisión creativa', editorial: 'revisión editorial', ambas: 'creativa y editorial' };

/** La nota de intención como texto, en dos partes. */
export function notaTexto(m) {
  const i = m?.intencion;
  if (!i) return '';
  const parte = (titulo, ks) => {
    const xs = ks.filter((k) => i[k]).map((k) => `${ROTULOS[k]}\n${k === 'ayuda' ? AYUDA_TEXTO[i[k]] : i[k]}`);
    return xs.length ? `${titulo}\n\n${xs.join('\n\n')}` : '';
  };
  return [parte('EL POEMA', INTENCION.poema), parte('LA SESIÓN', INTENCION.sesion)].filter(Boolean).join('\n\n\n');
}

/**
 * Los archivos de la clase para Drive: la nota de intención, el micro ensayo y el diario
 * (el poema va aparte, con sus avances). Nombres fijos, como las carpetas.
 */
export function archivosClase(doc) {
  const m = doc.materiales;
  const autor = doc.author ? `${doc.author}\n` : '';
  const out = [];
  if (m?.intencion) out.push({ clave: 'intencion', nombre: 'Nota de intención.txt', contenido: `Nota de intención · «${doc.title || 'Sin título'}»\n${autor}\n${notaTexto(m)}\n` });
  if (m?.ensayo) out.push({ clave: 'ensayo', nombre: 'Micro ensayo.txt', contenido: `${m.ensayo.titulo || 'Micro ensayo'}\n${autor}\n${m.ensayo.texto}\n` });
  if (m?.diario) out.push({ clave: 'diario', nombre: 'Diario.txt', contenido: `Diario${m.diario.fecha ? ' · ' + m.diario.fecha : ''}\n${autor}\n${m.diario.texto}\n` });
  return out;
}

/** La firma de los materiales, para no volver a subirlos si no cambiaron. */
export const firma = (m) => JSON.stringify(limpiar(m) || {});
