import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Drive, nombreArchivo, paquete, plan, multipart, CARPETAS, RAIZ } from '../../js/drive.js';
import { Store, memoryBackend } from '../../js/store.js';
import { createDoc } from '../../js/model.js';

test('nombre del archivo: título y autor, sin caracteres problemáticos', () => {
  assert.equal(nombreArchivo({ title: 'La sal / del mar', author: 'Ana' }), 'Ana — La sal del mar.json');
  assert.equal(nombreArchivo({ title: 'Mar', author: 'ana perez' }, { nombre: 'Ana Pérez' }), 'Ana Pérez — Mar.json', 'con el nombre de la lista');
  assert.equal(nombreArchivo({ title: '', author: '' }), 'Sin título.json');
});

test('paquete con el formato de la copia de seguridad', () => {
  const d = createDoc('uno\ndos', { title: 'T' });
  const p = paquete(d, [{ n: 1 }]);
  assert.equal(p.app, 'revisar-el-poema');
  assert.ok(p.data['doc:' + d.id]);
  assert.deepEqual(p.data['saves:' + d.id], [{ n: 1 }]);
});

test('plan: crear, actualizar, mover y renombrar', () => {
  assert.equal(plan(null, { name: 'a', parent: 'X' }).op, 'crear');
  const p = plan({ id: 'f', name: 'a', parent: 'X' }, { name: 'b', parent: 'Y' });
  assert.deepEqual(p, { op: 'actualizar', id: 'f', name: 'b', add: 'Y', remove: 'X' });
  assert.deepEqual(plan({ id: 'f', name: 'a', parent: 'X' }, { name: 'a', parent: 'X' }), { op: 'actualizar', id: 'f', name: null, add: null, remove: null });
});

test('multipart con metadatos y contenido', () => {
  const m = multipart({ name: 'x' }, '{"a":1}', 'B');
  assert.equal(m.type, 'multipart/related; boundary=B');
  assert.match(m.body, /--B\r\n.*\r\n\r\n\{"name":"x"\}/s);
  assert.ok(m.body.endsWith('--B--'));
});

/** Google y Drive de mentira: carpetas y archivos en memoria. */
function falso() {
  const files = new Map();
  let n = 0;
  const calls = [];
  const fetch = async (url, { method, body }) => {
    if (typeof Blob !== 'undefined' && body instanceof Blob) body = await body.text();
    calls.push(method + ' ' + url.replace(/\?.*/, ''));
    const u = new URL(url);
    const ok = (j) => ({ ok: true, status: 200, json: async () => j });
    if (method === 'GET') {
      const qq = u.searchParams.get('q');
      if (!qq) { const f = files.get(u.pathname.split('/').pop()); return f ? ok({ name: f.name }) : { ok: false, status: 404, json: async () => ({}) }; }
      const tag = (qq.match(/key='rep' and value='([^']+)'/) || [])[1];
      if (tag) return ok({ files: [...files.values()].filter((f) => f.rep === tag) });
      const name = qq.match(/name='([^']+)'/)[1];
      const par = (qq.match(/'([^']+)' in parents/) || [])[1];
      return ok({ files: [...files.values()].filter((f) => f.name === name && f.parents[0] === par) });
    }
    if (method === 'POST' && !u.pathname.startsWith('/upload')) {
      const j = JSON.parse(body); const id = 'id' + ++n;
      if (j.shortcutDetails && falso.sinAtajos) return { ok: false, status: 403, json: async () => ({}) };
      files.set(id, { id, name: j.name, parents: j.parents || ['root'], folder: !j.shortcutDetails, rep: j.appProperties?.rep, target: j.shortcutDetails?.targetId });
      return ok({ id });
    }
    if (method === 'PATCH' && !u.pathname.startsWith('/upload')) {
      const f = files.get(u.pathname.split('/').pop());
      f.rep = JSON.parse(body).appProperties?.rep;
      return ok({ id: f.id });
    }
    const meta = JSON.parse(body.split('\r\n\r\n')[1].split('\r\n')[0]);
    const content = body.split('\r\n\r\n')[2].split('\r\n--')[0];
    if (method === 'POST') {
      const id = 'id' + ++n;
      files.set(id, { id, name: meta.name, parents: meta.parents, content });
      return ok({ id });
    }
    const id = u.pathname.split('/').pop();
    const f = files.get(id);
    if (!f) return { ok: false, status: 404, json: async () => ({}) };
    if (meta.name) f.name = meta.name;
    if (u.searchParams.get('addParents')) f.parents = [u.searchParams.get('addParents')];
    f.content = content;
    return ok({ id });
  };
  let pedidos = 0;
  const win = { google: { accounts: { oauth2: {
    initTokenClient: ({ callback }) => ({ requestAccessToken: () => { pedidos++; callback({ access_token: 'tok', expires_in: 3600 }); } }),
    revoke: () => {},
  } } } };
  return { files, calls, fetch, win, pedidos: () => pedidos };
}

