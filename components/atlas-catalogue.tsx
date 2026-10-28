"use client";
import Link from "next/link";
import {useMemo,useState} from "react";
import {directoryLabels,type DirectoryCategory} from "@/lib/content-directory";
import {siteCatalogue,filterSiteCatalogue} from "@/lib/site-catalogue";
import type {Locale} from "@/lib/site";
export const atlasCatalogueSize=siteCatalogue.length;
export function AtlasCatalogue({locale,onNavigate}:{locale:Locale;onNavigate:()=>void}) {
  const zh=locale==="zh",prefix=zh?"/zh":"",[category,setCategory]=useState<DirectoryCategory>("all"),[query,setQuery]=useState("");
  const items=useMemo(()=>filterSiteCatalogue(category,query),[category,query]);
  return <section className="atlas-catalogue" aria-labelledby="atlas-catalogue-title"><header><div><p className="eyebrow">{zh?"全站目录 / 从这里去任何一页":"THE COMPLETE COLLECTION / EVERY WAY IN"}</p><h2 id="atlas-catalogue-title">{zh?"想看的，都可以找到。":"Everything, within reach."}</h2></div><label>{zh?"按标题、兴趣或工具查找":"Find a title, interest or tool"}<input type="search" maxLength={160} value={query} onChange={e=>setQuery(e.target.value)} placeholder={zh?"试试：折光、赛车、康奈尔……":"Try: Prism, racing, Cornell…"}/></label></header>
    <div className="atlas-catalogue-filters" role="group" aria-label={zh?"筛选全站内容":"Filter the collection"}>{(Object.keys(directoryLabels[locale]) as DirectoryCategory[]).map(id=><button key={id} type="button" aria-pressed={id===category} onClick={()=>setCategory(id)}>{directoryLabels[locale][id]}</button>)}</div>
    <p className="atlas-catalogue-count" role="status">{zh?`${items.length} 项内容`:`${items.length} places to explore`}</p>
    <div className="atlas-catalogue-grid">{items.map(item=><Link key={item.id} href={item.href==="/"?prefix||"/":prefix+item.href} onClick={onNavigate}><span>{item.kind[locale]}</span><strong>{item[locale][0]}</strong><p>{item[locale][1]}</p><b aria-hidden="true">↗</b></Link>)}</div>
    {!items.length?<div className="atlas-catalogue-empty"><h3>{zh?"换个词，再找找。":"Try another thread."}</h3><p>{zh?"可以同时用中文或英文搜索。":"You can search in English or Chinese."}</p><button type="button" onClick={()=>{setQuery("");setCategory("all");}}>{zh?"显示全部内容":"Show the full collection"}</button></div>:null}
  </section>;
}
