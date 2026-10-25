import {gameScore,newLayerGame,placeLayer,type LayerGame} from '../lib/layer-game';
import {signalDaily,signalMove} from '../lib/signal-game';
import {startStats,type StartResult} from '../lib/start-sequence';
import {lifeNotes} from '../lib/life-notes';
export interface HqKV {get(key:string):Promise<string|null>;put(key:string,value:string):Promise<void>;list(options:{prefix:string;limit:number;cursor?:string}):Promise<{keys:{key:string}[];complete:boolean;cursor?:string}>}
export type HqEnv={LJL_HQ?:HqKV;HQ_ENABLED?:string};
const articlePaths=new Set([...lifeNotes.map(n=>n.href),...['kopi-and-co','requirements-to-rules','sustainable-education','urban-systems','service-planning','from-grid-to-bricks','negotiation','offer-studio','negotiation-room','evidence-studio','project-comparison'].map(s=>'/work/'+s),'/gaming/windows-and-chance','/gaming/art-notebook','/formula-1/the-cost-of-a-stop']);
export function readingPath(value:unknown){if(typeof value!=='string')return null;const path=value.replace(/^\/zh(?=\/)/,'').replace(/\/$/,'');return articlePaths.has(path)?path:null;}
export function weekKey(now:number){const d=new Date(now);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10).replaceAll('-','');}
export const hashText=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(b=>b.toString(16).padStart(2,'0')).join('');
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function checkGameProof(value:unknown):{board:string;score:number;label:string}|null{
 if(!object(value))return null;
 if(value.game==='tower'&&(value.mode==='planning'||value.mode==='timing')&&Array.isArray(value.moves)&&value.moves.length>0&&value.moves.length<=9){let g:LayerGame={...newLayerGame(),state:'playing'};for(const x of value.moves){if(g.state!=='playing'||typeof x!=='number'||!Number.isFinite(x)||x<0||x>100-g.layers.at(-1)!.width)return null;g=placeLayer(g,x);}return g.state==='won'||g.state==='lost'?{board:'tower_'+value.mode,score:gameScore(g),label:String(gameScore(g))}:null;}
 if(value.game==='circuit'&&typeof value.date==='string'&&typeof value.assisted==='boolean'&&Array.isArray(value.moves)&&value.moves.length>0&&value.moves.length<=256){let board:number;try{board=signalDaily(value.date);}catch{return null;}for(const cell of value.moves){if(board===0||!Number.isInteger(cell)||cell<0||cell>15)return null;board=signalMove(board,cell);}return board===0?{board:'circuit_'+value.date.replaceAll('-','')+'_'+(value.assisted?'assisted':'solo'),score:10000-value.moves.length,label:String(value.moves.length)}:null;}
 if(value.game==='start'&&(value.mode==='start'||value.mode==='decision')&&Array.isArray(value.results)&&value.results.length===5){const rows=value.results;
 for(const r of rows){if(!object(r)||!['go','hold'].includes(String(r.signal)))return null;
 const allowed=r.signal==='go'?['hit','false-start','missed']:['held','false-start','wrong-signal'];
 if(!allowed.includes(String(r.outcome)))return null;
 if(r.outcome==='hit'){if(typeof r.milliseconds!=='number'||!Number.isFinite(r.milliseconds)||r.milliseconds<80||r.milliseconds>2499)return null;}
 else if(r.milliseconds!==null)return null;}
 const go=rows.filter(r=>r.signal==='go').length;if(go!==(value.mode==='start'?5:3))return null;const stats=startStats(rows as StartResult[]);const median=Math.round(stats.median??2500);return {board:'start_'+value.mode,score:stats.correct*10000+(2500-median),label:`${stats.correct}/5 · ${stats.median===null?'—':median+' ms'}`};}
 return null;
}
function reply(value:unknown,status=200){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});}
async function keys(kv:HqKV,prefix:string,pages=8){const rows:string[]=[];let cursor:string|undefined;for(let i=0;i<pages;i++){const result=await kv.list({prefix,limit:256,...(cursor?{cursor}:{})});rows.push(...result.keys.map(k=>k.key));if(result.complete)return {rows,complete:true};if(!result.cursor||result.cursor===cursor)break;cursor=result.cursor;}return {rows,complete:false};}
export async function handleHqRequest(request:Request,env:HqEnv={},now=Date.now()):Promise<Response>{
 const u=new URL(request.url),action=u.pathname.split('/').at(-1),kv=env.LJL_HQ;
 if(!['GET','POST'].includes(request.method))return reply({error:'method'},405);
 if(action==='status')return reply({online:!!kv&&env.HQ_ENABLED==='true',version:1});
 if(!kv||env.HQ_ENABLED!=='true')return reply({error:'offline'},503);
 try{
 if(action==='board'&&request.method==='GET'){
 const board=u.searchParams.get('board')??'';if(!/^(tower_(planning|timing)|start_(start|decision)|circuit_\d{8}_(solo|assisted))$/.test(board))return reply({error:'board'},400);
 const week=weekKey(now),prefix=`s_${week}_${board}__`,result=await keys(kv,prefix),best=new Map<string,{player:string;score:number}>();
 for(const key of result.rows){const m=/^(\d{6})_([a-f0-9]{16})_[a-f0-9]{24}$/.exec(key.slice(prefix.length));if(!m)continue;const score=999999-Number(m[1]),player=m[2];if(score>(best.get(player)?.score??-1))best.set(player,{player,score});}
 const rows=[...best.values()].sort((a,b)=>b.score-a.score||a.player.localeCompare(b.player)).slice(0,20).map((r,i)=>({...r,rank:i+1,player:'P-'+r.player.toUpperCase()}));
 return reply({week,rows,complete:result.complete,updatedAt:new Date(now).toISOString()});}
 if(action==='views'&&request.method==='GET'){const path=readingPath(u.searchParams.get('path'));if(!path)return reply({error:'path'},400);const result=await keys(kv,'r_'+(await hashText(path)).slice(0,20)+'_',40);return reply({count:result.rows.length,complete:result.complete});}
 if(request.method!=='POST'||!['scores','views'].includes(action??''))return reply({error:'route'},404);
 const origin=request.headers.get('Origin');if(!origin||origin!==u.origin)return reply({error:'origin'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({error:'type'},415);
 if(Number(request.headers.get('content-length')??0)>16384)return reply({error:'size'},413);
 const reader=request.body?.getReader();if(!reader)return reply({error:'body'},400);let size=0;const chunks:Uint8Array[]=[];for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();return reply({error:'size'},413);}chunks.push(value);}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}let body:unknown;try{body=JSON.parse(new TextDecoder().decode(bytes));}catch{return reply({error:'json'},400);}if(!object(body)||typeof body.actor!=='string'||! /^[a-f0-9]{32}$/.test(body.actor))return reply({error:'actor'},400);
 const actor=(await hashText(body.actor)).slice(0,16),day=new Date(now).toISOString().slice(0,10).replaceAll('-','');
 if(action==='views'){const path=readingPath(body.path);if(!path)return reply({error:'path'},400);await kv.put('r_'+(await hashText(path)).slice(0,20)+'_'+day+'_'+actor,'1');return reply({saved:true});}
 const proof=checkGameProof(body.proof);if(!proof)return reply({error:'proof'},400);
 const gate='gate_'+actor;if(Number(await kv.get(gate))>now-30000)return reply({error:'slow-down'},429);
 const input=body.proof as Record<string,unknown>;const clean=input.game==='tower'?{game:input.game,mode:input.mode,moves:input.moves}:input.game==='circuit'?{game:input.game,date:input.date,assisted:input.assisted,moves:input.moves}:{game:input.game,mode:input.mode,results:(input.results as Record<string,unknown>[]).map(r=>({signal:r.signal,outcome:r.outcome,milliseconds:r.milliseconds}))};
 const event=(await hashText(actor+JSON.stringify(clean))).slice(0,24),key=`s_${weekKey(now)}_${proof.board}__${String(999999-proof.score).padStart(6,'0')}_${actor}_${event}`;
 await kv.put(gate,String(now));await kv.put(key,JSON.stringify({proof:clean,score:proof.score,at:new Date(now).toISOString()}));return reply({saved:true,player:'P-'+actor.toUpperCase(),score:proof.score,label:proof.label});
 }catch{return reply({error:'storage'},503);}
}
