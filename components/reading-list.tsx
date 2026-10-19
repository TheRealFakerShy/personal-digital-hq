"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Locale } from "@/lib/site";
import {canonicalReadingId,featuredReadingIds,readingCatalogue,readingItem} from "@/lib/reading-catalogue";
import { toggleReadingList, useReadingList } from "@/lib/reading-list";

export function SaveReading({ locale, kind, onToggle }: { locale: Locale; kind: string; onToggle?:(saved:boolean)=>void }) {
  const zh = locale === "zh";
  const { ids, ready } = useReadingList();
  const [notice, setNotice] = useState("");
  const id=canonicalReadingId(kind),item=readingItem(id),saved = ids.includes(id);
  if(!item)return null;
  return <div className="save-reading"><button type="button" disabled={!ready} aria-pressed={saved} aria-label={`${saved ? zh ? "取消收藏" : "Remove saved story" : zh ? "稍后阅读" : "Save for later"}: ${item.title[locale]}`} onClick={() => {
    const result = toggleReadingList(id);
    onToggle?.(result.saved);
    setNotice(result.persisted ? result.saved ? zh ? "已加入此浏览器的阅读清单。" : "Saved in this browser." : zh ? "已从阅读清单移除。" : "Removed from your list." : zh ? "浏览器不允许保存；清单暂存在当前页面会话中。" : "Storage is unavailable; this list lasts for this page session.");
  }}><svg viewBox="0 0 24 24" width="18" height="18" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z" /></svg>{saved ? zh ? "已收藏" : "Saved" : zh ? "稍后阅读" : "Save for later"}</button><span role="status">{notice}</span></div>;
}

export function ReadingList({ locale }: { locale: Locale }) {
  const zh=locale==="zh",{ids,ready}=useReadingList(),[all,setAll]=useState(false),[notice,setNotice]=useState(""),heading=useRef<HTMLHeadingElement>(null);
  const items=readingCatalogue.filter(item=>all||featuredReadingIds.includes(item.id)||ids.includes(item.id));
  return <section className="reading-list" id="reading-list" aria-labelledby="reading-list-title"><header><div><p className="eyebrow">{zh?"由你选择 / 稍后回来":"Your collection / Return to a question"}</p><h2 id="reading-list-title" ref={heading} tabIndex={-1}>{zh?"留一点好奇，给下一次。":"Keep a question for later."}</h2></div><output aria-label={zh?"已收藏数量":"Saved count"}>{ready?ids.length.toString().padStart(2,"0"):"—"}</output></header><p className="reading-list-note">{zh?"案例、札记、工具和项目短档案都可以收藏，保存在当前浏览器。先展示三篇推荐与已收藏内容，也可以展开全部。":"Save cases, field notes, tools and project entries in this browser. Start with three recommendations and your saved items, or reveal the whole collection."}</p>{ready&&!ids.length?<p className="reading-list-empty">{zh?"清单还是空的。从下方挑选一篇，或者先随意探索。":"Nothing saved yet. Pick a story below, or keep exploring first."}</p>:null}{!ready?<p className="reading-list-empty">{zh?"开启 JavaScript 后可收藏；文章仍可直接打开。":"Enable JavaScript to save; articles remain available."}</p>:null}<button className="reading-expand" type="button" disabled={!ready} aria-expanded={all} onClick={()=>setAll(v=>!v)}>{all?(zh?"只看推荐与已收藏":"Show recommendations & saved items"):(zh?`展开全部 ${readingCatalogue.length} 项内容`:`Show all ${readingCatalogue.length} items`)}</button><p role="status" className="reading-list-feedback">{notice}</p><ul>{items.map(item=><li key={item.id} data-saved={ids.includes(item.id)||undefined}><Link href={`${zh?"/zh":""}${item.path}`}><small>{item.label[locale]}</small><strong>{item.title[locale]}</strong></Link><SaveReading locale={locale} kind={item.id} onToggle={saved=>{setNotice(zh?`${saved?"已收藏":"已移除"}：${item.title.zh}`:`${saved?"Saved":"Removed"}: ${item.title.en}`);if(!saved&&!all&&!featuredReadingIds.includes(item.id))heading.current?.focus({preventScroll:true});}}/></li>)}</ul><p className="reading-account-link"><Link href={`${zh?"/zh":""}/account`}>{zh?"备份清单，或查看本机评论草稿":"Back up your list or revisit local comment drafts"} ↗</Link></p></section>;
}
