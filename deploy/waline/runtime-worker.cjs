/* eslint-disable @typescript-eslint/no-require-imports -- ThinkJS needs synchronous CommonJS startup before its listener configuration. */
// Isolated API-test launcher. Not the production entry point or a site preview.
const path = require('node:path');
const port = Number(process.env.LJL_RUNTIME_PORT);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid fixture port');
const nativeFetch = globalThis.fetch;
globalThis.fetch = (input, options) => {
  const url = typeof input === 'string' || input instanceof URL ? String(input) : input.url;
  if (!url.startsWith('data:application/json,')) throw Error('External fetch disabled in runtime fixture');
  return nativeFetch(input, options);
};
const server = path.dirname(require.resolve('@waline/vercel/package.json'));
require(path.join(server, 'vanilla.js'));
think.config('host', '127.0.0.1');
think.config('port', port);
think.config('processKillTimeout', 1000);
