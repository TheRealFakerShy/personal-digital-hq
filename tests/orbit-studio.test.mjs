import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const code=ts.transpileModule(await readFile('lib/orbit-studio.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const model={};new Function('exports',code)(model);
const {defaultOrbit,orbitPresets,orbitGcd,orbitPoint,orbitPeriod,orbitTrace,orbitHash,readOrbit,orbitRecipe,orbitSvg,validOrbit}=model;
const close=(a,b,tolerance=1e-10)=>assert.ok(Math.abs(a-b)<tolerance,`${a} ≠ ${b}`);

test('closure uses active frequencies and shared factors preserve geometry and drawing order',()=>{
  assert.equal(orbitGcd(4,-6),2);assert.equal(orbitGcd(0,8),8);
  assert.deepEqual(orbitPeriod(defaultOrbit),{stationary:false,divisor:1,end:2*Math.PI,firstTurns:2,secondTurns:-7});
  const a={...defaultOrbit,p:4,q:6},b={...a,p:2,q:3};assert.equal(orbitTrace(a).path,orbitTrace(b).path);
  for(let i=0;i<=100;i++){const t=i/100;const x=orbitPoint(a,orbitPeriod(a).end*t),y=orbitPoint(b,orbitPeriod(b).end*t);close(x.x,y.x);close(x.y,y.y);}
  assert.equal(orbitPeriod({...a,radius:0}).firstTurns,1);assert.equal(orbitPeriod({...a,radius:0}).secondTurns,0);
});
test('circle, displaced circle, line retracing and still-point lengths agree with analytic examples',()=>{
  const circle=orbitTrace({...defaultOrbit,radius:0});close(circle.length,2*Math.PI,1e-4);close(circle.minimum,1);close(circle.maximum,1);
  const displaced=orbitTrace({...defaultOrbit,p:3,q:0,radius:65,phase:90});close(displaced.length,2*Math.PI,1e-4);close(displaced.minimum,.35);close(displaced.maximum,1.65);
  const line=orbitTrace({...defaultOrbit,p:1,q:-1,radius:100,phase:0});close(line.length,8);for(const p of line.points)close(p.y,0);
  const point=orbitTrace(orbitPresets[5]);assert.equal(point.period.stationary,true);assert.equal(point.length,0);assert.equal(point.minimum,0);assert.equal(point.maximum,0);
  const equal=orbitTrace({...defaultOrbit,p:3,q:3,radius:100,phase:120});close(equal.minimum,1);close(equal.maximum,1);close(equal.length,2*Math.PI,1e-4);
});
test('every supported frequency pair closes and respects independent vector bounds',()=>{
  for(let p=1;p<=8;p++)for(let q=-12;q<=12;q++){
    const state={...defaultOrbit,p,q,radius:75,phase:37},trace=orbitTrace(state),first=trace.points[0],last=trace.points.at(-1);
    close(first.x,last.x);close(first.y,last.y);assert.ok(trace.segments>=768&&trace.segments<=3072);
    for(const point of trace.points){const radius=Math.hypot(point.x,point.y);assert.ok(radius>=.25-1e-12&&radius<=1.75+1e-12);assert.ok(Math.abs(point.ax)<=1&&Math.abs(point.ay)<=1);}
    assert.doesNotMatch(trace.path,/NaN|Infinity/);assert.ok(trace.path.startsWith('M'));
  }
});
test('phase changes equal-rate circle radius and sampled length converges with full precision',()=>{
  for(const phase of [0,30,60,120,179,180,270,359]){
    const state={...defaultOrbit,p:1,q:1,radius:60,phase},expected=Math.sqrt(1+.36+1.2*Math.cos(phase*Math.PI/180)),full=orbitTrace(state),preview=orbitTrace(state,true);
    close(full.minimum,expected);close(full.maximum,expected);close(full.length,2*Math.PI*expected,1e-4);assert.ok(Math.abs(full.length-2*Math.PI*expected)<=Math.abs(preview.length-2*Math.PI*expected));
  }
});
test('recipes and share links canonicalise settings and reject invalid or oversized inputs',()=>{
  for(const state of orbitPresets){assert.equal(validOrbit(state),true);assert.deepEqual(readOrbit(orbitRecipe(state)),state);assert.deepEqual(readOrbit(orbitHash(state)),state);}
  const extra={...defaultOrbit,untrusted:'ignored'};assert.deepEqual(readOrbit(JSON.stringify({v:1,art:extra})),defaultOrbit);
  for(const patch of [{p:0},{p:9},{q:-13},{q:1.5},{radius:-1},{radius:101},{phase:360},{phase:NaN},{width:0},{width:7},{palette:'toString'},{palette:'unknown'},{transparent:1}])assert.equal(validOrbit({...defaultOrbit,...patch}),false);
  for(const raw of ['#orbit=%','{}','null',orbitRecipe(defaultOrbit).replace('"v": 1','"v": 2'),'x'.repeat(3001)])assert.equal(readOrbit(raw),null);
});
test('SVG exports retain complete geometry, typed settings and explicit transparency without UI overlays',()=>{
  for(const transparent of [false,true]){
    const state={...defaultOrbit,transparent},svg=orbitSvg(state);assert.match(svg,/width="1600" height="1600"/);assert.equal(svg.includes('<rect width="720"'),!transparent);
    assert.ok(svg.includes(orbitTrace(state).path));const recipe=svg.match(/<metadata>([\s\S]*?)<\/metadata>/)[1];assert.deepEqual(readOrbit(recipe),state);
    assert.doesNotMatch(svg,/script|foreignObject|href=|stroke-dasharray|orbit-progress/);assert.ok(svg.includes('gradientUnits="userSpaceOnUse"'));
  }
  const svg=orbitSvg(orbitPresets[5]);assert.match(svg,/<circle cx="360" cy="360"/);assert.doesNotMatch(svg,/<path/);
});
