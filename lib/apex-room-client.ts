import {apexColours,validApexRace,validApexSetup,type ApexInput,type ApexRace} from "./apex-circuit";
import type {RoomCommand,RoomSnapshot} from "../server/apex-room-service";
import {validApexReplay} from "./apex-replay";
export type ApexRoomSession={code:string;token:string};
export const apexRoomSessionKey="ljl-apex-room-v2";
export function apexRoomCode(){const letters="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",bytes=crypto.getRandomValues(new Uint8Array(8));return [...bytes].map(n=>letters[n%32]).join("");}
export const apexRoomToken=()=>crypto.randomUUID().replaceAll("-","");
export function readRoomSession(raw:string|null):ApexRoomSession|null{try{const x=JSON.parse(raw||"");return /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(x.code)&&/^[a-f0-9]{32}$/.test(x.token)?{code:x.code,token:x.token}:null;}catch{return null;}}
export function validRoomSnapshot(value:unknown):value is RoomSnapshot{
  if(!value||typeof value!=="object")return false;const x=value as RoomSnapshot;
  return (x.replay===undefined||validApexReplay(x.replay))&&x.v===2&&/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(x.code)&&typeof x.epoch==="string"&&x.epoch.length<=64&&Number.isSafeInteger(x.revision)&&Number.isSafeInteger(x.ack)&&x.ack>=-1&&Number.isFinite(x.serverTime)&&typeof x.you==="string"&&typeof x.host==="string"&&typeof x.paused==="boolean"&&validApexSetup(x.setup)&&x.setup.mode==="online"&&(x.race===null||validApexRace(x.race)&&x.race.setup.mode==="online")&&Array.isArray(x.players)&&x.players.length>=1&&x.players.length<=6&&new Set(x.players.map(p=>p.id)).size===x.players.length&&x.players.every(p=>p&&typeof p.id==="string"&&p.id.length<=64&&typeof p.name==="string"&&p.name.length<=20&&typeof p.ready==="boolean"&&typeof p.connected==="boolean"&&typeof p.autopilot==="boolean"&&Number.isInteger(p.slot)&&p.slot>=0&&p.slot<6&&apexColours.includes(p.colour))&&x.players.some(p=>p.id===x.you);
}
export class RoomClientError extends Error {constructor(public code:string,public status:number,public retry=0){super(code);}}
export async function requestApexRoom(session:ApexRoomSession,command:Omit<RoomCommand,"v"|"code"|"token">,signal:AbortSignal){
  const response=await fetch("/apex-room",{method:"POST",headers:{"Content-Type":"application/json","Makers-Conversation-Id":`apex2-${session.code}`},body:JSON.stringify({v:2,...session,...command}),signal,cache:"no-store",credentials:"same-origin"});
  if(!response.ok){let code="unavailable";try{const body=await response.json();if(typeof body.error==="string")code=body.error;}catch{}throw new RoomClientError(code,response.status,Math.min(10000,Math.max(1000,Number(response.headers.get("Retry-After")||1)*1000)));}
  const snapshot:unknown=await response.json();if(!validRoomSnapshot(snapshot)||snapshot.code!==session.code)throw new RoomClientError("invalid-response",502);return snapshot;
}
export function interpolateRoomRace(a:ApexRace,b:ApexRace,t:number):ApexRace {
  if(a.phase!==b.phase||a.setup.track!==b.setup.track||b.time<a.time||b.time-a.time>1)return b;
  const ratio=Math.min(1,Math.max(0,t));return {...b,time:a.time+(b.time-a.time)*ratio,cars:b.cars.map((car,i)=>({...car,distance:a.cars[i].distance+(car.distance-a.cars[i].distance)*ratio,speed:a.cars[i].speed+(car.speed-a.cars[i].speed)*ratio}))};
}
export const roomInput=(input:ApexInput)=>({gas:input.gas,brake:input.brake,boost:input.boost});
