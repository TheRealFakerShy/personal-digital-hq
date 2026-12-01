import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
const exports = {};
new Function("exports",ts.transpileModule(readFileSync("lib/network-weave.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const { analyseWeave, weaveCases, encodeWeave, decodeWeave } = exports;

function independentCut(edges) {
  let minimum=Infinity;
  for(let mask=0;mask<16;mask++){
    const side=new Set([0,...[1,2,3,4].filter(i=>mask&(1<<(i-1)))]);
    const value=edges.reduce((total,e)=>total+(side.has(e.from)&&!side.has(e.to)?e.capacity:0),0);
    minimum=Math.min(minimum,value);
  }
  return minimum;
}
function independentDelay(edges) {
  let best=Infinity;
  function walk(node,seen,cost){
    if(node===5){best=Math.min(best,cost);return;}
    for(const edge of edges)if(edge.from===node&&edge.capacity>0&&!seen.has(edge.to))walk(edge.to,new Set([...seen,edge.to]),cost+edge.delay);
  }
  walk(0,new Set([0]),0);
  return Number.isFinite(best)?best:null;
}
test("every outage combination agrees with independently enumerated cuts and simple paths",()=>{
  for(const [scenario,puzzle] of weaveCases.entries()){
    for(let mask=0;mask<(1<<puzzle.links.length);mask++){
      const state={scenario,closed:puzzle.links.flatMap((_,i)=>mask&(1<<i)?[i]:[]),upgraded:[scenario%puzzle.links.length]};
      const result=analyseWeave(puzzle,state);
      assert.equal(result.maximum,independentCut(result.edges));
      assert.equal(result.delay,independentDelay(result.edges));
      assert.equal(result.cut.reduce((sum,i)=>sum+result.edges[i].capacity,0),result.maximum);
      for(let node=0;node<6;node++){
        const balance=result.edges.reduce((sum,e,i)=>sum+(e.from===node?result.flow[i]:0)-(e.to===node?result.flow[i]:0),0);
        assert.ok(balance === (node===0?result.maximum:node===5?-result.maximum:0));
      }
      result.flow.forEach((flow,i)=>assert.ok(flow>=0&&flow<=result.edges[i].capacity));
    }
  }
});
test("share codes preserve closed upgrades, reject malformed state, and never alias prototypes",()=>{
  const state={scenario:5,closed:[0,9],upgraded:[0,1]};
  assert.deepEqual(decodeWeave(encodeWeave(state)),state);
  for(const value of [null,"2.0.x.x","1.6.x.x","1.0.9.x","1.0.0-0.x","1.0.x.-1","1.0.x.99","1.0.x.x.extra"])assert.equal(decodeWeave(value),null);
});
