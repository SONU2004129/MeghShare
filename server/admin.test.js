import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import File from './models/File.js';
import { passwordHash } from './utils/password.js';

delete process.env.MONGODB_URI;
delete process.env.BLOB_READ_WRITE_TOKEN;
process.env.NODE_ENV = 'production';
global.__mongooseCache = { conn: {} };
const url = 'https://example.invalid/test.txt';
const erased = [];
class BlobNotFoundError extends Error {}
let blobFailure;
mock.module('@vercel/blob', { namedExports: {
  BlobNotFoundError,
  put: async () => ({ url }),
  del: async target => {
    erased.push(target);
    if (blobFailure) throw blobFailure;
  },
} });
const { default: admin, Access } = await import('./routes/admin.js');
const { Activity } = await import('./utils/removeFile.js');
const { default: uploads } = await import('./routes/uploadRoutes.js');
const { default: files } = await import('./routes/fileRoutes.js');

test('isolated HTTP flows', async t => {
  const password = randomUUID();
  process.env.ADMIN_PASSWORD_HASH = await passwordHash(password);
  const sessions = new Map();
  const records = new Map();
  const events = [];
  let attempts = 0;
  let dbFailure = false;
  const stub = (model, key, fn) => t.mock.method(model, key, fn);
  stub(Access, 'findOneAndUpdate', ({ _id }) => ({ attempts: _id.startsWith('global') ? 1 : ++attempts }));
  stub(Access, 'create', record => sessions.set(record._id, record));
  stub(Access, 'findOne', ({ _id, expires }) => {
    const record = sessions.get(_id);
    return record?.expires > expires.$gt && record;
  });
  stub(Access, 'deleteOne', ({ _id }) => sessions.delete(_id));
  stub(Activity, 'create', async ([event]) => events.push(event));
  stub(File.db, 'transaction', fn => fn({}));
  stub(File, 'findById', id => ({ session: () => records.get(id) }));
  stub(File, 'updateOne', (filter, change) => {
    if (filter.storageURL) return { matchedCount: Number([...records.values()].some(
      f => f.storageURL === filter.storageURL && f._id !== filter._id.$ne)) };
    Object.assign(records.get(filter._id), change.$set);
  });
  stub(File, 'deleteOne', ({ _id }) => {
    if (dbFailure) throw Error();
    records.delete(_id);
  });
  const id = 'a'.repeat(24);
  const other = 'b'.repeat(24);
  stub(File, 'exists', () => false);
  stub(File, 'create', file => {
    const record = { ...file, _id: id };
    records.set(id, record);
    return record;
  });
  stub(File, 'incrementDownload', key => records.get(key));
  const app = express();
  app.use('/admin', admin);
  app.use(uploads, files);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  let cookie = '';
  const call = (path, body, csrf = 'admin') => fetch(base + '/admin/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { cookie, 'X-MeghShare': csrf, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const login = async () => {
    const response = await call('login', { password });
    assert.equal(response.status, 200);
    const header = response.headers.get('set-cookie');
    for (const attr of ['HttpOnly','Secure','SameSite=Strict','Max-Age=3600']) assert.ok(header.includes(attr));
    cookie = header.split(';')[0];
  };
  const remove = async (ids = [id]) => (await (await call('delete', { ids, confirmation: 'DELETE' })).json()).results.map(r => r.outcome);

  await t.test('anonymous, wrong password, session and CSRF', async () => {
    assert.equal((await call('session')).status, 401);
    assert.equal((await call('files')).status, 401);
    assert.equal((await call('delete', { ids: [id] })).status, 401);
    assert.equal((await call('login', { password: 'wrong' })).status, 401);
    await login();
    assert.equal((await call('session')).status, 200);
    assert.equal((await call('delete', { ids: [id] }, '')).status, 403);
    for (const body of [{ ids: [id, other] }, { ids: [{ $ne: null }] }, { ids: [id], url }]) {
      assert.equal((await call('delete', body)).status, 400);
    }
    assert.equal(erased.length, 0);
  });
  await t.test('public upload and download redirect', async () => {
    const form = new FormData();
    form.append('file', new Blob(['test'], { type: 'text/plain' }), 'test.txt');
    assert.equal((await fetch(base + '/upload', { method: 'POST', body: form })).status, 201);
    const response = await fetch(base + '/files/' + id + '/download', { redirect: 'manual' });
    assert.equal(response.headers.get('location'), url);
  });
  await t.test('shared bulk deletion, idempotent retry and audit', async () => {
    records.set(other, { ...records.get(id), _id: other });
    assert.deepEqual(await remove([id, other]), ['shared', 'deleted']);
    assert.deepEqual(await remove(), ['absent']);
    assert.deepEqual(erased, [url]);
    assert.equal(events[0].filename, 'test.txt');
  });
  await t.test('Blob failure, database failure after erase and missing Blob retry', async () => {
    records.set(id, { _id: id, originalFilename: 'test.txt', storageURL: url });
    blobFailure = Error();
    assert.deepEqual(await remove(), ['blob']);
    assert.ok(records.get(id).pending);
    blobFailure = null;
    dbFailure = true;
    assert.deepEqual(await remove(), ['database']);
    assert.ok(records.get(id).pending);
    dbFailure = false;
    blobFailure = new BlobNotFoundError();
    assert.deepEqual(await remove(), ['missing']);
    assert.equal(records.size, 0);
  });
  await t.test('logout, expiration and login limit', async () => {
    assert.equal((await call('logout', {})).status, 204);
    assert.equal((await call('session')).status, 401);
    await login();
    for (const session of sessions.values()) session.expires = new Date(0);
    assert.equal((await call('delete', { ids: [id] })).status, 401);
    attempts = 5;
    assert.equal((await call('login', { password })).status, 429);
  });
});
