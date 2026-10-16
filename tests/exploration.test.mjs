import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

test('Gaming names are localized and curated exits preserve exact fish identity and new-tab disclosure',async()=>{
  for(const prefix of ['', 'zh/']) {
    const html=await readFile(`out/${prefix}gaming/windows-and-chance.html`,'utf8');
    const heading=html.match(/id="fishing-story-title"[\s\S]*?<\/h2>/)?.[0];
    assert.match(heading,prefix?/碧空之心/:/Skyfrond/);
    assert.ok(html.includes('https://fish.ffmomola.com/#/wiki/fishing/spot/315/fish/52009'));
    assert.ok(html.includes('https://ffxiv.consolegameswiki.com/wiki/Skyfrond'));
    assert.ok(html.includes('https://ff14.huijiwiki.com/wiki/物品:碧空之心'));
    const dock=html.match(/<section class="context-dock"[\s\S]*?<\/section>/)?.[0];
    assert.ok(dock);assert.equal([...dock.matchAll(/class="context-link"/g)].length,prefix ? 7 : 5);
    assert.equal([...dock.matchAll(/target="_blank" rel="noopener noreferrer"/g)].length,prefix ? 7 : 5);
    assert.doesNotMatch(dock,/<iframe|<script/);
  }
});

test('The bilingual atlas exports all real stories, locale discovery and sitemap entries',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', 'zh/']) {
    const html=await readFile(`out/${prefix}explore.html`,'utf8');
    assert.equal([...html.matchAll(/class="atlas-card"/g)].length,3);
    for(const route of ['work/kopi-and-co','formula-1/the-cost-of-a-stop','gaming/windows-and-chance']) assert.ok(html.includes(`href="/${prefix}${route}"`));
    assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com/${prefix}explore"`));
    assert.ok(sitemap.includes(`https://www.ronaldoli.com/${prefix}explore`));
  }
});

test('The sensitivity map is a static readable 6 × 7 table with no fabricated telemetry',async()=>{
  for(const prefix of ['', 'zh/']) {
    const html=await readFile(`out/${prefix}formula-1/the-cost-of-a-stop.html`,'utf8');
    const map=html.match(/<section class="sensitivity-map"[\s\S]*?<\/section>/)?.[0];
    assert.ok(map);assert.equal([...map.matchAll(/<button/g)].length,42);
    assert.match(map,/0\.58/);
    assert.match(map,/not an overtake|不预测超车/);
  }
});
