import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Stint Studio exports both complete editions, native timing tables, chapters and bridge settings',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){const path=prefix+'/formula-1/stint-studio',html=await readFile(`out${path}.html`,'utf8');assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));for(const id of ['context','lab','reading','experiments','connections','method'])assert.ok(html.includes(`id="stint-${id}-title"`));assert.ok(html.includes('data-testid="stint-gap"'));assert.ok(html.includes('F1 · Glossary'));assert.doesNotMatch(html,/NaN|Infinity/);
    for(const page of ['/formula-1','/explore']){const source=await readFile(`out${prefix}${page}.html`,'utf8');assert.ok(source.includes(`href="${path}"`));}
    const pit=await readFile(`out${prefix}/formula-1/pit-wall.html`,'utf8'),href=[...pit.matchAll(/href="([^"]+)"/g)].map(m=>m[1]).find(h=>h.startsWith(path+'#stint='));assert.ok(href);const settings=JSON.parse(decodeURIComponent(href.split('#stint=')[1])).settings;assert.equal(settings.laps,22);assert.equal(settings.pitLoss,20);assert.equal(settings.a.stop,6);assert.equal(settings.b.stop,10);
  }
});
