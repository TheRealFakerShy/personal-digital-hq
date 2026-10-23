import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Evidence case and new field note export both languages with native content, source dates and reciprocal paths',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh'])for(const path of ['/work/evidence-studio','/life/notes/ask-what-the-data-can-answer']){
  const html=await readFile('out'+prefix+path+'.html','utf8');assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${prefix}${path}"`));assert.ok(sitemap.includes(`https://www.ronaldoli.com${prefix}${path}`));assert.ok(html.includes('id="comments"'));assert.ok(html.includes('class="save-reading"'));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
  assert.ok((await readFile('out'+prefix+'/explore.html','utf8')).includes(`href="${prefix}${path}"`));
 }
 for(const prefix of ['', '/zh']){
  const html=await readFile('out'+prefix+'/work/evidence-studio.html','utf8');assert.ok(html.includes('<noscript>'));assert.match(html,/BMS5212/);assert.match(html,/2026-09-07/);assert.match(html,/2026-10-14/);assert.match(html,/2026-10-23/);assert.ok(html.includes('id="evidence-studio"'));assert.equal((html.match(/type="checkbox"/g)||[]).length,7);assert.ok(html.includes('class="decision-recorder"'));
  assert.ok((await readFile('out'+prefix+'/work/kopi-and-co.html','utf8')).includes(`href="${prefix}/work/evidence-studio"`));assert.ok((await readFile('out'+prefix+'/life/singapore.html','utf8')).includes(`href="${prefix}/work/evidence-studio"`));
  const account=await readFile('out'+prefix+'/account.html','utf8');assert.match(account,/value="evidence"/);assert.ok(account.includes(`href="${prefix}/work/evidence-studio"`));
 }
});
