import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const compile=s=>ts.transpileModule(s,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const csv={};new Function('exports',compile(await readFile('lib/csv-row.ts','utf8')))(csv);
const m={};new Function('exports','require',compile(await readFile('lib/clockwork-trails.ts','utf8')))(m,()=>csv);
const {trailPresets,cloneTrail,trailBegin,trailStep,trailComplete,trailPhase,trailBeacons,solveTrail,paintTrail,rotateTrail,dailyTrail,trailDay,validTrail,readTrail,trailRecipe,trailHash,trailCsv,trailNotes}=m;

// Independent time-layer frontier: slow entries are scheduled two layers ahead.
// Does not call the implementation's transition function or priority queue.
function referenceTime(design){
  const flat=design.rows.join(''),marks=[...flat].flatMap((v,i)=>v==='*'?[i]:[]),all=(1<<marks.length)-1,buckets=new Map([[0,[[design.start,0]]]]),seen=new Set();
  for(let time=0;time<=49*4*(1<<marks.length)*2;time++)for(const [pos,mask]of buckets.get(time)??[]){const key=`${pos}:${(design.phase+time)%4}:${mask}`;if(seen.has(key))continue;seen.add(key);if(pos===design.finish&&mask===all)return time;
    for(const [dr,dc]of [[-1,0],[0,1],[1,0],[0,-1],[0,0]]){const row=Math.floor(pos/7)+dr,col=pos%7+dc;if(row<0||row>6||col<0||col>6)continue;const next=row*7+col,tile=flat[next];if(tile==='#')continue;const arrival=time+(next!==pos&&tile==='~'?2:1);if(next!==pos&&'0123'.includes(tile)&&(design.phase+arrival)%4!==Number(tile))continue;const mark=marks.indexOf(next),bits=mark<0?mask:mask|1<<mark;const bucket=buckets.get(arrival)??[];bucket.push([next,bits]);buckets.set(arrival,bucket);}
  }return null;
}
test('authored layouts have independently verified minimum times and one intentional no-route case',()=>{
  const expected=[15,8,8,24,null,24];
  trailPresets.forEach((design,i)=>{assert.equal(validTrail(design),true);const solved=solveTrail(design);const result=solved.path?.at(-1).elapsed??null;assert.equal(result,referenceTime(design));if(i<5)assert.equal(result,expected[i]);assert.ok(solved.settled<=solved.bound);if(solved.path)assert.equal(trailComplete(design,solved.path.at(-1)),true);});
});
test('gate admission uses arrival phase, blocked moves spend no time and waits are permitted on a closed gate',()=>{
  const d=trailPresets[1],start=trailBegin(d),one=trailStep(d,start,'right').next;assert.equal(one.elapsed,1);assert.equal(trailStep(d,one,'right').reason,'gate');assert.equal(one.elapsed,1);
  const waiting=trailStep(d,trailStep(d,one,'wait').next,'wait').next;const entered=trailStep(d,waiting,'right').next;assert.equal(entered.elapsed,4);assert.equal(trailPhase(d,entered),0);const closed=trailStep(d,entered,'wait').next;assert.equal(trailPhase(d,closed),1);assert.ok(trailStep(d,closed,'right').next);
  assert.equal(trailStep(d,{pos:6,elapsed:0,mask:0,action:null},'right').reason,'complete');const unfinished={...d,rows:['.......','*......','#######','#######','#######','#######','#######']};assert.equal(trailStep(unfinished,{pos:6,elapsed:0,mask:0,action:null},'right').reason,'edge');
});
test('slow terrain, marker collection, early finish and current-progress solving preserve their distinct state',()=>{
  const d=trailPresets[2];let run=trailStep(d,trailBegin(d),'right').next;run=trailStep(d,run,'right').next;assert.equal(run.elapsed,4);assert.equal(trailStep(d,run,'wait').next.elapsed,5);
  const marks=cloneTrail(trailPresets[3]),early={pos:marks.finish,elapsed:12,mask:0,action:'right'};assert.equal(trailComplete(marks,early),false);assert.ok(trailStep(marks,early,'left').next);const proposal=solveTrail(marks,early).path;assert.equal(proposal[0].elapsed,12);assert.equal(proposal[0].action,null);assert.equal(trailComplete(marks,proposal.at(-1)),true);
  const solved=solveTrail(trailPresets[0]).path;for(let i=1;i<solved.length;i++)assert.deepEqual(trailStep(trailPresets[0],solved[i-1],solved[i].action).next,solved[i]);assert.equal(solved.at(-1).mask,3);
});
test('thirty deterministic mixed layouts agree with independent time-layer search',()=>{
  let seed=712349;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
  for(let sample=0;sample<30;sample++){const tiles=Array.from({length:49},()=>{const n=random();return n<.2?'#':n<.35?'~':n<.48?String(Math.floor(random()*4)):'.';});tiles[0]='.';tiles[48]='.';for(let i=0;i<sample%4;i++){let pos;do{pos=1+Math.floor(random()*47);}while(tiles[pos]==='*');tiles[pos]='*';}const d={rows:Array.from({length:7},(_,r)=>tiles.slice(r*7,r*7+7).join('')),start:0,finish:48,phase:sample%4};assert.equal(validTrail(d),true);const actual=solveTrail(d);assert.equal(actual.path?.at(-1).elapsed??null,referenceTime(d),`sample ${sample}`);assert.ok(actual.settled<=1568);}
});
test('editing validates protected positions and mark limits without mutating the original design',()=>{
  const d=cloneTrail(trailPresets[0]),original=trailRecipe(d);assert.equal(paintTrail(d,d.start,'#'),null);assert.equal(paintTrail(d,d.finish,'start'),null);assert.equal(paintTrail(d,8,'start'),null);const three=paintTrail(d,42,'*');assert.equal(trailBeacons(three).length,3);assert.equal(paintTrail(three,43,'*'),null);assert.equal(trailRecipe(d),original);assert.ok(paintTrail(d,1,'start'));assert.equal(paintTrail(d,49,'.'),null);
});
test('date variations are reproducible, rotation-preserving and completable at every chosen phase',()=>{
  let rotated=cloneTrail(trailPresets[0]);for(let i=0;i<4;i++){assert.equal(solveTrail(rotated).path.at(-1).elapsed,15);rotated=rotateTrail(rotated);}assert.deepEqual(rotated,trailPresets[0]);
  for(let day=1;day<=30;day++){const date=`2026-11-${String(day).padStart(2,'0')}`,d=dailyTrail(date);assert.deepEqual(d,dailyTrail(date));assert.equal(validTrail(d),true);assert.ok(solveTrail(d).path);}
  assert.throws(()=>dailyTrail('2026-02-30'));assert.throws(()=>dailyTrail('not-a-date'));assert.equal(trailDay(new Date('2026-11-10T15:59:59Z')),'2026-11-10');assert.equal(trailDay(new Date('2026-11-10T16:00:00Z')),'2026-11-11');
});
test('layout exchange rejects bad boards and preserves portable designs independently of run history',()=>{
  for(const d of trailPresets){assert.deepEqual(readTrail(trailRecipe(d)),d);assert.deepEqual(readTrail(trailHash(d)),d);}
  for(const patch of [{phase:4},{start:49},{finish:0},{rows:['.......']},{rows:Array(7).fill('XXXXXXX')}])assert.equal(validTrail({...trailPresets[0],...patch}),false);
  for(const raw of ['#trail=%','null','{}',JSON.stringify({v:2,design:trailPresets[0]}),'x'.repeat(3001)])assert.equal(readTrail(raw),null);
  assert.deepEqual(readTrail(JSON.stringify({v:1,design:{...trailPresets[0],untrusted:'ignore'}})),trailPresets[0]);
});
test('action CSV and notes distinguish actual progress from the full proposed route',()=>{
  const d=trailPresets[0],history=[trailBegin(d)];history.push(trailStep(d,history[0],'right').next);const proposal=solveTrail(d,history[1]).path,csv=trailCsv(d,history);assert.equal(csv.split('\r\n').length,3);assert.match(csv,/"1","right","1","2","1","1","0"/);const notes=trailNotes(d,history,proposal,false);assert.ok(notes.includes('Actual action record'));assert.ok(notes.includes('Minimum-time proposal from current progress'));assert.ok(notes.includes(trailRecipe(d)));assert.ok(notes.includes(trailCsv(d,proposal)));
});
