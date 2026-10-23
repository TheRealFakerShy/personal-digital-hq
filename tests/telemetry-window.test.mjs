import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Both telemetry contexts export native interval estimates, coverage, audit paths and disabled initial editing', async () => {
  for (const prefix of ['', '/zh']) for (const route of ['formula-1', 'formula-1/telemetry']) {
    const html = await readFile(`out${prefix}/${route}.html`, 'utf8');
    assert.equal((html.match(/class="telemetry-window"/g) || []).length, 1);
    assert.match(html, /<details class="telemetry-window"><summary>/);
    assert.equal((html.match(/class="telemetry-window-coverage"/g) || []).length, 2);
    assert.equal((html.match(/role="meter"[^>]*sample coverage|role="meter"[^>]*采样覆盖比例/g) || []).length, 2);
    assert.match(html, /class="telemetry-window-form"[^>]*>/); assert.match(html, /type="submit" disabled/);
    assert.match(html, /class="telemetry-window-events"/); assert.match(html, /class="telemetry-window-method"/);
    assert.match(html, /id="lap-replay-title" tabindex="-1"/);
    assert.match(html, /href="https:\/\/openf1.org\/docs\/"/); assert.match(html, /<noscript>/);
    assert.match(html, /not matching positions|不是按赛道距离对齐/);
  }
});
test('Both Gaming editions contain the four-step review and the existing logs, preparation and note routes', async () => {
  for (const prefix of ['', '/zh']) {
    const html = await readFile(`out${prefix}/gaming.html`, 'utf8'), block = html.split('id="raid-review-guide"')[1].split('</section>')[0];
    assert.ok(block); assert.equal((block.match(/<li>/g) || []).length, 4);
    assert.ok(block.includes('https://cn.fflogs.com/character/id/21150331'));
    assert.ok(block.includes(`href="${prefix}/gaming/raid-desk#raid-prep-title"`));
    assert.ok(block.includes(`href="${prefix}/life/notes/the-next-pull"`));
  }
});
