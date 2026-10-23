import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('The independent atlas preserves a native directory fallback beside all existing section disclosures',async()=>{
 for(const prefix of ['', '/zh']){
  const html=await readFile(`out${prefix}/work.html`,'utf8');
  const trigger=html.match(/<a[^>]*class="utility-button atlas-trigger"[\s\S]*?<\/a>/)?.[0];
  assert.ok(trigger);assert.ok(trigger.includes(`href="${prefix}/explore"`));assert.match(trigger,/aria-haspopup="dialog"/);assert.equal((trigger.match(/<i>/g)||[]).length,3);
  for(const id of ['work','formula-1','gaming','life'])assert.ok(html.includes(`data-mega="${id}"`));
  assert.ok(!html.includes('class="site-atlas"'),'the modal is progressively mounted outside the header');
 }
});
test('Both brand studies export complete source context, three native reading routes and shared discovery',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh']){
  const path=prefix+'/work/from-grid-to-bricks',html=await readFile('out'+path+'.html','utf8');
  assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));assert.ok(sitemap.includes(`https://www.ronaldoli.com${path}`));
  for(const id of ['play','build','collect'])assert.ok(html.includes(`data-mode="${id}"`));
  assert.equal((html.match(/class="participation-route"/g)||[]).length,3);assert.match(html,/<noscript>/);assert.ok(html.includes('id="comments"'));assert.ok(html.includes('class="save-reading'));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  for(const source of ['lego&amp;f1-product-announcement','lego-f1-drivers-parade','lego-drivers-parade-british-gp-silverstone-2026'])assert.ok(html.includes(source));
  assert.ok(!html.includes('Top Gear'));assert.ok(!html.includes('.pptx'));
  for(const route of ['/work','/formula-1','/life/singapore','/explore']){const page=await readFile('out'+prefix+route+'.html','utf8');assert.ok(page.includes(`href="${path}"`));}
  const explore=await readFile('out'+prefix+'/explore.html','utf8');assert.ok(explore.includes('id="field-trail-participation"'));
 }
});
