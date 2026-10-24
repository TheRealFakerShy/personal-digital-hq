import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Work project routes and the latest NUS reflection export complete localized reading paths',async()=>{
 const slug='what-to-build-with-stronger-tools';
 for(const prefix of ['', '/zh']){
  const work=await readFile(`out${prefix}/work.html`,'utf8');
  assert.equal((work.match(/class="route-desk-panel"/g)||[]).length,9);assert.equal((work.match(/class="route-desk-steps"/g)||[]).length,9);
  const cache=new Map();
  for(const block of work.matchAll(/<ol class="route-desk-steps">([\s\S]*?)<\/ol>/g))for(const [,href]of block[1].matchAll(/href="([^"]+)"/g)){
   const [path,hash]=href.split('#');assert.equal(path.startsWith('/zh/'),Boolean(prefix));
   if(!cache.has(path))cache.set(path,await readFile('out'+path+'.html','utf8'));const target=cache.get(path);
   if(hash){const id=hash.startsWith('piece=')?'piece-'+new URLSearchParams(hash).get('piece'):hash;assert.ok(target.includes(`id="${id}"`),href);}
  }
  assert.ok(work.includes(`href="${prefix}/life/notes/${slug}"`));assert.match(work,/<noscript>/);
  const note=await readFile(`out${prefix}/life/notes/${slug}.html`,'utf8');assert.ok(note.includes(`href="${prefix}/work#work-case-connections-title"`));assert.ok(note.includes('id="comments"'));
  const singapore=await readFile(`out${prefix}/life/singapore.html`,'utf8');assert.ok(singapore.includes(`href="${prefix}/life/notes/${slug}"`));
  for(const html of [work,note,singapore]){const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);}
 }
});
