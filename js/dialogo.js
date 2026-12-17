// Preguntas dentro de la página, en lugar de confirm() y prompt() del navegador.
// En el iPad, las ventanas del navegador hacen reaparecer la barra de Safari aunque la
// persona la haya ocultado; estas no.
import { t } from './i18n.js';

function abrir(msg, { campo = null, si = t('aceptar') } = {}) {
  return new Promise((res) => {
    const fondo = document.createElement('div');
    fondo.className = 'dlg-fondo';
    const caja = document.createElement('div');
    caja.className = 'dlg';
    caja.setAttribute('role', 'dialog');
    caja.setAttribute('aria-modal', 'true');
    const p = document.createElement('p');
    p.textContent = msg;
    caja.append(p);
    let input = null;
    if (campo) {
      input = document.createElement('input');
      input.className = 'btn';
      input.value = campo.valor || '';
      input.setAttribute('aria-label', msg);
      caja.append(input);
    }
    const fila = document.createElement('div');
    fila.className = 'row';
    const no = document.createElement('button');
    no.className = 'btn'; no.textContent = t('cancelar');
    const ok = document.createElement('button');
    ok.className = 'btn primary'; ok.textContent = si;
    fila.append(no, ok);
    caja.append(fila);
    fondo.append(caja);
    const cerrar = (v) => { fondo.remove(); document.removeEventListener('keydown', tecla, true); res(v); };
    const tecla = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); cerrar(campo ? null : false); }
      else if (e.key === 'Enter') { e.preventDefault(); ok.click(); }
    };
    no.onclick = () => cerrar(campo ? null : false);
    ok.onclick = () => cerrar(campo ? input.value : true);
    fondo.addEventListener('pointerdown', (e) => { if (e.target === fondo) cerrar(campo ? null : false); });
    document.addEventListener('keydown', tecla, true);
    document.body.append(fondo);
    (input || ok).focus();
  });
}

/** Pregunta sí o no. Devuelve true o false. */
export const preguntar = (msg, o) => abrir(msg, o);
/** Pide un texto. Devuelve el texto o null si se cancela. */
export const pedir = (msg, valor = '') => abrir(msg, { campo: { valor } });

/**
 * Elegir una opción de una lista: cada una es un botón. Devuelve su valor o null si se cancela.
 * opciones: [{ valor, texto }]; marcado: el valor que aparece elegido.
 */
export function elegir(msg, opciones, marcado = null) {
  return new Promise((res) => {
    const fondo = document.createElement('div');
    fondo.className = 'dlg-fondo';
    const caja = document.createElement('div');
    caja.className = 'dlg elegir';
    caja.setAttribute('role', 'dialog');
    caja.setAttribute('aria-modal', 'true');
    const p = document.createElement('p');
    p.textContent = msg;
    const lista = document.createElement('div');
    lista.className = 'dlg-opciones';
    const cerrar = (v) => { fondo.remove(); document.removeEventListener('keydown', tecla, true); res(v); };
    const tecla = (e) => { if (e.key === 'Escape') { e.preventDefault(); cerrar(null); } };
    for (const o of opciones) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn' + (o.valor === marcado ? ' on' : '');
      b.textContent = o.texto;
      b.onclick = () => cerrar(o.valor);
      lista.append(b);
    }
    const fila = document.createElement('div');
    fila.className = 'row';
    const no = document.createElement('button');
    no.className = 'btn'; no.textContent = t('cancelar');
    no.onclick = () => cerrar(null);
    fila.append(no);
    caja.append(p, lista, fila);
    fondo.append(caja);
    fondo.addEventListener('pointerdown', (e) => { if (e.target === fondo) cerrar(null); });
    document.addEventListener('keydown', tecla, true);
    document.body.append(fondo);
    (lista.querySelector('.on') || lista.firstChild || no).focus();
  });
}
