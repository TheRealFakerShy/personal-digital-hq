"use client";
import Image from "next/image";
import Link from "next/link";
import {useEffect,useEffectEvent,useRef,useState} from "react";
import {blank,combine,conditions,dailyTargets,dayKey,lures,packBook,parseSpot,readBook,record,school,shores,tides,type Book} from "@/lib/tideglass";
import {useHydrated} from "@/lib/use-hydrated";
import {saveBrowserFile} from "@/lib/browser-download";
import type {Locale} from "@/lib/site";
import {anatomy} from "@/lib/tide-specimens";
import {Aquarium} from "./aquarium";
import {Water} from "./water";
import s from "./tide.module.css";

const saveKey="rl-tidal-hours-v1",stampKey=saveKey+"-day";
function readStamps(day:string){
  try{
    const stored=localStorage.getItem(stampKey)?.split(":");
    if(stored&&stored[0]===day)return dailyTargets(day).filter(id=>stored.slice(1).includes(String(id)));
  }catch{}
  return [];
}

function Specimen({id}:{id:number}){
  const {paths,dots}=anatomy(id);
  return <svg viewBox="0 0 180 82" aria-hidden="true" className={s.fish}>
    {paths.map(({d,fill},i)=><path key={i} d={d} fill={fill}/>)}
    {dots.map(({x,y,r,fill},i)=><circle key={i} cx={x} cy={y} r={r} fill={fill}/>)}
  </svg>;
}

