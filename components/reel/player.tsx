"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { saveBrowserFile } from "@/lib/browser-download";
import { films, opening, evaluate, encode, decode, suggestion, reelPath, reelTitle, type Shot } from "@/lib/reel";
import { siteUrl } from "@/lib/site";
import { Duet } from "./duet";
import { Still } from "./art";
import s from "./reel.module.css";

type Locale="zh"|"en";
const same=(a:Shot,b:Shot)=>a.id===b.id&&a.a===b.a&&a.b===b.b;
const tint=(id:number)=>({"--ink":films[id].ink} as CSSProperties);

function booklet(locale:Locale,cuts:Shot[],origin:string){
  // All markup comes from fixed scene copy, validated integers and the canonical site origin.
  const zh=locale==="zh",title=reelTitle[locale];
  return `<!doctype html><html lang="${locale}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · Ronaldo Li</title>
  <style>body{margin:5% auto;width:90%;max-width:52rem;background:#fffaee;color:#1a2434;font:17px/1.55 system-ui,sans-serif}
  article{break-inside:avoid;border-top:2px solid;padding:1rem 0}h1{font-size:3rem}h2{margin:.3em 0}strong{font-size:1.6rem}a{color:#254e75}small{letter-spacing:.15em}p{max-width:65ch}</style>
  <header>RONALDO LI / ${zh?"情境模拟":"SIMULATIONS"}<h1>${title}</h1></header>
  ${cuts.map((v,i)=>{
    const f=films[v.id],t=f[locale],r=evaluate(v,locale);
    return `<article><small>0${i+1} / ${t[0]}</small><h2>${t[1]}</h2><p>${t[2]}</p>
      <p>${f.a[locale]}　<b>${v.a}</b><br>${f.b[locale]}　<b>${v.b}</b></p>
      <strong>${r.label} · ${r.value}</strong><br>${r.math}
      <p>${r.met?"✓":"○"} ${t[3]}</p><p>${t[5]}</p>
      <a href="${origin+f.path}">${t[6]} ↗</a></article>`;
  }).join("")}
  <a href="${origin+reelPath}#cut=${encode(cuts[0],cuts)}">${zh?"回到放映室":"Replay this selection"}</a></html>`;
}

