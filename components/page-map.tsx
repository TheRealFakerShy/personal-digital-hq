"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

type Stop = { node: HTMLElement; title: string; index: number; top: number };
function measure() {
  const root = document.querySelector<HTMLElement>("[data-reading-root]");
  if (!root) return [];
  const nodes = root.querySelectorAll<HTMLElement>("h1,h2,[data-map-stop],[data-edition=library] summary");
  const list: Stop[] = [];
  for (const node of nodes) {
    if (!node.getClientRects().length || node.closest("dialog,[hidden],[inert],[aria-hidden=true]")) continue;
    if (node.matches("h2") && node.closest("[data-edition=library]")) continue;
    const title = (node.dataset.mapStop || node.querySelector(":scope > strong")?.textContent || node.innerText).replace(/\s+/g, " ").trim();
    if (title) list.push({node, title, index:list.length, top:node.getBoundingClientRect().top});
  }
  return list;
}
function normal(text:string) { return text.normalize("NFKC").toLowerCase().trim(); }
function inset() {
  const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
  const guide = document.querySelector<HTMLElement>(".reading-guide");
  const rail = guide && getComputedStyle(guide).position === "sticky" ? guide.offsetHeight + 8 : 0;
  return header + rail + 22;
}

export function PageMap({locale}:{locale:Locale}) {
  const zh=locale==="zh", path=usePathname(), ready=useHydrated();
  const modal=useRef<HTMLDialogElement>(null), search=useRef<HTMLInputElement>(null), ring=useRef<SVGCircleElement>(null);
  const [stops,setStops]=useState<Stop[]>([]),[active,current]=useState(0),[input,filter]=useState("");
  const [returnTo,remember]=useState<{path:string;y:number}|null>(null);
  const terms=normal(input).split(/\s+/);
  const matches=stops.filter(stop=>terms.every(t=>normal(stop.title).includes(t)));
  function open() {
    const dialog=modal.current;
    if(!dialog || dialog.open || document.querySelector("dialog[open]"))return;
    document.querySelectorAll<HTMLDetailsElement>(".site-header details[open]").forEach(el=>el.open=false);
    window.dispatchEvent(new Event("show-page-sections"));
    const items=measure(), edge=inset()+40;
    current(items.reduce((last,item)=>item.top<=edge?item.index:last,0));
    filter("");setStops(items);
    dialog.showModal();
    search.current?.focus({preventScroll:true});
    if(dialog.querySelector("ol"))dialog.querySelector("ol")!.scrollTop=0;
  }
  function jump(stop?:Stop) {
    const previous=window.scrollY;
    modal.current?.close();
    if(stop){
      remember({path,y:previous});
      const el=stop.node;
      if(el.matches("summary") && el.parentElement instanceof HTMLDetailsElement) el.parentElement.open=true;
      if(el.tabIndex<0&&!el.hasAttribute("tabindex")){
        el.tabIndex=-1;
        el.addEventListener("blur",()=>el.removeAttribute("tabindex"),{once:true});
      }
      el.focus({preventScroll:true});
      window.scrollTo({top:stop.index===0&&el.matches("h1")?0:window.scrollY+el.getBoundingClientRect().top-inset(),behavior:"instant"});
    }else if(returnTo?.path===path){
      window.scrollTo({top:returnTo.y,behavior:"instant"});remember(null);
    }
  }
  useEffect(()=>{
    const dialog=modal.current;
    if(!dialog)return;
    let id=0;
    function update(){
      id=0;
      const length=document.documentElement.scrollHeight-innerHeight;
      const fraction=length>0?Math.max(0,Math.min(1,scrollY/length)):1;
      ring.current?.setAttribute("stroke-dashoffset",String(100-fraction*100));
    }
    function schedule(){if(!id)id=requestAnimationFrame(update);}
    function key(e:KeyboardEvent){
      if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.key.toLowerCase()==="j"&&!e.repeat&&!e.defaultPrevented){
        if(document.querySelector("dialog[open]")&&!dialog?.open)return;
        e.preventDefault();
        if(dialog?.open)dialog.close();else open();
      }
    }
    const observer=new ResizeObserver(schedule);observer.observe(document.body);
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    window.addEventListener("keydown",key);schedule();
    return ()=>{dialog.close();observer.disconnect();cancelAnimationFrame(id);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("keydown",key);};
  },[ready,path]);
  const label=zh?"本页地图":"Page map";
  return <>
    <button type="button" hidden={!ready} className="utility-button page-map-button" aria-label={label} title={label+" · Alt + J"} aria-keyshortcuts="Alt+J" aria-haspopup="dialog" onClick={open}>
      <svg viewBox="0 0 32 32" width="25" height="25" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="16" cy="16" r="14" opacity=".23"/>
        <circle ref={ring} cx="16" cy="16" r="14" pathLength="100" strokeDasharray="100" strokeDashoffset="100" transform="rotate(-90 16 16)"/>
        <path d="M11 9h10v14l-5-3-5 3Z"/>
      </svg>
    </button>
    <dialog className="page-map" ref={modal} aria-labelledby="page-map-title"
      onClick={e=>{if(e.target===e.currentTarget)modal.current?.close();}}>
      <div>
        <header><strong id="page-map-title">{label}</strong><button type="button" onClick={()=>modal.current?.close()}>{zh?"关闭":"Close"} ×</button></header>
        <input type="search" ref={search} aria-label={zh?"搜索本页标题":"Search headings"} placeholder={zh?"输入标题关键词":"Find a heading on this page"} maxLength={90} value={input} onChange={e=>filter(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing&&matches.length){e.preventDefault();jump(matches[0]);}}}/>
        <div className="page-map-tools">
          <span role="status">{matches.length} / {stops.length}</span>
          {returnTo?.path===path&&<button onClick={()=>jump()}>{zh?"回到跳转前":"Return to last position"}</button>}
          {active>0&&<button onClick={()=>jump(stops[active-1])}>↑ {zh?"上一节":"Previous"}</button>}
          {active+1<stops.length&&<button onClick={()=>jump(stops[active+1])}>↓ {zh?"下一节":"Next"}</button>}
        </div>
        <ol>{matches.map(stop=><li key={stop.index}><button type="button" aria-current={stop.index===active?"location":undefined} onClick={()=>jump(stop)}>
          <span>{String(stop.index+1).padStart(2,"0")}</span>{stop.title}<span aria-hidden="true">↗</span>
        </button></li>)}</ol>
        {!matches.length&&<p>{zh?"没有匹配的标题。试试更短的关键词。":"No headings found. Try a shorter phrase."}</p>}
      </div>
    </dialog>
  </>;
}
