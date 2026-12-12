import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

function load(name,imports={}){
  const exports={};
  const js=ts.transpileModule(readFileSync("lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  new Function("exports","require",js)(exports,id=>imports[id]);
  return exports;
}
const m=load("finish-camera"), a=load("finish-art",{"./finish-camera":m});
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8, x+" vs "+y);
test("At 12 ms the second nose is 25.5 cm short, with two positive checks at 20 ms",()=>{
  const f=m.initialFinish, r=m.standings(f.race);
  near(m.distanceAt(f.race.lanes[1],12),0.255);
  assert.deepEqual(r.map(x=>x.hit),[20,20,40]);
  assert.deepEqual(r.map(x=>x.rank),[1,2,3]);
  assert.deepEqual(r.map(x=>x.sampledRank),[1,1,3]);
  assert.deepEqual(m.standings({...f.race,phase:3}).map(x=>x.hit),[13,23,43]);
});
test("Half-open arrival windows match a clock stepped from before the start",()=>{
  for(const step of m.intervals)for(let phase=0;phase<step;phase++)for(let t=0;t<=60;t++){
    let k=phase-step;
    while(k<t)k+=step;
    assert.equal(m.sampleAt({step,phase},t),k);
  }
});
test("All cars clear five metres after their nose, with matching road and strip scales",()=>{
  for(const {race} of m.finishes){
    for(const [i,r] of m.standings(race).entries()){
      near(a.roadX(race,i,r.arrival),425);
      near(a.roadX(race,i,r.tail),175);
      near(a.tapeX(r.tail)-a.tapeX(r.arrival),4.8*5/(r.speed/3.6)*1000);
      assert.ok(a.tapeX(r.tail)<=1080);
    }
  }
});
test("Frame after the line and the two bilingual notes use the illustrated distances",()=>{
  const [o,t]=m.finishes[2].race.lanes;
  near(m.distanceAt(o,20),.81);
  near(m.distanceAt(t,29),-.45);
  near(m.distanceAt(t,45)-m.distanceAt(o,45),.19);
  assert.deepEqual(m.standings(m.finishes[1].race).map(r=>r.rank),[1,1,1]);
  assert.deepEqual(m.standings(m.finishes[7].race).map(r=>r.rank),[3,1,1]);
});
test("5000 challenge rounds stay within bounds, can be solved from checks alone and reproduce",()=>{
  const counts=new Set();
  for(let seed=1;seed<1001;seed++)for(let round=0;round<5;round++){
    const f=m.challenge(seed,round);
    assert.deepEqual(f,m.challenge(seed,round));
    const frame=m.frameFor(f);
    assert.deepEqual(m.decodeFinish(m.encodeFinish(frame)),frame);
    const clocks=Array.from({length:7},(_,i)=>f.phase+i*f.step);
    const first=clocks.find(t=>f.lanes.some(([arrival])=>arrival<=t));
    const ids=m.cars.filter((_,i)=>f.lanes[i][0]<=first);
    assert.equal(m.callFor(f),ids.length===1?ids[0]:"group");
    counts.add(m.callFor(f));
  }
  assert.equal(counts.size,4);
});
test("Strict compact URLs reject extra fields, unsupported clocks and invalid bounds",()=>{
  const code=m.encodeFinish(m.initialFinish);
  for(const field of [null,{},[],1,"",code+",1",code+" ","javascript:alert(1)"])assert.equal(m.decodeFinish(field),null);
  for(const [i,n] of [[0,2],[1,61],[2,179],[4,325],[5,-1],[7,6],[8,10],[9,-31],[10,101]]){
    const parts=code.split(",");parts[i]=n;
    assert.equal(m.decodeFinish(parts.join(",")),null);
  }
});
test("SVG replay moves all three vehicles and the strip cursor, still SVG has no animation",()=>{
  for(const f of m.finishes){
    const frame=m.frameFor(f.race),svg=a.photograph(frame,true);
    assert.equal((svg.match(/<animateTransform/g)||[]).length,4);
    assert.doesNotMatch(a.photograph(frame),/animateTransform/);
    assert.doesNotMatch(svg,/NaN|Infinity|<script|href=/);
    for(let i=0;i<3;i++)assert.ok(svg.includes('from="'+a.roadX(f.race,i,-30)+' 0" to="'+a.roadX(f.race,i,100)+' 0"'));
  }
});
test("CSV is a complete three-car snapshot with both cursor positions",()=>{
  const rows=m.finishCsv(m.initialFinish).trim().split("\r\n").map(line=>line.split(","));
  assert.equal(rows.length,4);assert.ok(rows.every(row=>row.length===16));
  near(+rows[2][13],.255);near(+rows[2][15],0);
  assert.equal(rows[3][0],"06");
});
test("Published static dataset, illustrated routes, notes and sitemap are coherent",()=>{
  const data=JSON.parse(readFileSync("out/api/finish-camera.json","utf8"));
  assert.equal(data.studies.length,8);
  for(const f of data.studies){
    assert.equal(f.frames.length,131);
    assert.deepEqual(m.decodeFinish(f.code).race,f.race);
    for(const row of f.frames)row.remaining.forEach((d,i)=>near(d,(f.race.lanes[i][0]-row.time)/1000*f.race.lanes[i][1]/3.6));
  }
  const sitemap=readFileSync("out/sitemap.xml","utf8");
  for(const lang of ["","/zh"]){
    for(const slug of [m.finishPath,"/life/notes/after-the-line","/life/notes/moving-the-clock"]){
      assert.ok(sitemap.includes("ronaldoli.com"+lang+slug));
      assert.ok(readFileSync("out"+lang+slug+".html","utf8").includes(m.finishPath));
    }
    const html=readFileSync("out"+lang+m.finishPath+".html","utf8");
    for(let i=0;i<8;i++)assert.ok(html.includes("/images/finish-camera/"+i+".webp"));
  }
});
