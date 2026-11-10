import {clonePulse,defaultPulse,pulsePcm,pulsePresets,validPulse,type PulsePattern} from "./pulse-loom";
import {defaultSound,noteFrequency,pcmWav,soundPlan,soundPresets,validSound,type SoundState} from "./sound-room";
export type MixState={name:string;drums:PulsePattern;chords:SoundState;drumGain:number;chordGain:number;master:number;width:number};
export type MixPart="mix"|"drums"|"chords";
export const defaultMix:MixState={name:"After hours",drums:{...clonePulse(defaultPulse),volume:75},chords:{...defaultSound,bpm:104,degrees:[...defaultSound.degrees]},drumGain:95,chordGain:60,master:70,width:30};
export function cloneMix(s:MixState):MixState{return {name:s.name,drums:clonePulse(s.drums),chords:{key:s.chords.key,mode:s.chords.mode,bpm:s.chords.bpm,inversion:s.chords.inversion,wave:s.chords.wave,style:s.chords.style,volume:s.chords.volume,degrees:[...s.chords.degrees]},drumGain:s.drumGain,chordGain:s.chordGain,master:s.master,width:s.width};}
export function validMix(value:unknown):value is MixState{if(!value||typeof value!=="object")return false;const s=value as MixState;return typeof s.name==="string"&&s.name.trim().length>0&&s.name.length<=40&&validPulse(s.drums)&&validSound(s.chords)&&s.drums.bpm===s.chords.bpm&&[s.drumGain,s.chordGain,s.master,s.width].every(n=>Number.isInteger(n)&&n>=0&&n<=100);}
export function mixTempo(s:MixState,bpm:number):MixState{const value=Math.max(60,Math.min(140,Math.round(bpm)));return {...cloneMix(s),drums:{...clonePulse(s.drums),bpm:value},chords:{...s.chords,degrees:[...s.chords.degrees],bpm:value}};}
export function mixFromPulse(pattern:PulsePattern){const s=cloneMix(defaultMix);s.name=pattern.name;s.drums=clonePulse(pattern);return mixTempo(s,pattern.bpm);}
export function mixFromSound(chords:SoundState){const s=cloneMix(defaultMix);s.chords={...chords,degrees:[...chords.degrees]};return mixTempo(s,chords.bpm);}
export const mixPresets=[
  {en:"After hours",zh:"晚些时候",state:defaultMix},
  {en:"Soft corners",zh:"柔软的转角",state:mixTempo({...cloneMix(defaultMix),name:"Soft corners",drums:clonePulse(pulsePresets[1].pattern),chords:{...soundPresets[1],degrees:[...soundPresets[1].degrees]},width:60,chordGain:65},92)},
  {en:"Open windows",zh:"打开窗",state:mixTempo({...cloneMix(defaultMix),name:"Open windows",drums:clonePulse(pulsePresets[2].pattern),chords:{...soundPresets[2],degrees:[...soundPresets[2].degrees]},width:45,chordGain:55},112)},
] satisfies {en:string;zh:string;state:MixState}[];
export const mixDuration=(s:MixState)=>Math.ceil(240/s.drums.bpm*44100)*4/44100;
export function mixChordPcm(s:MixState,rate=44100){if(!validMix(s)||rate!==44100)throw Error("invalid-mix");const barLength=Math.ceil(240/s.drums.bpm*rate),slot=barLength/rate,out=new Float32Array(barLength*4),events=soundPlan(s.chords).events;for(const e of events){const offset=s.chords.style==="arpeggio"?e.voice*slot/3:0,start=e.step*barLength+Math.round(offset*rate),duration=slot-offset-.07,count=Math.ceil(duration*rate),f=noteFrequency(e.midi);for(let j=0;j<count&&start+j<out.length;j++){const t=j/rate,wave=Math.sin(2*Math.PI*f*t),sample=s.chords.wave==="sine"?wave:2/Math.PI*Math.asin(wave),envelope=Math.min(1,t/.018,Math.max(0,(duration-t)/.12));out[start+j]+=sample*envelope*s.chords.volume/75;}}return out;}
export function renderMix(s:MixState,part:MixPart="mix"){
  if(!validMix(s))throw Error("invalid-mix");const bar=pulsePcm(s.drums),length=bar.length*4,chords=mixChordPcm(s),left=new Float32Array(length),right=new Float32Array(length),angle=s.width/100*Math.PI/4,dL=Math.cos(Math.PI/4-angle),dR=Math.sin(Math.PI/4-angle),cL=dR,cR=dL,g=s.master/200;
  for(let i=0;i<length;i++){const d=part==="chords"?0:bar[i%bar.length]*s.drumGain/100,c=part==="drums"?0:chords[i]*s.chordGain/100;left[i]=(d*dL+c*cL)*g;right[i]=(d*dR+c*cR)*g;}
  return {left,right,duration:length/44100};
}
export function mixWav(s:MixState,part:MixPart="mix"){const {left,right}=renderMix(s,part),samples=new Float32Array(left.length*2);for(let i=0;i<left.length;i++){samples[i*2]=left[i];samples[i*2+1]=right[i];}const bytes=pcmWav(samples,44100),view=new DataView(bytes.buffer);view.setUint16(22,2,true);view.setUint32(28,44100*4,true);view.setUint16(32,4,true);return bytes;}
export function mixJson(s:MixState){return JSON.stringify({v:1,kind:"mix-room",state:cloneMix(s)});}
export function readMix(raw:string):MixState|null{if(raw.length>16000)return null;try{const v=JSON.parse(raw);return v.v===1&&v.kind==="mix-room"&&validMix(v.state)?cloneMix(v.state):null;}catch{return null;}}
export const mixHash=(s:MixState)=>"#mix="+encodeURIComponent(mixJson(s));
export function readMixHash(hash:string){if(hash.length>24000||!hash.startsWith("#mix="))return null;try{return readMix(decodeURIComponent(hash.slice(5)));}catch{return null;}}
export const mixStorageKey="ljl-mix-room-v1";
