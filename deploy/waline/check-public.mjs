import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function publicRoot(value) {
 try { const url = new URL(value); if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/' || !url.hostname.includes('.')) return null; return url.origin; } catch { return null; }
}
// Read-only, no account, post, token or mail operation. Each requested asset is pinned to this service origin.
export async function inspectPublicService({ server, site }, request = fetch) {
 const origin = publicRoot(server), website = publicRoot(site);
 if (!origin || !website) throw Error('Provide public HTTPS root URLs for server and site');
 const checks = [];
 const read = (path, options = {}) => request(origin + path, { redirect: 'error', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000), ...options });
 async function check(name, verify) { try { checks.push({ name, ok: !!await verify() }); } catch { checks.push({ name, ok: false }); } }
 await check('Public comment API returns a valid read response', async () => {
  const response = await read('/api/comment?path=/service-readiness', { headers: { Origin: website } }); if (!response.ok) return false;
  const body = await response.json(); return body?.errno === 0 && !!body.data && typeof body.data === 'object';
 });
 await check('Sign-in preflight permits the website origin and JSON requests', async () => {
  const response = await read('/api/token', { method: 'OPTIONS', headers: { Origin: website, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type, authorization' } });
  const allowed = response.headers.get('access-control-allow-origin');
  return response.ok && [website, '*'].includes(allowed) && /(?:^|[,\s])POST(?:$|[,\s])/i.test(response.headers.get('access-control-allow-methods') || '') && ['content-type','authorization'].every(header => new RegExp('(?:^|[,\\s])'+header+'(?:$|[,\\s])','i').test(response.headers.get('access-control-allow-headers') || ''));
 });
 let usesLocalBundle = false;
 await check('Native account page references the same-service admin bundle', async () => {
  const response = await read('/ui/login', { headers: { Origin: website } }); if (!response.ok || !/text\/html/i.test(response.headers.get('content-type') || '')) return false;
  const body = await response.text(), scripts = [...body.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]);
  usesLocalBundle = scripts.some(src => { try { const url = new URL(src, origin); return url.href === origin + '/admin/admin.js'; } catch { return false; } });
  return usesLocalBundle && !scripts.some(src => /(?:^|\/)unpkg\.com(?:\/|$)/i.test(src));
 });
 await check('Pinned local admin asset is reachable with a JavaScript content type', async () => {
  if (!usesLocalBundle) return false;
  const response = await read('/admin/admin.js'); return response.ok && /(?:javascript|ecmascript)/i.test(response.headers.get('content-type') || '') && (await response.text()).trim().length > 100;
 });
 return checks;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
 try {
  const args = process.argv.slice(2); if (args.includes('--help')) console.log('node check-public.mjs --server https://comments.your-domain.tld --site https://www.your-domain.tld');
  else {
   const values = new Map(); for (let i = 0; i < args.length; i += 2) { if (!['--server', '--site'].includes(args[i]) || !args[i + 1] || values.has(args[i])) throw Error('Invalid arguments'); values.set(args[i], args[i + 1]); }
   const checks = await inspectPublicService({ server: values.get('--server') || process.env.SERVER_URL, site: values.get('--site') || process.env.SITE_URL });
   for (const row of checks) console.log((row.ok ? 'PASS ' : 'FAIL ') + row.name);
   if (checks.some(row => !row.ok)) process.exitCode = 1;
   console.log('Read-only probes only. Browser login, mail delivery, authorisation and cross-region checks remain separate.');
  }
 } catch { console.error('Public-service probe failed. Check the HTTPS root URLs; credentials are not accepted.'); process.exitCode = 1; }
}
