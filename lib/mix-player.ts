import {renderMix,type MixState} from "./mix-room";
import {pulseStepAt} from "./pulse-loom";
type Voice={source:AudioBufferSourceNode;gain:GainNode};
export class MixPlayer {
  private context:AudioContext|null=null;
  private voices=new Set<Voice>();
  private current:Voice|null=null;
  private base=0;
  private duration=1;
  private bpm=0;
  private signature="";
  private epoch=0;
  private state:MixState|null=null;
  stop(){this.epoch++;if(this.context){const now=this.context.currentTime;for(const voice of this.voices){voice.gain.gain.cancelScheduledValues(now);voice.gain.gain.setValueAtTime(voice.gain.gain.value,now);voice.gain.gain.linearRampToValueAtTime(0,now+.02);try{voice.source.stop(now+.025);}catch{}}}this.current=null;this.signature="";}
  async start(state:MixState){this.stop();const epoch=this.epoch;if(!this.context||this.context.state==="closed")this.context=new AudioContext();await this.context.resume();if(epoch!==this.epoch)return false;if(this.context.state!=="running")throw Error("audio-unavailable");this.replace(state);return true;}
  update(state:MixState){if(this.current)this.replace(state);}
  private replace(state:MixState){
    if(!this.context)return;const signature=JSON.stringify({...state,name:"",drums:{...state.drums,name:""}});if(signature===this.signature)return;
    const context=this.context,pcm=renderMix(state),buffer=context.createBuffer(2,pcm.left.length,44100);buffer.getChannelData(0).set(pcm.left);buffer.getChannelData(1).set(pcm.right);
    const source=context.createBufferSource(),gain=context.createGain(),when=context.currentTime+.04,sameTempo=!!this.current&&this.bpm===state.drums.bpm,offset=sameTempo?Math.max(0,(when-this.base)%this.duration):0;
    source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(context.destination);gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(1,when+.02);
    const previous=this.current,voice={source,gain};this.voices.add(voice);source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(when,offset);if(previous){previous.gain.gain.cancelScheduledValues(when);previous.gain.gain.setValueAtTime(previous.gain.gain.value,when);previous.gain.gain.linearRampToValueAtTime(0,when+.02);try{previous.source.stop(when+.025);}catch{}}
    this.current=voice;this.base=sameTempo?this.base:when;this.duration=buffer.duration;this.bpm=state.drums.bpm;this.signature=signature;this.state=state;
  }
  position(){if(!this.context||!this.current||!this.state)return {bar:-1,step:-1,time:0};const time=Math.max(0,this.context.currentTime-this.base)%this.duration,barDuration=this.duration/4,bar=Math.min(3,Math.floor(time/barDuration));return {bar,step:pulseStepAt(this.state.drums,time%barDuration/barDuration*(240/this.bpm)),time};}
  dispose(){this.stop();const context=this.context;this.context=null;if(context&&context.state!=="closed")void context.close().catch(()=>{});}
}
