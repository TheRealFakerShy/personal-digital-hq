import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Orbit Studio exports both complete editions with native discovery, chapters and related entrances',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){
    const route=`${prefix}/life/orbit-studio`,html=await readFile(`out${route}.html`,'utf8');
    assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${route}"`));assert.ok(sitemap.includes(`https://www.ronaldoli.com${route}`));
    for(const id of ['context','lab','reading','experiments','connections','method'])assert.ok(html.includes(`id="orbit-${id}-title"`));
    assert.ok(html.includes('data-testid="orbit-turns"'));assert.ok(html.includes('data-testid="orbit-trace"'));assert.ok(html.includes('https://mathworld.wolfram.com/Epitrochoid.html'));
    assert.equal((html.match(/id="orbit-preset-\d"/g)||[]).length,6);
    for(const page of ['/life','/gaming','/explore']){const other=await readFile(`out${prefix}${page}.html`,'utf8');assert.ok(other.includes(`href="${route}"`),`${prefix}${page}`);}
    assert.match(html,/1600/);assert.doesNotMatch(html,/NaN|Infinity/);
  }
});
