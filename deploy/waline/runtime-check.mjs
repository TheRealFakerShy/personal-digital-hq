import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyInitialDatabase } from './init-sqlite.mjs';
import { localOAuthServicesURL } from './local-oauth.mjs';

const serviceRoot = dirname(fileURLToPath(import.meta.url));
export async function checkRuntime(schemaPath, exerciseClient) {
  const bytes = verifyInitialDatabase(await readFile(schemaPath)), root = await mkdtemp(join(tmpdir(), 'ljl-waline-runtime-'));
  let child, exited, port, base, database = join(root, 'original');
  const passed = [], password = randomBytes(24).toString('hex'), secret = randomBytes(40).toString('hex');
  async function stop() {
    if (!child) return;
    const running = child; child = null;
    if (running.exitCode === null && running.signalCode === null) { try { process.kill(-running.pid, 'SIGTERM'); } catch { /* Already stopped. */ } }
    const timer = setTimeout(() => { try { process.kill(-running.pid, 'SIGKILL'); } catch { /* Already stopped. */ } }, 2500);
    try { await exited; } finally { clearTimeout(timer); }
  }
  async function start(directory) {
    const reservation = createServer(); reservation.listen(0, '127.0.0.1'); await once(reservation, 'listening'); port = reservation.address().port; await new Promise(resolve => reservation.close(resolve)); base = `http://127.0.0.1:${port}`;
    child = spawn(process.execPath, [join(serviceRoot, 'runtime-worker.cjs')], { cwd: serviceRoot, detached: true, stdio: ['ignore', 'pipe', 'pipe'], env: { PATH: process.env.PATH, NODE_ENV: 'production', LJL_RUNTIME_PORT: String(port), SQLITE_PATH: directory, JWT_TOKEN: secret, SITE_URL: base, SERVER_URL: base, SITE_NAME: 'Isolated runtime fixture', SECURE_DOMAINS: '127.0.0.1', LOGIN: 'force', COMMENT_AUDIT: 'true', IPQPS: '60', DISABLE_USERAGENT: 'true', DISABLE_REGION: 'true', AKISMET_KEY: 'false', MARKDOWN_TEX: 'false', OAUTH_URL: localOAuthServicesURL, WALINE_ADMIN_MODULE_ASSET_URL: base + '/admin/admin.js' } });
    exited = new Promise((resolve, reject) => { child.once('error', reject); child.once('close', resolve); });
    // Drain logs, but never print request bodies, fixture credentials or tokens.
    child.stdout.resume(); child.stderr.resume();
    const end = Date.now() + 18000;
    while (Date.now() < end) {
      if (child.exitCode !== null || child.signalCode !== null) throw Error('Runtime process exited during startup');
      try { const response = await fetch(base + '/api/comment?path=/runtime-fixture', { headers: { Origin: base }, signal: AbortSignal.timeout(1500) }); if (response.ok) return; } catch { /* Retry until ready. */ }
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    throw Error('Runtime API did not become ready');
  }
  async function request(path, { method = 'GET', data, token } = {}) {
    const response = await fetch(base + path, { method, headers: { Origin: base, ...(data ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(data ? { body: JSON.stringify(data) } : {}), signal: AbortSignal.timeout(8000) });
    const text = await response.text(); let body; try { body = JSON.parse(text); } catch { body = null; }
    return { response, body, text };
  }
  function success(result, name) { assert.ok(result.response.ok && result.body && result.body.errno === 0, name + ' failed'); return result.body.data; }
  async function publicHas(id) { const result = success(await request('/api/comment?path=/runtime-fixture'), 'public list'); assert.ok(Array.isArray(result.data)); return result.data.some(row => String(row.objectId) === String(id) || row.children?.some(child => String(child.objectId) === String(id))); }
  try {
    await mkdir(database); await (await import('node:fs/promises')).writeFile(join(database, 'waline.sqlite'), bytes); await start(database); passed.push('Pinned SQLite schema and server startup');
    const loginPage = await request('/ui/login'); assert.ok(loginPage.response.ok && loginPage.text.includes(base + '/admin/admin.js') && !loginPage.text.includes('unpkg.com')); passed.push('Native login HTML uses the configured local admin bundle');
    const unauth = await request('/api/comment', { method: 'POST', data: { url: '/runtime-fixture', comment: 'Anonymous fixture must be denied' } }); assert.ok([401, 403].includes(unauth.response.status)); passed.push('Unauthenticated posting denied');
    success(await request('/api/user', { method: 'POST', data: { email: 'owner@example.invalid', password, display_name: 'Fixture owner' } }), 'owner registration');
    success(await request('/api/user', { method: 'POST', data: { email: 'reader@example.invalid', password, display_name: 'Fixture reader' } }), 'reader registration');
    const admin = success(await request('/api/token', { method: 'POST', data: { email: 'owner@example.invalid', password } }), 'owner login'), reader = success(await request('/api/token', { method: 'POST', data: { email: 'reader@example.invalid', password } }), 'reader login');
    assert.equal(admin.type, 'administrator'); assert.equal(reader.type, 'guest'); assert.equal(typeof admin.token, 'string'); assert.equal(typeof reader.token, 'string'); passed.push('Isolated first-admin and reader registration/login');
    const deniedLogin = await request('/api/token', { method: 'POST', data: { email: 'reader@example.invalid', password: 'incorrect-fixture-password' } }); assert.ok(!deniedLogin.response.ok || deniedLogin.body?.errno !== 0); passed.push('Incorrect password rejected');
    if (exerciseClient) { await exerciseClient({ base, password }); passed.push('Production account adapter registration/login/session/error flow'); }
    const pending = success(await request('/api/comment', { method: 'POST', token: reader.token, data: { url: '/runtime-fixture', comment: 'A pending fixture comment', nick: 'Fixture reader', mail: 'reader@example.invalid' } }), 'pending comment'); assert.equal(pending.status, 'waiting'); assert.ok(pending.objectId); assert.ok(!await publicHas(pending.objectId)); passed.push('Reader comment waits for moderation and is hidden publicly');
    const privilege = await request('/api/user/' + admin.objectId, { method: 'PUT', token: reader.token, data: { display_name: 'must not change' } }); assert.ok([401, 403].includes(privilege.response.status)); passed.push('Reader cannot edit another account');
    success(await request('/api/comment/' + pending.objectId, { method: 'PUT', token: admin.token, data: { status: 'approved' } }), 'moderation approval'); assert.ok(await publicHas(pending.objectId)); passed.push('Administrator approval makes the comment visible');
    const reply = success(await request('/api/comment', { method: 'POST', token: admin.token, data: { url: '/runtime-fixture', comment: 'An administrator fixture reply', nick: 'Fixture owner', mail: 'owner@example.invalid', pid: pending.objectId, rid: pending.objectId } }), 'reply'); assert.equal(reply.status, 'approved'); assert.ok(await publicHas(reply.objectId)); passed.push('Approved administrator reply is visible');
    await stop(); await start(database); assert.ok(await publicHas(pending.objectId)); passed.push('Approved records survive a server restart');
    await stop(); const restored = join(root, 'restored'); await mkdir(restored); await copyFile(join(database, 'waline.sqlite'), join(restored, 'waline.sqlite')); await start(restored); assert.ok(await publicHas(reply.objectId)); passed.push('Stopped-service SQLite backup restores on a separate instance');
    success(await request('/api/comment/' + pending.objectId, { method: 'DELETE', token: admin.token }), 'deletion'); assert.ok(!await publicHas(pending.objectId) && !await publicHas(reply.objectId)); passed.push('Administrator deletion removes the thread');
    return passed;
  } finally { await stop(); await rm(root, { recursive: true, force: true }); }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = process.argv.indexOf('--schema');
  if (index < 0 || !process.argv[index + 1]) { console.error('Provide --schema with the exact pinned upstream SQLite file.'); process.exitCode = 1; }
  else try { const checks = await checkRuntime(resolve(process.argv[index + 1])); for (const name of checks) console.log('PASS ' + name); console.log(`${checks.length} isolated API checks passed. No public account or service was created.`); } catch (error) { console.error('Isolated runtime check failed: ' + error.message); process.exitCode = 1; }
}
