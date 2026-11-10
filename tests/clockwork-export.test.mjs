import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Clockwork Trails exports both complete editions, accessible boards and native game entrances',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){const route=prefix+'/gaming/clockwork-trails',html=await readFile(`out${route}.html`,'utf8');assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${route}"`));assert.ok(sitemap.includes('https://www.ronaldoli.com'+route));for(const id of ['context','lab','reading','experiments','connections','method'])assert.ok(html.includes(`id="trails-${id}-title"`));assert.equal((html.match(/data-cell="\d+"/g)||[]).length,49);assert.ok(html.includes('Princeton'));assert.ok(html.includes('data-testid="trails-time"'));
    for(const page of ['/gaming','/life/play','/explore']){const other=await readFile(`out${prefix}${page}.html`,'utf8');assert.ok(other.includes(`href="${route}"`),prefix+page);}assert.doesNotMatch(html,/NaN|Infinity/);
    const play=await readFile(`out${prefix}/life/play.html`,'utf8');for(const id of ['layer-game-title','signal-game','trails-entry-title'])assert.ok(play.includes(`id="${id}"`));assert.ok(play.includes(`href="${prefix}/life/start-sequence"`));
  }
});