const carpetaDe = (F, f) => F.files.get(f.parents[0]).name;

test('Drive: la primera vez crea las carpetas y sube el poema a la de su tipo', async () => {
  const F = falso();
  const store = new Store(memoryBackend());
  const estados = [];
  const drive = new Drive({ store, fetch: F.fetch, win: F.win, onState: (s) => estados.push(s) });
  const d = createDoc('la sal\ndel mar', { title: 'Mar', author: 'Ana', tipo: 'alumno' });
  await store.put(d);
  assert.equal(await drive.conectar(d), 'ok');
  const subidos = [...F.files.values()].filter((f) => !f.folder);
  assert.equal(subidos.length, 1);
  assert.equal(subidos[0].name, 'Ana — Mar.json');
  assert.equal(carpetaDe(F, subidos[0]), CARPETAS.alumno);
  assert.equal(F.files.get(F.files.get(subidos[0].parents[0]).parents[0]).name, RAIZ);
  assert.equal(JSON.parse(subidos[0].content).app, 'revisar-el-poema');
  assert.deepEqual(estados.slice(-2), ['subiendo', 'ok']);
});

test('Drive: sin cambios no vuelve a subir; con cambios actualiza el mismo archivo', async () => {
  const F = falso();
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  const d = createDoc('uno', { title: 'Uno', tipo: 'mentor' });
  await drive.conectar(d);
  const antes = F.calls.length;
  await drive.guardar(d, { toque: true });
  assert.equal(F.calls.length, antes, 'no sube lo mismo dos veces');
  d.updated = new Date(Date.now() + 1000).toISOString();
  await drive.guardar(d, { toque: true });
  assert.equal([...F.files.values()].filter((f) => !f.folder).length, 1, 'un archivo por poema');
  assert.ok(F.calls.at(-1).startsWith('PATCH'));
});

test('Drive: si cambia el tipo, el archivo pasa a la otra carpeta; si cambia el título, se renombra', async () => {
  const F = falso();
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  const d = createDoc('uno', { title: 'Uno', tipo: 'visitante' });
  await drive.conectar(d);
  d.tipo = 'autor'; d.title = 'Otro'; d.updated = new Date(Date.now() + 1000).toISOString();
  await drive.guardar(d, { toque: true });
  const f = [...F.files.values()].find((x) => !x.folder);
  assert.equal(carpetaDe(F, f), CARPETAS.autor);
  assert.equal(f.name, 'Otro.json');
});

test('Drive: sin toque y sin permiso vigente queda pendiente, y se sube con el próximo toque', async () => {
  const F = falso();
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  await drive.setCfg({ on: true });
  const d = createDoc('uno', { title: 'Uno', tipo: 'alumno' });
  await store.put(d);
  assert.equal(await drive.guardar(d), 'pendiente');
  assert.deepEqual((await drive.cfg()).pending, [d.id]);
  assert.equal(await drive.guardar(null, { toque: true }), 'ok');
  assert.deepEqual((await drive.cfg()).pending, []);
  assert.equal([...F.files.values()].filter((f) => !f.folder).length, 1);
});

