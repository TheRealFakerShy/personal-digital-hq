import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Race field note is discoverable in both languages and links to complete local tools',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){
    const path=prefix+'/life/notes/after-the-chequered-flag',html=await readFile('out'+path+'.html','utf8');
    assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));assert.ok(html.includes('rel="canonical" href="https://www.ronaldoli.com'+path+'"'));
    assert.equal((html.match(/class="note-paragraph"/g)||[]).length,6);
    for(const route of ['/formula-1/the-cost-of-a-stop','/formula-1/telemetry']){assert.ok(html.includes('href="'+prefix+route+'"'));await readFile('out'+prefix+route+'.html','utf8');}
    for(const page of [prefix+'/life',prefix+'/explore',prefix||'/index']){const document=await readFile('out'+page+'.html','utf8');assert.ok(document.includes('href="'+path+'"'));}
    const life=await readFile('out'+prefix+'/life.html','utf8');assert.match(life,/class="journal-share"/);assert.match(life,/class="journal-share"[^]*?disabled=""/);
    const fish=await readFile('out'+prefix+'/gaming/fish-watch.html','utf8');assert.equal((fish.match(/<strong>0<\/strong><span>/g)||[]).length,5);assert.match(fish,/class="notebook-review-controls"/);
  }
});