export function Player({locale}:{locale:Locale}){
  const zh=locale==="zh",prefix=zh?"/zh":"",ready=useHydrated();
  const [shot,setShot]=useState(opening(0)),[cuts,setCuts]=useState<Shot[]>([]);
  const [notice,report]=useState(""),[url,setUrl]=useState(""),[paused,pause]=useState(false);
  const root=useRef<HTMLElement>(null);
  const {id}=shot,film=films[id],t=film[locale],r=evaluate(shot,locale);
  const saved=cuts.slice().reverse().find(v=>v.id===id&&!same(v,shot));
  const base=saved??opening(id),hint=suggestion(shot);
  const code=encode(shot,cuts);
  function update(next:Shot,list=cuts){
    setShot(next);setCuts(list);setUrl("");report("");
    history.replaceState(history.state,"","#cut="+encode(next,list));
  }
  function recall(next:Shot){
    update(next);
    root.current?.scrollIntoView({block:"start"});
    root.current?.focus({preventScroll:true});
  }
  useEffect(()=>{
    function replay(e:MouseEvent){
      if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const el=e.target instanceof Element?e.target.closest<HTMLAnchorElement>("a[data-cut]"):null;
      const state=el&&decode(el.hash.slice(5));
      if(!state)return;
      e.preventDefault();
      setShot(state.shot);setUrl("");report("");
      history.replaceState(history.state,"","#cut="+encode(state.shot,cuts));
      root.current?.scrollIntoView({block:"start"});
      root.current?.focus({preventScroll:true});
    }
    document.addEventListener("click",replay);
    return ()=>document.removeEventListener("click",replay);
  },[cuts]);
  useEffect(()=>{
    function restore(){
      if(!location.hash.startsWith("#cut="))return;
      const state=decode(location.hash.slice(5));
      if(!state){report(zh?"这条链接里的参数有误。":"This link has invalid settings.");return;}
      setShot(state.shot);setCuts(state.cuts);setUrl("");report("");
    }
    restore();
    window.addEventListener("hashchange",restore);
    return ()=>window.removeEventListener("hashchange",restore);
  },[zh]);
  function save(){
    const next=[...cuts,shot];
    update(shot,next);
    report(zh?"已加入选集，继续调节即可对照。":"Added. Change a dial to compare.");
  }
  function move(index:number,change:number){
    const list=cuts.slice();
    const [item]=list.splice(index,1);
    list.splice(index+change,0,item);
    update(shot,list);
  }
  function download(){
    try{
      saveBrowserFile(booklet(locale,cuts,siteUrl+prefix),"one-move-"+locale+".html","text/html;charset=utf-8");
    }catch{report(zh?"下载失败，请改用分享链接。":"Download failed. Try sharing the link.");}
  }
  async function share(){
    const link=location.origin+prefix+reelPath+"#cut="+code;
    setUrl(link);
    try{await navigator.clipboard.writeText(link);report(zh?"链接已复制，包含当前设置和选集。":"Copied this scene and your selection.");}
    catch{report(zh?"请复制下方链接。":"Copy the link below.");}
  }
  return <section ref={root} className={s.player} data-reel={code} style={tint(id)} tabIndex={-1} aria-label={zh?"互动放映室":"Interactive screening room"}>
    {ready&&<div className={s.tabs} role="group" aria-label={zh?"切换场景":"Choose a scene"}>{films.map((f,i)=>
      <button key={f.slug} aria-pressed={i===id} onClick={()=>update(opening(i))} style={tint(i)}><small>0{i+1}</small>{f[locale][0]}</button>)}</div>}
    <div className={s.screen}>
      <div className={s.picture} data-paused={paused}>
        <div className={s.frame} key={id===4?code.split(".")[0]:id}><Still shot={shot}/>
          {id===0&&<span className={s.legend}>{zh?"店外每个人影代表 10 位等候者":"Outside · 10 guests per figure"}</span>}</div>
        <div className={s.meter} aria-live="polite" aria-atomic="true">
          <div><small>{r.label}</small><strong>{r.value}</strong></div>
          <div><small>{saved?(zh?"选集对照":"In reel"):(zh?"初始值":"Opening")}</small><b>{evaluate(base,locale).value}</b></div>
        </div>
      </div>
      <div className={s.controls}>
        <div className={s.line}><small>0{id+1}　/　06　 ·　{zh?"情境模拟":"SIMULATION"}</small>
          {ready&&id!==0&&id!==3&&<button className={s.motion} aria-pressed={paused} onClick={()=>pause(!paused)}>{paused?(zh?"播放动画":"Play motion"):(zh?"暂停动画":"Pause motion")}</button>}</div>
        <h2>{t[1]}</h2><p>{t[2]}</p>
        {(["a","b"] as const).map(k=><label key={k}>{film[k][locale]}<b>{shot[k]}</b>
          <input aria-label={film[k][locale]} type="range" disabled={!ready} min={film[k].min} max={film[k].max} value={shot[k]} onChange={e=>update({...shot,[k]:Number(e.target.value)})}/>
        </label>)}
        {id===4&&ready&&<Duet key={shot.a+"-"+shot.b} a={shot.a} b={shot.b} zh={zh}/>}
        <div className={s.goal} aria-live="polite">
          <code>{r.math}</code><b className={s.inlineValue} aria-hidden="true"> · {r.value}</b><p>{r.met?(zh?"✓ 已达成":"✓ Met"):(zh?"○ 试一试":"○ Try")}　{t[3]}</p>
        </div>
        {ready&&<div className={s.actions}>
          <button className={s.primary} disabled={cuts.length===6||cuts.some(v=>same(v,shot))} onClick={save}>{zh?"＋ 加入选集":"＋ Add to reel"} · {cuts.length}/6</button>
          <button onClick={()=>update(opening(id))}>{zh?"复位":"Reset"}</button>
          <button onClick={()=>update(opening((id+1)%films.length))}>{zh?"下一幕":"Next"} →</button>
        </div>}
      </div>
    </div>
    {ready&&hint&&<details className={s.hint} key={encode(shot,[])}>
      <summary>{zh?"怎样调才能达成目标？":"Show a possible adjustment"}</summary>
      <div className={s.line}>
        <div>{(["a","b"] as const).filter(k=>hint[k]!==shot[k]).map(k=><p key={k}>{film[k][locale]}　{shot[k]} → <b>{hint[k]}</b></p>)}
          <p>{r.label}　{r.value} → <b>{evaluate(hint,locale).value}</b></p></div>
        <button onClick={()=>update(hint)}>{zh?"试这个方案":"Try these settings"}</button>
      </div>
    </details>}
    <aside className={s.note} key={film.slug}>
      <div><h3>{t[4]}</h3><p>{t[5]}</p></div>
      <a href={prefix+film.path}>{t[6]} ↗</a>
    </aside>
    {ready&&<div className={s.tray}>
      <div className={s.line}>
        <h2>{zh?"我的选集":"My reel"}</h2>
        <div className={s.actions}>
          <button onClick={share}>{zh?"复制分享链接":"Copy link"}</button>
          <button disabled={!cuts.length} onClick={download}>{zh?"下载离线手册":"Offline booklet"} ↓</button>
        </div>
      </div>
      <p>{zh?"选入一幕后再调参数，就能与上次结果对照。最多保留六幕，复制链接可以下次接着看。":"Save a scene and turn a dial to compare it with your last take. Collect up to six. Copy the link to keep them."}</p>
      <div role="status">{notice}</div>
      {url&&<input aria-label={zh?"分享链接":"Share link"} value={url} readOnly onFocus={e=>e.target.select()}/>}
      {cuts.length>0&&<ol>{cuts.map((v,i)=>{
        const f=films[v.id],q=evaluate(v,locale);
        return <li key={encode(v,[])+i} style={tint(v.id)}>
          <button className={s.take} onClick={()=>recall(v)}>
            <small>0{i+1}　/　{f[locale][0]} ↖</small>
            <strong>{q.value}</strong>
            {f.a[locale]} · {v.a}<br/>{f.b[locale]} · {v.b}
          </button>
          <div className={s.actions}>
            <button disabled={!i} onClick={()=>move(i,-1)} aria-label={zh?"前移":"Move earlier"}>←</button>
            <button disabled={i===cuts.length-1} onClick={()=>move(i,1)} aria-label={zh?"后移":"Move later"}>→</button>
            <button onClick={()=>update(shot,cuts.filter((_,j)=>i!==j))}>{zh?"移除":"Remove"}</button>
          </div>
        </li>;
      })}</ol>}
    </div>}
  </section>;
}
