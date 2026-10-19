import { localDataKeys } from "@/lib/local-data";
import { windowFish } from "@/lib/fishing-windows";
export const notebookKey=localDataKeys.fishing,notebookLimit=200;
export const fishingOutcomes=["missed","setup","slipped","caught","note"] as const;
export type FishingOutcome=typeof fishingOutcomes[number];
export type FishingEntry={id:string;fish:number;at:string;outcome:FishingOutcome;note:string};
export const outcomeLabels:Record<FishingOutcome,{zh:string;en:string}>={missed:{zh:"没赶上窗口",en:"Missed window"},setup:{zh:"卡在前置",en:"Setup incomplete"},slipped:{zh:"目标脱钩",en:"Target slipped"},caught:{zh:"成功钓获",en:"Caught"},note:{zh:"观察笔记",en:"Observation"}};
export function fishingEntry(value:unknown):FishingEntry {
  if(!value||typeof value!=="object")throw new Error("entry");const entry=value as FishingEntry;
  if(typeof entry.id!=="string"||!/^[a-zA-Z0-9-]{1,80}$/.test(entry.id)||!windowFish.some(fish=>fish.id===entry.fish)||!fishingOutcomes.includes(entry.outcome)||typeof entry.at!=="string"||!/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(entry.at)||!Number.isFinite(Date.parse(entry.at))||new Date(entry.at).toISOString()!==entry.at||typeof entry.note!=="string"||entry.note.length>400||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(entry.note))throw new Error("entry");
  return {id:entry.id,fish:entry.fish,at:entry.at,outcome:entry.outcome,note:entry.note};
}
export function readFishingNotebook(value:string|null):FishingEntry[]{if(value===null)return [];if(value.length>500000)throw new Error("size");const data:unknown=JSON.parse(value);if(!data||typeof data!=="object"||!("version"in data)||data.version!==1||!("entries"in data)||!Array.isArray(data.entries)||data.entries.length>notebookLimit)throw new Error("format");const entries=data.entries.map(fishingEntry);if(new Set(entries.map(entry=>entry.id)).size!==entries.length)throw new Error("duplicate");return entries.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));}
export function mergeFishingEntries(current:FishingEntry[],incoming:FishingEntry[]){const values=new Map(current.map(entry=>[entry.id,entry]));for(const entry of incoming)if(!values.has(entry.id))values.set(entry.id,entry);if(values.size>notebookLimit)throw new Error("limit");return [...values.values()].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));}
export function notebookJson(entries:FishingEntry[]){return JSON.stringify({version:1,entries},null,2)+"\n";}
export function notebookCsv(entries:FishingEntry[]){const cell=(value:unknown)=>{let text=String(value);if(/^\s*[=+\-@]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};return "\ufefffish_id,fish_zh,fish_en,time_utc,outcome,note\r\n"+entries.map(entry=>{const fish=windowFish.find(item=>item.id===entry.fish)!;return [entry.fish,fish.zh,fish.name,entry.at,entry.outcome,entry.note].map(cell).join(",");}).join("\r\n")+"\r\n";}

export function filterFishingEntries(entries:readonly FishingEntry[],outcome:FishingOutcome|"all",query:string,order:"newest"|"oldest"){
  const tokens=query.normalize("NFKC").toLocaleLowerCase().trim().slice(0,160).split(/\s+/).filter(Boolean);
  return entries.filter(entry=>{
    if(outcome!=="all"&&entry.outcome!==outcome)return false;
    const fish=windowFish.find(item=>item.id===entry.fish);
    const text=[fish?.zh,fish?.name,entry.note,outcomeLabels[entry.outcome].zh,outcomeLabels[entry.outcome].en].join(" ").normalize("NFKC").toLocaleLowerCase();
    return tokens.every(token=>text.includes(token));
  }).sort((a,b)=>(order==="oldest"?1:-1)*(Date.parse(a.at)-Date.parse(b.at))||a.id.localeCompare(b.id));
}
