import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";

const lib={};
new Function("exports",ts.transpileModule(readFileSync("lib/tideglass.ts","utf8"),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText)(lib);
const {active,cast,conditions,dailyTargets,dayKey,parseSpot,readBook,record,blank,combine,packBook,school,strike,tick}=lib;

test("All species are reachable in real time and untimed play",()=>{
  assert.equal(school.length,16);
  for(let i=0;i<16;i++){
    const {shore,tide,lure}=conditions(i);
    assert.equal(shore*4+tide*2+lure,i);
    for(const dt of [.033,.08,.38]){
      let v=cast(i,.7);
      while(v.stage==="drift")v=tick(v,i,false,dt);
      assert.equal(v.stage,"bite");
      v=strike(v);
      for(let j=0;j<450&&active(v.stage);j++)v=tick(v,i,v.line<51,dt);
      assert.equal(v.stage,"caught");
      assert.equal(v.landed,100);
      assert.equal(tick(v,i,true,1),v);
    }
  }
});

test("Premature strikes, late strikes, broken and slack lines have terminal states",()=>{
  for(let id=0;id<16;id++){
    const start=cast(id,0),bite=tick(start,id,false,1.5);
    assert.equal(strike(start).stage,"early");
    assert.equal(tick(bite,id,false,2.2).stage,"late");
    for(const held of [false,true]){
      let run=strike(bite);
      for(let t=0;t<90;t++)run=tick(run,id,held,.05);
      assert.equal(run.stage,"lost");
    }
  }
});

test("Daily schedules roll over at UTC+8, span different shores and cover the entire collection",()=>{
  assert.equal(dayKey(Date.parse("2026-12-15T15:59:59Z")),"2026-12-15");
  assert.equal(dayKey(Date.parse("2026-12-15T16:00:00Z")),"2026-12-16");
  const seen=new Set();
  for(let i=1;i<=16;i++){
    const day="2026-12-"+String(i).padStart(2,"0");
    const ids=dailyTargets(day);
    assert.equal(new Set(ids.map(id=>conditions(id).shore)).size,3);
    ids.forEach(id=>seen.add(id));
  }
  assert.equal(seen.size,16);
});

test("Portable catch books reject malformed records and merges are idempotent",()=>{
  for(let id=0;id<16;id++){
    const a=record(blank(),id,cast(id,.99).length);
    const b=record(record(blank(),id,cast(id,0).length),id,school[id].cm);
    const merged=combine(a,b);
    assert.deepEqual(combine(merged,a),merged);
    assert.deepEqual(readBook(packBook(merged)),merged);
    assert.equal(merged[id].best,a[id].best);
    assert.equal(merged[id].count,2);
    assert.equal(parseSpot("#cast="+id),id);
  }
  for(const bad of ["",null,"#cast=-1","#cast=16","#cast=1.5","#cast=15&x=1"])assert.equal(parseSpot(bad??""),null);
  for(const value of [0,-1,1.2,1000000]){
    const data=blank();data[0]={count:value,best:26};
    assert.equal(readBook(packBook(data)),null);
  }
  for(const raw of ["{}","bad",packBook([])," ".repeat(4097),packBook([{count:2,best:9999},...blank().slice(1)])])assert.equal(readBook(raw),null);
});
