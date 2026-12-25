// Datos públicos de la conexión con Google. No son secretos: Google los pensó para ir dentro de
// la página. El identificador de cliente solo sirve desde la dirección autorizada; la clave del
// selector está restringida a https://dwsk8m6zzy-cmyk.github.io/* y https://laboratoriodelpoeta.com/* (desde el 25-12-2026), y solo al selector de Drive
// (Google Picker API). Lo secreto (el «secreto del cliente») nunca va acá ni en ningún archivo.

/** Clave de API del selector de Google (empieza con AIza). Vacía: se pide en la Biblioteca. */
export const PICKER_KEY = 'AIzaSyCNd2Vo1supj_fHsHzgqhByPB6hULNvFxc';
