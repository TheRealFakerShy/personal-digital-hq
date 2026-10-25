"use client";
import {useState,useSyncExternalStore,type CSSProperties,type ReactNode} from "react";
import {parallelEdition} from "@/lib/note-reader";
import {ArticleViews} from "@/components/article-views";
import {siteUrl,type Locale} from "@/lib/site";

const key="ronaldo-reading-size-v1",changed="ronaldo-reading-size-change";
let temporary:string|null=null;
function snapshot(){if(temporary!==null)return temporary;try{return localStorage.getItem(key)||"1";}catch{return "1";}}
function subscribe(notify:()=>void){const storage=(event:StorageEvent)=>{if(event.key===key||event.key===null){temporary=null;notify();}};window.addEventListener("storage",storage);window.addEventListener(changed,notify);return()=>{window.removeEventListener("storage",storage);window.removeEventListener(changed,notify);};}
export function readingScale(value:string){return [1,1.125,1.25].includes(Number(value))?Number(value):1;}

export function ReadingSurface({locale,minutes,children}:{locale:Locale;minutes:number;children:ReactNode}){
  const raw=useSyncExternalStore(subscribe,snapshot,()=>""),scale=readingScale(raw),ready=raw!=="",zh=locale==="zh",[message,setMessage]=useState(""),[fallback,setFallback]=useState("");
  function resize(direction:number){const values=[1,1.125,1.25],value=String(values[Math.min(2,Math.max(0,values.indexOf(scale)+direction))]);try{localStorage.setItem(key,value);temporary=null;}catch{temporary=value;}window.dispatchEvent(new Event(changed));}
  async function copy(){const shared=new URL(`${siteUrl}${location.pathname}`);if(/^\/(?:zh\/)?life\/notes\/[a-z0-9-]+\/?$/.test(location.pathname)&&parallelEdition(location.search))shared.search="?edition=parallel";try{const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(target?.closest("article"))shared.hash=location.hash;}catch{}const url=shared.href;try{if(!navigator.clipboard?.writeText)throw Error("clipboard");await navigator.clipboard.writeText(url);setMessage(zh?"链接已复制。":"Link copied.");setFallback("");}catch{setFallback(url);setMessage(zh?"可以选中下方链接复制。":"Select and copy the link below.");}}
  return <div className="reading-surface" style={{"--reading-scale":scale} as CSSProperties}><div className="reading-tools" aria-label={zh?"阅读设置":"Reading preferences"}><span>{zh?`约 ${minutes} 分钟阅读`:`About ${minutes} min read`}</span><ArticleViews locale={locale}/><div className="reading-size"><button type="button" disabled={!ready||scale===1} onClick={()=>resize(-1)} aria-label={zh?"减小正文字号":"Decrease text size"}>A−</button><output aria-label={zh?"正文字号比例":"Text size"}>{Math.round(scale*100)}%</output><button type="button" disabled={!ready||scale===1.25} onClick={()=>resize(1)} aria-label={zh?"增大正文字号":"Increase text size"}>A＋</button></div><button type="button" disabled={!ready} onClick={()=>void copy()}>{zh?"复制链接":"Copy link"}</button><button type="button" disabled={!ready} onClick={()=>window.print()}>{zh?"打印阅读版":"Print reading copy"}</button></div>{message?<p className="reading-feedback" role="status">{message}</p>:null}{fallback?<label className="reading-copy-fallback">{zh?"文章链接":"Article link"}<input value={fallback} readOnly onFocus={event=>event.currentTarget.select()}/></label>:null}{children}</div>;
}
