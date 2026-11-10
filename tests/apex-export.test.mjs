import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Apex Circuit exports both editions, original track, complete instructions and discovery',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');for(const prefix of ['', '/zh']){const path=prefix+'/formula-1/apex-circuit',html=await readFile('out'+path+'.html','utf8');assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));for(const id of ['play','drive','circuits','connect','save','engine'])assert.ok(html.includes(`id="apex-${id}-title"`));assert.ok(html.includes('data-testid="apex-game"'));assert.ok(html.includes('https://webrtc.org/getting-started/peer-connections'));assert.ok(html.includes(prefix?'启用 JavaScript 后可驾驶赛车':'Enable JavaScript to race'));assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));for(const source of ['/formula-1','/explore'])assert.ok((await readFile('out'+prefix+source+'.html','utf8')).includes(`href="${path}"`));assert.doesNotMatch(html,/NaN|Infinity/);}
});
