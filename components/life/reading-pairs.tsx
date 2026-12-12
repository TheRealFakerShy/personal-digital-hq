"use client";
import { useEffect, useRef, useState } from "react";
import { lifeNotes, noteFor } from "@/lib/life-notes";
import { decodePair, encodePair, pairings, pairText, preset, type Pair, type Side } from "@/lib/reading-pairs";
import { saveBrowserFile } from "@/lib/browser-download";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

const key = "ljl-reading-pairs-v1";
export function ReadingPairs({locale}:{locale:Locale}) {
  const zh=locale==="zh", ready=useHydrated();
  const [pair,setPair]=useState<Pair>(()=>preset(0,locale));
  const [library,shelf]=useState<Pair[]>([]);
  const [message,say]=useState("");
  const [link,share]=useState("");
  const root=useRef<HTMLDetailsElement>(null);
  const code=encodePair(pair);
  const index=pairings.findIndex(([a,b])=>a===pair[0].slug&&b===pair[1].slug);
  const theme=pairings[index];
  function change(next:Pair){setPair(next);share("");say("");}
  useEffect(()=>{
    let lastSearch:string|undefined;
    function load(){
      const params=new URLSearchParams(location.search);
      const raw=params.get("pair");
      if(raw!==null && lastSearch!==location.search){
        const view=decodePair(raw,lifeNotes);
        if(view)change(view);else say(zh?"这条链接无法还原选段。":"This passage link is invalid.");
        if(root.current)root.current.open=true;
      }
      lastSearch=location.search;
      if(location.hash==="#reading-pairs"&&root.current)root.current.open=true;
    }
    const id=requestAnimationFrame(()=>{
      load();
      try{
        const saved=JSON.parse(localStorage.getItem(key)??"[]");
        if(Array.isArray(saved))shelf(saved.slice(0,8).map(v=>decodePair(v,lifeNotes)).filter((p):p is Pair=>p!==null));
      }catch{say(zh?"无法读取收藏，仍可导出选段。":"Saved pairs unavailable. You can still export a selection.");}
    });
    window.addEventListener("popstate",load);window.addEventListener("hashchange",load);
    return ()=>{cancelAnimationFrame(id);window.removeEventListener("popstate",load);window.removeEventListener("hashchange",load);};
  },[zh]);
  function update(i:number,patch:Partial<Side>){
    const next:Pair=[...pair];
    const side={...next[i],...patch};
    side.line=Math.min(side.line,noteFor(side.slug)![side.lang].paragraphs.length-1);
    next[i]=side;change(next);
  }
  function keep(next:Pair[]){
    try{
      localStorage.setItem(key,JSON.stringify(next.map(encodePair)));shelf(next);
      say(zh?"本机收藏已更新。":"Saved pairs updated on this device.");
    }catch{say(zh?"无法在本机保存，请复制链接。":"Storage unavailable. Keep a link instead.");}
  }
  const saved=library.findIndex(p=>encodePair(p)===code);
  return <details ref={root} id="reading-pairs" className="pair-reader">
    <summary data-map-stop={zh?"对读桌":"Reading desk"}><span>{zh?"对读桌":"Reading desk"}</span>
      <span>{zh?`从 ${lifeNotes.length} 篇随笔中选两段，放在一起读。`:`Read two passages side by side from ${lifeNotes.length} notes.`}</span>
    </summary>
    <fieldset disabled={!ready}>
      <div className="pair-controls">
        <label>{zh?pairings.length+" 组主题":pairings.length+" pairings"}
          <select value={index} onChange={e=>change(preset(Number(e.target.value),locale))}>
            <option value={-1} disabled>{zh?"自由组合":"Custom pair"}</option>
            {pairings.map((p,i)=><option key={p[0]} value={i}>{i+1} / {p[zh?2:3]}</option>)}
          </select>
        </label>
        <button onClick={()=>change([pair[1],pair[0]])}>{zh?"交换两篇":"Swap sides"} ⇄</button>
        <button onClick={()=>change([pair[0],{...pair[0],lang:pair[0].lang==="zh"?"en":"zh",line:Math.min(pair[0].line,noteFor(pair[0].slug)![pair[0].lang==="zh"?"en":"zh"].paragraphs.length-1)}])}>{zh?"A 栏中英对照":"Compare A in both languages"}</button>
      </div>
      {theme&&<p className="pair-question">{theme[zh?4:5]}</p>}
      <div className="pair-columns">{pair.map(({slug,lang,line},i)=>{
        const note=noteFor(slug)!,copy=note[lang],name=i?"B":"A",url=(lang==="zh"?"/zh":"")+note.href+"#note-paragraph-"+(line+1);
        return <article key={i}>
          <div className="pair-controls"><label>{name} / {zh?"随笔":"Note"}
            <select value={slug} onChange={e=>update(i,{slug:e.target.value,line:0})}>{lifeNotes.map(n=><option key={n.slug} value={n.slug}>{n[lang].title}</option>)}</select>
          </label><button aria-label={name+(zh?" 切换语言":" Change language")} onClick={()=>update(i,{lang:lang==="zh"?"en":"zh"})}>{lang==="zh"?"EN":"中文"}</button></div>
          <blockquote key={slug+lang+line} lang={lang==="zh"?"zh-CN":"en"}>{copy.paragraphs[line]}</blockquote>
          <div className="pair-controls">
            <button aria-label={name+(zh?" 上一段":" Previous paragraph")} disabled={!line} onClick={()=>update(i,{line:line-1})}>←</button>
            <span aria-live="polite">{line+1} / {copy.paragraphs.length}</span>
            <button aria-label={name+(zh?" 下一段":" Next paragraph")} disabled={line+1===copy.paragraphs.length} onClick={()=>update(i,{line:line+1})}>→</button>
            <a href={url}>{zh?"读原文":"Read note"} ↗</a>
          </div>
        </article>;
      })}</div>
      <div className="pair-controls">
        <button disabled={saved<0&&library.length>=8} onClick={()=>keep(saved<0?[pair,...library]:library.filter((_,i)=>i!==saved))}>{saved<0?(zh?"收藏本组":"Save pair"):(zh?"取消收藏":"Remove pair")} · {library.length}/8</button>
        <button onClick={()=>{const url=new URL(location.pathname,location.origin);url.searchParams.set("pair",code);url.hash="reading-pairs";share(url.href);say(zh?"可复制下方链接。":"Copy the link below.");}}>{zh?"分享选段":"Share pair"}</button>
        <button onClick={()=>{try{saveBrowserFile(pairText(pair,lifeNotes,location.origin),"ronaldo-li-pair.md","text/markdown;charset=utf-8");}catch{say(zh?"未能下载，请保留链接。":"Could not download. Keep a link instead.");}}}>{zh?"导出摘录":"Export excerpts"} ↓ MD</button>
        {library.length>0&&<select aria-label={zh?"本机收藏":"Saved pairs"} value={saved} onChange={e=>change(library[+e.target.value])}>
          <option value={-1} disabled>{zh?"本机收藏":"Saved pairs"}</option>
          {library.map((p,i)=><option key={encodePair(p)} value={i}>{p.map(v=>noteFor(v.slug)![v.lang].title+" ¶"+(v.line+1)).join(" / ")}</option>)}
        </select>}
      </div>
      <a className="pair-api" href="/api/reading-pairs.json">{zh?"主题与随笔目录":"Pairings and note index"} ↗ JSON</a>
      <div role="status">{message}</div>
      {link&&<input aria-label={zh?"选段链接":"Passage link"} readOnly onFocus={e=>e.target.select()} value={link}/>}
    </fieldset>
    <noscript><p>{zh?"打开 JavaScript 可切换选段，也可以直接阅读下方的完整随笔。":"Enable JavaScript to choose other passages, or follow the complete notes below."}</p></noscript>
  </details>;
}
