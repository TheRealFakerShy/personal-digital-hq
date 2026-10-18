import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Rule comparison and handoff export complete default results with matched discovery',async()=>{
  for(const prefix of ['', '/zh']){
    const html=await readFile(`out${prefix}/work/requirements-to-rules.html`,'utf8');
    for(const id of ['rule-change-title','requirements-handoff-title']){assert.ok(html.includes(`id="${id}"`));assert.ok(html.includes(`href="#${id}"`));}
    const table=html.match(/<table class="rule-comparison-table">([\s\S]*?)<\/table>/)?.[1];assert.ok(table);assert.equal((table.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr\b/g)||[]).length,6);assert.equal((table.match(/data-changed="true"/g)||[]).length,1);
    assert.match(html,/<noscript>/);assert.match(html,/class="rule-editor"[^>]*novalidate=""/i);assert.equal((html.match(/class="rule-presets"[\s\S]*?<\/div>/)?.[0].match(/<button/g)||[]).length,4);
    const home=await readFile(prefix?'out/zh/work.html':'out/work.html','utf8');assert.ok(home.includes(`href="${prefix}/work/requirements-to-rules#rule-change-title"`));
    assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${prefix}/work/requirements-to-rules"`));
  }
});
