"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cars, paints, finishes, frameFor, encodeFinish, decodeFinish, finishCsv, initialFinish, distanceAt, standings, intervals, minTime, maxTime, type Finish, type FinishFrame, type Car } from "@/lib/finish-camera";
import { bodies, laneTags, road, roadX, rowY, strip, cursor, view, photograph } from "@/lib/finish-art";
import { Calls } from "./calls";
import s from "./finish.module.css";

const storageKey = "ljl-finish-v1";
const limit = (x:number)=>Math.max(minTime,Math.min(x,maxTime));
const formats = ["PNG","SVG","Motion SVG","CSV","JSON"];
async function download(frame:FinishFrame,format:string) {
  const motion = format==="Motion SVG";
  const ext = motion?"svg":format.toLowerCase();
  const mime = ext==="json"?"application/json":ext==="csv"?"text/csv":"image/svg+xml";
  const body = ext==="json"?JSON.stringify({ version:1, code:encodeFinish(frame), ...frame, readings:standings(frame.race) },null,2):ext==="csv"?finishCsv(frame):photograph(frame,motion);
  let blob = new Blob([body],{type:mime});
  if(ext==="png"){
    const image = new Image();
    const url = URL.createObjectURL(blob);
    try {
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width=2160; canvas.height=2060;
      const ctx = canvas.getContext("2d");
      if(!ctx) throw Error();
      ctx.drawImage(image,0,0,2160,2060);
      blob = await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject()));
    } finally { URL.revokeObjectURL(url); }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ljl-finish"+(motion?"-replay":"")+"."+ext;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function Screen({frame,zh,scrub}:{frame:FinishFrame;zh:boolean;scrub:(t:number)=>void}) {
  const {race,time,mark}=frame;
  const [zoom,magnify] = useState(false);
  const film = useMemo(()=>strip(race),[race]);
  const at = (el:SVGSVGElement,x:number)=>{
    const box=el.getBoundingClientRect();
    scrub(limit(Math.round(((x-box.left)*1080/box.width-100)/4.8-30)));
  };
  return <div className={s.screen}>
    <div className={s.caption}><b>{zh?"俯视 · 向左行驶":"TRACK · MOVING LEFT"}</b><span>{time} ms</span></div>
    <svg viewBox={view} role="img" aria-label={zh?"三车俯视图，黄线为终点":"Three lanes with the yellow finish line"}>
      <g dangerouslySetInnerHTML={{__html:road}}/>
      {bodies.map((body,i)=><g key={i} data-car={cars[i]} transform={`translate(${roadX(race,i,time)} ${rowY(i)})`} dangerouslySetInnerHTML={{__html:body}}/>)}
      <g dangerouslySetInnerHTML={{__html:laneTags}}/>
    </svg>
    <div className={s.caption}><b>{zh?"终点图 · 时间向右":"FINISH STRIP · TIME →"}</b><span>Δ {Math.abs(mark-time)} ms</span></div>
    <svg viewBox={view} role="img" aria-label={zh?"连续终点图，横轴为毫秒":"Continuous finish strip in milliseconds"} className={s.scrub}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);at(e.currentTarget,e.clientX);}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))at(e.currentTarget,e.clientX);}}>
      <g dangerouslySetInnerHTML={{__html:film}}/>
      <g dangerouslySetInnerHTML={{__html:cursor(time,mark)}}/>
    </svg>
    <button className={s.zoom} aria-expanded={zoom} aria-pressed={zoom} onClick={()=>magnify(!zoom)}>{zh?"放大冲线时差":"Magnify arrivals"} · 10× {zoom?"−":"+"}</button>
    {zoom&&<div className={s.lens}>
      <div className={s.caption}><span>{time-10} ms</span><b>{time} ms</b><span>{time+10} ms</span></div>
      {race.lanes.map(([t],i)=><button key={i} onClick={()=>scrub(t)} style={{color:paints[i]}}>
        <span>#{cars[i]}</span>
        <span className={s.ruler} aria-hidden="true"><i data-inside={Math.abs(t-time)<=10} style={{left:Math.max(0,Math.min(100,50+(t-time)*5))+"%"}}>{t-time < -10?"◀":t-time>10?"▶":"▌"}</i></span>
        <span>{t>time?"+":""}{t-time} ms</span>
      </button>)}
      <p>{zh?"每格 1 毫秒。箭头指向窗外的车鼻，点一行跳到它的过线时刻。":"Each step is 1 ms. Arrows point beyond the window. Choose a row to centre its arrival."}</p>
    </div>}
  </div>;
}

