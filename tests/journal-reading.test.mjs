import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Tools note and lifecycle report preserve static source context, anchors and discovery', async () => {
  for (const prefix of ['', '/zh']) {
    const path = `${prefix}/life/notes/small-tools-from-familiar-interests`, note = await readFile(`out${path}.html`, 'utf8'), home = await readFile(prefix ? 'out/zh.html' : 'out/index.html', 'utf8'), life = await readFile(`out${prefix}/life.html`, 'utf8');
    assert.ok(note.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));
    // Home rotates its four newest notes; the full Life and Explore indexes retain this note.
    assert.ok(home.includes(`class="field-notes-more" href="${prefix}/life"`)); assert.ok(life.includes(`href="${path}"`));
    assert.ok((await readFile(`out${prefix}/explore.html`, 'utf8')).includes(`href="${path}"`));
    assert.equal((note.match(/class="note-paragraph"/g) || []).length, 6); assert.ok(note.includes('href="#note-paragraph-6"')); assert.match(note, /still questions|仍是我想继续探索/);
    for (const [, href] of note.matchAll(/href="([^\"]*\/(?:work|gaming|formula-1)[^\"]*)"/g)) { const [route, fragment] = href.split('#'); const target = await readFile(`out${route}.html`, 'utf8'); if (fragment) assert.ok(target.includes(`id="${fragment}"`)); }
    const report = await readFile(`out${prefix}/work/sustainable-education.html`, 'utf8'); assert.ok(report.includes('id="cusd-lifecycle-title"')); assert.match(report, /SYSEN 5100/); assert.match(report, /9 December 2022|2022 年 12 月 9 日/); assert.doesNotMatch(report, /jl3638|1WUEr0TI|docs\.google\.com/);
  }
});
