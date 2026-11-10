import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Bayes Lens exports complete bilingual articles, default calculation and native discovery',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){
    const route=prefix+'/work/bayes-lens',html=await readFile(`out${route}.html`,'utf8');assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${route}"`));assert.ok(sitemap.includes('https://www.ronaldoli.com'+route));
    for(const id of ['context','lab','reading','experiments','connections','method'])assert.ok(html.includes(`id="bayes-${id}-title"`));assert.ok(html.includes('18.67%'));assert.ok(html.includes('data-testid="bayes-posterior"'));assert.ok(html.includes('data-testid="bayes-tp"'));assert.ok(html.includes('https://www.itl.nist.gov/div898/handbook/apr/section2/apr1a.htm'));
    for(const page of ['/work','/explore','/work/evidence-studio']){const other=await readFile(`out${prefix}${page}.html`,'utf8');assert.ok(other.includes(`href="${route}"`),prefix+page);}
    assert.ok(html.includes(`${prefix}/explore?lens=signals#cross-lens`));assert.doesNotMatch(html,/NaN|Infinity/);
  }
});
test('cross-domain signal route is appended without changing the previous default or note identity scheme',async()=>{
  const source=await readFile('lib/cross-lens.ts','utf8');assert.match(source,/id: "evidence"/);assert.ok(source.indexOf('id: "evidence"')<source.indexOf('id:"signals"'));
  for(const prefix of ['', '/zh']){const html=await readFile(`out${prefix}/explore.html`,'utf8');assert.ok(html.includes(prefix+'/work/bayes-lens'));assert.ok(html.includes(prefix+'/formula-1/telemetry'));assert.ok(html.includes(prefix+'/gaming/raid-desk'));assert.ok(html.includes(prefix+'/life/city-observatory'));}
});
