import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Both interests export complete phase observations and fixed-deadline sensitivity without duplicate anchors',async()=>{
 for(const prefix of ['', '/zh']){
  const telemetry=await readFile('out'+prefix+'/formula-1/telemetry.html','utf8');assert.ok(telemetry.includes('class="sector-phase"'));assert.ok(telemetry.includes('class="phase-chart"'));assert.equal((telemetry.match(/class="phase-sample-time"/g)||[]).length,2);assert.ok(telemetry.includes('sector-time')||telemetry.includes('分段'));
  const fishing=await readFile('out'+prefix+'/gaming/fish-watch.html','utf8');assert.ok(fishing.includes('class="session-sensitivity"'));const table=fishing.match(/<table class="sensitivity-table">([\s\S]*?)<\/table>/)?.[1];assert.ok(table);assert.equal((table.match(/<button\b/g)||[]).length,25);assert.ok(fishing.includes('id="sensitivity-inspection-title"'));assert.ok(fishing.includes('2026.10.16'));
  for(const html of [telemetry,fishing]){const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);}
 }
});
