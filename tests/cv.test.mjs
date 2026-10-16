import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Both full CV editions export in both interface languages, without direct contact data or PDF downloads',async()=>{
  const data=JSON.parse(await readFile('lib/cv-pages.json','utf8'));
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']) for(const [edition,lang] of [['english','en'],['chinese','zh']]) {
    const path=prefix+'/cv/'+edition;
    const html=await readFile('out'+path+'.html','utf8');
    assert.ok(html.includes('href="https://www.ronaldoli.com'+path+'"'));
    assert.ok(html.includes('href="'+(prefix?'':'/zh')+'/cv/'+edition+'"'));
    assert.ok(sitemap.includes('https://www.ronaldoli.com'+path));
    assert.equal(data[lang].pages.length,4);
    for(const p of data[lang].pages) {
      assert.ok(html.includes(p.image));
      const bytes=await readFile('out'+p.image);
      assert.equal(bytes.subarray(0,4).toString(),'RIFF');
      assert.equal(bytes.subarray(8,12).toString(),'WEBP');
      assert.ok(bytes.length>10000);
    }
    assert.doesNotMatch(html,/@gmail\.com|136\s*8111\s*9124|href="[^"]*\.pdf|\sdownload(?:=|>)/);
    assert.match(html,/2026.08.06/);
  }
  assert.match(data.en.pages.map(x=>x.blocks.join('\n')).join('\n'),/Honeywell[\s\S]*CAREER INTERESTS/);
  assert.match(data.zh.pages.map(x=>x.blocks.join('\n')).join('\n'),/霍尼韦尔[\s\S]*求职方向/);
});

test('Chinese race prose localizes names, and the podcast requires opt-in',async()=>{
  const html=await readFile('out/zh/formula-1/the-cost-of-a-stop.html','utf8');
  assert.match(html,/马克斯·维斯塔潘（Max Verstappen）/);
  assert.match(html,/刘易斯·汉密尔顿（Lewis Hamilton）/);
  assert.match(html,/可调尾翼系统（DRS）/);
  assert.match(html,/id="decision-title"/);
  assert.doesNotMatch(html,/<iframe/);
  assert.match(html,/podcasts\.apple\.com/);
});
