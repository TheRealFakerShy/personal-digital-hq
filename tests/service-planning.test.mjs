import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Service notebooks export reciprocal metadata, static results, discovery and local reading references', async () => {
  const sitemap = await readFile('out/sitemap.xml', 'utf8');
  for (const prefix of ['', '/zh']) {
    const path = `${prefix}/work/service-planning`, html = await readFile(`out${path}.html`, 'utf8');
    assert.equal((html.match(/<h1/g) || []).length, 1); assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`)); assert.ok(sitemap.includes(`https://www.ronaldoli.com${path}`));
    for (const id of ['service-concept-title', 'service-contribution-title', 'service-reading-title', 'progress-lab-title', 'service-handoff-title', 'service-sources-title']) assert.ok(html.includes(`id="${id}"`));
    assert.match(html, /Part 5/); assert.match(html, /fictional|虚构/); assert.match(html, /1\.20/); assert.match(html, /0\.50/); assert.doesNotMatch(html, /docs\.google\.com|jl3638|ty379|95% CI/);
    for (const route of ['', '/about', '/work']) { const page = await readFile(`out${route ? prefix + route : prefix || '/index'}.html`, 'utf8'); assert.ok(page.includes(`href="${path}"`)); }
    for (const [, href] of html.matchAll(/href="([^\"]*\/work[^\"]*#[^\"]+)"/g)) {
      const [route, fragment] = href.split('#'); const target = await readFile(`out${route}.html`, 'utf8');
      if (fragment.startsWith('loom=')) {
        assert.equal(route, `${prefix}/work/project-loom`); assert.ok(target.includes('data-testid="loom-lab"'));
        const shared = JSON.parse(decodeURIComponent(fragment.slice(5))); assert.equal(shared.v, 1); assert.equal(shared.d, null);
        assert.deepEqual(shared.t, [['A',2,[]],['B',5,['A']],['C',3,['A']],['D',4,['A']],['E',2,['B','C']],['F',2,['E','D']],['G',1,['F']]]);
        assert.equal(shared.n.length, 7); assert.ok(shared.n.every(name => typeof name === 'string' && name.length > 0));
      } else assert.ok(target.includes(`id="${fragment}"`), href);
    }
  }
});
