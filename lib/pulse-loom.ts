import {pcmWav} from "./sound-room";
export type PulseTrack={steps:number[];level:number;muted:boolean};
export type PulsePattern={name:string;bpm:number;swing:number;volume:number;tracks:PulseTrack[]};
export const pulseTrackNames={en:["Kick","Snare","Hi-hat","Clap"],zh:["底鼓","军鼓","踩镲","拍手"]};
export const pulseColours=["#d8ef7a","#ff9b83","#7bded6","#c0a4f5"];
const steps=(hits:number[],soft:number[]=[])=>Array.from({length:16},(_,i)=>hits.includes(i)?2:soft.includes(i)?1:0);
export const defaultPulse:PulsePattern={name:"Night loop",bpm:104,swing:50,volume:40,tracks:[{steps:steps([0,6,8,14]),level:85,muted:false},{steps:steps([4,12]),level:75,muted:false},{steps:steps([0,4,8,12],[2,6,10,14]),level:50,muted:false},{steps:steps([12]),level:50,muted:false}]};
export const pulsePresets=[
  {en:"Night loop",zh:"夜行拍点",pattern:defaultPulse},
  {en:"Pocket swing",zh:"错开的半拍",pattern:{...defaultPulse,name:"Pocket swing",bpm:92,swing:65,tracks:[{steps:steps([0,7,10]),level:85,muted:false},{steps:steps([4,12],[11]),level:75,muted:false},{steps:steps([0,4,8,12],[1,2,3,5,6,7,9,10,11,13,14,15]),level:45,muted:false},{steps:steps([12]),level:40,muted:false}]}},
  {en:"Five points, four beats",zh:"五点交错",pattern:{...defaultPulse,name:"Five points, four beats",bpm:112,swing:50,tracks:[{steps:steps([0,4,8,12]),level:80,muted:false},{steps:steps([4,12]),level:65,muted:false},{steps:steps([0,4,7,10,13]),level:60,muted:false},{steps:steps([0,6,11]),level:40,muted:false}]}},
  {en:"Leave some air",zh:"给空拍留位置",pattern:{...defaultPulse,name:"Leave some air",bpm:76,swing:58,tracks:[{steps:steps([0,9]),level:90,muted:false},{steps:steps([4,12]),level:65,muted:false},{steps:steps([2,10],[6,14]),level:40,muted:false},{steps:steps([],[15]),level:40,muted:false}]}},
] satisfies {en:string;zh:string;pattern:PulsePattern}[];
export const clonePulse=(p:PulsePattern):PulsePattern=>({name:p.name,bpm:p.bpm,swing:p.swing,volume:p.volume,tracks:p.tracks.map(t=>({level:t.level,muted:t.muted,steps:[...t.steps]}))});
export function validPulse(value:unknown):value is PulsePattern{try{if(!value||typeof value!=="object")return false;const p=value as PulsePattern;return typeof p.name==="string"&&p.name.trim().length>0&&p.name.length<=40&&Number.isInteger(p.bpm)&&p.bpm>=50&&p.bpm<=180&&Number.isInteger(p.swing)&&p.swing>=50&&p.swing<=70&&Number.isInteger(p.volume)&&p.volume>=0&&p.volume<=100&&Array.isArray(p.tracks)&&p.tracks.length===4&&p.tracks.every(t=>t&&Number.isInteger(t.level)&&t.level>=0&&t.level<=100&&typeof t.muted==="boolean"&&Array.isArray(t.steps)&&t.steps.length===16&&t.steps.every(n=>Number.isInteger(n)&&n>=0&&n<=2));}catch{return false;}}
export function pulseDuration(p:PulsePattern){return 240/p.bpm;}
export function pulseStepTime(p:PulsePattern,step:number){const unit=60/p.bpm/4;return Math.floor(step/2)*2*unit+(step%2?2*unit*p.swing/100:0);}
export function pulseStepAt(p:PulsePattern,time:number){const duration=pulseDuration(p),t=((time%duration)+duration)%duration;let step=0;for(let i=1;i<16;i++)if(pulseStepTime(p,i)<=t+1e-9)step=i;return step;}
export function pulseEvents(p:PulsePattern){return p.tracks.flatMap((track,lane)=>track.muted?[]:track.steps.flatMap((value,step)=>value&&track.level>0?[{lane,step,time:pulseStepTime(p,step),velocity:(value===2?1:.5)*track.level/100}]:[])).sort((a,b)=>a.time-b.time||a.lane-b.lane);}
export function spreadPulse(hits:number,rotation=0){const count=Math.max(0,Math.min(16,Math.round(hits))),shift=((Math.round(rotation)%16)+16)%16;return Array.from({length:16},(_,i)=>Math.floor(((i-shift+16)%16)*count/16)!==Math.floor((((i-shift+16)%16)-1)*count/16)?2:0);}
export function rotatePulse(values:number[],amount:number){const n=((Math.round(amount)%16)+16)%16;return values.map((_,i)=>values[(i-n+16)%16]);}
export function pulsePcm(p:PulsePattern,rate=44100){
  if(!validPulse(p)||!Number.isInteger(rate)||rate<8000||rate>48000)throw Error("invalid-pattern");const length=Math.ceil(pulseDuration(p)*rate),data=new Float32Array(length);
  for(const event of pulseEvents(p)){
    const duration=[.32,.19,.065,.18][event.lane],offset=Math.round(event.time*rate);let seed=(event.lane+1)*7919+(event.step+1)*104729,previous=0;
    for(let j=0;j<Math.ceil(duration*rate);j++){
      const t=j/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1,high=noise-previous;previous=noise;let value=0;
      if(event.lane===0){const phase=2*Math.PI*(46*t+95*.028*(1-Math.exp(-t/.028)));value=Math.sin(phase)*Math.exp(-t/.075);}
      if(event.lane===1)value=(.75*noise+.25*Math.sin(2*Math.PI*180*t))*Math.exp(-t/.045);
      if(event.lane===2)value=.6*high*Math.exp(-t/.014);
      if(event.lane===3){const burst=[0,.013,.027].reduce((a,start)=>a+(t>=start?Math.exp(-(t-start)/.014):0),0);value=.65*noise*burst;}
      const attack=Math.min(1,j/Math.max(1,rate*.0015)),release=Math.min(1,(duration-t)/.008);data[(offset+j)%length]+=value*attack*release*event.velocity*.38;
    }
  }
  for(let i=0;i<length;i++)data[i]=Math.tanh(data[i])*p.volume/100;
  return data;
}
export function pulseWav(p:PulsePattern,bars:1|4=4){const rate=44100,bar=pulsePcm(p,rate),samples=new Float32Array(bar.length*bars);for(let i=0;i<bars;i++)samples.set(bar,i*bar.length);return pcmWav(samples,rate);}
export function pulseJson(p:PulsePattern){return JSON.stringify({v:1,kind:"pulse-loom",pattern:p});}
export function readPulse(raw:string):PulsePattern|null{if(raw.length>12000)return null;try{const v=JSON.parse(raw);return v.v===1&&v.kind==="pulse-loom"&&validPulse(v.pattern)?clonePulse(v.pattern):null;}catch{return null;}}
export function pulseHash(p:PulsePattern){return "#pulse="+encodeURIComponent(pulseJson(p));}
export function readPulseHash(hash:string){if(hash.length>18000||!hash.startsWith("#pulse="))return null;try{return readPulse(decodeURIComponent(hash.slice(7)));}catch{return null;}}
export const pulseStorageKey="ljl-pulse-loom-v1";
export type PulseSaved={id:string;pattern:PulsePattern};
export function readPulseShelf(raw:string|null):PulseSaved[]{if(!raw||raw.length>50000)return [];try{const v=JSON.parse(raw);if(v.v!==1||!Array.isArray(v.items)||v.items.length>4)return [];const seen=new Set<string>();return v.items.filter((item:PulseSaved)=>{if(!item||typeof item.id!=="string"||item.id.length>64||seen.has(item.id)||!validPulse(item.pattern))return false;seen.add(item.id);return true;}).map((item:PulseSaved)=>({id:item.id,pattern:clonePulse(item.pattern)}));}catch{return [];}}
