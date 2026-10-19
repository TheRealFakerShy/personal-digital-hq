import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('Pit-wall pages retain full bilingual results, assumptions, native reading and route discovery', async () => {
  const sitemap = await readFile('out/sitemap.xml', 'utf8');
  for (const prefix of ['', '/zh']) {
    const path = prefix + '/formula-1/pit-wall', html = await readFile('out' + path + '.html', 'utf8');
    assert.equal((html.match(/<h1/g) || []).length, 1); assert.match(html, /class="pit-matrix"/); assert.match(html, /<caption>/); assert.match(html, /class="pit-curves"/); assert.match(html, /<noscript>/); assert.match(html, /id="comments"/); assert.match(html, /data-reading-root=""/); assert.match(html, /class="reading-position"/);
    assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`)); assert.ok(sitemap.includes('https://www.ronaldoli.com' + path));
    for (const page of ['/formula-1', '/formula-1/the-cost-of-a-stop', '/explore']) assert.ok((await readFile('out' + prefix + page + '.html', 'utf8')).includes(`href="${path}"`), page);
  }
});
test('Delivery exercise has both early and late dates, seven activities and episode continuation', async () => {
  for (const prefix of ['', '/zh']) {
    const html = await readFile('out' + prefix + '/work/service-planning.html', 'utf8'); assert.match(html, /id="delivery-sequence-title"/); assert.match(html, /class="delivery-gantt"/); assert.match(html, /class="delivery-inspector"/); assert.match(html, /id="delivery-status"/); assert.match(html, /critical-path-method-calculations-scheduling-8040/); assert.equal((html.match(/class="delivery-track"/g) || []).length, 7);
    for (const page of ['/work', '/work/decision-theatre']) assert.ok((await readFile('out' + prefix + page + '.html', 'utf8')).includes(`href="${prefix}/work/service-planning#delivery-sequence-title"`));
  }
});
test('Fish page uses route-level reading anchors and includes both records and a source-grounded field guide', async () => {
  for (const prefix of ['', '/zh']) {
    const html = await readFile('out' + prefix + '/gaming/fish-watch.html', 'utf8'); assert.match(html, /data-reading-root=""/); assert.match(html, /id="fish-heading-\d+"/); assert.match(html, /id="fishing-review-title"/); assert.match(html, /id="fish-field-guide-title"/); assert.match(html, /type="date"/); assert.match(html, /UTC/);
    const gaming = await readFile('out' + prefix + '/gaming.html', 'utf8'); assert.match(gaming, /id="run-review-title"/); assert.match(gaming, /33 \/ 61/);
  }
  const marker = await readFile('components/community/reading-position.tsx', 'utf8'); assert.ok(marker.includes('main [data-reading-root]')); assert.ok(!marker.includes('main article'));
});
test('New city note has seven authored paragraphs, original art, both editions and working continuations', async () => {
  for (const prefix of ['', '/zh']) {
    const path = prefix + '/life/notes/one-moment-different-cities', html = await readFile('out' + path + '.html', 'utf8'); assert.equal((html.match(/class="note-paragraph"/g) || []).length, 7); assert.match(html, /note-art--cities/); assert.match(html, /id="comments"/); assert.match(html, /class="reading-position"/); assert.ok(html.includes(`href="${prefix}/life/city-observatory"`)); assert.ok((await readFile('out' + prefix + '/life.html', 'utf8')).includes(`href="${path}"`));
  }
});