test('Drive: si borraron el archivo en Drive, lo crea de nuevo', async () => {
  const F = falso();
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  const d = createDoc('uno', { title: 'Uno', tipo: 'alumno' });
  await drive.conectar(d);
  for (const [k, v] of F.files) if (!v.folder) F.files.delete(k);
  d.updated = new Date(Date.now() + 1000).toISOString();
  assert.equal(await drive.guardar(d, { toque: true }), 'ok');
  assert.equal([...F.files.values()].filter((f) => !f.folder).length, 1);
});

test('Drive: desconectar deja de subir', async () => {
  const F = falso();
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  const d = createDoc('uno', { title: 'Uno' });
  await drive.conectar(d);
  await drive.desconectar();
  const antes = F.pedidos();
  assert.equal(await drive.guardar(d, { toque: true }), 'off');
  assert.equal(F.pedidos(), antes, 'sin Drive activo no abre la ventana de Google');
});

test('Drive: encuentra las carpetas aunque las muevan o les cambien el nombre, desde otro dispositivo', async () => {
  const F = falso();
  const d = createDoc('uno', { title: 'Uno', tipo: 'alumno' });
  const a = new Drive({ store: new Store(memoryBackend()), fetch: F.fetch, win: F.win });
  await a.conectar(d);
  const raiz = [...F.files.values()].find((f) => f.rep === 'raiz');
  raiz.name = 'Mis revisiones'; raiz.parents = ['otra'];
  const alumnos = [...F.files.values()].find((f) => f.rep === 'tipo:alumno');
  alumnos.name = 'Alumnado';
  const b = new Drive({ store: new Store(memoryBackend()), fetch: F.fetch, win: F.win }); // otro iPad
  const e = createDoc('dos', { title: 'Dos', tipo: 'alumno' });
  await b.conectar(e);
  assert.equal([...F.files.values()].filter((f) => f.folder).length, 2, 'no crea carpetas nuevas');
  const f = [...F.files.values()].find((x) => x.name === 'Dos.json');
  assert.equal(f.parents[0], alumnos.id);
});

test('Drive: a las carpetas creadas antes de la marca les pone la marca', async () => {
  const F = falso();
  F.files.set('viejo', { id: 'viejo', name: RAIZ, parents: ['root'], folder: true });
  const a = new Drive({ store: new Store(memoryBackend()), fetch: F.fetch, win: F.win });
  await a.conectar(createDoc('uno', { title: 'Uno', tipo: 'mentor' }));
  assert.equal(F.files.get('viejo').rep, 'raiz');
});

import { alumnoDe, lectura, fechaLarga } from '../../js/drive.js';

test('alumnoDe: el elegido, o el que tiene el mismo nombre que el autor (sin tildes ni mayúsculas)', () => {
  const al = [{ id: 'A', nombre: 'Ana Pérez' }, { id: 'B', nombre: 'Beto', activo: false }];
  assert.equal(alumnoDe({ tipo: 'alumno', author: 'ana perez' }, al)?.id, 'A');
  assert.equal(alumnoDe({ tipo: 'alumno', author: 'Beto' }, al), null, 'un alumno archivado no se asigna solo');
  assert.equal(alumnoDe({ tipo: 'alumno', alumno: 'B' }, al)?.id, 'B');
  assert.equal(alumnoDe({ tipo: 'visitante', author: 'Ana Pérez' }, al), null);
});

test('lectura: título, autor, fecha larga, poema numerado e inicio si cambió', () => {
  const d = createDoc('la sal\ndel mar', { title: 'Mar', author: 'Ana' });
  d.updated = '2026-12-16T12:00:00Z';
  const txt = lectura(d);
  assert.match(txt, /^Mar\nAna\nRevisión del 16 de diciembre de 2026/);
  assert.match(txt, /  1  la sal\n  2  del mar/);
  assert.ok(!txt.includes('PRIMER AVANCE'));
  assert.match(lectura(d, { mentor: 'L. G.', version: 2 }), /OBRA CITADA\n\nAna\. «Mar»\. Poema inédito, avance 2, Laboratorio del Poeta, 16 de diciembre de 2026\.\n$/);
  assert.equal(fechaLarga('2026-03-01T12:00:00Z'), '1 de marzo de 2026');
});

