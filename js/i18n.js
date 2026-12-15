// Textos de la interfaz en español y en inglés. La voz es la del mentor:
// clara, sin tecnicismos. Regla de vocabulario: ver docs/DISENO.md.

const STR = {
  es: {
    app: 'Revisar el poema',
    inicio: 'Inicio', losDos: 'Los dos', final: 'Final', versoAVerso: 'Verso a verso',
    marcar: 'Marcar', dibujar: 'Dibujar', concepto: 'Concepto', cuaderno: 'Cuaderno',
    esquema: 'Esquema', registro: 'Registro', lista: 'Lista',
    deshacer: 'Deshacer', rehacer: 'Rehacer', guardar: 'Guardar', restaurar: 'Restaurar',
    enEspera: 'En espera', gestos: 'Gestos',
    guardado: 'Guardado', guardadoN: 'Guardado {n}',
    sinGuardarDurable: 'Este navegador no deja guardar: descargá una copia antes de cerrar.',
    otraPestana: 'Este poema está abierto en otra pestaña. Seguí en una sola para no perder cambios.',
    errorCopia: 'Copiar informe del error',
    poemas: 'Poemas', nuevo: 'Poema nuevo', empezar: 'Empezar a revisar',
    pegaPoema: 'Pegá o escribí el poema', tituloOpc: 'Título (opcional)', autorOpc: 'Autor o autora (opcional)',
    tusPoemas: 'Tus poemas', ningunPoema: 'Todavía no hay poemas guardados en este navegador.',
    descargarCopia: 'Descargar copia de todo', recuperarCopia: 'Recuperar una copia',
    copiaRecuperada: 'Copia recuperada: {n} poemas', copiaMala: 'Ese archivo no es una copia de Revisar el poema.',
    esperaVacia: 'Llevá acá una palabra para sacarla del poema sin perderla.',
    sinCambios: 'Sin cambios', deshecho: 'Deshecho: {x}', rehecho: 'Rehecho: {x}',
    poemaVacio: 'El poema está vacío.', noche: 'Noche', letra: 'Tamaño de letra',
    anterior: 'Verso anterior', siguiente: 'Verso siguiente',
    op_moverPalabra: 'mover palabra', op_espera: 'llevar a espera', op_moverVerso: 'mover verso',
    op_cortar: 'cortar verso', op_unir: 'unir versos', op_versoNuevo: 'verso nuevo', op_editar: 'reescribir palabra',
    op_restaurar: 'restaurar', op_sangria: 'sangría',
    confirmarRestaurar: '¿Volver el poema a como llegó? Las marcas se conservan. Se puede deshacer.',
  },
  en: {
    app: 'Revise the poem',
    inicio: 'Start', losDos: 'Both', final: 'Final', versoAVerso: 'Line by line',
    marcar: 'Mark', dibujar: 'Draw', concepto: 'Concept', cuaderno: 'Notebook',
    esquema: 'Diagram', registro: 'Record', lista: 'List',
    deshacer: 'Undo', rehacer: 'Redo', guardar: 'Save', restaurar: 'Restore',
    enEspera: 'On hold', gestos: 'Gestures',
    guardado: 'Saved', guardadoN: 'Save {n}',
    sinGuardarDurable: 'This browser cannot save: download a copy before closing.',
    otraPestana: 'This poem is open in another tab. Keep to one tab so no changes are lost.',
    errorCopia: 'Copy error report',
    poemas: 'Poems', nuevo: 'New poem', empezar: 'Start reviewing',
    pegaPoema: 'Paste or type the poem', tituloOpc: 'Title (optional)', autorOpc: 'Author (optional)',
    tusPoemas: 'Your poems', ningunPoema: 'No poems saved in this browser yet.',
    descargarCopia: 'Download a copy of everything', recuperarCopia: 'Restore a copy',
    copiaRecuperada: 'Copy restored: {n} poems', copiaMala: 'That file is not a Revise the poem copy.',
    esperaVacia: 'Bring a word here to take it out of the poem without losing it.',
    sinCambios: 'No changes', deshecho: 'Undone: {x}', rehecho: 'Redone: {x}',
    poemaVacio: 'The poem is empty.', noche: 'Night', letra: 'Text size',
    anterior: 'Previous line', siguiente: 'Next line',
    op_moverPalabra: 'move word', op_espera: 'put on hold', op_moverVerso: 'move line',
    op_cortar: 'break line', op_unir: 'join lines', op_versoNuevo: 'new line', op_editar: 'rewrite word',
    op_restaurar: 'restore', op_sangria: 'indent',
    confirmarRestaurar: 'Return the poem to how it arrived? Marks are kept. You can undo this.',
  },
};

let lang = 'es';
export const setLang = (l) => { lang = STR[l] ? l : 'es'; };
export const getLang = () => lang;
export function t(key, vars = {}) {
  const s = STR[lang][key] ?? STR.es[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
export const keys = () => Object.keys(STR.es);
export const missing = () => Object.keys(STR.es).filter((k) => !(k in STR.en));
