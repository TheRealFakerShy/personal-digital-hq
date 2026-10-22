import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Exploration retains the complete native collection while client pagination and layout controls are available',async()=>{
 for(const prefix of ['', '/zh']){
  const html=await readFile(`out${prefix}/explore.html`,'utf8'),section=html.slice(html.indexOf('<section class="content-directory"'));
  const cards=[...section.matchAll(/<article><a\b[^>]*href="([^"]+)"/g)];assert.ok(cards.length>24);
  assert.equal(new Set(cards.map(m=>m[1])).size,cards.length);
  assert.match(section,/id="directory-results"/);assert.match(section,/data-view="cards"/);assert.match(section,/role="region"/);assert.match(section,/<noscript>/);
  assert.ok(section.includes(`aria-label="${prefix?'目录显示方式':'Collection layout'}"`));
  assert.equal((section.match(/aria-controls="directory-results"/g)||[]).length,2);
 }
});
test('Article discussion wrappers preserve the native draft and contact paths in both languages',async()=>{
 for(const prefix of ['', '/zh'])for(const path of ['work/kopi-and-co','formula-1/the-cost-of-a-stop','gaming/windows-and-chance','life/notes/the-next-pull']){
  const html=await readFile(`out${prefix}/${path}.html`,'utf8'),comment=html.match(/<section class="comment-section"[\s\S]*?<\/section>/)?.[0];assert.ok(comment);
  assert.match(comment,/class="comment-intro"/);assert.match(comment,/class="comment-console"/);assert.match(comment,/id="comment-draft-text"/);assert.match(comment,/<details class="comment-draft"/);
  assert.ok(comment.includes(`href="${prefix}/contact#inquiry-desk"`));
 }
});
