import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Offer Studio exports complete bilingual reading, native model tables and connected discovery',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh']){
  const path=prefix+'/work/offer-studio',html=await readFile('out'+path+'.html','utf8');
  assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));assert.ok(sitemap.includes(`https://www.ronaldoli.com${path}`));
  for(const id of ['offers-article','offer-context-title','offer-lab-title','offer-comparison-title','offer-model-title','offer-reading-title','offer-sources-title','comments'])assert.ok(html.includes(`id="${id}"`),id);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr\b/g)||[]).length,45);
  assert.match(html,/<noscript>/);assert.ok(html.includes('class="save-reading'));assert.ok(html.includes('pon.harvard.edu'));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  for(const route of ['/work','/work/negotiation','/life/notes/bugis-beyond-the-price','/life/notes/leave-room-for-the-reply','/explore']){const other=await readFile('out'+prefix+route+'.html','utf8');assert.ok(other.includes(`href="${path}"`),route);}
  const directory=await readFile('out'+prefix+'/explore.html','utf8');assert.ok(directory.includes('id="field-trail-terms"'));
 }
});
