"use client";
import { useEffect, useRef, useState } from "react";
import s from "./reel.module.css";

// A half-second beat uses the same tempo as the two SVG hands. Schedule only one phrase,
// so leaving a tab open never creates an unbounded audio loop.
export function Duet({a,b,zh}:{a:number;b:number;zh:boolean}){
  const audio=useRef<AudioContext|null>(null);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    function stopWhenHidden(){
      if(document.hidden){
        const ctx=audio.current;
        audio.current=null;
        if(ctx)void ctx.close();
        setPlaying(false);
      }
    }
    document.addEventListener("visibilitychange",stopWhenHidden);
    return ()=>{
      document.removeEventListener("visibilitychange",stopWhenHidden);
      const ctx=audio.current;
      audio.current=null;
      if(ctx)void ctx.close();
    };
  },[]);
  async function toggle(){
    if(audio.current){
      const running=audio.current;
      audio.current=null;
      setPlaying(false);
      void running.close();
      return;
    }
    try{
      const ctx=new AudioContext();
      audio.current=ctx;
      await ctx.resume();
      if(audio.current!==ctx)return;
      let cycle=a;
      while(cycle%b!==0)cycle+=a;
      const start=ctx.currentTime+.06;
      const chime=(beat:number,hz:number)=>{
        const at=start+beat*.5;
        const osc=ctx.createOscillator(),amp=ctx.createGain();
        osc.frequency.value=hz;
        amp.gain.setValueAtTime(0,at);
        amp.gain.linearRampToValueAtTime(.105,at+.012);
        amp.gain.exponentialRampToValueAtTime(.0001,at+.45);
        osc.connect(amp).connect(ctx.destination);
        osc.start(at);
        osc.stop(at+.5);
        return osc;
      };
      for(let i=0;i<=cycle;i+=a)chime(i,220);
      for(let i=0;i<cycle;i+=b)chime(i,660);
      chime(cycle,660).onended=()=>{
        if(audio.current!==ctx)return;
        audio.current=null;setPlaying(false);
        void ctx.close();
      };
      setPlaying(true);
    }catch{
      const ctx=audio.current;
      audio.current=null;
      if(ctx)void ctx.close();
      setFailed(true);
    }
  }
  return <div className={s.duet}>
    <button onClick={toggle} disabled={failed}>{playing?(zh?"停止试听":"Stop audio"):(zh?"▶ 试听一个周期":"▶ Hear one cycle")}</button>
    <small>{failed?(zh?"当前浏览器无法播放。":"Audio unavailable."):"120 BPM · 220 / 660 Hz"}</small>
  </div>;
}
