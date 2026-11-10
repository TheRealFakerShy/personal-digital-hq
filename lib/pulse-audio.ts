import {pulsePcm,pulseStepAt,type PulsePattern} from "./pulse-loom";
type Voice={source:AudioBufferSourceNode;gain:GainNode};
export class PulsePlayer {
  private context:AudioContext|null=null;
  private voices=new Set<Voice>();
  private current:Voice|null=null;
  private base=0;
  private duration=1;
  private bpm=0;
  private signature="";
  private epoch=0;
  private pattern:PulsePattern|null=null;
  private retire(voice:Voice){if(!this.context)return;const now=this.context.currentTime;voice.gain.gain.cancelScheduledValues(now);voice.gain.gain.setValueAtTime(voice.gain.gain.value,now);voice.gain.gain.linearRampToValueAtTime(0,now+.02);try{voice.source.stop(now+.025);}catch{}}
  stop(){this.epoch++;for(const voice of this.voices)this.retire(voice);this.current=null;this.signature="";}
  async start(pattern:PulsePattern){this.stop();const epoch=this.epoch;if(!this.context||this.context.state==="closed")this.context=new AudioContext();await this.context.resume();if(epoch!==this.epoch)return false;if(this.context.state!=="running")throw Error("audio-unavailable");this.replace(pattern);return true;}
  update(pattern:PulsePattern){if(this.current)this.replace(pattern);}
  private replace(pattern:PulsePattern){
    if(!this.context)return;const signature=JSON.stringify({bpm:pattern.bpm,swing:pattern.swing,volume:pattern.volume,tracks:pattern.tracks});if(signature===this.signature)return;
    const context=this.context,pcm=pulsePcm(pattern,44100),buffer=context.createBuffer(1,pcm.length,44100);buffer.getChannelData(0).set(pcm);
    const source=context.createBufferSource(),gain=context.createGain(),when=context.currentTime+.035,sameTempo=!!this.current&&this.bpm===pattern.bpm,offset=sameTempo?Math.max(0,(when-this.base)%this.duration):0;
    source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(context.destination);gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(1,when+.02);
    const previous=this.current,voice={source,gain};this.voices.add(voice);source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(when,offset);if(previous){previous.gain.gain.cancelScheduledValues(when);previous.gain.gain.setValueAtTime(previous.gain.gain.value,when);previous.gain.gain.linearRampToValueAtTime(0,when+.02);try{previous.source.stop(when+.025);}catch{}}
    this.current=voice;this.base=sameTempo?this.base:when;this.duration=buffer.duration;this.bpm=pattern.bpm;this.signature=signature;this.pattern=pattern;
  }
  step(){if(!this.context||!this.current||!this.pattern)return -1;const elapsed=Math.max(0,this.context.currentTime-this.base),time=elapsed%this.duration;return pulseStepAt(this.pattern,time/this.duration*(240/this.pattern.bpm));}
  dispose(){this.stop();const context=this.context;this.context=null;if(context&&context.state!=="closed")void context.close().catch(()=>{});}
}
