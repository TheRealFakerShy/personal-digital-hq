import { createHash } from 'node:crypto';
import { access, mkdir, open, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assertServiceConfig } from './config.mjs';
export const schemaSnapshot = {"sha":"99ff4b3967610fa785e5c661cbca8ad8bca11e16","size":24576,"commit":"05327db6fffcbc9afa928e843f36693826eaeb44"};
export function verifyInitialDatabase(bytes) {
  const body = Buffer.from(bytes);
  const sha = createHash('sha1').update(Buffer.from('blob ' + body.length + '\0')).update(body).digest('hex');
  if (body.length !== schemaSnapshot.size || sha !== schemaSnapshot.sha || body.subarray(0, 16).toString('ascii') !== 'SQLite format 3\0') throw new Error('Initial schema verification failed.');
  return body;
}
export async function initialiseDatabase(env, fetcher = fetch) {
  assertServiceConfig(env); const directory = resolve(env.SQLITE_PATH), target = resolve(directory, 'waline.sqlite');
  try { await access(target); return 'exists'; } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const response = await fetcher(`https://raw.githubusercontent.com/walinejs/waline/${schemaSnapshot.commit}/assets/waline.sqlite`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Initial schema download failed.');
  const body = verifyInitialDatabase(await response.arrayBuffer()); await mkdir(directory, { recursive: true });
  const handle = await open(target, 'wx');
  try { await handle.writeFile(body); await handle.close(); } catch (error) { await handle.close().catch(() => {}); await unlink(target).catch(() => {}); throw error; }
  return 'created';
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { const status = await initialiseDatabase(process.env); console.log(status === 'exists' ? 'An existing database was retained. No download or replacement was performed.' : 'Verified initial SQLite database created. Complete runtime checks before public activation.'); }
  catch { console.error('Database preparation failed. Check private service configuration and the pinned upstream schema. Existing databases are not replaced.'); process.exitCode = 1; }
}
