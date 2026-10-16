"use client";
import { explorerRace, explorerSessions, explorerTelemetry, lapKey, type ExplorerLap, type ExplorerRace, type ExplorerSession } from "@/lib/race-explorer";
import type { AnalysisLap } from "@/lib/race-analysis";
const cache = new Map<string, unknown>(); let nextRequest = 0;
function keep<T>(key: string, value: T) { if (cache.size >= 20) cache.delete(cache.keys().next().value!); cache.set(key,value); return value; }
function delay(ms: number, signal: AbortSignal) { return new Promise<void>((resolve,reject) => { const stop = () => { clearTimeout(timer); reject(new DOMException("Cancelled","AbortError")); }; const timer=setTimeout(() => { signal.removeEventListener("abort",stop); resolve(); },ms); signal.addEventListener("abort",stop,{once:true}); if(signal.aborted)stop(); }); }
async function get(path: string, signal: AbortSignal) {
  const at = Math.max(Date.now(), nextRequest); nextRequest = at + 2100;
  await delay(Math.max(0, at - Date.now()),signal); signal.throwIfAborted();
  const response = await fetch(`https://api.openf1.org/v1/${path}`,{signal,headers:{Accept:"application/json"},referrerPolicy:"no-referrer"});
  if (!response.ok) { if (response.status===429) nextRequest = Math.max(nextRequest,Date.now()+60000); throw new Error(response.status===429 ? "rate-limit" : "network"); }
  if (Number(response.headers.get("content-length"))>4000000) throw new Error("size");
  const reader=response.body?.getReader(); if(!reader)throw new Error("network"); const decoder=new TextDecoder();let text="",bytes=0;
  try { for(;;) { const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>4000000)throw new Error("size");text+=decoder.decode(value,{stream:true}); } text+=decoder.decode(); }
  catch(error){await reader.cancel();throw error;}finally{reader.releaseLock();}
  return JSON.parse(text);
}
export async function loadExplorerSeason(year:number,signal:AbortSignal) { const id=`season-${year}`; const previous=cache.get(id) as {at:number;sessions:ExplorerSession[]}|undefined; if(previous&&Date.now()-previous.at<3600000)return previous.sessions;const sessions=explorerSessions(await get(`sessions?year=${year}&session_name=Race`,signal),year,Date.now());keep(id,{at:Date.now(),sessions});return sessions; }
export async function loadExplorerRace(session:ExplorerSession,signal:AbortSignal):Promise<ExplorerRace> { const id=`race-${session.session}`; if(cache.has(id))return cache.get(id) as ExplorerRace; const drivers=await get(`drivers?session_key=${session.session}`,signal);const laps=await get(`laps?session_key=${session.session}`,signal);return keep(id,explorerRace(session,drivers,laps,Date.now())); }
export async function loadExplorerLap(race:ExplorerRace,lap:ExplorerLap,signal:AbortSignal):Promise<AnalysisLap> { const id=`lap-${race.session}-${lapKey(lap)}`;if(cache.has(id))return cache.get(id) as AnalysisLap;const parameters=new URLSearchParams({session_key:String(race.session),driver_number:String(lap.number),"date>":lap.start,"date<":new Date(Date.parse(lap.start)+lap.duration*1000).toISOString()});return keep(id,explorerTelemetry(await get(`car_data?${parameters}`,signal),race,lap)); }
