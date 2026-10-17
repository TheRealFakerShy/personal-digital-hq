import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('The city-systems notebook exports reciprocal metadata, source context and a static default experiment', async () => {
  const sitemap = await readFile('out/sitemap.xml', 'utf8');
  for (const prefix of ['', '/zh']) {
    const path = `${prefix}/work/urban-systems`, html = await readFile(`out${path}.html`, 'utf8'), work = await readFile(`out${prefix}/work.html`, 'utf8');
    assert.equal((html.match(/<h1/g) || []).length, 1); assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));
    assert.ok(sitemap.includes(`https://www.ronaldoli.com${path}`)); assert.ok(work.includes(`href="${path}"`));
    for (const value of ['urban-greenway-title', 'urban-bike-title', 'urban-branding-title', 'bike-lab-title', 'urban-sources-title', '6800', '10,000']) assert.ok(html.includes(value));
    assert.doesNotMatch(html, /docs\.google\.com\/(?:document|presentation)/); assert.match(html, /incomplete implementation|实现尚未完成/); assert.match(html, /fictional|虚构/);
    assert.match(html, /<noscript>/); assert.match(html, /class="bike-method"/); assert.match(html, /<caption>/);
  }
});
