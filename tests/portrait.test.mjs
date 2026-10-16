import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

test('The public portrait retains all four grounded perspectives and real localized exits in static output',async()=>{
  for(const prefix of ['', '/zh']) {
    const html=await readFile('out'+prefix+'/about.html','utf8');
    const portrait=html.match(/<section class="portrait-studio"[\s\S]*?<section class="about-identities"/)[0];
    assert.equal([...portrait.matchAll(/class="portrait-panel"/g)].length,4);
    assert.doesNotMatch(portrait,/<section[^>]+hidden/);
    for(const [,path,hash] of portrait.matchAll(/href="([^"#]+)(?:#([^"]+))?"/g)) {
      const pathname=new URL(path.replaceAll('&amp;','&'),'https://www.ronaldoli.com').pathname;
      const target=await readFile('out'+pathname+'.html','utf8');
      if(hash)assert.ok(target.includes(`id="${hash}"`),path+'#'+hash);
      assert.equal(path.startsWith('/zh/'),Boolean(prefix));
    }
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
    assert.equal(new Set(ids).size,ids.length);
    const home=await readFile(`out/${prefix?'zh':'index'}.html`,'utf8');
    for(const id of ['work','formula-1','gaming','life'])assert.ok(home.includes(`href="${prefix}/about#portrait-${id}"`));
    assert.match(home,/aria-controls="quick-navigator"/);
    assert.doesNotMatch(html,/<iframe/);
  }
});
