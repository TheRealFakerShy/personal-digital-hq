"use client";
import { useEffect, useRef, useState } from "react";
import { nightPath, parseTicket, ticket, windows, initialScene, lights, skies, type Scene } from "@/lib/night-lines";
import { drawFrame, paintCity } from "@/lib/night-view";
import { nightScore } from "@/lib/night-score";
import { useHydrated } from "@/lib/use-hydrated";
import { saveBrowserFile } from "@/lib/browser-download";
import type { Locale } from "@/lib/site";
import s from "./night.module.css";

function makePlate(scene:Scene, width=1440){
  const canvas=document.createElement("canvas");
  canvas.width=width;canvas.height=width*660/1440;paintCity(canvas,scene);
  return canvas;
}

export function NightWindow({locale}:{locale:Locale}){
  const zh=locale==="zh",ready=useHydrated(),prefix=zh?"/zh":"";
  const [scene,setScene]=useState(initialScene);
  const {city,light,weather,seed,frame}=scene;
  const line=windows[city], stop=line.stops[light];
  const canvas=useRef<HTMLCanvasElement>(null), plate=useRef<HTMLCanvasElement|null>(null);
  const viewer=useRef<HTMLDivElement>(null),player=useRef<HTMLAudioElement>(null);
  const [moving,move]=useState(false),[listening,listen]=useState(false);
  const [url,link]=useState(""),[message,tell]=useState(""),[caption,write]=useState("");
  const [speed,rate]=useState(1);
  function choose(patch:Partial<Scene>){
    move(false);link("");tell("");setScene(prev=>({...prev,...patch}));
  }
  useEffect(()=>{
    function load(){
      const hash=location.hash;
      if(!hash.startsWith("#ride="))return;
      const trip=parseTicket(hash.slice(6));
      if(trip){
        choose(trip);
        document.getElementById("night-window")?.scrollIntoView({behavior:"instant"});
      }
      else tell(zh?"这张车票无法识别，请重新选站。":"Invalid ticket. Please choose a station.");
    }
    function hide(){if(document.hidden){move(false);player.current?.pause();}}
    const id=requestAnimationFrame(load);
    function again(event:MouseEvent){
      if(event.target instanceof HTMLAnchorElement && event.target.hasAttribute("data-ride") && event.target.hash===location.hash)load();
    }
    document.addEventListener("click",again);
    window.addEventListener("hashchange",load);document.addEventListener("visibilitychange",hide);
    return ()=>{cancelAnimationFrame(id);document.removeEventListener("click",again);window.removeEventListener("hashchange",load);document.removeEventListener("visibilitychange",hide);};
  },[zh]);
  useEffect(()=>{
    plate.current=makePlate({city,light,weather,seed,frame:0});
  },[city,light,weather,seed]);
  useEffect(()=>{
    if(!canvas.current||!plate.current)return;
    drawFrame(canvas.current,plate.current,scene,scene.frame);
  },[scene]);
  useEffect(()=>{
    if(!moving)return;
    let last=0,id=0;
    function next(t:number){
      if(!last)last=t;
      const elapsed=t-last;
      if(elapsed>=1000/24){
        last=t;
        setScene(prev=>({...prev,frame:(prev.frame+Math.min(elapsed,120)*speed/240)%100}));
      }
      id=requestAnimationFrame(next);
    }
    id=requestAnimationFrame(next);
    return ()=>cancelAnimationFrame(id);
  },[moving,speed]);
  useEffect(()=>{
    const audio=player.current!;
    return ()=>{
      audio.pause();
      if(audio.src.startsWith("blob:"))URL.revokeObjectURL(audio.src);
      audio.removeAttribute("src");audio.load();
    };
  },[city,light,weather]);
  function score(){
    return new Blob([nightScore(scene)],{type:"audio/wav"});
  }
  async function sound(){
    const audio=player.current!;
    if(!audio.paused){audio.pause();return;}
    try{
      if(!audio.getAttribute("src"))audio.src=URL.createObjectURL(score());
      audio.volume=.62;
      await audio.play();
    }catch{tell(zh?"未能播放，可以下载配乐。":"Playback unavailable. Try downloading the score.");}
  }
  function postcard(){
    const picture=document.createElement("canvas");
    picture.width=2160;picture.height=1260;
    const c=picture.getContext("2d")!;
    const art=document.createElement("canvas");art.width=2160;art.height=990;
    drawFrame(art,makePlate(scene,2160),scene,frame);
    c.fillStyle="#141a31";c.fillRect(0,0,2160,1260);c.drawImage(art,0,0);
    c.fillStyle="#ffe4b5";c.font="bold 60px sans-serif";c.fillText(line.name[locale]+"  /  "+stop[zh?0:1],74,1090,1590);
    c.font="bold 36px monospace";c.textAlign="right";c.fillText("LJL   /   "+line.code+"  0"+(light+1),2080,1090);
    c.fillStyle="#f4f1e7";c.textAlign="left";c.font="42px sans-serif";
    c.fillText(caption.trim()||stop[zh?2:3],74,1194,2000);
    picture.toBlob(blob=>{
      if(blob)saveBrowserFile(blob,"night-lines-"+line.id+".png","image/png");
      else tell(zh?"图片生成失败。":"Unable to create image.");
    });
  }
  function share(){
    const v={...scene,frame:Math.round(frame)};
    choose(v);link(location.origin+prefix+nightPath+"#ride="+ticket(v));
  }
  return <div className={s.desk} id="night-window" data-night-ticket={ticket({...scene,frame:Math.round(frame)})}>
    <div className={s.cities} role="group" aria-label={zh?"选择城市":"Choose a city"}>
      {windows.map((entry,i)=><button key={entry.id} disabled={!ready} aria-pressed={city===i} onClick={()=>choose({city:i})}>
        <small>0{i+1}</small>{entry.name[locale]}<i/>
      </button>)}
    </div>
    <div className={s.viewer} ref={viewer}>
      <canvas ref={canvas} className={s.panorama} width={1440} height={660} role="img" aria-label={line.name[locale]+" · "+lights[locale][light]+" · "+skies[locale][weather]+" · "+stop[zh?0:1]}/>
      <div className={s.overlay}>
        <button disabled={!ready} aria-pressed={moving} onClick={()=>{link("");move(!moving);}}>{moving?(zh?"Ⅱ  暂停":"Ⅱ  Pause"):(zh?"▶  发车":"▶  Depart")}</button>
        <input type="range" aria-label={zh?"列车位置":"Train position"} disabled={!ready} min={0} max={100} step={1} value={Math.round(frame)} onChange={e=>choose({frame:+e.target.value})}/>
        <button disabled={!ready} aria-label={zh?"切换车速":"Change speed"} onClick={()=>rate(speed===1?2:speed===2?.5:1)}>{speed}×</button>
        <button disabled={!ready} onClick={async()=>{
          try{if(document.fullscreenElement)await document.exitFullscreen();else await viewer.current?.requestFullscreen();}
          catch{tell(zh?"当前浏览器无法全屏。":"Fullscreen unavailable in this browser.");}
        }} aria-label={zh?"切换全屏":"Toggle fullscreen"}>⛶</button>
      </div>
    </div>
    <div className={s.conductor}>
      <div className={s.knobs}>
        {[lights,skies].map((group,i)=><div key={i} role="group" aria-label={i?(zh?"天气":"Weather"):(zh?"时间":"Time")}>
          {group[locale].map((opt,n)=><button key={opt} disabled={!ready} aria-pressed={n===(i?weather:light)} onClick={()=>choose(i?{weather:n}:{light:n})}>{opt}</button>)}
        </div>)}
        <button disabled={!ready} onClick={()=>choose({seed:seed%9999+1})}>{zh?"换一片灯火":"Relight windows"} ↻</button>
      </div>
      <audio loop ref={player} onPlay={()=>listen(true)} onPause={()=>listen(false)} />
      <button className={s.music} disabled={!ready} onClick={sound} aria-pressed={listening}>
        {listening?"Ⅱ":"♫"}　{line.song[locale]} <small>{line.tempo} BPM</small>
      </button>
    </div>
    <div className={s.split}>
      <section className={s.stub} aria-live="polite">
        <small>LJL　/　{line.code}　·　0{light+1}　/　{lights[locale][light]}</small>
        <h2>{stop[zh?0:1]}</h2>
        <p>{stop[zh?2:3]}</p>
        <a href={prefix+stop[4]}>{zh?"去下一站看看":"Explore this stop"} ↗</a>
      </section>
      <section className={s.keep}>
        <label>{zh?"明信片寄语":"Postcard message"}
          <input maxLength={64} disabled={!ready} value={caption} onChange={e=>write(e.target.value)} placeholder={zh?"留空使用窗边短笺":"Leave blank to use the scene caption"}/>
        </label>
        <div><button disabled={!ready} onClick={postcard}>{zh?"保存明信片":"Postcard"} ↓ PNG</button>
          <button disabled={!ready} onClick={()=>saveBrowserFile(score(),"night-lines-"+line.id+".wav","audio/wav")}>{zh?"配乐":"Score"} ↓ WAV</button>
          <button disabled={!ready} onClick={share}>{zh?"分享车票":"Share ticket"} ↗</button></div>
        {url&&<label>{zh?"复制车票链接，寄语只印在图片上":"Copy the ticket link. Your message stays on the image."}
          <input readOnly value={url} onFocus={e=>e.target.select()}/></label>}
        <div role="status">{message}</div>
      </section>
    </div>
  </div>;
}
