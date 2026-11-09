import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const compile=path=>ts.transpileModule(fs.readFileSync(new URL(path,import.meta.url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const csv={},m={};new Function('exports',compile('../lib/csv-row.ts'))(csv);new Function('exports','require',compile('../lib/project-loom.ts'))(m,name=>{if(name==='./csv-row')return csv;throw Error(name);});
test('hand-calculated network identifies finish, float and the path switch after shortening B',()=>{
  const s=m.loomPresets(false)[0],r=m.loomSchedule(s);assert.equal(r.finish,9);assert.equal(r.pathCount,1);assert.equal(r.margin,1);assert.equal(r.rows.find(t=>t.id==='C').float,1);
  const c=m.cloneLoom(s);c.tasks.find(t=>t.id==='C').days=1;assert.equal(m.loomSchedule(c).finish,9);
  const b=m.cloneLoom(s);b.tasks.find(t=>t.id==='B').days=2;const next=m.loomSchedule(b);assert.equal(next.finish,8);assert.equal(next.pathCount,2);
});
test('parallel critical paths, milestones, zero-only and disconnected tasks retain correct boundaries',()=>{
  const [base,parallel,milestone]=m.loomPresets(false);assert.equal(m.loomSchedule(parallel).pathCount,2);parallel.tasks[1].days=2;assert.equal(m.loomSchedule(parallel).finish,9);parallel.tasks[2].days=2;assert.equal(m.loomSchedule(parallel).finish,8);
  assert.equal(m.loomSchedule(milestone).finish,8);
  const zero={deadline:0,tasks:[{id:'A',name:'A',days:0,after:[]}]};assert.deepEqual([m.loomSchedule(zero).finish,m.loomSchedule(zero).margin,m.loomSchedule(zero).pathCount],[0,0,1]);
  const detached=m.cloneLoom(base);detached.tasks.push({id:'L',name:'Separate',days:2,after:[]});assert.equal(m.loomSchedule(detached).rows.at(-1).float,7);
});
test('validation detects cycles, missing and duplicate edges, invalid IDs and bad bounds',()=>{
  const s=m.loomPresets(false)[0],cycle=m.cloneLoom(s);cycle.tasks[0].after=['F'];assert.equal(m.loomProblem(cycle).code,'cycle');assert.throws(()=>m.loomSchedule(cycle));
  const invalid=[null,{}, {...s,deadline:301}, {...s,tasks:[]}, {...s,tasks:[{id:'X',name:'x',days:1,after:[]}]}, {...s,tasks:[{id:'A',name:'x',days:21,after:[]}]}, {...s,tasks:[{id:'A',name:'x',days:1,after:['A']}]}, {...s,tasks:[{id:'A',name:'x',days:1,after:['L']}]}, {...s,tasks:s.tasks.map(t=>t.id==='B'?{...t,after:['A','A']}:t)}];
  for(const value of invalid)assert.ok(m.loomProblem(value));
});
test('forty deterministic DAGs match independent path enumeration and task-delay boundaries',()=>{
  let seed=12345;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed;};
  for(let sample=0;sample<40;sample++){
    const count=2+random()%11,tasks=[];for(let i=0;i<count;i++)tasks.push({id:m.loomIds[i],name:'Task '+i,days:random()%5,after:tasks.filter(()=>random()%3===0).map(t=>t.id)});
    const state={deadline:20,tasks},r=m.loomSchedule(state),ends=[];
    function walk(id,sum){const node=tasks.find(t=>t.id===id),next=tasks.filter(t=>t.after.includes(id)),total=sum+node.days;if(!next.length)ends.push(total);else for(const t of next)walk(t.id,total);}
    for(const root of tasks.filter(t=>!t.after.length))walk(root.id,0);
    const longest=Math.max(...ends);assert.equal(r.finish,longest);assert.equal(r.pathCount,ends.filter(d=>d===longest).length);
    for(const row of r.rows){assert.ok(row.float>=0);assert.equal(row.finish,row.start+row.days);assert.equal(row.lateStart-row.start,row.float);
      if(row.days+row.float+1<=20){const next=m.cloneLoom(state),task=next.tasks.find(t=>t.id===row.id);task.days+=row.float;assert.equal(m.loomSchedule(next).finish,r.finish);task.days++;assert.equal(m.loomSchedule(next).finish,r.finish+1);}
    }
  }
});
test('all-zero complete DAG counts all critical routes and layout avoids overlapping nodes',()=>{
  const state={deadline:null,tasks:m.loomIds.map((id,i)=>({id,name:id,days:0,after:m.loomIds.slice(0,i)}))},r=m.loomSchedule(state);assert.equal(r.pathCount,1024);assert.equal(r.finish,0);
  const parallel={deadline:null,tasks:m.loomIds.map(id=>({id,name:id,days:1,after:[]}))};
  for(const s of [state,parallel,m.loomPresets(false)[0]]){const rows=m.loomSchedule(s).rows,g=m.loomLayout(rows),p=Object.values(g.positions);for(const pos of p){assert.ok(pos.x-95>=0&&pos.x+95<=g.width);assert.ok(pos.y-29>=0&&pos.y+29<=g.height);}
    for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)assert.ok(Math.abs(p[i].x-p[j].x)>=190||Math.abs(p[i].y-p[j].y)>=58);
  }
});
test('links separate structural sharing from opt-in names and recipes canonicalise safely',()=>{
  const state=m.loomPresets(false)[0];state.tasks[0].name='PRIVATE TITLE';const anonymous=m.loomHash(state),named=m.loomHash(state,true);assert.ok(!anonymous.includes('PRIVATE'));assert.equal(m.readLoomHash(named).tasks[0].name,'PRIVATE TITLE');assert.equal(m.readLoomHash(anonymous,true).tasks[0].name,'任务 A');
  assert.deepEqual(m.readLoomRecipe(m.loomRecipe(state)),state);
  for(const hash of ['', '#loom=%','#loom='+encodeURIComponent('{"v":2}'),'#loom='+ 'x'.repeat(17000)])assert.equal(m.readLoomHash(hash),null);
  const cyclic=m.cloneLoom(state);cyclic.tasks[0].after=['F'];assert.equal(m.readLoomRecipe(m.loomRecipe(cyclic)),null);
});
test('CSV neutralises spreadsheet formulas while notes and references preserve complete inputs',()=>{
  const s=m.loomPresets(false)[0];s.tasks[0].name='=2+2';s.deadline=0;const csv=m.loomCsv(s);assert.ok(csv.includes('"\'=2+2"'));assert.ok(csv.split('\r\n').at(-1).endsWith(',"0"'));
  const pinned=m.cloneLoom(s);s.tasks[1].days=1;assert.equal(pinned.tasks[1].days,3);const notes=m.loomNotes(s,false,pinned);assert.ok(notes.includes('Pinned reference'));assert.ok(notes.includes('after: B, C'));assert.equal((notes.match(/^# /gm)||[]).length,1);
});
