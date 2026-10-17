import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Both static source readers export all original-work passages and valid local references', async () => {
  for (const prefix of ['', '/zh']) {
    const html = await readFile(`out${prefix}/work/sustainable-education.html`, 'utf8');
    assert.equal((html.match(/class="cusd-passage"/g) || []).length, 12);
    for (const id of ['cusd-sourcebook-title', 'cusd-original-plan', 'cusd-original-spring', 'cusd-original-fall']) assert.ok(html.includes(`id="${id}"`));
    for (const date of ['2022-12-05', '2023-05-16', '2023-12-08']) assert.ok(html.includes(`dateTime="${date}"`));
    assert.doesNotMatch(html, /docs\.google\.com\/document|jl3638|ss2583@/);
    const links = [...html.matchAll(/class="cusd-reflection"[\s\S]*?href="([^\"]+)"/g)].map(m => m[1]);
    assert.equal(links.length, 4);
    for (const href of links) { const [path, id] = href.split('#'); const target = await readFile(`out${path}.html`, 'utf8'); assert.ok(target.includes(`id="${id}"`)); }
  }
});
