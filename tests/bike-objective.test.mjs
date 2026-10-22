import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Both city editions export the objective, all sixty-one allocations and native reading paths', async () => {
  for (const prefix of ['', '/zh']) {
    const html = await readFile(`out${prefix}/work/urban-systems.html`, 'utf8');
    assert.match(html, /id="bike-objective-title"[^>]*data-reading-section/);
    assert.ok(html.includes('href="#bike-objective-title"'));
    assert.equal((html.match(/class="bike-objective-folder"/g) || []).length, 3);
    const table = html.split('class="bike-objective-table bike-all-plans"')[1].split('</table>')[0];
    assert.equal((table.match(/<tr/g) || []).length, 62);
    assert.match(html, /id="bike-frontier-title"/); assert.match(html, /aria-labelledby="bike-frontier-title bike-frontier-desc"/);
    for (const field of ['move', 'rental', 'returning']) assert.match(html, new RegExp(`id="bike-cost-${field}"[^>]*disabled`));
    assert.ok(html.includes(`href="${prefix}/work/urban-systems#urban-bike-title"`));
    assert.equal((html.match(/class="urban-review-question"/g) || []).length, 3);
    assert.match(html, /fictional|虚构/); assert.match(html, /incomplete implementation|实现尚未完成/);
    assert.match(html, /<noscript>/); assert.doesNotMatch(html, /<iframe[^>]+(?:bike|objective)/);
  }
});
