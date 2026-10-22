"use client";
import { useSyncExternalStore } from "react";
import { fieldReadingTrails } from "@/lib/field-reading-trails";
import type { TrailNotes } from "@/lib/field-trail-guide";
export const trailWorkbookKey="ljl-route-workbooks-session-v1";
const changed="ljl-route-workbook-change";
let temporary:string|null=null;
export function parseTrailNotes(raw:string):Record<string,TrailNotes>|null {
 if(raw.length>500000)return null;
 try{const data=JSON.parse(raw);if(!data||typeof data!=="object"||Array.isArray(data))return null;
 const result:Record<string,TrailNotes>={};
 for(const [id,value] of Object.entries(data)){if(!fieldReadingTrails.some(t=>t.id===id)||!value||typeof value!=="object"||Array.isArray(value))return null;const record=value as Record<string,unknown>;if(Object.keys(record).some(k=>k!=="stops"&&k!=="reflection")||!Array.isArray(record.stops)||record.stops.length!==3||record.stops.some(s=>typeof s!=="string"||s.length>2000)||typeof record.reflection!=="string"||record.reflection.length>3000)return null;result[id]={stops:[...record.stops],reflection:record.reflection};}
 return result;}catch{return null;}
}
function snapshot(){if(temporary!==null)return temporary;try{return sessionStorage.getItem(trailWorkbookKey)||"{}";}catch{return "{}";}}
function subscribe(notify:()=>void){const storage=(event:StorageEvent)=>{try{if(event.storageArea===sessionStorage&&(event.key===trailWorkbookKey||event.key===null)){temporary=null;notify();}}catch{}};window.addEventListener(changed,notify);window.addEventListener("storage",storage);return()=>{window.removeEventListener(changed,notify);window.removeEventListener("storage",storage);};}
export function useTrailWorkbooks(){const raw=useSyncExternalStore(subscribe,snapshot,()=>"");return {ready:raw!=="",notes:parseTrailNotes(raw)||{}};}
export function changeTrailNote(id:string,index:number,value:string){
 if(!fieldReadingTrails.some(t=>t.id===id)||!Number.isInteger(index)||index<0||index>3)return false;
 const all=parseTrailNotes(snapshot())||{},current=all[id]??{stops:["","",""],reflection:""};
 all[id]=index===3?{...current,reflection:value.slice(0,3000)}:{...current,stops:current.stops.map((note,i)=>i===index?value.slice(0,2000):note)};
 const raw=JSON.stringify(all);let persisted=true;try{sessionStorage.setItem(trailWorkbookKey,raw);temporary=null;}catch{temporary=raw;persisted=false;}window.dispatchEvent(new Event(changed));return persisted;
}
export function clearTrailNotes(id:string){if(!fieldReadingTrails.some(t=>t.id===id))return;const all=parseTrailNotes(snapshot())||{};delete all[id];const raw=JSON.stringify(all);try{sessionStorage.setItem(trailWorkbookKey,raw);temporary=null;}catch{temporary=raw;}window.dispatchEvent(new Event(changed));}
