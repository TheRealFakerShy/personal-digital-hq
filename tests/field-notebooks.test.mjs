import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Race explorer exports reciprocal localized discovery, a complete default figure and opt-in history',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){const html=await readFile(`out${prefix}/formula-1/telemetry.html`,'utf8');assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${prefix}/formula-1/telemetry"`));assert.ok(sitemap.includes(`https://www.ronaldoli.com${prefix}/formula-1/telemetry`));assert.match(html,/class="telemetry-sector-table"/);assert.match(html,/1:36.201/);assert.match(html,/1:35.202/);assert.match(html,/class="explorer-remote"/);assert.equal((html.match(/<h1/g)||[]).length,1);}
});
test('Prototype is self-contained and isolated, with authored entry points in both languages',async()=>{
  const original=await readFile('public/work/kopi-and-co/prototype.html','utf8');assert.match(original,/connect-src 'none'/);assert.doesNotMatch(original,/<(?:link|script|img)[^>]*(?:href|src)=["']https?:/);assert.doesNotMatch(original,/fetch\(|XMLHttpRequest|document\.cookie|localStorage/);
  for(const prefix of ['', '/zh']){const html=await readFile(`out${prefix}/work/kopi-and-co.html`,'utf8');assert.match(html,/id="kopi-live-heading"/);assert.doesNotMatch(html,/<iframe/);assert.match(html,/download="Kopi-Co-group-prototype.html"/);const fish=await readFile(`out${prefix}/gaming/fish-watch.html`,'utf8');assert.match(fish,/id="fishing-notebook"/);assert.match(fish,/fish-journal-panel/);}
});
