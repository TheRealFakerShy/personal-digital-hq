import {test,expect} from '@playwright/test';
import {handleHqRequest,checkGameProof,readingPath,type HqKV} from '../../server/hq-service';
import {signalDaily,signalSolution} from '../../lib/signal-game';
import {readingMinutes} from '../../lib/reading-time';
class Store implements HqKV{data=new Map<string,string>();async get(k:string){return this.data.get(k)??null;}async put(k:string,v:string){expect(k).toMatch(/^[a-zA-Z0-9_]+$/);this.data.set(k,v);}async list(o:{prefix:string;limit:number;cursor?:string}){expect(o.limit).toBeLessThanOrEqual(256);const all=[...this.data.keys()].filter(k=>k.startsWith(o.prefix)).sort();const n=Number(o.cursor??0),part=all.slice(n,n+o.limit);return {keys:part.map(key=>({key})),complete:n+part.length>=all.length,cursor:String(n+part.length)};}}
const now=Date.parse('2026-10-25T04:00:00Z'),actor='a'.repeat(32),proof={game:'tower',mode:'planning',moves:Array(8).fill(30)};
const req=(action:string,body?:unknown,origin='https://www.ronaldoli.com')=>new Request('https://www.ronaldoli.com/api/hq/'+action,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json',Origin:origin}:{},...(body?{body:JSON.stringify(body)}:{})});
test('@logic online scores recompute game proofs, isolate modes and reject incomplete or impossible runs',()=>{
 expect(checkGameProof({...proof,score:999999})?.score).toBe(1000);expect(checkGameProof({...proof,moves:[30]})).toBeNull();expect(checkGameProof({...proof,moves:[...proof.moves,30]})).toBeNull();expect(checkGameProof({...proof,moves:[Infinity]})).toBeNull();
 const date='2026-10-22',moves=signalSolution(signalDaily(date))!;expect(checkGameProof({game:'circuit',date,moves,assisted:false})?.score).toBe(10000-moves.length);expect(checkGameProof({game:'circuit',date,moves:[...moves,0],assisted:false})).toBeNull();
 const results=Array(5).fill({signal:'go',outcome:'hit',milliseconds:200});expect(checkGameProof({game:'start',mode:'start',results})?.score).toBe(52300);expect(checkGameProof({game:'start',mode:'decision',results})).toBeNull();expect(checkGameProof({game:'start',mode:'start',results:[...results.slice(1),{signal:'hold',outcome:'hit',milliseconds:200}]})).toBeNull();
});
test('@logic persistent service stores across requests, deduplicates a repeated run and aggregates one best per player',async()=>{
 const kv=new Store(),env={LJL_HQ:kv,HQ_ENABLED:'true'};expect((await handleHqRequest(req('scores',{actor,proof:{...proof,privateNote:'DROP_THIS'}}),env,now)).status).toBe(200);expect((await handleHqRequest(req('scores',{actor,proof}),env,now+1)).status).toBe(429);expect((await handleHqRequest(req('scores',{actor,proof}),env,now+31000)).status).toBe(200);
 expect([...kv.data.keys()].filter(k=>k.startsWith('s_'))).toHaveLength(1);expect([...kv.data.values()].join('')).not.toContain('DROP_THIS');
 const board=await (await handleHqRequest(req('board?board=tower_planning'),env,now)).json();expect(board.rows).toHaveLength(1);expect(board.rows[0].score).toBe(1000);expect(board.rows[0].player).not.toContain(actor);expect(board.week).toBe('20261019');
 expect((await (await handleHqRequest(req('board?board=tower_timing'),env,now)).json()).rows).toHaveLength(0);
});
test('@logic append-only reading keys avoid concurrent lost increments and share language identities',async()=>{
 const kv=new Store(),env={LJL_HQ:kv,HQ_ENABLED:'true'},path='/life/notes/old-projects-new-questions';
 await Promise.all(Array.from({length:25},(_,i)=>handleHqRequest(req('views',{actor:i.toString(16).padStart(32,'0'),path}),env,now)));
 await handleHqRequest(req('views',{actor:'0'.repeat(32),path:'/zh'+path+'/'}),env,now);
 const count=await (await handleHqRequest(req('views?path='+encodeURIComponent(path)),env,now)).json();expect(count.count).toBe(25);expect(count.complete).toBe(true);expect(readingPath('/zh'+path+'/')).toBe(path);expect(readingPath('/account')).toBeNull();
});
test('@logic service fails closed for unbound storage, bad origins and invalid paths without accepting data',async()=>{
 expect((await handleHqRequest(req('scores',{actor,proof}),{},now)).status).toBe(503);const kv=new Store(),env={LJL_HQ:kv,HQ_ENABLED:'true'};
 expect((await handleHqRequest(req('scores',{actor,proof},'https://bad.invalid'),env,now)).status).toBe(403);expect((await handleHqRequest(req('views',{actor,path:'/not-a-real-article'}),env,now)).status).toBe(400);expect(kv.data.size).toBe(0);
});
test('@logic reading estimates follow actual Chinese, English and mixed text lengths',()=>{
 expect(readingMinutes('')).toBe(1);expect(readingMinutes('字'.repeat(601))).toBe(3);expect(readingMinutes('word '.repeat(401))).toBe(3);expect(readingMinutes('字'.repeat(300)+' word'.repeat(200))).toBe(2);
});
test('@logic weekly boards keep one best per actor and handle bounded pagination explicitly',async()=>{
 const kv=new Store(),env={LJL_HQ:kv,HQ_ENABLED:'true'};
 for(let i=0;i<22;i++){const id=i.toString(16).padStart(32,'0');await handleHqRequest(req('scores',{actor:id,proof}),env,now);}
 const board=await (await handleHqRequest(req('board?board=tower_planning'),env,now)).json();expect(board.complete).toBe(true);expect(board.rows).toHaveLength(20);expect(new Set(board.rows.map((r:{player:string})=>r.player)).size).toBe(20);
 const partial:HqKV={...kv,get:kv.get.bind(kv),put:kv.put.bind(kv),list:async()=>({keys:[],complete:false,cursor:'same'})};const result=await (await handleHqRequest(req('board?board=tower_planning'),{LJL_HQ:partial,HQ_ENABLED:'true'},now)).json();expect(result.complete).toBe(false);
});
