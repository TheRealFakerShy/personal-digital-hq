import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const compile=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const csv={};new Function('exports',compile(await readFile('lib/csv-row.ts','utf8')))(csv);
const m={};new Function('exports','require',compile(await readFile('lib/bayes-lens.ts','utf8')))(m,()=>csv);
const {defaultBayes,bayesPresets,bayesResult,bayesHash,bayesRecipe,bayesCsv,bayesNotes,readBayes,validBayes,bayesCurve,bayesSweep}=m;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} ≠ ${b}`);

test('default counts, posterior probabilities and response losses match a hand calculation',()=>{
  const r=bayesResult(defaultBayes);assert.deepEqual([r.tp,r.fn,r.fp,r.tn],[180,20,784,9016]);assert.equal(r.yes,964);assert.equal(r.no,9036);close(r.positive,180/964);close(r.negative,20/9036);close(r.respondLoss,784*5/964);close(r.waitLoss,180*30/964);close(r.threshold,5/35);assert.equal(r.action,'respond');assert.deepEqual(r.policies,[49000,6000,4520,50480]);assert.deepEqual(r.bestPolicies,[2]);
});
test('all base rates and representative signal rates conserve population and total probability',()=>{
  for(let base=0;base<=100;base++)for(const hit of [0,10,50,90,100])for(const falseAlarm of [0,25,50,100]){
    const r=bayesResult({...defaultBayes,base,hit,falseAlarm});assert.equal(r.tp+r.fn+r.fp+r.tn,10000);assert.equal(r.tp+r.fn,base*100);
    for(const n of [r.tp,r.fn,r.fp,r.tn])assert.ok(Number.isInteger(n)&&n>=0);
    close((r.positive??0)*r.yes/10000+(r.negative??0)*r.no/10000,base/100);
    for(const p of [r.positive,r.negative])assert.ok(p===null||p>=0&&p<=1);
    assert.equal(r.positive===null,r.yes===0);assert.equal(r.negative===null,r.no===0);
  }
});
test('complementing event labels or signal labels preserves the corresponding conditional meaning',()=>{
  for(const state of bayesPresets)for(const signal of ['yes','no']){
    const r=bayesResult({...state,signal}),event=bayesResult({...state,base:100-state.base,hit:state.falseAlarm,falseAlarm:state.hit,signal}),flipped=bayesResult({...state,hit:100-state.hit,falseAlarm:100-state.falseAlarm,signal:signal==='yes'?'no':'yes'});
    close(r.posterior,1-event.posterior);close(r.posterior,flipped.posterior);
  }
});
test('uninformative signals retain the prior, while inverted signals favour the opposite policy',()=>{
  for(const rate of [0,1,50,99,100])for(const base of [0,1,25,99,100])for(const signal of ['yes','no']){
    const r=bayesResult({...defaultBayes,base,hit:rate,falseAlarm:rate,signal});if(r.posterior!==null)close(r.posterior,base/100);
  }
  const inverted=bayesResult({...defaultBayes,base:50,hit:10,falseAlarm:90,falseCost:10,missCost:10});assert.deepEqual(inverted.bestPolicies,[3]);assert.equal(inverted.action,'wait');
});
test('four policy losses agree with independent action enumeration and exact conditional choices',()=>{
  for(const state of [...bayesPresets,{...defaultBayes,falseCost:0,missCost:0},{...defaultBayes,hit:10,falseAlarm:90}]){
    const r=bayesResult(state),cells=[[true,true,r.tp],[true,false,r.fn],[false,true,r.fp],[false,false,r.tn]];
    const rules=[()=>true,()=>false,(_,signal)=>signal,(_,signal)=>!signal];
    const totals=rules.map(rule=>cells.reduce((sum,[event,signal,n])=>{const act=rule(event,signal);return sum+n*(act&&!event?state.falseCost:!act&&event?state.missCost:0);},0));assert.deepEqual(r.policies,totals);
    let conditionalBest=0;for(const signal of ['yes','no']){const x=bayesResult({...state,signal});conditionalBest+=x.selectedTotal?Math.min(x.respondLoss,x.waitLoss)*x.selectedTotal:0;}close(conditionalBest,r.best);
    const opposite=bayesResult({...state,signal:state.signal==='yes'?'no':'yes'});assert.deepEqual(opposite.policies,r.policies);
  }
});
test('inverse false-alarm targets are attainable after integer rounding and maximal on the supported grid',()=>{
  for(const base of [1,2,10,50,99,100])for(const hit of [1,50,90,100])for(const target of [1,25,50,75,99]){
    const s={...defaultBayes,base,hit,target},r=bayesResult(s),at=bayesResult({...s,falseAlarm:r.integerFalseAlarm});assert.ok(at.positive>=target/100-1e-12);
    if(r.integerFalseAlarm<100){const next=bayesResult({...s,falseAlarm:r.integerFalseAlarm+1});assert.ok(next.positive<target/100+1e-12);}
  }
  assert.equal(bayesResult({...defaultBayes,base:0}).allowedFalseAlarm,null);assert.equal(bayesResult({...defaultBayes,hit:0}).allowedFalseAlarm,null);assert.equal(bayesResult(defaultBayes).integerFalseAlarm,1);
});
test('impossible groups and zero costs retain explicit nulls and ties without invalid chart geometry',()=>{
  const impossible=bayesResult({...defaultBayes,hit:0,falseAlarm:0});assert.equal(impossible.posterior,null);assert.equal(impossible.action,null);assert.equal(impossible.respondLoss,null);assert.equal(impossible.waitLoss,null);
  const zero=bayesResult({...defaultBayes,falseCost:0,missCost:0});assert.equal(zero.threshold,null);assert.equal(zero.action,'tie');assert.deepEqual(zero.bestPolicies,[0,1,2,3]);
  for(const state of [{...defaultBayes,hit:0,falseAlarm:0},{...defaultBayes,hit:100,falseAlarm:100,signal:'no'},defaultBayes])assert.doesNotMatch(bayesCurve(state),/NaN|Infinity/);
  const swept=bayesSweep({...defaultBayes,base:17});assert.ok(swept.some(row=>row.base===17));assert.equal(new Set(swept.map(row=>row.base)).size,swept.length);
});
test('versioned recipes, CSV and paired notes retain every assumption and reject malformed data',()=>{
  for(const state of bayesPresets){assert.deepEqual(readBayes(bayesRecipe(state)),state);assert.deepEqual(readBayes(bayesHash(state)),state);}
  assert.deepEqual(readBayes(JSON.stringify({v:1,settings:{...defaultBayes,untrusted:'discard'}})),defaultBayes);
  for(const patch of [{base:-1},{base:101},{hit:1.1},{falseAlarm:NaN},{falseCost:101},{missCost:-1},{target:0},{target:100},{signal:'unknown'}])assert.equal(validBayes({...defaultBayes,...patch}),false);
  for(const raw of ['#bayes=%','null','{}',JSON.stringify({v:2,settings:defaultBayes}),'x'.repeat(3001)])assert.equal(readBayes(raw),null);
  const csv=bayesCsv(defaultBayes);assert.equal(csv.split('\r\n').length,5);assert.match(csv,/"yes","yes","180"/);assert.match(csv,/"no","yes","784"/);
  const notes=bayesNotes(defaultBayes,false,bayesPresets[1]);assert.equal((notes.match(/^# /gm)||[]).length,1);assert.ok(notes.includes('Pinned reference'));assert.ok(notes.includes(bayesRecipe(bayesPresets[1])));
});
