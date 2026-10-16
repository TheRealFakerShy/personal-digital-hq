import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const articles={work:'work/kopi-and-co','formula-1':'formula-1/the-cost-of-a-stop',gaming:'gaming/windows-and-chance'};

test('All eight article exports contain valid native chapter links and a named reading guide',async()=>{
  for(const prefix of ['', 'zh/']) for(const path of [...Object.values(articles),'work/sustainable-education']) {
    const html=await readFile(`out/${prefix}${path}.html`,'utf8');
    const guide=html.match(/<aside[^>]*class="reading-guide"[\s\S]*?<\/aside>/)?.[0];
    assert.ok(guide);
    for(const [,id] of guide.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`),`${prefix}${path}: ${id}`);
    assert.match(guide,/aria-label="(?:Article sections|文章章节)"/);
    assert.match(guide,/>(?:INDEX|目录)</);
  }
});

test('Social cards are real 1200 × 630 PNGs with localized canonical Open Graph and Twitter metadata',async()=>{
  for(const [kind,path] of Object.entries(articles)) for(const locale of ['en','zh']) {
    const html=await readFile(`out/${locale==='zh'?'zh/':''}${path}.html`,'utf8');
    const image=`https://www.ronaldoli.com/social/${kind}-${locale}.png`;
    assert.ok(html.includes(`property="og:image" content="${image}"`));
    assert.ok(html.includes(`name="twitter:image" content="${image}"`));
    assert.ok(html.includes(`property="og:url" content="https://www.ronaldoli.com/${locale==='zh'?'zh/':''}${path}"`));
    assert.match(html,/name="twitter:card" content="summary_large_image"/);
    assert.ok(html.includes(`property="og:locale" content="${locale==='zh'?'zh_CN':'en_US'}"`));
    const png=await readFile(`out/social/${kind}-${locale}.png`);
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
    assert.ok(png.length<180000);
  }
});
