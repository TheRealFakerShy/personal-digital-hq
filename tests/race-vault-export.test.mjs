import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('both Race Vault exports contain replay controls, six reading chapters and discovery routes',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');for(const prefix of ['', '/zh']){const path=prefix+'/formula-1/race-vault',html=await readFile('out'+path+'.html','utf8');assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));for(const id of ['lab','reading','drills','challenge','connections','keep'])assert.ok(html.includes(`id="vault-${id}-title"`));assert.ok(html.includes('data-testid="race-vault-lab"'));assert.ok(html.includes('data-testid="vault-speed"'));assert.ok(html.includes('Vector'));assert.ok(html.includes('Nova'));assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));for(const source of ['/formula-1','/explore'])assert.ok((await readFile('out'+prefix+source+'.html','utf8')).includes(`href="${path}"`));assert.doesNotMatch(html,/NaN|Infinity/);}
});
