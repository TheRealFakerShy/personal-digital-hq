import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assertServiceConfig, validateServiceConfig } from '../deploy/waline/config.mjs';
import { initialiseDatabase, schemaSnapshot, verifyInitialDatabase } from '../deploy/waline/init-sqlite.mjs';
const config = () => ({ SITE_URL: 'https://www.ronaldoli.com', SERVER_URL: 'https://comments.ronaldoli.com', SECURE_DOMAINS: 'www.ronaldoli.com,comments.ronaldoli.com', LOGIN: 'force', COMMENT_AUDIT: 'true', IPQPS: '60', SQLITE_PATH: './data', JWT_TOKEN: 'dummy-unit-test-only-secret-not-a-real-credential', WALINE_ADMIN_MODULE_ASSET_URL: 'https://comments.ronaldoli.com/admin/admin.js' });
test('Independent comment configuration requires server-side login, moderation and same-origin admin assets', () => {
  assert.deepEqual(validateServiceConfig(config()), []);
  for (const changes of [{ LOGIN: 'enable' }, { COMMENT_AUDIT: 'false' }, { IPQPS: '0' }, { JWT_TOKEN: 'short' }, { SECURE_DOMAINS: '*' }, { WALINE_ADMIN_MODULE_ASSET_URL: 'https://unpkg.com/admin' }, { SERVER_URL: 'http://comments.ronaldoli.com' }]) assert.ok(validateServiceConfig({ ...config(), ...changes }).length);
  assert.throws(() => assertServiceConfig({ ...config(), LOGIN: 'enable' }), error => !error.message.includes(config().JWT_TOKEN));
});
test('Initial comment schema is tied to an exact upstream commit, blob and size', () => {
  assert.match(schemaSnapshot.commit, /^[a-f0-9]{40}$/); assert.match(schemaSnapshot.sha, /^[a-f0-9]{40}$/); assert.equal(schemaSnapshot.size, 24576);
  assert.throws(() => verifyInitialDatabase(new Uint8Array(24576))); assert.throws(() => verifyInitialDatabase(new Uint8Array(0)));
});
test('Initialisation leaves an existing database intact without requesting the upstream file', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'ljl-community-'));
  try { const target = join(directory, 'waline.sqlite'); await writeFile(target, 'existing-test-records'); let calls = 0; assert.equal(await initialiseDatabase({ ...config(), SQLITE_PATH: directory }, async () => { calls++; throw Error('must not fetch'); }), 'exists'); assert.equal(calls, 0); assert.equal(await readFile(target, 'utf8'), 'existing-test-records'); } finally { await rm(directory, { recursive: true, force: true }); }
});
