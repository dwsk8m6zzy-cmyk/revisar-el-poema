/*
 * Revisar el poema · pieza para el campus del Laboratorio del Poeta.
 *
 * Un solo archivo, sin dependencias, para incluir tal cual en el campus:
 *   <script src="https://dwsk8m6zzy-cmyk.github.io/revisar-el-poema/campus/revisar-el-poema.js"></script>
 *
 * Da dos cosas (instrucciones completas en campus/PARA-GROK.md):
 *   1. <nota-de-intencion>: el formulario de la nota de intención del alumno, en dos
 *      partes (el poema y la sesión). Se lee con `.value` y se valida con `.validar()`.
 *   2. RevisarElPoema.abrir(datos): abre la herramienta con el poema, la nota de
 *      intención, el micro ensayo y el diario, todo junto. Es lo que hace el botón
 *      «Revisar» del mentor.
 *
 * El contrato (nombres de los parámetros) es el de docs/CAMPUS.md; una prueba
 * (tests/unit/campus.test.mjs) comprueba que este archivo y la herramienta coinciden.
 */
(function (g) {
  'use strict';

  var APP = 'https://dwsk8m6zzy-cmyk.github.io/revisar-el-poema/';
  var AYUDAS = ['creativa', 'editorial', 'ambas'];

  /** Las preguntas de la nota de intención, en el orden en que se muestran. */
  var NOTA = [
    { parte: 'El poema', campos: [
      { clave: 'quiso', pregunta: '¿Qué quisiste hacer con el poema?', ayuda: 'Qué querés decir, qué buscabas.', obligatorio: true },
      { clave: 'efecto', pregunta: '¿Qué efecto buscás en el lector?', ayuda: 'Qué te gustaría que sienta o piense al leerlo.' },
      { clave: 'dudas', pregunta: '¿Dónde tenés dudas?', ayuda: 'Un verso o un pasaje que te preocupa.' },
    ] },
    { parte: 'La sesión', campos: [
      { clave: 'ayuda', pregunta: '¿Qué ayuda pedís?', opciones: [['creativa', 'Creativa', 'abrir posibilidades, explorar'], ['editorial', 'Editorial', 'pulir lo que ya está'], ['ambas', 'Ambas', '']] },
      { clave: 'espera', pregunta: '¿Qué esperás de la sesión?', ayuda: 'En qué querés que nos enfoquemos.' },
    ] },
  ];

  /** Nombres de los parámetros en la dirección: no cambiarlos (contrato con la herramienta). */
  var P = {
    quiso: 'intencion_quiso', efecto: 'intencion_efecto', dudas: 'intencion_dudas',
    ayuda: 'sesion_ayuda', espera: 'sesion_espera',
    ensayoTitulo: 'ensayo_titulo', ensayo: 'ensayo', ensayoUrl: 'ensayo_url',
    diarioFecha: 'diario_fecha', diario: 'diario', diarioUrl: 'diario_url', clase: 'clase',
  };

  var txt = function (x) { return String(x == null ? '' : x).trim(); };
  var fecha = function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(txt(x)) ? txt(x) : ''; };
  var web = function (x) { try { var u = new URL(txt(x)); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch (e) { return ''; } };

  /**
   * La dirección que abre la herramienta con todo lo de la clase.
   * datos = {
   *   poema, titulo, autor, tipo ('alumno' por defecto),
   *   intencion: { quiso, efecto, dudas, ayuda ('creativa' | 'editorial' | 'ambas'), espera },
   *   ensayo: { url, titulo, texto },   // el enlace al documento, el texto, o los dos
   *   diario: { url, fecha, texto },    // fecha AAAA-MM-DD
   *   clase                             // AAAA-MM-DD, el día de la clase
   * }
   */
  function enlace(datos) {
    var d = datos || {}, c = encodeURIComponent, out = [];
    var put = function (k, v) { if (v) out.push(P[k] + '=' + c(v)); };
    var i = d.intencion || {}, e = d.ensayo || {}, r = d.diario || {};
    var base = (g.RevisarElPoema && g.RevisarElPoema.APP) || APP;
    var url = base + '#nuevo=' + c(String(d.poema || '')) + '&tipo=' + c(d.tipo || 'alumno') +
      (txt(d.autor) ? '&autor=' + c(txt(d.autor)) : '') + (txt(d.titulo) ? '&titulo=' + c(txt(d.titulo)) : '');
    ['quiso', 'efecto', 'dudas'].forEach(function (k) { put(k, txt(i[k])); });
    put('ayuda', AYUDAS.indexOf(i.ayuda) >= 0 ? i.ayuda : '');
    put('espera', txt(i.espera));
    put('ensayoTitulo', txt(e.titulo)); put('ensayo', txt(e.texto)); put('ensayoUrl', web(e.url));
    put('diarioFecha', fecha(r.fecha)); put('diario', txt(r.texto)); put('diarioUrl', web(r.url));
    put('clase', fecha(d.clase));
    return url + (out.length ? '&' + out.join('&') : '');
  }

  /** Abre la herramienta en otra pestaña con todo lo de la clase. */
  function abrir(datos) {
    var w = g.open(enlace(datos), 'revisar-el-poema');
    if (w) w.focus();
    return w;
  }

  /** Para una página que inserta la herramienta en un marco: el mismo contenido, por mensaje. */
  function mensaje(datos) {
    var d = datos || {};
    return {
      tipo: 'revisar-el-poema:nuevo', texto: String(d.poema || ''), participante: d.tipo || 'alumno',
      autor: txt(d.autor), titulo: txt(d.titulo),
      materiales: { intencion: d.intencion || {}, ensayo: d.ensayo || {}, diario: d.diario || {}, clase: d.clase || '' },
    };
  }

  // ---------- <nota-de-intencion> ----------
  var CSS = [
    ':host{display:block;font:inherit;color:inherit}',
    'fieldset{border:0;margin:0 0 18px;padding:0}',
    'legend{font-size:.75em;letter-spacing:.12em;text-transform:uppercase;opacity:.65;margin-bottom:10px;padding:0}',
    'label{display:block;margin:0 0 14px}',
    '.q{display:block;font-weight:500;margin-bottom:2px}',
    '.a{display:block;font-size:.85em;opacity:.65;margin-bottom:6px}',
    'textarea{display:block;width:100%;box-sizing:border-box;min-height:4.2em;font:inherit;font-size:16px;line-height:1.4;padding:8px 10px;border:1px solid #d6d1c7;border-radius:8px;background:#fff;color:inherit;resize:vertical}',
    'textarea:focus{outline:2px solid #f6da4a;outline-offset:1px}',
    '.ops{display:flex;flex-wrap:wrap;gap:8px}',
    '.ops button{font:inherit;font-size:15px;padding:7px 14px;border:1px solid #d6d1c7;border-radius:8px;background:#fff;color:inherit;cursor:pointer;touch-action:manipulation}',
    '.ops button[aria-pressed=true]{background:#1d1d1f;color:#fff;border-color:#1d1d1f}',
    '.ops small{display:block;font-size:.75em;opacity:.7}',
    '.falta{color:#b3261e;font-size:.85em;margin:4px 0 0}',
  ].join('');

  function definirElemento() {
    if (!g.customElements || g.customElements.get('nota-de-intencion')) return;
    var Base = g.HTMLElement;
    function NotaDeIntencion() { return Reflect.construct(Base, [], NotaDeIntencion); }
    NotaDeIntencion.prototype = Object.create(Base.prototype);
    NotaDeIntencion.prototype.constructor = NotaDeIntencion;
    Object.setPrototypeOf(NotaDeIntencion, Base);

    NotaDeIntencion.prototype.connectedCallback = function () {
      if (this.shadowRoot) return;
      var self = this, doc = g.document, raiz = this.attachShadow({ mode: 'open' });
      var st = doc.createElement('style'); st.textContent = CSS; raiz.appendChild(st);
      this._campos = {}; this._ayuda = '';
      NOTA.forEach(function (parte) {
        var fs = doc.createElement('fieldset');
        var lg = doc.createElement('legend'); lg.textContent = parte.parte; fs.appendChild(lg);
        parte.campos.forEach(function (c) {
          var lb = doc.createElement('label');
          var q = doc.createElement('span'); q.className = 'q'; q.textContent = c.pregunta + (c.obligatorio ? '' : ' (optativo)'); lb.appendChild(q);
          if (c.ayuda) { var a = doc.createElement('span'); a.className = 'a'; a.textContent = c.ayuda; lb.appendChild(a); }
          if (c.opciones) {
            var ops = doc.createElement('div'); ops.className = 'ops'; ops.setAttribute('role', 'group');
            c.opciones.forEach(function (o) {
              var b = doc.createElement('button'); b.type = 'button'; b.dataset.v = o[0]; b.setAttribute('aria-pressed', 'false');
              b.textContent = o[1];
              if (o[2]) { var s = doc.createElement('small'); s.textContent = o[2]; b.appendChild(s); }
              b.addEventListener('click', function () { self._ayuda = self._ayuda === o[0] ? '' : o[0]; pintar(); self._cambio(); });
              ops.appendChild(b);
            });
            var pintar = function () { Array.prototype.forEach.call(ops.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === self._ayuda)); }); };
            self._pintarAyuda = pintar;
            lb.appendChild(ops);
          } else {
            var ta = doc.createElement('textarea'); ta.name = c.clave; ta.rows = 3; ta.maxLength = 2000;
            if (c.obligatorio) ta.required = true;
            ta.addEventListener('input', function () { self._cambio(); });
            lb.appendChild(ta); self._campos[c.clave] = ta;
          }
          fs.appendChild(lb);
        });
        raiz.appendChild(fs);
      });
      this._falta = doc.createElement('p'); this._falta.className = 'falta'; this._falta.hidden = true;
      this._falta.textContent = 'Contá en una o dos oraciones qué quisiste hacer con el poema.';
      raiz.appendChild(this._falta);
      if (this._pendiente) { this.value = this._pendiente; this._pendiente = null; }
    };

    NotaDeIntencion.prototype._cambio = function () {
      if (this._falta && txt(this._campos.quiso.value)) this._falta.hidden = true;
      this.dispatchEvent(new g.CustomEvent('change', { detail: this.value, bubbles: true }));
    };

    /** { quiso, efecto, dudas, ayuda, espera }: lo que hay que guardar con el poema. */
    Object.defineProperty(NotaDeIntencion.prototype, 'value', {
      get: function () {
        if (!this._campos) return this._pendiente || {};
        var v = {}, cs = this._campos;
        ['quiso', 'efecto', 'dudas', 'espera'].forEach(function (k) { if (txt(cs[k].value)) v[k] = txt(cs[k].value); });
        if (this._ayuda) v.ayuda = this._ayuda;
        return v;
      },
      set: function (v) {
        v = v || {};
        if (!this._campos) { this._pendiente = v; return; }
        var cs = this._campos;
        ['quiso', 'efecto', 'dudas', 'espera'].forEach(function (k) { cs[k].value = v[k] || ''; });
        this._ayuda = AYUDAS.indexOf(v.ayuda) >= 0 ? v.ayuda : '';
        if (this._pintarAyuda) this._pintarAyuda();
      },
    });

    /** true si se puede enviar; si falta el campo obligatorio, lo señala y lo enfoca. */
    NotaDeIntencion.prototype.validar = function () {
      var ok = !!txt(this.value.quiso);
      if (this._falta) this._falta.hidden = ok;
      if (!ok && this._campos) this._campos.quiso.focus();
      return ok;
    };

    g.customElements.define('nota-de-intencion', NotaDeIntencion);
  }

  definirElemento();
  g.RevisarElPoema = { APP: APP, NOTA: NOTA, PARAMETROS: P, enlace: enlace, abrir: abrir, mensaje: mensaje };
})(typeof window !== 'undefined' ? window : globalThis);
