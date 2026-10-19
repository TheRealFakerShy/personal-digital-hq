import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

test('Theatre snapshot reproduces the unchanged submitted source and deduplicates all outlet weeks',async()=>{
  execFileSync(process.execPath,['scripts/prepare-kopi-theatre.mjs','--check']);
  const data=JSON.parse(await readFile('lib/kopi-theatre-data.json','utf8')),source=await readFile(data.sourcePath);
  assert.equal(data.sourceSha256,createHash('sha256').update(source).digest('hex'));
  assert.equal(data.outlets.length,3);assert.equal(data.sourceRecords,3024);assert.equal(data.sourceFields,22);
  for(const outlet of data.outlets){assert.equal(outlet.weeks.length,4);assert.equal(outlet.products.length,6);assert.ok(outlet.products.every(row=>row.outletSales===outlet.weeks.at(-1).sales));}
});
test('Both episode routes export complete evidence, source links, progressive controls and matched metadata',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){
    const path=prefix+'/work/decision-theatre',html=await readFile('out'+path+'.html','utf8');
    assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));assert.ok(html.includes('rel="canonical" href="https://www.ronaldoli.com'+path+'"'));
    assert.match(html,/<noscript>/);assert.match(html,/class="theatre-script"/);assert.equal((html.match(/<caption>/g)||[]).length,6);
    assert.ok(html.includes('href="'+prefix+'/work/kopi-and-co"'));assert.match(html,/3,024|3,?024/);
    assert.equal((html.match(/class="theatre-progress"[^]*?<\/nav>/)?.[0].match(/<li\b/g)||[]).length,5);
    const start=html.match(/<button[^>]*class="theatre-primary"[^>]*>/)?.[0];assert.ok(start?.includes('disabled=""'));
    for(const [,href] of html.matchAll(/href="([^" ]+)"/g)){
      if(!/^\/(?:zh\/)?(?:work|cv|explore)(?:[\/#]|$)/.test(href))continue;
      const [route,fragment]=href.split('#'),target=await readFile('out'+route+'.html','utf8');if(fragment)assert.ok(target.includes('id="'+fragment+'"'),href);
    }
  }
});
test('Exhibit, original materials and case tools have reciprocal bilingual discovery',async()=>{
  for(const prefix of ['', '/zh']){
    for(const route of [prefix||'/index',prefix+'/work',prefix+'/explore',prefix+'/work/kopi-and-co']){
      const html=await readFile('out'+route+'.html','utf8');assert.ok(html.includes('href="'+prefix+'/work/decision-theatre"'),route);
    }
    for(const [route,target] of [['requirements-to-rules','rule-change-title'],['sustainable-education','cusd-lifecycle-title']]){
      const html=await readFile('out'+prefix+'/work/'+route+'.html','utf8');assert.ok(html.includes('class="material-next"'));assert.ok(html.includes('href="'+prefix+'/work/'+route+'#'+target+'"'));
    }
    const work=await readFile('out'+prefix+'/work.html','utf8');assert.match(work,/class="comparison-tool-link"/);
  }
});
