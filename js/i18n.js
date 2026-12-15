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
