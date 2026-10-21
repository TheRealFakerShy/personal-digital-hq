import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('Both resource labs export seven complete baseline activities and separate duration/resource records',async()=>{
  for(const prefix of ['', '/zh']){
    const html=await readFile('out'+prefix+'/work/service-planning.html','utf8');assert.ok(html.includes('id="crew-lab-title"'));assert.ok(html.includes('class="crew-priority"'));assert.equal((html.match(/class="crew-timeline-row"/g)||[]).length,7);assert.equal((html.match(/class="decision-recorder"/g)||[]).length,2);assert.ok(html.includes('class="crew-utilisation"'));assert.match(html,/<noscript>/);
    const crew=html.slice(html.indexOf('class="crew-lab"'),html.indexOf('class="crew-lab"')+20000);assert.ok(crew.includes('<table>'));assert.ok(crew.includes('portal.fis.tum.de'));assert.ok(html.includes('aria-labelledby="crew-lab-title"'));
    const theatre=await readFile('out'+prefix+'/work/decision-theatre.html','utf8');assert.ok(theatre.includes('href="'+prefix+'/work/service-planning#crew-lab-title"'));
  }
});
test('Horizon scans export 36 disabled-first-render controls and full numeric comparison tables',async()=>{
  for(const prefix of ['', '/zh']){
    const html=await readFile('out'+prefix+'/formula-1/pit-wall.html','utf8');assert.ok(html.includes('id="pit-horizon-title"'));const grid=html.match(/class="horizon-grid"[^]*?<\/div>/)?.[0];assert.ok(grid);assert.equal((grid.match(/<button\b/g)||[]).length,36);assert.equal((grid.match(/disabled=""/g)||[]).length,36);assert.ok(html.includes('class="horizon-legend"'));assert.ok(html.includes('class="horizon-bands"'));
    const section=html.slice(html.indexOf('class="pit-horizon"'),html.indexOf('class="pit-horizon"')+60000);assert.ok(section.includes('<table>'));assert.ok(section.includes('<td>'));assert.ok(section.includes('maximum regret')||section.includes('最大遗憾值'));
  }
});
test('Both language subscriptions keep native feed links and add an accessible copy control',async()=>{
  for(const prefix of ['', '/zh']){
    const html=await readFile('out'+prefix+'/life.html','utf8');assert.ok(html.includes('class="feed-copy"'));assert.ok(html.includes('href="https://www.ronaldoli.com'+prefix+'/feed.xml"'));const copy=html.match(/class="feed-copy"[^]*?<\/button>/)?.[0];assert.ok(copy?.includes('disabled=""'));assert.ok(html.includes('type="application/rss+xml"'));
  }
});
