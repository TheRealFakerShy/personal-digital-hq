"use client";
import {useEffect,useEffectEvent,useRef,useState} from "react";
import type { Locale } from "@/lib/site";
import {active,cast,conditions,fresh,high,low,school,shores,strike,tick,type Run,type Stage} from "@/lib/tideglass";
import {animate,paintShore} from "@/lib/tide-art";
import {saveBrowserFile} from "@/lib/browser-download";
import s from "./tide.module.css";

const cues:Record<Stage,[string,string]>={
  ready:["抛竿后等浮标下沉。","Cast, then wait for the float to dip."],
  drift:["还没咬钩，等一下。","Wait for a bite…"],
  bite:["浮标沉了！现在提竿！","The float dipped! Strike now!"],
  fight:["张力保持在亮带内，收线才算数。","Reel inside the bright band to make progress."],
  early:["提早了。等浮标沉下去再提竿。","Too soon. Wait for the dip before striking."],
  late:["鱼已经松口了。下一竿快一点。","It let go. Strike a little sooner next time."],
  lost:["线在亮带外停得太久，鱼跑了。","Too long outside the band. The fish escaped."],
  caught:["钓到了","Landed"]
};

export function Water({id,locale,turns,onLand,onActive}:{id:number;locale:Locale;turns:boolean;onLand:(cm:number)=>void;onActive:(active:boolean)=>void}){
  const zh=locale==="zh",spot=conditions(id).shore;
  const canvas=useRef<HTMLCanvasElement>(null),audio=useRef<AudioContext|null>(null);
  const run=useRef(fresh()),held=useRef(false),stopped=useRef(false),sound=useRef(false);
  const [view,show]=useState(fresh),[paused,setPaused]=useState(false),[muted,setMuted]=useState(true);
  const [message,notify]=useState(""),[still,freeze]=useState(false);
  const phase=view.stage,busy=active(phase),fight=phase==="fight";
  const reduced=useRef(false),clock=useRef(0);
  const wake=useRef<()=>void>(()=>{});
  function tone(freq:number){
    const ctx=audio.current;
    if(!sound.current||!ctx)return;
    const wave=ctx.createOscillator(),volume=ctx.createGain(),at=ctx.currentTime;
    wave.type="sine";wave.frequency.value=freq;
    volume.gain.setValueAtTime(.001,at);volume.gain.exponentialRampToValueAtTime(.09,at+.018);
    volume.gain.exponentialRampToValueAtTime(.001,at+.38);
    wave.connect(volume).connect(ctx.destination);wave.start();wave.stop(at+.4);
  }
  function listen(){
    try{
      if(!audio.current)audio.current=new AudioContext();
      void audio.current.resume().catch(()=>notify(zh?"当前无法播放提示音。":"Audio unavailable."));
      sound.current=!sound.current;setMuted(!sound.current);tone(554);
    }catch{notify(zh?"当前无法播放提示音。":"Audio unavailable.");}
  }
  function apply(next:Run){
    const last=run.current.stage;
    run.current=next;show(next);wake.current();
    if(next.stage===last)return;
    onActive(active(next.stage));
    if(next.stage!=="fight")held.current=false;
    if(next.stage==="bite")tone(932);
    if(next.stage==="caught"){tone(659);tone(988);onLand(next.length);}
    if(!active(next.stage)&&next.stage!=="caught")tone(185);
  }
  function action(){
    if(stopped.current)return;
    const v=run.current;
    if(!active(v.stage)){
      notify("");tone(330);
      const next=cast(id,Math.random());
      apply(turns?{...next,stage:"bite"}:next);
    }else if(v.stage==="fight"){
      if(turns)apply(tick(v,id,true,.38));
    }else apply(strike(v));
  }
  function pause(value:boolean){
    held.current=false;stopped.current=value;setPaused(value);wake.current();
  }
  const advance=useEffectEvent(apply);
  useEffect(()=>{
    const el=canvas.current,ctx=el?.getContext("2d");
    if(!ctx||!el)return;
    const base=document.createElement("canvas");
    base.width=1200;base.height=630;paintShore(base.getContext("2d")!,spot);
    const pref=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,last=0,previous:Run|undefined,visible=true;
    function request(){
      if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
    }
    wake.current=request;
    function updatePref(){
      reduced.current=pref.matches||document.documentElement.dataset.motionChoice==="reduced";
      request();
    }
    updatePref();pref.addEventListener("change",updatePref);
    const prefObserver=new MutationObserver(updatePref);
    prefObserver.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion-choice"]});
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)request();
      if(!visible&&active(run.current.stage)&&!turns)pause(true);
    });
    observer.observe(el);
    function blur(){
      held.current=false;
      if(active(run.current.stage)&&!turns)pause(true);
    }
    function visibility(){if(document.hidden)blur();else request();}
    function release(){held.current=false;}
    function draw(now:number){
      frame=0;
      if(!visible||document.hidden){last=0;return;}
      if(last&&now-last<33){request();return;}
      const delta=last?Math.min(.08,(now-last)/1000):0;last=now;
      const motion=!reduced.current&&!stopped.current&&!still;
      if(motion)clock.current+=delta;
      if(!stopped.current&&!turns&&active(run.current.stage))advance(tick(run.current,id,held.current,delta));
      if(motion||previous!==run.current){
        animate(ctx!,base,id,run.current,clock.current);previous=run.current;
      }
      if(motion||(!stopped.current&&!turns&&active(run.current.stage)))request();
      else last=0;
    }
    document.addEventListener("visibilitychange",visibility);
    window.addEventListener("blur",blur);
    window.addEventListener("pointerup",release);
    window.addEventListener("pointercancel",release);
    return ()=>{
      cancelAnimationFrame(frame);observer.disconnect();prefObserver.disconnect();pref.removeEventListener("change",updatePref);
      wake.current=()=>{};
      document.removeEventListener("visibilitychange",visibility);
      window.removeEventListener("blur",blur);
      window.removeEventListener("pointerup",release);window.removeEventListener("pointercancel",release);
    };
  },[id,spot,turns,still]);
  useEffect(()=>()=>{if(audio.current)void audio.current.close();},[]);
  function postcard(){
    const out=document.createElement("canvas");out.width=1200;out.height=788;
    const c=out.getContext("2d");if(!c||!canvas.current)return;
    c.drawImage(canvas.current,0,0);
    c.fillStyle="#10192b";c.fillRect(0,630,1200,158);
    c.fillStyle="#fff2ce";c.font="600 42px system-ui";
    c.fillText(shores[spot][locale]+"   /   "+school[id][locale]+"   "+view.length+" cm",52,705,1090);
    c.fillStyle="#a2cfdb";c.font="24px monospace";
    c.fillText("TIDAL HOURS    •    RONALDO LI    /    "+(zh?"潮汐手记":"FIELD COLLECTION")+"    0"+(spot+1),54,755);
    out.toBlob(blob=>{
      if(blob)saveBrowserFile(blob,"tidal-hours-"+(id+1)+".png","image/png");
      else notify(zh?"无法生成图片。":"Could not create an image.");
    });
  }
  const result=phase==="caught";
  const warning=view.line<low?(zh?"太松，收线":"Too slack · reel"):view.line>high?(zh?"太紧，放线":"Too tight · release"):"";
  const control=fight?(turns?(zh?"收线":"Reel"):(zh?"按住收线":"Hold to reel")):busy?(zh?"提竿":"Strike"):phase==="ready"?(zh?"抛竿":"Cast"):(zh?"再抛一竿":"Cast again");
  return <div className={s.water} data-stage={phase}>
    <div className={s.scene}>
      <canvas width="1200" height="630" aria-label={shores[spot][locale]} ref={canvas}/>
      <div className={s.sceneTop}>
        <button onClick={listen} aria-pressed={!muted}>{zh?"提示音":"Sound"} {muted?"○":"●"}</button>
        <button onClick={()=>freeze(!still)} aria-pressed={still}>{still?(zh?"恢复水景":"Animate"):(zh?"静止水景":"Still water")}</button>
      </div>
      {phase==="bite"&&!paused&&<strong className={s.bite}>{zh?"提竿！":"STRIKE!"}</strong>}
    </div>
    <div className={s.deck}>
      <strong aria-live="polite">{paused?(zh?"已暂停":"Paused"):result?school[id][locale]+"　"+view.length+" cm":cues[phase][zh?0:1]}</strong>
      {fight&&<div className={s.gauges}>
        <div>{zh?"张力":"Tension"} {Math.round(view.line)} · {warning||"22 – 78"}
          <div className={s.gauge}><span style={{left:view.line+"%"}}/></div>
        </div>
        <div>{zh?"收线":"Landed"} {Math.floor(view.landed)}%
          <progress max="100" value={view.landed}/>
        </div>
      </div>}
      <div className={s.buttons}>
        <button data-cast="" className={s.main} onClick={action} disabled={paused}
          onPointerDown={e=>{if(fight&&!turns){e.currentTarget.setPointerCapture(e.pointerId);held.current=true;}}}
          onPointerUp={()=>held.current=false} onLostPointerCapture={()=>held.current=false}
          onKeyDown={e=>{if((e.key===" "||e.key==="Enter")&&fight&&!turns){e.preventDefault();held.current=true;}else if(e.repeat)e.preventDefault();}}
          onKeyUp={()=>held.current=false} onBlur={()=>held.current=false}
          onContextMenu={e=>e.preventDefault()}>{control}</button>
        {fight&&turns&&<button onClick={()=>apply(tick(view,id,false,.38))}>{zh?"放线":"Release"}</button>}
        {busy&&!turns&&<button onClick={()=>pause(!paused)}>{paused?(zh?"继续":"Resume"):(zh?"暂停":"Pause")}</button>}
        {busy&&<button onClick={()=>{pause(false);apply(fresh());}}>{zh?"收竿":"End cast"}</button>}
        {result&&<button onClick={postcard}>{zh?"保存渔获卡":"Catch card"} ↓ PNG</button>}
      </div>
      <p>{fight?(turns?(zh?"张力过高就点放线，回到亮带再收。":"Release when tension rises, then reel inside the band."):(zh?"按住按钮或空格收线，松开就放线。":"Hold the button or Space to reel. Let go to release.")):turns?(zh?"每点一次推进一步，没有倒计时。":"One move at a time. No timer."):(zh?"抛竿后等提示，再按同一个按钮或空格提竿。":"Watch for the cue, then press the same button or Space to strike.")}</p>
      {message&&<p role="status">{message}</p>}
    </div>
  </div>;
}