export function Game({locale}:{locale:Locale}){
  const zh=locale==="zh",ready=useHydrated(),prefix=zh?"/zh":"";
  const [id,setId]=useState(0),[busy,setBusy]=useState(false),[turns,setTurns]=useState(false);
  const [book,setBook]=useState<Book>(blank),[day,setDay]=useState(""),[stamps,setStamps]=useState<number[]>([]);
  const [warning,warn]=useState(false),[status,say]=useState(""),[share,setShare]=useState("");
  const [filter,filterBy]=useState(-1),[missing,onlyMissing]=useState(false);
  const play=useRef<HTMLElement>(null);
  const {shore,tide,lure}=conditions(id);
  const count=book.filter(Boolean).length;
  const list=school.map((_,i)=>i).filter(i=>(filter===-1||conditions(i).shore===filter)&&(!missing||!book[i]));
  const checkDay=useEffectEvent(()=>{
    const date=dayKey(Date.now());
    const saved=readStamps(date);
    setDay(date);
    setStamps(prev=>date===day?[...new Set([...prev,...saved])]:saved);
  });
  const applyHash=useEffectEvent(()=>{
    const next=parseSpot(location.hash);
    if(next!==null&&next!==id){
      setId(next);setShare("");setBusy(false);
    }
  });
  useEffect(()=>{
    function locationChange(){applyHash();}
    function load(){
      locationChange();checkDay();
      try{
        const raw=localStorage.getItem(saveKey);
        if(raw){
          const data=readBook(raw);
          if(data)setBook(data);else warn(true);
        }
      }catch{warn(true);}
    }
    const timer=setTimeout(load,0),clock=setInterval(()=>checkDay(),60000);
    window.addEventListener("hashchange",locationChange);
    return ()=>{clearTimeout(timer);clearInterval(clock);window.removeEventListener("hashchange",locationChange);};
  },[]);
  function store(next:Book){
    setBook(next);
    try{localStorage.setItem(saveKey,packBook(next));warn(false);}
    catch{warn(true);}
  }
  function land(cm:number){
    const date=dayKey(Date.now());
    const today=date===day?stamps:[];
    const next=dailyTargets(date).includes(id)&&!today.includes(id)?[...today,id]:today;
    setStamps(next);setDay(date);
    let previous=book;
    try{
      const stored=readBook(localStorage.getItem(saveKey)||"");
      if(stored)previous=combine(book,stored);
    }catch{}
    store(record(previous,id,cm));
    try{localStorage.setItem(stampKey,[date,...next].join(":"));}catch{warn(true);}
  }
  function choose(next:number,jump=false){
    if(busy)return;
    setId(next);setShare("");say("");
    history.replaceState(history.state,"","#cast="+next);
    if(jump){
      play.current?.scrollIntoView({block:"start"});
      play.current?.querySelector<HTMLButtonElement>("[data-stage] button[data-cast]")?.focus({preventScroll:true});
    }
  }
  async function copy(){
    const url=location.origin+location.pathname+"#cast="+id;setShare(url);
    try{await navigator.clipboard.writeText(url);say(zh?"钓点、潮向和鱼饵已复制。":"Copied the shore, tide and lure.");}
    catch{say(zh?"请复制下方链接。":"Copy the link below.");}
  }
  async function restore(file:File){
    const bad=zh?"文件格式不对，已有记录已保留。":"Unrecognised file. Your records are unchanged.";
    try{
      const next=file.size<=4096?readBook(await file.text()):null;
      if(!next){say(bad);return;}
      store(combine(book,next));say(zh?"已合并图鉴，每项保留较高纪录。":"Merged the higher values from each record.");
    }catch{say(bad);}
  }
  return <>
    <section className={s.play} ref={play} aria-label={zh?"钓台":"Fishing deck"} data-tide={id}>
      {ready?<Water key={id+"-"+turns} id={id} turns={turns} locale={locale} onLand={land} onActive={setBusy}/>:<Image src="/images/tideglass/0.webp" width={1200} height={630} alt={shores[0][locale]} unoptimized/>}
      <div className={s.settings}>
        <div className={s.target}>
          <div><small>{zh?"目标鱼":"TARGET"}　{String(id+1).padStart(2,"0")} / 16</small>
            <h2>{school[id][locale]}</h2>
            <span>{book[id]?(zh?"最长 ":"Best ")+book[id].best+" cm":zh?"尚未钓获":"Uncaught"}</span>
          </div><Specimen id={id}/>
        </div>
        {ready&&<fieldset disabled={busy}>
          <legend>{zh?"选择钓点":"Choose a shore"}</legend>
          <div className={s.spots}>{shores.map((v,i)=><button key={v.en} aria-pressed={shore===i} onClick={()=>choose(i*4+id%4)}>
            <Image src={"/images/tideglass/"+i+".webp"} width={110} height={64} alt="" unoptimized/>{v[locale]}
          </button>)}</div>
          {([[zh?"潮向":"Tide",tides,tide],[zh?"鱼饵":"Lure",lures,lure],[zh?"玩法":"Mode",[{en:"Real time",zh:"实时"},{en:"Turns",zh:"回合"}],Number(turns)]] as const).map(([name,options,index],row)=>
            <div className={s.choice} role="group" aria-label={String(name)} key={String(name)}>
              <b>{String(name)}</b>
              {options.map((v,i)=><button key={v.en} aria-pressed={index===i} onClick={()=>row===2?setTurns(!!i):choose(shore*4+(row===0?i*2+lure:tide*2+i))}>{v[locale]}</button>)}
            </div>)}
        </fieldset>}
        <div className={s.tools}>
          <a href="#tide-guide">{zh?"图鉴":"Field guide"} · {count}/16 ↓</a>
          {ready&&<button onClick={copy}>{zh?"分享钓点":"Share setup"} ↗</button>}
        </div>
        {share&&<input aria-label={zh?"钓点链接":"Setup link"} readOnly value={share} onFocus={e=>e.target.select()}/>}
        {share&&<span role="status">{status}</span>}
        <noscript>{zh?"开启 JavaScript 可以抛竿。下方可直接阅读四处水岸的十六篇图鉴。":"Enable JavaScript to cast. The complete field guide is below."}</noscript>
      </div>
    </section>
    {warning&&<p role="alert">{zh?"浏览器存档不可用或无法读取，请下载图鉴备份。":"Local storage is unavailable or unreadable. Download a backup of the guide."}</p>}
    {day&&<section className={s.daily}>
      <div><small>{day}　UTC+8</small><h2>{zh?"今日三尾":"Today’s three"}　{stamps.length}/3</h2></div>
      {dailyTargets(day).map(i=><button key={i} disabled={busy} onClick={()=>choose(i,true)}><Specimen id={i}/><span>{stamps.includes(i)?"✓ ":""}{school[i][locale]}</span></button>)}
    </section>}
    {ready&&<Aquarium book={book} zh={zh}/>}
    <section className={s.guide} id="tide-guide">
      <header><div><small>FIELD GUIDE　/　{count} OF 16</small><h2>{zh?"水岸图鉴":"Shore guide"}</h2></div>
        <a href="/api/tideglass.json">{zh?"钓点与鱼种":"Waters and fish"} ↓ JSON</a>
      </header>
      <p>{zh?"四处水岸和十六种鱼都来自想象。每个钓点有两种潮向和两种鱼饵，选定组合就能找到对应的鱼。":"Four imaginary shores, sixteen fish. Each combination of shore, tide and lure leads to one species."}</p>
      {ready&&<div className={s.filters}>
        <button aria-pressed={filter===-1} onClick={()=>filterBy(-1)}>{zh?"全部":"All"}</button>
        {shores.map((v,i)=><button key={v.en} aria-pressed={filter===i} onClick={()=>filterBy(i)}>{v[locale]}</button>)}
        <label><input type="checkbox" checked={missing} onChange={e=>onlyMissing(e.target.checked)}/>{zh?"只看未钓获":"Uncaught only"}</label>
      </div>}
      {!list.length&&<p role="status">{zh?"这里的鱼都钓到了！":"You’ve caught every fish here!"}</p>}
      {shores.map((spot,j)=>{
        const group=list.filter(i=>conditions(i).shore===j);
        if(!group.length)return null;
        return <section className={s.group} key={spot.en}>
          <div className={s.place}>
            <Image src={"/images/tideglass/"+j+".webp"} alt="" width={640} height={336} unoptimized/>
            <div><small>0{j+1}　/　04</small><h3>{spot[locale]}</h3><p>{spot.note[locale]}</p></div>
          </div>
          <div className={s.grid}>{group.map(i=>{
            const f=school[i],v=conditions(i),found=book[i];
            return <article key={i}>
              <div className={s.plate}><small>№ {String(i+1).padStart(2,"0")}</small><Specimen id={i}/></div>
              <h4>{f[locale]}</h4>
              <strong>{tides[v.tide][locale]} · {lures[v.lure][locale]}</strong>
              <p>{f.note[locale]}</p>
              {ready&&<button disabled={busy} onClick={()=>choose(i,true)}>{found?"✓ "+found.count+" ×　"+found.best+" cm":zh?"去钓这条鱼":"Fish here"} ↗</button>}
            </article>;
          })}</div>
        </section>;
      })}
      {ready&&<div className={s.records}>
        <p>{zh?"图鉴保存在当前浏览器。备份只含各鱼种的尾数和最长纪录，导入时逐项取较大值。每日进度不随图鉴迁移。":"This browser keeps your guide. Backups contain counts and longest catches. Import keeps the higher value for each. Daily progress stays on this device."}</p>
        <button onClick={()=>saveBrowserFile(packBook(book),"tidal-hours.json","application/json")}>{zh?"备份图鉴":"Back up guide"} ↓</button>
        <label>{zh?"合并图鉴":"Merge guide"} ↑<input type="file" accept=".json" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file){setShare("");void restore(file);}}}/></label>
        {!share&&<span role="status">{status}</span>}
      </div>}
      <div className={s.links}>
        <Link href={prefix+"/gaming/fish-watch"}>{zh?"鱼皇窗口":"Fish watch"} ↗</Link>
        <Link href={prefix+"/gaming/fishing-window-lab"}>{zh?"钓鱼窗口实验室":"Fishing Window Lab"} ↗</Link>
        <Link href={prefix+"/gaming/windows-and-chance"}>{zh?"窗口与概率":"Windows and chance"} ↗</Link>
      </div>
    </section>
  </>;
}
