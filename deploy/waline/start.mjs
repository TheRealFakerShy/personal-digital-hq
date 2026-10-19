import { spawn } from 'node:child_process';
import { access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { assertServiceConfig } from './config.mjs';
try {
  assertServiceConfig(process.env);
  await access(resolve(process.env.SQLITE_PATH, 'waline.sqlite'));
  const child = spawn(process.execPath, ['node_modules/@waline/vercel/vanilla.js'], { stdio: 'inherit', env: process.env });
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => child.kill(signal));
  child.on('error', () => { console.error('Comment service could not start.'); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 1; });
} catch { console.error('Service configuration or the initial database is not ready. Run npm run check and npm run init on the server.'); process.exitCode = 1; }
