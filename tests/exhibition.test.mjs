import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
test('The exhibition exports nine source-backed native pieces, original media and reciprocal discovery',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh']){
  const path=prefix+'/exhibition',html=await readFile('out'+path+'.html','utf8');assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(sitemap.includes(`https://www.ronaldoli.com${path}`));assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));assert.ok(html.includes('id="comments"'));
  assert.equal((html.match(/class="exhibit-piece"/g)||[]).length,9);assert.equal((html.match(/class="exhibit-study"/g)||[]).length,11);assert.equal((html.match(/class="exhibit-practice"/g)||[]).length,11);assert.match(html,/<noscript>/);assert.ok(html.includes('AI'));assert.ok(html.includes('2023'));assert.ok(html.includes('2026'));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  for(const match of html.matchAll(/src="(\/(?:work|art)\/[^"]+\.webp)"/g))assert.ok((await stat('public'+match[1])).size>0);
  for(const route of ['/work','/about','/explore','/work/kopi-and-co','/work/urban-systems','/gaming/art-notebook','/life/singapore']){const page=await readFile('out'+prefix+route+'.html','utf8');assert.ok(page.includes(`href="${path}`),route);}
  const explore=await readFile('out'+prefix+'/explore.html','utf8');assert.ok(!explore.includes('eight guided cross-pillar routes'));assert.ok(!explore.includes('沿八条跨栏目路线'));
 }
});
