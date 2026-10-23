import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

// Verify the actual export, rather than trusting the build's rendered-page count.
export async function checkExportPages({ manifest, output }) {
  const data = JSON.parse(await readFile(manifest, 'utf8'));
  if (!data.routes || typeof data.routes !== 'object' || !Array.isArray(data.notFoundRoutes)) throw Error('Invalid prerender manifest.');
  const pages = Object.entries(data.routes).filter(([route, entry]) => !route.startsWith('/_') && entry.routeType === 'page' && !data.notFoundRoutes.includes(route));
  if (!pages.length) throw Error('No public prerendered pages were found.');
  const root = resolve(output), missing = [];
  for (const [route] of pages) {
    if (!/^\/(?:[a-zA-Z0-9_-]+\/?)*$/.test(route)) throw Error('Unexpected public page path in prerender manifest.');
    const file = resolve(root, route === '/' ? 'index.html' : route.slice(1) + '.html');
    try { const entry = await stat(file); if (!entry.isFile() || entry.size === 0) missing.push(route); } catch (error) { if (error.code === 'ENOENT') missing.push(route); else throw error; }
  }
  if (missing.length) throw Error(`Static export is incomplete: ${missing.join(', ')}`);
  return pages.length;
}
