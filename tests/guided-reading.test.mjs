import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Both exploration exports expose nine native guides and twenty-seven guided source links without JavaScript',async()=>{
 for(const prefix of ['', '/zh']){
  const html=await readFile(`out${prefix}/explore.html`,'utf8');
  const guides=[...html.matchAll(/<details id="field-trail-([a-z-]+)"[\s\S]*?<\/details>/g)];
  assert.equal(guides.length,9);assert.equal(new Set(guides.map(g=>g[1])).size,9);
  for(const [guide,id]of guides){
   const links=[...guide.matchAll(/<a\b[^>]*href="([^"]+)"/g)];assert.equal(links.length,3);
   for(const [i,[,href]]of links.entries()){const url=new URL(href.replaceAll('&amp;','&'),'https://www.ronaldoli.com');assert.equal(url.searchParams.get('fieldtrail'),id);assert.equal(url.searchParams.get('step'),String(i+1));assert.equal(url.pathname.startsWith('/zh/'),prefix==='/zh');}
   assert.equal((guide.match(/<textarea\b/g)||[]).length,4);
   for(const [,field]of guide.matchAll(/<textarea[^>]*id="([^"]+)"/g))assert.ok(guide.includes(`for="${field}"`));
  }
  assert.match(html,/<noscript>/);assert.ok(html.includes(`id="trail-workbook-edition"`));
 }
});
test('All four pillars export complete localized chapter indexes with real native destinations',async()=>{
 const expected={work:17,'formula-1':9,gaming:9,life:9};
 for(const prefix of ['', '/zh'])for(const [pillar,count]of Object.entries(expected)){
  const html=await readFile(`out${prefix}/${pillar}.html`,'utf8'),rail=html.match(/<nav\b[^>]*class="pillar-reading-index pillar-chapter-index"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(rail,`${prefix}/${pillar}`);
  const lists=[...rail.matchAll(/<ol\b[^>]*>[\s\S]*?<\/ol>/g)];assert.equal(lists.length,pillar==='work'?4:3);const list=lists.map(m=>m[0]).join('');
  const ids=[...list.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,count);assert.equal(new Set(ids).size,count);
  for(const id of ids)assert.ok(html.includes(`id="${id}"`),`${prefix}/${pillar}#${id}`);
 }
});
