// Cita del trabajo según la MLA (9.ª ed.), con la ortotipografía de la RAE: comillas « » para el
// título del poema y la fecha completa a la vista. Módulo puro.
//
//   Pérez, Ana. «Mar de sal». Poema inédito, revisado por Laura Méndez, sesión de mentoría,
//     versión 3, Laboratorio del Poeta, 16 de diciembre de 2026.
//
// Elementos de la MLA, en su orden: autor. «título». contenedor o descripción, otros colaboradores,
// versión, editor (Laboratorio del Poeta), fecha.

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const fechaLarga = (iso) => { const d = new Date(iso); return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };

/**
 * «Apellido, Nombre», como pide la MLA. Si ya viene con coma, se respeta. Con dos palabras se
 * invierte; con más, no se adivina qué es apellido (en español suelen ser dos): queda como está,
 * y se puede escribir «Apellidos, Nombre» para que la cita salga invertida.
 */
export function autorMLA(nombre) {
  const n = String(nombre || '').replace(/\s+/g, ' ').trim();
  if (!n || n.includes(',')) return n;
  const p = n.split(' ');
  return p.length === 2 ? `${p[1]}, ${p[0]}` : n;
}

const DESCRIPCION = {
  alumno: 'sesión de mentoría',
  visitante: 'encuentro',
  mentor: null,
  autor: null,
};

/** Punto final sin duplicar el de una abreviatura o el de los signos de cierre del título. */
const cierre = (s) => (/[.!?…]$/.test(s) ? s : s + '.');

/**
 * @param {object} doc     el poema (title, author, tipo, updated)
 * @param {object} [o]
 * @param {string} [o.mentor]   nombre de quien revisa (ajuste de la Biblioteca)
 * @param {number} [o.version]  número del avance (cada guardado es un avance)
 * @param {string} [o.fecha]    ISO; por defecto, la última modificación
 */
export function citaMLA(doc, { mentor = '', version = 0, fecha } = {}) {
  const autor = autorMLA(doc.author);
  const titulo = String(doc.title || '').trim() || 'Sin título';
  const partes = [];
  if (doc.tipo === 'autor') {
    partes.push(mentor ? `Análisis de ${mentor}` : 'Análisis');
  } else if (doc.tipo === 'mentor') {
    partes.push('Poema inédito');
  } else {
    partes.push('Poema inédito' + (mentor ? `, revisado por ${mentor}` : ''));
    if (DESCRIPCION[doc.tipo]) partes.push(DESCRIPCION[doc.tipo]);
  }
  if (version) partes.push(`avance ${version}`);
  partes.push('Laboratorio del Poeta');
  partes.push(fechaLarga(fecha || doc.updated || new Date().toISOString()));
  // el título va entre comillas; si termina en signo propio, el punto queda dentro y no se repite
  const tit = /[.!?…]$/.test(titulo) ? `«${titulo}»` : `«${titulo}».`;
  return `${autor ? cierre(autor) + ' ' : ''}${tit} ${partes.join(', ')}.`;
}
