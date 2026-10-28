import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Paired reading exports complete default comparison, source routes and identities in both editions',async()=>{
 const sitemap=await readFile('out/sitemap.xml','utf8');
 for(const prefix of ['', '/zh']){
  const path=prefix+'/work/project-comparison',html=await readFile('out'+path+'.html','utf8');
  assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));
  assert.equal((html.match(/class="pair-perspective"/g)||[]).length,4);assert.equal((html.match(/class="pair-observation"/g)||[]).length,8);assert.equal((html.match(/class="pair-portfolio"/g)||[]).length,2);
  const projectSelectors=[...html.matchAll(/<select(?![^>]*data-display-setting)[^>]*>([\s\S]*?)<\/select>/g)];assert.equal(projectSelectors.length,2);assert.equal(projectSelectors.reduce((count,match)=>count+(match[1].match(/<option /g)||[]).length,0),18);assert.match(html,/<noscript>/);assert.ok(html.includes('id="comments"'));assert.match(html,/class="save-reading/);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  for(const [,href]of html.matchAll(/href="((?:\/zh)?\/work[^"#]*)(?:#([^"]*))?"/g)){const target=await readFile('out'+href+'.html','utf8');assert.ok(target.length>0);}
  const work=await readFile('out'+prefix+'/work.html','utf8');assert.ok(work.includes(`href="${path}"`));const explore=await readFile('out'+prefix+'/explore.html','utf8');assert.ok(explore.includes(`href="${path}"`));
 }
});
test('The October retrospective is readable and connected through journal, feeds, Singapore and source guide',async()=>{
 for(const prefix of ['', '/zh']){
  const path=prefix+'/life/notes/old-projects-new-questions',html=await readFile('out'+path+'.html','utf8');assert.equal((html.match(/class="note-paragraph"/g)||[]).length,7);assert.ok(html.includes(`href="${prefix}/work/project-comparison"`));assert.match(html,/2026-10-25/);assert.ok(html.includes('id="comments"'));
  for(const page of ['/life','/life/singapore','/explore'])assert.ok((await readFile('out'+prefix+page+'.html','utf8')).includes(`href="${path}"`));
  const feed=JSON.parse(await readFile('out'+prefix+'/feed.json','utf8'));assert.ok(feed.items.some(item=>item.url==='https://www.ronaldoli.com'+path));
 }
});
