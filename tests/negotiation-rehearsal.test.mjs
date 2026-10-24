import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Both rehearsal editions export source context, complete no-script models, valid guide targets and discovery',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh']){
  const path=prefix+'/work/negotiation-room',html=await readFile('out'+path+'.html','utf8');assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));
  assert.ok(html.includes('id="comments"'));assert.ok(html.includes('class="save-reading'));assert.ok(html.includes('<noscript>'));assert.equal((html.match(/class="rehearsal-model"/g)||[]).length,3);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/g)||[]).length,3);for(const table of html.matchAll(/<tbody>([\s\S]*?)<\/tbody>/g))assert.equal((table[1].match(/<tr\b/g)||[]).length,45);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const [,id]of html.matchAll(/href="#([a-z-]+)"/g))assert.ok(ids.includes(id),id);
  for(const route of ['/explore','/work','/work/negotiation','/work/offer-studio'])assert.ok((await readFile('out'+prefix+route+'.html','utf8')).includes(`href="${path}"`),route);
  const original=await readFile('out'+prefix+'/work/negotiation.html','utf8');for(const n of [1,2,3,4,5])assert.ok(original.includes(`id="negotiation-heading-${n}"`));assert.ok(original.includes('id="negotiation-next-title"'));
 }
});
