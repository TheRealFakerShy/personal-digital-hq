import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
test('Both start-game editions export complete rules, initial controls, discovery and shared discussion',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh']){
  const path=prefix+'/life/start-sequence',html=await readFile('out'+path+'.html','utf8');
  assert.equal((html.match(/<h1\b/g)||[]).length,1);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
  assert.ok(html.includes('rel="canonical" href="https://www.ronaldoli.com'+path+'"'));assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));assert.ok(html.includes('data-discussion-path="/life/start-sequence"'));assert.ok(html.includes('class="save-reading'));
  assert.equal((html.match(/<div class="start-light-rig"[^]*?<\/div><p/)?.[0].match(/<i/g)||[]).length,10);assert.match(html,/<noscript>/);assert.match(html,/class="start-response"[^>]*disabled=""/);assert.match(html,/<table/);
  for(const parent of ['/formula-1','/gaming','/life/play','/explore'])assert.ok((await readFile('out'+prefix+parent+'.html','utf8')).includes('href="'+path+'"'));
 }
});
test('The urban notebook exhibits three real source figures with intrinsic dimensions, native zoom links and no private source URL',async()=>{
 const figures=[['needs-to-goals',1485,831],['cost-performance',1194,1212],['decision-sensitivity',1389,552]];
 for(const prefix of ['', '/zh']){
  const html=await readFile('out'+prefix+'/work/urban-systems.html','utf8');assert.ok(html.includes('id="greenway-gallery-title"'));assert.ok(html.includes('data-reading-section=""'));
  for(const [id,width,height] of figures){const src='/work/greenway/'+id+'.webp';assert.ok(html.includes('href="'+src+'"'));assert.match(html,new RegExp('<img(?=[^>]*src="'+src+'")[^>]*width="'+width+'"[^>]*height="'+height+'"'));assert.ok((await stat('out'+src)).size>10000);}
  const drawers=html.match(/<\/section><div class="greenway-drawers">([^]*?)<\/div><footer>/)?.[1];
  assert.equal((drawers?.match(/<details\b/g)||[]).length,2);assert.doesNotMatch(html,/15zPs09gRhmnJ|docs\.google\.com/);assert.match(html,/模拟|simulated/);assert.match(html,/原图|original/);
 }
});
