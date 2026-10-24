import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('Fishing sessions export a clearly labelled non-live example with complete exact visit times',async()=>{
  for(const prefix of ['', '/zh']){
    const html=await readFile('out'+prefix+'/gaming/fish-watch.html','utf8');assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes('id="fishing-session-title"'));assert.ok(html.includes('class="session-result"'));assert.ok(html.includes('class="session-visits"'));assert.ok(html.includes('class="session-track"'));assert.match(html,/FIXED EXAMPLE|固定示例/);assert.ok(html.includes('type="datetime-local"'));assert.ok(html.includes('type="number"'));assert.ok(html.includes('class="fish-watch-list"'));assert.ok(html.includes('id="fish-field-guide-title"'));assert.ok(html.includes('<noscript>'));assert.ok(html.includes('id="comments"'));
    const exportButton=html.match(/<button[^>]*>[^<]*(?:Export unstarted slots|导出尚未开始的安排)[^]*?<\/button>/)?.[0];assert.ok(exportButton?.includes('disabled=""'));
  }
});
test('Offline editions export complete native selection controls and reciprocal local discovery',async()=>{
  for(const prefix of ['', '/zh']){
    const life=await readFile('out'+prefix+'/life.html','utf8'),account=await readFile('out'+prefix+'/account.html','utf8');assert.ok(life.includes('id="note-anthology"'));assert.ok(life.includes('id="note-anthology-title"'));assert.ok(life.includes('class="anthology-order"'));assert.equal((life.match(/class="anthology-check"/g)||[]).length,JSON.parse(await readFile('out'+prefix+'/feed.json','utf8')).items.length);assert.match(life,/中英对照|Chinese \/ English/);assert.ok(account.includes('href="'+prefix+'/life#note-anthology"'));assert.ok(life.includes('id="note-subscription"'));assert.ok(life.includes('type="application/rss+xml"'));
    const work=await readFile('out'+prefix+'/work/service-planning.html','utf8');assert.ok(work.includes('href="'+prefix+'/gaming/fish-watch#fishing-session-title"'));
  }
});
test('New exported article headings and local links stay unique and keep public materials available',async()=>{
  for(const prefix of ['', '/zh'])for(const route of ['/life','/gaming/fish-watch','/work/service-planning']){
    const html=await readFile('out'+prefix+route+'.html','utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,route);
    for(const [,href]of html.matchAll(/href="([^" ]+)"/g)){if(!/^\/(?:zh\/)?(?:life|gaming\/fish-watch)#[a-z-]+(?:title)?$/.test(href))continue;const [path,anchor]=href.split('#'),target=await readFile('out'+path+'.html','utf8');assert.ok(target.includes('id="'+anchor+'"'),href);}
  }
});
