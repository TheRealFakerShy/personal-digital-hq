import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Both exploration exports expose eight native guides and twenty-four guided source links without JavaScript',async()=>{
 for(const prefix of ['', '/zh']){
  const html=await readFile(`out${prefix}/explore.html`,'utf8');
  const guides=[...html.matchAll(/<details id="field-trail-([a-z-]+)"[\s\S]*?<\/details>/g)];
  assert.equal(guides.length,8);assert.equal(new Set(guides.map(g=>g[1])).size,8);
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
 const expected={work:16,'formula-1':8,gaming:9,life:9};
 for(const prefix of ['', '/zh'])for(const [pillar,count]of Object.entries(expected)){
  const html=await readFile(`out${prefix}/${pillar}.html`,'utf8'),rail=html.match(/<nav\b[^>]*class="pillar-reading-index pillar-chapter-index"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(rail,`${prefix}/${pillar}`);
  const list=rail.match(/<ol>[\s\S]*?<\/ol>/)?.[0];assert.ok(list);
  const ids=[...list.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,count);assert.equal(new Set(ids).size,count);
  for(const id of ids)assert.ok(html.includes(`id="${id}"`),`${prefix}/${pillar}#${id}`);
 }
});
