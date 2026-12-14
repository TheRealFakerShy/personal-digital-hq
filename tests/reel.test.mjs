import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import ts from "typescript";

const lib={};
new Function("exports",ts.transpileModule(readFileSync("lib/reel.ts","utf8"),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText)(lib);
const {films,evaluate,opening,encode,decode}=lib;

test("Each reel has a reachable challenge and a counterexample in both editions",()=>{
  for(const [id,f] of films.entries()){
    const outcomes=new Set();
    for(let a=f.a.min;a<=f.a.max;a++)for(let b=f.b.min;b<=f.b.max;b++){
      const shot={id,a,b},en=evaluate(shot,"en"),zh=evaluate(shot,"zh");
      assert.ok(en.level>=0&&en.level<=1);
      assert.equal(en.met,zh.met);
      assert.deepEqual(decode(encode(shot,[])),{shot,cuts:[]});
      outcomes.add(en.met);
    }
    assert.equal(outcomes.size,2);
    for(const dir of ["(en)","zh"])assert.ok(existsSync("app/"+dir+f.path+"/page.tsx"));
    assert.ok(existsSync("public/images/reel/"+id+".webp"));
  }
});
test("One Move thresholds use exact times before formatting",()=>{
  const hit=(id,a,b)=>evaluate({id,a,b},"en").met;
  assert.equal(hit(0,5,2),false);
  assert.equal(hit(0,5,3),true);
  assert.equal(hit(1,7,24),true);
  assert.equal(hit(2,14,15),true);
  assert.equal(hit(2,13,16),false);
  assert.equal(hit(3,5,8),true);
  assert.equal(hit(3,6,8),false);
  assert.equal(hit(4,6,8),true);
  assert.equal(hit(5,8,125),true);
  assert.equal(hit(5,8,124),false);
});
test("Reels limit the number and domain of shots and retain ordering",()=>{
  const shots=films.map((_,i)=>opening(i)).reverse();
  assert.deepEqual(decode(encode(shots[0],shots)),{shot:shots[0],cuts:shots});
  for(const value of ["","0-1-5","1-12-1","2-1-31","5-1-0","7-1-3","0-1-1.","4-1-x",encode(shots[0],[...shots,shots[1]])])assert.equal(decode(value),null);
});

test("Suggested adjustments solve every reachable dial state and preserve solved scenes",()=>{
  for(const [id,f] of films.entries()){
    for(let a=f.a.min;a<=f.a.max;a++)for(let b=f.b.min;b<=f.b.max;b++){
      const shot={id,a,b},hint=lib.suggestion(shot);
      if(evaluate(shot,"en").met)assert.equal(hint,null);
      else {
        assert.equal(hint.id,id);
        assert.ok(evaluate(hint,"zh").met);
      }
    }
  }
});

test("Each paired reading opens two different simulations, two takes apiece",()=>{
  assert.deepEqual(lib.doubleBills.flatMap(pair=>pair.ids).sort(),films.map((_,i)=>i));
  for(const {ids,cuts} of lib.doubleBills){
    assert.deepEqual(decode(encode(cuts[0],cuts)).cuts,cuts);
    for(const id of ids){
      const pair=cuts.filter(v=>v.id===id);
      assert.equal(pair.length,2);
      assert.notEqual(evaluate(pair[0],"zh").value,evaluate(pair[1],"zh").value);
    }
  }
});