test('Drive: poema de un alumno con carpeta: el trabajo en Alumnos › nombre, lo legible en la compartida', async () => {
  const F = falso();
  F.files.set('COMP', { id: 'COMP', name: 'Ana (compartida)', parents: ['root'], folder: true });
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  await drive.setCfg({ alumnos: [{ id: 'COMP', nombre: 'Ana Pérez', activo: true }] });
  const d = createDoc('la sal\ndel mar', { title: 'Mar', author: 'Ana Pérez', tipo: 'alumno' });
  await drive.conectar(d);
  // conectar y «Guardar» guardan el respaldo; al alumno no le llega nada hasta que se entrega
  assert.ok(![...F.files.values()].some((f) => f.name === 'Ana Pérez — Mar.txt'), 'guardar no entrega');
  assert.equal(await drive.guardar(d, { toque: true, entregar: true }), 'entregado');
  const json = [...F.files.values()].find((f) => f.name === 'Ana Pérez — Mar.json');
  const txt = [...F.files.values()].find((f) => f.name === 'Ana Pérez — Mar.txt');
  assert.equal(carpetaDe(F, json), 'Ana Pérez');
  assert.equal(F.files.get(F.files.get(json.parents[0]).parents[0]).name, CARPETAS.alumno);
  // lo que se entrega va a la carpeta de la clase, dentro de la compartida
  const clase = F.files.get(txt.parents[0]);
  assert.match(clase.name, /^\d{4}-\d{2}-\d{2} · Mar$/);
  assert.equal(clase.parents[0], 'COMP');
  assert.match(txt.content, /^Mar\nAna Pérez/);
  // ya no es alumno: lo legible deja de actualizarse, el trabajo sigue en la carpeta privada
  await drive.archivarAlumno('COMP');
  d.updated = new Date(Date.now() + 1000).toISOString();
  d.title = 'Mar nuevo';
  await drive.guardar(d, { toque: true, entregar: true });
  assert.equal(txt.name, 'Ana Pérez — Mar.txt', 'lo compartido no se toca');
  assert.ok([...F.files.values()].some((f) => f.name === 'Ana Pérez — Mar nuevo.json'));
});

test('Drive: la nota de intención, el micro ensayo y el diario van a la carpeta de la clase al guardar', async () => {
  const F = falso();
  F.files.set('COMP', { id: 'COMP', name: 'Ana (compartida)', parents: ['root'], folder: true });
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  await drive.setCfg({ alumnos: [{ id: 'COMP', nombre: 'Ana Pérez', activo: true }] });
  const materiales = { intencion: { quiso: 'Algo que crece', ayuda: 'ambas', espera: 'Ver el final' }, ensayo: { titulo: 'Sobre crecer', texto: 'Ensayo.' }, diario: { fecha: '2026-12-14', texto: 'Hoy.' }, clase: '2026-12-16' };
  const d = createDoc('la sal\ndel mar', { title: 'Mar', author: 'Ana Pérez', tipo: 'alumno', materiales });
  await drive.conectar(d);
  const clase = [...F.files.values()].find((f) => f.name === '2026-12-16 · Mar');
  assert.equal(clase?.parents[0], 'COMP');
  const en = (n) => [...F.files.values()].find((f) => f.name === n && f.parents[0] === clase.id);
  assert.match(en('Nota de intención.txt').content, /EL POEMA\n\nQué quise hacer con el poema\nAlgo que crece[\s\S]*LA SESIÓN[\s\S]*creativa y editorial/);
  assert.match(en('Micro ensayo.txt').content, /^Sobre crecer\n/);
  assert.match(en('Diario.txt').content, /^Diario · 2026-12-14\n/);
  assert.ok(![...F.files.values()].some((f) => f.name === 'Ana Pérez — Mar.txt'), 'guardar no entrega el poema revisado');
  // sin cambios, no se vuelve a subir nada
  const n = F.files.size;
  d.updated = new Date(Date.now() + 1000).toISOString();
  await drive.guardar(d, { toque: true });
  assert.equal(F.files.size, n);
});

