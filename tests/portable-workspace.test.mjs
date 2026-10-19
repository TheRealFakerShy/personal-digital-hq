import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Both local workspaces export native backup, continuation and password explanations', async () => {
  for (const prefix of ['', '/zh']) { const html = await readFile('out' + prefix + '/account.html', 'utf8'); for (const id of ['continue-reading', 'workspace-backup', 'vault-export-title', 'vault-import-title']) assert.ok(html.includes('id="' + id + '"'), id); assert.match(html, /type="password"/); assert.match(html, /maxLength="256"/); assert.match(html, /<noscript>/); assert.doesNotMatch(html, /class="vault-preview"/); }
});
test('New bilingual field notes export full paragraphs, comments, markers and source continuations', async () => {
  const sitemap = await readFile('out/sitemap.xml', 'utf8');
  for (const prefix of ['', '/zh']) for (const slug of ['the-next-pull', 'what-a-handoff-needs']) {
    const path = prefix + '/life/notes/' + slug, html = await readFile('out' + path + '.html', 'utf8'); assert.ok(sitemap.includes('https://www.ronaldoli.com' + path)); assert.equal((html.match(/class="note-paragraph"/g) || []).length, 7); assert.equal((html.match(/id="comments"/g) || []).length, 1); assert.match(html, /class="reading-position"/); assert.match(html, /class="note-connections"/); assert.ok(html.includes('rel="canonical" href="https://www.ronaldoli.com' + path + '"'));
  }
});
test('Raid import, new note exits and existing material continuations remain discoverable', async () => {
  for (const prefix of ['', '/zh']) {
    const raid = await readFile('out' + prefix + '/gaming/raid-desk.html', 'utf8'); assert.match(raid, /class="raid-plan-import"/); assert.match(raid, /type="file"/);
    const gaming = await readFile('out' + prefix + '/gaming.html', 'utf8'); assert.ok(gaming.includes('href="' + prefix + '/life/notes/the-next-pull"'));
    const requirements = await readFile('out' + prefix + '/work/requirements-to-rules.html', 'utf8'); assert.ok(requirements.includes('href="' + prefix + '/life/notes/what-a-handoff-needs"'));
  }
});