export function Desk({zh}:{zh:boolean}) {
  const [frame,setFrame]=useState(initialFinish);
  const [seed,setSeed]=useState(1919);
  const [ready,setReady]=useState(false);
  const [playing,play]=useState(false);
  const [pace,setPace]=useState(50);
  const [saved,save]=useState<string[]>([]);
  const [notice,say]=useState("");
  const [link,setLink]=useState("");
  const [input,write]=useState("");
  const [blocked,block]=useState(false);
  const {race,time,mark}=frame;
  const code=encodeFinish(frame);
  const queued=useRef("");
  const results=standings(race);
  const select=(next:FinishFrame)=>{
    play(false);setFrame(next);say("");setLink("");
  };
  const edit=(next:Partial<Finish>)=>select({...frame,race:{...race,...next}});
  const scrub=(t:number)=>select({...frame,time:limit(t)});
  function adjust(index:number,field:number,value:number){
    const lanes = race.lanes.map((lane,i):Car=>i!==index?lane:field===0?[value,lane[1]]:[lane[0],value]);
    edit({lanes});
  }
  useEffect(()=>{
    const timer = window.setTimeout(()=>{
      const url = new URL(location.href);
      let local:FinishFrame|null=null;
      try{
        const raw=JSON.parse(localStorage.getItem(storageKey)??"null");
        local=decodeFinish(raw?.code);
        if(Number.isInteger(raw?.seed)&&raw.seed>=1&&raw.seed<=999999)setSeed(raw.seed);
        if(Array.isArray(raw?.saved))save(raw.saved.slice(0,5).filter((v:unknown)=>decodeFinish(v)));
      }catch{block(true);}
      const shared=decodeFinish(url.searchParams.get("finish"));
      const n=url.searchParams.get("set");
      if(n&&/^[1-9]\d{0,5}$/.test(n))setSeed(Number(n));
      if(!shared&&url.searchParams.has("finish"))say(zh?"链接参数有误，保留原来的场景。":"Invalid link. Kept the previous scene.");
      setFrame(shared??local??initialFinish);
      setReady(true);
    },0);
    return ()=>clearTimeout(timer);
  },[zh]);
  useEffect(()=>{
    if(!ready)return;
    queued.current=JSON.stringify({code,saved,seed});
  },[code,saved,ready,seed]);
  useEffect(()=>{
    if(!ready)return;
    let previous="";
    function flush(){
      if(!queued.current||previous===queued.current)return;
      previous=queued.current;
      const data=JSON.parse(previous);
      try{localStorage.setItem(storageKey,previous);}catch{block(true);}
      if(!location.pathname.endsWith("/finish-camera"))return;
      const url=new URL(location.href);
      url.searchParams.set("finish",data.code);url.searchParams.set("set",String(data.seed));
      history.replaceState(history.state,"",url.pathname+url.search+url.hash);
    }
    const hidden=()=>{if(document.hidden){play(false);flush();}};
    const interval=setInterval(flush,350);
    window.addEventListener("pagehide",flush);
    document.addEventListener("visibilitychange",hidden);
    return ()=>{clearInterval(interval);window.removeEventListener("pagehide",flush);document.removeEventListener("visibilitychange",hidden);};
  },[ready]);
  useEffect(()=>{
    if(!playing)return;
    let then=performance.now(),id=0;
    const tick=(now:number)=>{
      const steps=Math.floor((now-then)/pace);
      if(steps>0){
        then+=steps*pace;
        setFrame(last=>({...last,time:limit(last.time+steps)}));
      }
      id=requestAnimationFrame(tick);
    };
    id=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(id);
  },[playing,pace]);
  useEffect(()=>{
    if(playing && time===maxTime){
      const id=requestAnimationFrame(()=>play(false));
      return ()=>cancelAnimationFrame(id);
    }
  },[time,playing]);

  const query="?finish="+encodeURIComponent(code)+"&set="+seed;
  function share(){
    play(false);
    const url=location.origin+location.pathname+query+"#finish-desk";
    say("");setLink(url);
    navigator.clipboard?.writeText(url).then(()=>say(zh?"链接已复制。":"Link copied.")).catch(()=>{});
  }
  function restore(){
    let raw=input.trim();
    try{
      if(raw.startsWith("{"))raw=JSON.parse(raw).code;
      else if(/^https?:/.test(raw))raw=new URL(raw).searchParams.get("finish")??"";
    }catch{raw="";}
    const loaded=decodeFinish(raw);
    if(loaded){select(loaded);write("");}
    else say(zh?"未识别这组设置，当前画面保持不变。":"Invalid settings. Your scene is unchanged.");
  }
  const chosen=finishes.findIndex(f=>encodeFinish(frameFor(f.race))===encodeFinish(frameFor(race)));
  return <fieldset className={s.room} disabled={!ready} aria-label={zh?"冲线回放与判读":"Finish replay and calls"}>
    <noscript><p>{zh?"回放和答题需要 JavaScript。下方可直接阅读八组终点图与读图笔记。":"Playback and scoring require JavaScript. The eight strips and reading notes are available below."}</p></noscript>
    <section id="finish-desk" className={s.desk}>
      <div>
        <Screen frame={frame} zh={zh} scrub={scrub}/>
        <div className={s.transport}>
          <label>{zh?"黄线 · 当前时刻":"Yellow · Playhead"} <output>{time} ms</output>
            <input type="range" min={minTime} max={maxTime} value={time} onChange={e=>scrub(+e.target.value)} aria-label={zh?"当前时刻":"Playhead"}/>
          </label>
          <div className={s.actions}>
            <button className={s.hot} disabled={!ready} onClick={()=>{setLink("");if(!playing&&time===maxTime)scrub(minTime);play(!playing);}}>{playing?(zh?"暂停":"Pause"):(zh?"慢放":"Play")}</button>
            <button onClick={()=>scrub(minTime)}>{zh?"回到开头":"Rewind"}</button>
            <button disabled={time===minTime} onClick={()=>scrub(time-1)}>−1 ms</button>
            <button disabled={time===maxTime} onClick={()=>scrub(time+1)}>+1 ms</button>
            <select aria-label={zh?"慢放倍率":"Slow motion"} value={pace} onChange={e=>setPace(+e.target.value)}>{[20,50,100].map(v=><option key={v} value={v}>1/{v} ×</option>)}</select>
          </div>
          <label>{zh?"白虚线 · 参考时刻":"White · Reference"} <output>{mark} ms</output>
            <input type="range" min={minTime} max={maxTime} value={mark} onChange={e=>select({...frame,mark:+e.target.value})} aria-label={zh?"参考时刻":"Reference"}/>
          </label>
          <div className={s.actions}><button onClick={()=>select({...frame,mark:time})}>{zh?"标记这一刻":"Mark this instant"}</button><button onClick={()=>select({...frame,time:mark,mark:time})}>{zh?"交换游标":"Swap cursors"}</button></div>
        </div>
        <p>{zh?"拖动终点图，或用滑杆逐毫秒查看 −30 至 100 毫秒的画面。彩色竖线标出车鼻到达的时刻，各车下方的黄块是首次检测到过线的采样点。":"Drag on the strip or use the slider from −30 to 100 ms. A coloured line marks each nose. The yellow block beneath marks the first sample that detected it."}</p>
      </div>
      <div className={s.editor}>
        <p className={s.kicker}>01 / {zh?"冲线设置":"FINISH SETUP"}</p>
        <label>{zh?"模拟场景":"Simulation"}
          <select aria-label={zh?"模拟场景":"Simulation"} value={chosen} onChange={e=>select(frameFor(finishes[+e.target.value].race))}>
            <option value={-1} disabled>{zh?"自定义":"Custom"}</option>
            {finishes.map((f,i)=><option key={i} value={i}>{(i+1)+" · "+f.title[zh?"zh":"en"]}</option>)}
          </select>
        </label>
        {chosen>=0&&<p>{finishes[chosen].hint[zh?"zh":"en"]}</p>}
        {race.lanes.map(([t,v],i)=><fieldset key={i}>
          <legend><button onClick={()=>scrub(t)}><i style={{background:paints[i]}}/> #{cars[i]} · {zh?"跳到过线":"Jump to nose"}</button></legend>
          {[t,v].map((value,j)=>{
            const name=j?(zh?"车速":"Speed"):(zh?"过线":"Arrival");
            return <label key={j}>{name}<output>{value} {j?"km/h":"ms"}</output>
              <input type="range" aria-label={name+" #"+cars[i]} value={value} min={j?180:0} max={j?324:60} onChange={e=>adjust(i,j,+e.target.value)}/>
            </label>;
          })}
        </fieldset>)}
        <label>{zh?"采样间隔":"Sample interval"}
          <select aria-label={zh?"采样间隔":"Sample interval"} value={race.step} onChange={e=>edit({step:+e.target.value,phase:race.phase%(+e.target.value)})}>{intervals.map(v=><option key={v} value={v}>{v} ms · {1000/v} Hz</option>)}</select>
        </label>
        <label>{zh?"采样起点":"Clock offset"}<output>{race.phase} ms</output><input aria-label={zh?"采样起点":"Clock offset"} type="range" min="0" max={race.step-1} disabled={race.step===1} value={race.phase} onChange={e=>edit({phase:+e.target.value})}/></label>
      </div>
    </section>
    <section className={s.results}>
      <p className={s.kicker}>02 / {zh?"实际与采样":"ACTUAL VS SAMPLED"}</p>
      <h2>{zh?"两只钟，读同一场冲线。":"Two clocks, one finish."}</h2>
      <div className={s.cards}>{results.map((r,i)=><article key={i} style={{borderTopColor:paints[i]}}>
        <h3>#{r.car} · P{r.rank}</h3>
        <dl>{[
          [zh?"实际过线":"Arrival",r.arrival+" ms"],
          [zh?"落后首车":"Gap to first","+"+r.gap+" ms"],
          [zh?"按采样排名":"Sample rank","P"+r.sampledRank+" · +"+r.sampledGap+" ms"],
          [zh?"采样时间窗":"Sample window",`(${r.previous}, ${r.hit}] ms`],
          [zh?"车尾过线":"Tail",r.tail.toFixed(2)+" ms"],
          [zh?"离线距离":"To line",distanceAt(race.lanes[i],time).toFixed(3)+" m"]
        ].map(([key,val])=><div key={key}><dt>{key}</dt><dd>{val}</dd></div>)}</dl>
      </article>)}</div>
      <p>{zh?"负数表示已经过线。采样时间窗左开右闭，车鼻在上一次检查时还没到线，这一次已经到线。相同读数按并列计。":"Negative distances are past the line. A window excludes the previous check and includes the first positive check. Matching readings share a rank."}</p>
      <div className={s.actions}>
        <button className={s.hot} onClick={share} disabled={!ready}>{zh?"分享冲线":"Share finish"}</button>
        <a href={(zh?"":"/zh")+"/formula-1/finish-camera"+query+"#finish-desk"}>{zh?"English":"中文版"}</a>
        {formats.map(f=><button key={f} onClick={()=>{play(false);void download(frame,f).catch(()=>say(zh?"导出失败，请尝试其他格式。":"Export failed. Try another format."));}}>{zh&&f==="Motion SVG"?"动态 SVG":f}</button>)}
      </div>
      {link&&<input type="text" aria-label={zh?"冲线链接":"Finish link"} onFocus={e=>e.target.select()} readOnly value={link}/>}
      <details><summary>{zh?"保存与导入":"Save and import"}</summary>
        <p>{zh?"本浏览器自动记住当前画面。另可收藏五帧，第六帧会替换最早一帧。链接包含场景、两条游标和题组。":"The current frame stays in this browser. Keep five extra frames here. A sixth replaces the oldest. Links include the scene, both cursors and the challenge set."}</p>
        <div className={s.actions}>
          <button onClick={()=>{play(false);save([code,...saved.filter(x=>x!==code)].slice(0,5));}} disabled={!ready}>{zh?"收藏此帧":"Save frame"}</button>
          {saved.map((v,i)=><button key={v} onClick={()=>select(decodeFinish(v)!)}>{i+1} · {decodeFinish(v)!.time} ms</button>)}
        </div>
        <textarea aria-label={zh?"粘贴链接或 JSON":"Paste link or JSON"} maxLength={6000} value={input} onChange={e=>write(e.target.value)} placeholder={zh?"粘贴链接或 JSON":"Paste link or JSON"}/>
        <button onClick={restore}>{zh?"导入画面":"Import frame"}</button>
      </details>
      <div role="status">{notice}</div>
      {blocked&&<p>{zh?"浏览器无法保存，请复制链接。":"Storage unavailable. Copy a link to keep this scene."}</p>}
    </section>
    <Calls key={seed} zh={zh} seed={seed} newSet={()=>{setLink("");say("");setSeed(seed%999999+1);}} inspect={r=>{select(frameFor(r));location.hash="finish-desk";document.getElementById("finish-desk")?.scrollIntoView();}}/>
  </fieldset>;
}
