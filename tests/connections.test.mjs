import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

test('Every connected-reading passage resolves to a real localized static section',async()=>{
  for(const prefix of ['', 'zh/']) {
    const atlas=await readFile(`out/${prefix}explore.html`,'utf8');
    assert.match(atlas,/id="concept-atlas-title"/);assert.match(atlas,/id="reading-trails-title"/);assert.match(atlas,/id="reading-list"/);
    const connections=atlas.match(/class="concept-atlas"[\s\S]*class="atlas-laboratory"/)[0];
    for(const [,path,id] of connections.matchAll(/href="(\/(?:zh\/)?(?:work\/kopi-and-co|formula-1\/the-cost-of-a-stop|gaming\/windows-and-chance))#([a-z-]+)"/g)) {
      const html=await readFile('out'+path+'.html','utf8');assert.ok(html.includes(`id="${id}"`),path+'#'+id);
      assert.equal(path.startsWith('/zh/'),Boolean(prefix));
    }
    assert.equal([...connections.matchAll(/class="concept-static"/g)].length,1);
    for(const route of ['work/kopi-and-co','formula-1/the-cost-of-a-stop','gaming/windows-and-chance']) {
      const html=await readFile(`out/${prefix}${route}.html`,'utf8');
      assert.match(html,/class="article-concept-grid"/);assert.match(html,/aria-labelledby="article-connections-title"/);
      const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
      assert.doesNotMatch(html,/<iframe/);
    }
  }
});
