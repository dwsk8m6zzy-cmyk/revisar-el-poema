import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { Store, memoryBackend, localBackend } from '../../js/store.js';

test('guardar, listar, guardados numerados', async () => {
  const s = new Store(memoryBackend());
  const d = M.createDoc('a b');
  await s.put(d);
  assert.equal((await s.list())[0].id, d.id);
  assert.equal(await s.save(d, 'primera'), 1);
  M.toTray(d, d.cur[0].ws[0]);
  assert.equal(await s.save(d), 2);
  const v1 = await s.openSave(d.id, 1);
  assert.equal(M.plain(v1), 'a b');
  assert.equal(M.plain(await s.load(d.id)), 'b');
});

test('copia de seguridad y recuperación sin pérdidas', async () => {
  const a = new Store(memoryBackend());
  const d = M.createDoc('uno');
  await a.save(d);
  const file = JSON.parse(JSON.stringify(await a.backup()));
  const b = new Store(memoryBackend());
  const otro = M.createDoc('dos');
  await b.put(otro);
  assert.equal(await b.restoreBackup(file), 1);
  assert.equal((await b.list()).length, 2);
  assert.equal((await b.saves(d.id)).length, 1);
  await assert.rejects(b.restoreBackup({ app: 'otra' }));
});

test('backend localStorage', async () => {
  const m = new Map();
  const ls = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } };
  const s = new Store(localBackend(ls));
  const d = M.createDoc('a');
  await s.put(d);
  assert.equal(M.plain(await s.load(d.id)), 'a');
  assert.deepEqual((await localBackend(ls).keys()).sort(), ['doc:' + d.id, 'index'].sort());
});
