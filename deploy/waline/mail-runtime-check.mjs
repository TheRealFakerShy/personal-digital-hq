import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyInitialDatabase } from './init-sqlite.mjs';
import { localOAuthServicesURL } from './local-oauth.mjs';

// Test-only loopback SMTP receiver. It neither relays mail nor connects to an external mailbox.
async function mailSink() {
 const messages = [], sockets = new Set();
 const server = createServer(socket => {
  sockets.add(socket); socket.setEncoding('utf8'); socket.setTimeout(8000, () => socket.destroy()); socket.on('close', () => sockets.delete(socket)); socket.on('error', () => {});
  let input = '', data = false, lines = [], recipients = [];
  socket.write('220 loopback.invalid ESMTP fixture\r\n');
  socket.on('data', chunk => {
   input += chunk; if (input.length > 262144) { socket.destroy(); return; }
   let index; while ((index = input.indexOf('\r\n')) >= 0) {
    const line = input.slice(0, index); input = input.slice(index + 2);
    if (data) {
     if (line === '.') { messages.push({ recipients: [...recipients], raw: lines.join('\r\n') }); data = false; lines = []; recipients = []; socket.write('250 2.0.0 Accepted locally\r\n'); }
     else { lines.push(line.startsWith('..') ? line.slice(1) : line); if (lines.join('').length > 262144) socket.destroy(); }
     continue;
    }
    if (/^EHLO\b/i.test(line)) socket.write('250-loopback.invalid\r\n250 AUTH PLAIN\r\n');
    else if (/^HELO\b/i.test(line)) socket.write('250 loopback.invalid\r\n');
    else if (/^AUTH PLAIN\b/i.test(line)) socket.write('235 2.7.0 Accepted fixture authentication\r\n');
    else if (/^MAIL FROM:/i.test(line)) { recipients = []; socket.write('250 2.1.0 OK\r\n'); }
    else if (/^RCPT TO:/i.test(line)) { recipients.push(line.slice(8).trim().replace(/^<|>$/g, '')); socket.write('250 2.1.5 OK\r\n'); }
    else if (/^DATA$/i.test(line)) { data = true; lines = []; socket.write('354 End with dot\r\n'); }
    else if (/^QUIT$/i.test(line)) socket.end('221 Bye\r\n');
    else if (/^RSET$/i.test(line)) { recipients = []; lines = []; socket.write('250 OK\r\n'); }
    else socket.write('250 OK\r\n');
   }
  });
 });
 server.listen(0, '127.0.0.1'); await once(server, 'listening');
 return { port: server.address().port, messages, close: async () => { for (const socket of sockets) socket.destroy(); await new Promise(resolve => server.close(resolve)); } };
}
function messageLink(message, base, pathname) {
 assert.ok(message && message.recipients.length === 1 && message.recipients[0] === 'mail-reader@example.invalid', 'Fixture mail recipient mismatch');
 const raw = message.raw.replace(/=\r\n/g, '').replace(/=([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))).replaceAll('&amp;', '&');
 const links = (raw.match(/https?:\/\/[^\s"<>]+/g) || []).flatMap(value => { try { return [new URL(value)]; } catch { return []; } });
 const link = links.find(url => url.origin === base && url.pathname === pathname);
 assert.ok(link, 'Expected same-service mail link missing'); return link;
}
export async function checkMailRuntime(schemaPath) {
 const bytes = verifyInitialDatabase(await readFile(schemaPath)), root = await mkdtemp(join(tmpdir(), 'ljl-waline-mail-')), sink = await mailSink(), passed = [];
 let child, exited;
 const password = randomBytes(24).toString('hex'), nextPassword = randomBytes(24).toString('hex');
 try {
  const directory = join(root, 'data'); await mkdir(directory); await writeFile(join(directory, 'waline.sqlite'), bytes);
  const reserve = createServer(); reserve.listen(0, '127.0.0.1'); await once(reserve, 'listening'); const port = reserve.address().port; await new Promise(resolve => reserve.close(resolve));
  const base = `http://127.0.0.1:${port}`, serviceRoot = dirname(fileURLToPath(import.meta.url));
  child = spawn(process.execPath, [join(serviceRoot, 'runtime-worker.cjs')], { cwd: serviceRoot, detached: true, stdio: ['ignore', 'pipe', 'pipe'], env: { PATH: process.env.PATH, NODE_ENV: 'production', LJL_RUNTIME_PORT: String(port), SQLITE_PATH: directory, JWT_TOKEN: randomBytes(40).toString('hex'), SITE_URL: base, SERVER_URL: base, SITE_NAME: 'Loopback mail fixture', SECURE_DOMAINS: '127.0.0.1', LOGIN: 'force', COMMENT_AUDIT: 'true', IPQPS: '60', DISABLE_USERAGENT: 'true', DISABLE_REGION: 'true', AKISMET_KEY: 'false', MARKDOWN_TEX: 'false', OAUTH_URL: localOAuthServicesURL, WALINE_ADMIN_MODULE_ASSET_URL: base + '/admin/admin.js', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(sink.port), SMTP_SECURE: 'false', SMTP_USER: 'sender@example.invalid', SMTP_PASS: randomBytes(16).toString('hex') } });
  exited = new Promise((resolve, reject) => { child.once('error', reject); child.once('close', resolve); }); child.stdout.resume(); child.stderr.resume();
  let ready = false; const deadline = Date.now() + 18000;
  while (Date.now() < deadline) { if (child.exitCode !== null || child.signalCode !== null) throw Error('Mail fixture server exited'); try { const response = await fetch(base + '/api/comment?path=/mail-fixture', { headers: { Origin: base }, signal: AbortSignal.timeout(1000) }); if (response.ok) { ready = true; break; } } catch { /* Retry startup only. */ } await new Promise(resolve => setTimeout(resolve, 150)); }
  assert.ok(ready, 'Mail fixture server unavailable');
  async function request(path, { method = 'GET', data, token } = {}) {
   const response = await fetch(base + path, { method, redirect: 'manual', headers: { Origin: base, ...(data ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(data ? { body: JSON.stringify(data) } : {}), signal: AbortSignal.timeout(8000) });
   let body; try { body = await response.json(); } catch { body = null; } return { response, body };
  }
  const ok = (result, label) => { assert.ok(result.response.ok && result.body?.errno === 0, label); return result.body.data; };
  ok(await request('/api/user', { method: 'POST', data: { email: 'mail-owner@example.invalid', display_name: 'Mail owner', password } }), 'Private first administrator bootstrap failed');
  const registration = ok(await request('/api/user', { method: 'POST', data: { email: 'mail-reader@example.invalid', display_name: 'Mail reader', password } }), 'Mail reader registration failed');
  assert.equal(registration.verify, true); assert.equal(sink.messages.length, 1); passed.push('Registration requires verification and delivers to loopback SMTP');
  const before = await request('/api/token', { method: 'POST', data: { email: 'mail-reader@example.invalid', password } }); assert.ok(before.body?.errno !== 0); passed.push('Unverified reader cannot sign in');
  const verification = messageLink(sink.messages[0], base, '/verification'); assert.ok(verification.searchParams.get('token')); assert.equal(verification.searchParams.get('email'), 'mail-reader@example.invalid');
  const invalid = new URL(verification); invalid.searchParams.set('token', 'invalid'); const denied = await request(invalid.pathname + invalid.search); assert.ok(denied.body?.errno !== 0); passed.push('Invalid verification link is rejected');
  const verified = await request(verification.pathname + verification.search); assert.equal(verified.response.status, 302); assert.equal(verified.response.headers.get('location'), '/ui/login');
  const user = ok(await request('/api/token', { method: 'POST', data: { email: 'mail-reader@example.invalid', password } }), 'Verified reader login failed'); assert.ok(typeof user.token === 'string'); passed.push('Delivered verification link unlocks reader sign-in');
  const replay = await request(verification.pathname + verification.search); assert.ok(replay.body?.errno !== 0); passed.push('Used email verification link cannot verify again');
  ok(await request('/api/user/password', { method: 'PUT', data: { email: 'mail-reader@example.invalid' } }), 'Password-reset request failed'); assert.equal(sink.messages.length, 2);
  const reset = messageLink(sink.messages[1], base, '/ui/profile'), token = reset.searchParams.get('token'); assert.ok(token); passed.push('Reset request delivers a same-service profile link through SMTP');
  const resetUser = ok(await request('/api/token', { token }), 'Reset link token validation failed'); assert.equal(String(resetUser.objectId), String(user.objectId));
  ok(await request('/api/user', { method: 'PUT', token, data: { password: nextPassword } }), 'Password update failed');
  const old = await request('/api/token', { method: 'POST', data: { email: 'mail-reader@example.invalid', password } }); assert.ok(old.body?.errno !== 0);
  ok(await request('/api/token', { method: 'POST', data: { email: 'mail-reader@example.invalid', password: nextPassword } }), 'Updated password login failed'); passed.push('Reset link authorises password change; old password fails and new password works');
  return passed;
 } finally {
  if (child) { if (child.exitCode === null && child.signalCode === null) { try { process.kill(-child.pid, 'SIGTERM'); } catch { /* Already stopped. */ } } const timer = setTimeout(() => { try { process.kill(-child.pid, 'SIGKILL'); } catch { /* Already stopped. */ } }, 2500); try { await exited; } finally { clearTimeout(timer); } }
  await sink.close(); await rm(root, { recursive: true, force: true });
 }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 const at = process.argv.indexOf('--schema');
 try { if (at < 0 || !process.argv[at + 1]) throw Error('Provide the pinned schema path'); const checks = await checkMailRuntime(resolve(process.argv[at + 1])); for (const check of checks) console.log('PASS ' + check); console.log(`${checks.length} loopback mail checks passed. No public mailbox was contacted.`); }
 catch { console.error('Loopback mail regression failed. No fixture credentials or mail links are printed.'); process.exitCode = 1; }
}
