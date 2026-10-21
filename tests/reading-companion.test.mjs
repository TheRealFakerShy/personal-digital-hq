import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('Each pillar exports its three source-linked reading terms in native disclosures',async()=>{
 const ids={work:['baseline','critical-path','verification'],'formula-1':['undercut','pit-loss','telemetry-alignment'],gaming:['fish-window','fish-intuition','independent-attempts'],life:['air-indicators','utc-local','local-account']};
 for(const prefix of ['', '/zh'])for(const [topic,terms] of Object.entries(ids)){
  const html=await readFile('out'+prefix+'/'+topic+'.html','utf8');assert.ok(html.includes('id="'+topic+'-companion"'));assert.match(html,/class="companion-folder"/);for(const id of terms)assert.ok(html.includes('id="term-'+id+'"'));
  assert.equal((html.match(/class="companion-question"/g)||[]).length,3);assert.match(html,/<noscript>/);assert.doesNotMatch(html,/<iframe\b/);
 }
});
test('All seven project reviews retain individual contribution, originals, collections and complete next-step paths',async()=>{
 for(const prefix of ['', '/zh']){const html=await readFile('out'+prefix+'/work.html','utf8');assert.equal((html.match(/class="project-revisit"/g)||[]).length,7);assert.ok(html.includes('href="'+prefix+'/work#term-verification"'));assert.match(html,/id="project-honeywell"/);assert.match(html,/id="project-citi-bike"/);assert.match(html,/15–25/);assert.match(html,/10–20%/);}
});
