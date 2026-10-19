import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Every field note exports one shared-language discussion with local-only draft controls', async () => {
  const source = await readFile('lib/life-notes.ts', 'utf8');
  const paths = [...new Set([...source.matchAll(/href:\s*"(\/life\/notes\/[^\"]+)"/g)].map(match => match[1]))];
  assert.ok(paths.length >= 7);
  for (const path of paths) for (const prefix of ['', '/zh']) {
    const html = await readFile('out' + prefix + path + '.html', 'utf8');
    assert.equal((html.match(/id="comments"/g) || []).length, 1); assert.ok(html.includes('data-discussion-path="' + path + '"'));
    assert.match(html, /id="comment-draft-text"/); assert.match(html, /maxLength="1600"/); assert.ok(html.includes('href="' + prefix + '/account"'));
    assert.doesNotMatch(html, /class="waline-host"/);
  }
});
test('Account and raid pages export complete localized metadata, sources and honest service state', async () => {
  const sitemap = await readFile('out/sitemap.xml', 'utf8');
  for (const prefix of ['', '/zh']) for (const route of ['/account', '/gaming/raid-desk']) {
    const html = await readFile('out' + prefix + route + '.html', 'utf8'); assert.equal((html.match(/<h1\b/g) || []).length, 1); assert.ok(sitemap.includes('https://www.ronaldoli.com' + prefix + route)); assert.ok(html.includes('rel="canonical" href="https://www.ronaldoli.com' + prefix + route + '"')); assert.match(html, /<noscript>/);
    if (route === '/account') { assert.match(html, /id="account-login-title"/); assert.doesNotMatch(html.match(/<section class="account-login"[^]*?<\/section>/)?.[0] || "", /type="password"/); assert.doesNotMatch(html, /id="comments"/); }
    else { assert.match(html, /id="raid-prep-title"/); assert.match(html, /id="raid-sources-title"/); assert.ok(html.includes('data-discussion-path="/gaming/raid-desk"')); assert.equal((html.match(/https:\/\/docs\.qq\.com\/doc\//g) || []).length >= 5, true); assert.doesNotMatch(html, /<iframe\b/); assert.match(html, /21150331/); assert.match(html, /BV14PkKBAEUx/); }
  }
});
test('Existing cases and articles retain discussions, source paths and account discovery', async () => {
  for (const prefix of ['', '/zh']) {
    for (const route of ['/work/kopi-and-co', '/work/requirements-to-rules', '/work/sustainable-education', '/work/service-planning', '/work/urban-systems', '/formula-1/the-cost-of-a-stop', '/gaming/windows-and-chance', '/gaming/art-notebook']) {
      const html = await readFile('out' + prefix + route + '.html', 'utf8'); assert.ok(html.includes('data-discussion-path="' + route + '"'), route); assert.ok(html.includes('href="' + prefix + '/account"'));
    }
    const gaming = await readFile('out' + prefix + '/gaming.html', 'utf8'); assert.ok(gaming.includes('href="' + prefix + '/gaming/raid-desk"'));
    const home = await readFile(prefix ? 'out/zh.html' : 'out/index.html', 'utf8'); assert.match(home, /class="utility-button account-button"/); assert.doesNotMatch(home, /id="comments"/);
  }
});
