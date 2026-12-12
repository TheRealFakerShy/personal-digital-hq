import { windows } from "./night-lines";
import type { Scene } from "./night-lines";

// Eight bars of 4/4. Wrap every tail around the loop boundary before writing PCM.
export function nightScore({city,light,weather}:Scene) {
  const {tempo,root,melody}=windows[city];
  const rate=24000,beat=60/tempo,size=Math.round(beat*32*rate);
  const samples=new Float32Array(size);
  let state=2026;
  function noise(){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return state/2147483648-1;
  }
  function note(start:number,key:number,duration:number,gain:number,bell=false){
    const step=Math.PI*2*440*2**((key-69)/12)/rate;
    const p=Math.round(start*beat*rate),count=Math.round(duration*beat*rate);
    for(let i=0;i<count;i++){
      const a=step*i,ratio=i/count;
      const env=Math.min(1,i/(bell?260:2300))*(1-ratio)**(bell?3:2);
      samples[(p+i)%size]+=gain*env*(Math.sin(a)+.26*Math.sin(2*a)+.11*Math.sin(3*a+(bell?i*.0009:0)));
    }
  }
  for(let bar=0;bar<8;bar++){
    const offset=bar*4;
    const key=root+[0,-5,-3,-7][bar%4];
    for(const n of [0,7,14])note(offset,key+n-12,5,.08);
    for(let i=0;i<4;i++){
      const tick=offset+i, pitch=melody[(tick+light*4)%16];
      if((i+bar+light)%5!==2){
        note(tick,pitch+root+12,2.9,.125,true);
        note(tick+.75,pitch+root+12,2.1,.034,true);
      }
      if(weather===2&&i===3)note(tick+.5,pitch+root+24,1.6,.05,true);
      for(let j=0;j<1900;j++)samples[(Math.round(tick*beat*rate)+j)%size]+=.035*noise()*(1-j/1900)**4;
    }
  }
  const buf=new ArrayBuffer(44+size*2),v=new DataView(buf);
  function word(offset:number,value:string){for(let i=0;i<value.length;i++)v.setUint8(offset+i,value.charCodeAt(i));}
  const int=(offset:number,n:number)=>v.setUint32(offset,n,true);
  const short=(offset:number,n:number)=>v.setInt16(offset,n,true);
  word(0,"RIFF");int(4,36+size*2);word(8,"WAVEfmt ");int(16,16);short(20,1);short(22,1);
  int(24,rate);int(28,rate*2);short(32,2);short(34,16);word(36,"data");int(40,size*2);
  for(let i=0;i<size;i++){
    const rain=weather===1?noise()*.035:0;
    short(44+2*i,Math.round(31000*Math.tanh((samples[i]+rain)*1.75)));
  }
  return buf;
}
