import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Catalog,recommend,objective} from '../public/prism/core.js';
import {potencyPreview} from '../public/prism/potency-preview.js';
import {ruleFor,allocationsFor} from '../public/prism/relic-rules.js';
import {fallbackIconURL} from '../public/prism/icon-loader.js';
const m=JSON.parse(fs.readFileSync(new URL('../public/prism/data/manifest.json',import.meta.url))),load=p=>JSON.parse(gunzipSync(fs.readFileSync(new URL('../public/prism/data/'+p,import.meta.url))));
const c=new Catalog({...load(m.common.file),items:load(m.chunks[m.jobs.BLM].file)});
const before=JSON.parse(fs.readFileSync(new URL('./fixtures/prism-v091-search.json',import.meta.url)));
test('BLM 90/i635 2.50 search escapes the recorded low-Crit basin without changing the score formula',async()=>{
 const r=await recommend(c,before.scenario,before.options),best=r.results[0];
 const prior=before.rows.map(x=>objective(c,r.scenario,c.preview(r.scenario,x.entries)));
 assert.ok(best.score>Math.max(...prior),'Improve on both old low-Crit and Crit starts');
 assert.equal(best.rotation_gcd,2.5);assert.equal(best.preview.missing.length,0);
 assert.ok(ruleFor(c,c.items.get(best.entries.mainhand.id),'BLM'));
 for(const row of r.results){
  assert.equal(row.comparison.reference_score,objective(c,r.scenario,row.preview));
  assert.equal(row.comparison.expected_hit,potencyPreview(c,r.scenario,row.preview,{potency:100}).damage.expected);
  for(const[slot,x]of Object.entries(row.entries)){const rule=ruleFor(c,c.items.get(x.id),'BLM');if(!rule||rule.manualOnly)continue;for(const customStats of allocationsFor(rule)){const p=c.preview(r.scenario,{...row.entries,[slot]:{...x,customStats}},row.food_id);if(p.effects.gcd_SPS===2.5)assert.ok(objective(c,r.scenario,p)<=row.score+1e-7,'Retain full-set relic allocation quality');}}
 }
});
test('icon fallback preserves the exact game icon identity and rejects unrelated URLs',()=>{
 assert.equal(fallbackIconURL('https://v2.xivapi.com/api/asset?path=ui/icon/026000/026557.tex&format=png'),'https://xivapi.com/i/026000/026557.png');
 for(const src of ['https://example.com/a.png','https://v2.xivapi.com/api/asset?path=../private','not a URL'])assert.equal(fallbackIconURL(src),null);
});
