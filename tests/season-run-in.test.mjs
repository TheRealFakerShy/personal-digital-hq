import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source=fs.readFileSync(new URL('../lib/season-run-in.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const m=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('full-points awards and zero outcomes match the declared scales',()=>{
  assert.deepEqual(Array.from({length:10},(_,i)=>m.sessionPoints('race',i+1)),[25,18,15,12,10,8,6,4,2,1]);
  assert.deepEqual(Array.from({length:8},(_,i)=>m.sessionPoints('sprint',i+1)),[8,7,6,5,4,3,2,1]);
  for(const kind of ['race','sprint'])for(const p of [0,11,22])assert.equal(m.sessionPoints(kind,p),0);
});
test('hand-calculated chase conserves points and session order',()=>{
  const r=m.runInResult(m.defaultRunIn);
  assert.equal(r.cap,83);assert.equal(r.totalA,397);assert.equal(r.totalB,403);assert.equal(r.gap,-6);
  assert.deepEqual(r.rows.map(r=>r.gap),[13,11,4,-6]);
  assert.deepEqual(r.rows.map(r=>r.remaining),[58,50,25,0]);
  assert.equal(r.rows[2].locked,null);assert.equal(r.rows[3].locked,'b');
});
test('strict lead lock separates a reachable tie from an unreachable lead',()=>{
  assert.equal(m.runInResult(m.runInPresets[1]).leader,'tie');
  assert.equal(m.runInResult(m.runInPresets[2]).initiallyLocked,'a');
  const edge=m.runInResult(m.runInPresets[3]);
  assert.equal(edge.initiallyLocked,null);assert.equal(edge.leader,'tie');
  assert.equal(edge.rows[0].locked,null);
  const reversed=m.cloneRunIn(m.runInPresets[2]);reversed.points.reverse();
  assert.equal(m.runInResult(reversed).initiallyLocked,'b');
});
test('all feasible matrix cells equal an independent sum; invalid grid positions stay empty',()=>{
  const state=m.cloneRunIn(m.defaultRunIn),before=JSON.stringify(state),positions=[1,2,3,4,5,6,7,8,9,10,0];
  for(let index=0;index<state.sessions.length;index++){
    const matrix=m.runInMatrix(state,index);
    for(let ai=0;ai<11;ai++)for(let bi=0;bi<11;bi++){
      const a=positions[ai],b=positions[bi];
      if(a===b&&a!==0){assert.equal(matrix[ai][bi],null);continue;}
      const sum=state.sessions.reduce((g,r,i)=>g+m.sessionPoints(r.kind,i===index?a:r.a)-m.sessionPoints(r.kind,i===index?b:r.b),state.points[0]-state.points[1]);
      assert.equal(matrix[ai][bi],sum);
    }
  }
  assert.equal(JSON.stringify(state),before);
});
test('parameter links validate versions, bounds, duplicates and malformed input',()=>{
  for(const s of m.runInPresets)assert.deepEqual(m.readRunInHash(m.runInHash(s)),s);
  const invalid=[null,{}, {...m.defaultRunIn,points:[-1,2]}, {...m.defaultRunIn,points:[1.5,2]}, {...m.defaultRunIn,points:[1001,2]}, {...m.defaultRunIn,sessions:[]}, {...m.defaultRunIn,sessions:Array(9).fill({kind:'race',a:1,b:2})}, {...m.defaultRunIn,sessions:[{kind:'race',a:1,b:1}]}, {...m.defaultRunIn,sessions:[{kind:'x',a:1,b:2}]}];
  for(const s of invalid)assert.equal(m.validRunIn(s),false);
  assert.equal(m.validRunIn({points:[0,0],sessions:[{kind:'sprint',a:0,b:0}]}),true);
  for(const hash of ['#runin=%','', '#runin='+encodeURIComponent('{"v":2,"p":[1,2],"r":[["r",1,2]]}'),'#runin='+encodeURIComponent('{"v":1,"p":[1,2],"r":[["x",1,2]]}'),'#runin='+ 'x'.repeat(2500)])assert.equal(m.readRunInHash(hash),null);
});
test('pinned clones and portable records retain all applied inputs and boundaries',()=>{
  const original=m.cloneRunIn(m.defaultRunIn),pinned=m.cloneRunIn(original);original.sessions[0].a=0;original.points[0]=0;
  assert.equal(pinned.sessions[0].a,2);assert.equal(pinned.points[0],340);
  const notes=m.runInNotes(original,false,pinned);
  assert.ok(notes.includes('Pinned reference'));assert.ok(notes.includes('340 / B 320'));assert.ok(notes.includes('Ties remain unresolved'));
  const lines=m.runInCsv(pinned).split('\r\n');assert.equal(lines.length,5);
  assert.equal(lines.at(-1),'4,race,3,1,15,25,397,403,-6,0');
});