test('Drive: el micro ensayo y el diario como enlace: acceso directo al documento, o el enlace en un archivo', async () => {
  for (const sinAtajos of [false, true]) {
    falso.sinAtajos = sinAtajos;
    const F = falso();
    F.files.set('COMP', { id: 'COMP', name: 'Ana (compartida)', parents: ['root'], folder: true });
    const store = new Store(memoryBackend());
    const drive = new Drive({ store, fetch: F.fetch, win: F.win });
    await drive.setCfg({ alumnos: [{ id: 'COMP', nombre: 'Ana Pérez', activo: true }] });
    const materiales = { intencion: { quiso: 'x' }, ensayo: { url: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMn/edit' }, diario: { url: 'https://ejemplo.org/diario' }, clase: '2026-12-16' };
    const d = createDoc('la sal', { title: 'Mar', author: 'Ana Pérez', tipo: 'alumno', materiales });
    await drive.conectar(d);
    const clase = [...F.files.values()].find((f) => f.name === '2026-12-16 · Mar');
    const en = (n) => [...F.files.values()].find((f) => f.name === n && f.parents[0] === clase.id);
    if (!sinAtajos) assert.equal(en('Micro ensayo')?.target, '1AbCdEfGhIjKlMn');
    else assert.match(en('Micro ensayo (enlace).txt').content, /docs\.google\.com\/document\/d\/1AbCdEfGhIjKlMn/);
    assert.match(en('Diario (enlace).txt').content, /https:\/\/ejemplo\.org\/diario/);
  }
  falso.sinAtajos = false;
});

/** Selector de Google de mentira: anota cómo se lo pidió y devuelve lo que se le indique. */
function selector(win, elegir) {
  const pedidos = [];
  class V { constructor() { this.o = {}; } setIncludeFolders() { return this; } setSelectFolderEnabled() { return this; } setMimeTypes() { return this; } setOwnedByMe(x) { this.o.ajenas = !x; return this; } setParent(p) { this.o.padre = p; return this; } }
  class B {
    constructor() { this.p = { vistas: [], funciones: [] }; pedidos.push(this.p); }
    addView(v) { this.p.vistas.push(v.o); return this; }
    enableFeature(f) { this.p.funciones.push(f); return this; }
    setOAuthToken() { return this; } setDeveloperKey() { return this; } setAppId() { return this; } setLocale() { return this; }
    setTitle(t) { this.p.titulo = t; return this; }
    setCallback(cb) { this.cb = cb; return this; }
    build() { return { setVisible: () => this.cb({ action: 'picked', docs: elegir(this.p) }) }; }
  }
  win.google.picker = { DocsView: V, PickerBuilder: B, ViewId: { FOLDERS: 'f' }, Feature: { SUPPORT_DRIVES: 'sd', MULTISELECT_ENABLED: 'multi' }, Action: { PICKED: 'picked', CANCEL: 'cancel' } };
  return pedidos;
}

test('Drive: con la devolución en PDF, se entrega el PDF en la carpeta de la clase (y si falla, el texto)', async () => {
  const F = falso();
  F.files.set('COMP', { id: 'COMP', name: 'Ana (compartida)', parents: ['root'], folder: true });
  const store = new Store(memoryBackend());
  let falla = false;
  const devolucion = async (doc) => { if (falla) throw new Error('sin fuentes'); return { name: `Devolución de «${doc.title}».pdf`, bytes: new TextEncoder().encode('%PDF-1.7 prueba') }; };
  const drive = new Drive({ store, fetch: F.fetch, win: F.win, devolucion });
  await drive.setCfg({ alumnos: [{ id: 'COMP', nombre: 'Ana Pérez', activo: true }] });
  const d = createDoc('la sal\ndel mar', { title: 'Mar', author: 'Ana Pérez', tipo: 'alumno' });
  await drive.conectar(d);
  assert.equal(await drive.guardar(d, { toque: true, entregar: true }), 'entregado');
  const pdf = [...F.files.values()].find((f) => f.name === 'Devolución de «Mar».pdf');
  assert.ok(pdf, 'el PDF está');
  assert.match(pdf.content, /^%PDF/);
  assert.equal(F.files.get(pdf.parents[0]).parents[0], 'COMP');
  assert.ok(![...F.files.values()].some((f) => f.name.endsWith('.txt')), 'con PDF no hace falta el texto');
  // otra entrega actualiza el mismo PDF
  d.updated = new Date(Date.now() + 1000).toISOString();
  await drive.guardar(d, { toque: true, entregar: true });
  assert.equal([...F.files.values()].filter((f) => f.name.endsWith('.pdf')).length, 1);
  // si el PDF no se puede producir, se entrega la versión en texto
  falla = true;
  d.updated = new Date(Date.now() + 2000).toISOString();
  await drive.guardar(d, { toque: true, entregar: true });
  assert.ok([...F.files.values()].some((f) => f.name === 'Ana Pérez — Mar.txt'));
});

test('Drive: el selector de alumnos arranca en la carpeta de Alumnos y suma varios de una vez', async () => {
  const F = falso();
  F.files.set('AL', { id: 'AL', name: 'Alumnos', parents: ['root'], folder: true });
  const store = new Store(memoryBackend());
  const drive = new Drive({ store, fetch: F.fetch, win: F.win });
  let respuesta = [{ id: 'C1', name: 'Ana', parentId: 'AL' }, { id: 'C2', name: 'Bruno', parentId: 'AL' }];
  const pedidos = selector(F.win, () => respuesta);
  // primera vez: sin punto de partida, busca en todo; se marcan varias
  assert.equal((await drive.sumarAlumnos('AIzaX')).length, 2);
  assert.ok(pedidos[0].funciones.includes('multi'));
  assert.ok(!pedidos[0].vistas.some((v) => v.padre));
  assert.deepEqual((await drive.alumnos()).map((a) => a.nombre), ['Ana', 'Bruno']);
  // queda como punto de partida la carpeta que las contiene
  assert.deepEqual(await drive.inicioAlumnos(), { id: 'AL', nombre: 'Alumnos' });
  respuesta = [{ id: 'C3', name: 'Carla', parentId: 'AL' }];
  await drive.sumarAlumnos('AIzaX');
  assert.equal(pedidos[1].vistas[0].padre, 'AL', 'la primera vista arranca en Alumnos');
  // también se puede elegir a mano, una sola carpeta
  respuesta = [{ id: 'OTRA', name: 'Mis alumnos', parentId: 'root' }];
  assert.equal((await drive.elegirInicio('AIzaX')).id, 'OTRA');
  assert.ok(!pedidos[2].funciones.includes('multi'));
  assert.deepEqual(await drive.inicioAlumnos(), { id: 'OTRA', nombre: 'Mis alumnos' });
});

test('Drive: un guardado nuevo rehace el PDF de los avances al salir del poema (no en cada Guardar), junto al respaldo y en el mismo archivo', async () => {
  const F = falso();
  const store = new Store(memoryBackend());
  let hechos = 0;
  const drive = new Drive({ store, fetch: F.fetch, win: F.win, avances: async () => { hechos++; return { name: 'x.pdf', bytes: new Uint8Array([37, 80, 68, 70]) }; } });
  const d = createDoc('uno', { title: 'Uno', author: 'Ana', tipo: 'mentor' });
  await store.put(d);
  await drive.conectar(d);
  assert.equal(hechos, 1, 'al conectar Drive, aun sin ningún «Guardar», va un PDF que se lee en Drive');
  await store.save(d);
  await drive.guardar(d, { toque: true });
  assert.equal(hechos, 1, '«Guardar» no lo arma: congelaría la pantalla');
  await drive.guardar(d, { toque: true, avances: true });
  assert.equal(hechos, 2);
  const pdfs = () => [...F.files.values()].filter((f) => f.name.endsWith('· Avances.pdf'));
  assert.equal(pdfs().length, 1);
  assert.equal(pdfs()[0].name, 'Ana — Uno · Avances.pdf');
  const json = [...F.files.values()].find((f) => f.name.endsWith('.json'));
  assert.equal(pdfs()[0].parents[0], json.parents[0], 'en la misma carpeta privada');
  await drive.guardar(d, { toque: true, avances: true });
  assert.equal(hechos, 2, 'sin guardado nuevo no se rehace');
  await store.save(d);
  await drive.guardar(d, { toque: true, avances: true });
  assert.equal(hechos, 3);
  assert.equal(pdfs().length, 1, 'se actualiza el mismo archivo');
});
