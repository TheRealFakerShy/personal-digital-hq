import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('UpClose exports source-linked bilingual research, complete reading identities and a working default brief',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){
    const path=prefix+'/work/upclose',html=await readFile('out'+path+'.html','utf8'),text=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]+>/g,' ');
    assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));
    for(const id of ['origin','evidence','journey','formats','brief','sources'])assert.ok(html.includes(`id="upclose-${id}"`));
    assert.equal((html.match(/class="upclose-finding"/g)||[]).length,7);assert.equal((html.match(/class="upclose-step"/g)||[]).length,6);
    assert.match(text,/6\s*\/\s*68/);assert.match(text,/3\s*\/\s*68/);assert.match(text,/54\s*\/\s*69/);assert.match(text,/27\s*\/\s*69/);
    assert.ok(html.includes('id="comments"'));assert.match(html,/class="save-reading/);assert.match(html,/download="ljl-career-brief-/);assert.doesNotMatch(html,/A0\d{6}[A-Z]/);
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
    for(const page of ['/work','/explore','/life/singapore'])assert.ok((await readFile('out'+prefix+page+'.html','utf8')).includes(`href="${path}"`));
  }
});
test('The new Singapore note reaches its case, the journal and both feeds',async()=>{
  for(const prefix of ['', '/zh']){
    const path=prefix+'/life/notes/beyond-the-job-title',html=await readFile('out'+path+'.html','utf8');assert.equal((html.match(/class="note-paragraph"/g)||[]).length,7);assert.ok(html.includes(`href="${prefix}/work/upclose"`));
    for(const page of ['/life','/explore'])assert.ok((await readFile('out'+prefix+page+'.html','utf8')).includes(`href="${path}"`));
    const feed=JSON.parse(await readFile('out'+prefix+'/feed.json','utf8'));assert.ok(feed.items.some(item=>item.url==='https://www.ronaldoli.com'+path));
  }
});
