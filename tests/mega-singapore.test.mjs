import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
test('Mega navigation exports all four native disclosures, valid local routes and media in both languages', async()=>{
 for(const prefix of ['', '/zh']){
  const html=await readFile(`out${prefix||'/index'}.html`,'utf8');
  const header=html.match(/<header class="site-header">[\s\S]*?<\/header><main/)?.[0];assert.ok(header);
  for(const id of ['work','formula-1','gaming','life']){
   assert.equal((header.match(new RegExp(`data-mega="${id}"`,'g'))||[]).length,1);
   assert.ok(header.includes(`data-section="${id}"`));
   const disclosure=header.match(new RegExp(`<details[^>]*data-mega="${id}"[\\s\\S]*?</details>`))?.[0];
   assert.ok(disclosure); assert.match(disclosure,/name="site-sections"/);
   const summary=disclosure.match(/<summary[\s\S]*?<\/summary>/)?.[0];
   assert.ok(summary); assert.match(summary,/class="mega-toggle"/); assert.ok(!summary.includes('<a '));
   assert.ok(!summary.includes('⌄')); assert.match(disclosure,/class="mega-overview"/);
  }
  assert.equal((header.match(/class="mega-feature"/g)||[]).length,4);
  assert.equal((header.match(/class="mega-groups"/g)||[]).length,4);
  assert.ok(!header.includes('role="menubar"'));
  for(const [,href] of header.matchAll(/href="(\/[^"#?]*)/g)){
   const path=href==='/'?'/index':href; await access(`out${path}.html`);
  }
 }
});
test('Singapore hub and negotiation case join both editions, unique headings, discussion, search and sitemap',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh'])for(const path of ['/life/singapore','/work/negotiation','/life/notes/bugis-beyond-the-price']){
  const html=await readFile(`out${prefix}${path}.html`,'utf8');assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${prefix}${path}"`));assert.ok(sitemap.includes(`https://www.ronaldoli.com${prefix}${path}`));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  assert.ok(html.includes('id="comments"')); assert.ok(html.includes('class="save-reading'));
  const explore=await readFile(`out${prefix}/explore.html`,'utf8');assert.ok(explore.includes(`href="${prefix}${path}"`));
 }
 for(const prefix of ['', '/zh']){
  const hub=await readFile(`out${prefix}/life/singapore.html`,'utf8');const sceneCount=(hub.match(/class="singapore-scene"/g)||[]).length;assert.ok(sceneCount>=10);assert.equal((hub.match(/class="singapore-jump-link"/g)||[]).length,sceneCount);assert.equal((hub.match(/aria-pressed="(?:true|false)"/g)||[]).length>=4,true);
  const note=await readFile(`out${prefix}/life/notes/bugis-beyond-the-price.html`,'utf8');assert.match(note,/2026/);assert.match(note,/20/);
  const work=await readFile(`out${prefix}/work/negotiation.html`,'utf8');assert.match(work,/BMS5413/);assert.match(work,/虚构|fictional/);assert.match(work,/三人|three-person/);
 }
});
