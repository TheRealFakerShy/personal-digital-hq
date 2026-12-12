"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { defaultJournalState, journalViewUrl, readJournalState } from "@/lib/journal-state";
import {noteMinutes} from "@/lib/note-reader";
import { lifeNotes, noteDate } from "@/lib/life-notes";
import { filterJournal, sortJournal, type JournalTopic } from "@/lib/journal-filter";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
import { NoteArt } from "./note-art";

export function JournalBrowser({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useHydrated(), [topic, setTopic] = useState<JournalTopic>("all"), [query, setQuery] = useState(""), [order, setOrder] = useState<"newest" | "oldest">("newest"), [share, setShare] = useState(""), [shareMessage, setShareMessage] = useState(""), shareRequest = useRef(0);
  useEffect(() => {
    function restore() { shareRequest.current++; const state = readJournalState(window.location.search); setTopic(state.topic); setQuery(state.query); setOrder(state.order); setShare(""); setShareMessage(""); }
    restore(); window.addEventListener("popstate", restore); return () => window.removeEventListener("popstate", restore);
  }, []);
  function change() { shareRequest.current++; setShare(""); setShareMessage(""); }
  async function shareView() {
    const value = journalViewUrl(locale, { topic, query, order }), request = ++shareRequest.current;
    setShare(value); setShareMessage(zh ? "可从下方复制筛选链接。" : "Copy the filtered view link below.");
    try { await navigator.clipboard.writeText(value); if (request !== shareRequest.current) return; setShareMessage(zh ? "已复制筛选链接。链接包含当前关键词与筛选条件。" : "View link copied. It includes the current search and filters."); }
    catch { if (request !== shareRequest.current) return; setShare(value); setShareMessage(zh ? "可以从下方手动复制链接。" : "Copy the link from the field below."); }
  }
  const [view,setView]=useState<"list"|"gallery"|"titles">("list");
  const topics = zh ? { all: "全部札记", everyday: "生活观察", learning: "学习与尝试", design: "设计与使用" } : { all: "All notes", everyday: "Everyday observations", learning: "Learning & trying", design: "Design & use" };
  const matches = filterJournal(lifeNotes, topic, query), ids = new Set(matches.map(n => n.slug)), sorted = sortJournal(lifeNotes,order);
  const lead = sorted.find(note => ids.has(note.slug))?.slug;
  function reset() { setTopic(defaultJournalState.topic); setQuery(""); setOrder(defaultJournalState.order); change(); }
  return <div className="journal-browser" data-display={view}><div className="journal-controls"><div className="journal-topics" role="group" aria-label={zh ? "按主题筛选札记" : "Filter notes by topic"}>{(Object.keys(topics) as JournalTopic[]).map(key => <button key={key} type="button" disabled={!ready} aria-pressed={topic === key} onClick={() => { setTopic(key); change(); }}>{topics[key]}</button>)}</div><div className="journal-search-row"><label htmlFor="journal-search"><span>{zh ? "找一篇札记" : "Find a field note"}</span><input id="journal-search" type="search" maxLength={160} disabled={!ready} value={query} placeholder={zh ? "标题、正文，中文或英文" : "Title or text, in either language"} onChange={event => { setQuery(event.target.value); change(); }}/></label><label htmlFor="journal-order"><span>{zh ? "札记日期" : "Note date"}</span><select id="journal-order" aria-label={zh ? "札记日期" : "Note date"} disabled={!ready} value={order} onChange={event => { setOrder(event.target.value === "oldest" ? "oldest" : "newest"); change(); }}><option value="newest">{zh ? "由新到旧" : "Newest first"}</option><option value="oldest">{zh ? "由旧到新" : "Oldest first"}</option></select></label><button type="button" disabled={!ready} onClick={reset}>{zh ? "重置筛选" : "Reset filters"}</button></div><div className="journal-share"><button type="button" disabled={!ready} onClick={() => void shareView()}>{zh ? "分享这组札记" : "Share this view"} ↗</button><p>{zh ? "点击后生成的链接会带上关键词、主题和排序。" : "The link you copy includes your search, topic and date order."}</p></div>{shareMessage ? <p className="journal-share-status" role="status">{shareMessage}</p> : null}{share ? <label className="journal-share-fallback">{zh ? "筛选结果链接" : "Filtered view link"}<input readOnly value={share} onFocus={event => event.target.select()}/></label> : null}</div><div className="journal-layout" role="group" aria-label={zh?"札记版式":"Journal layout"}>
    {(["list","titles","gallery"] as const).map((item,i)=><button key={item} disabled={!ready} aria-pressed={view===item} onClick={()=>setView(item)}>{(zh?["摘要","标题","图文"]:["Summaries","Titles","Gallery"])[i]}</button>)}
  </div><p className="journal-match-count" role="status">{zh ? `${matches.length} / ${lifeNotes.length} 篇札记` : `${matches.length} of ${lifeNotes.length} notes`}</p><div className="journal-grid">{sorted.map(note => <Link className={`journal-card${lead === note.slug ? " journal-card--lead" : ""}`} href={`${zh ? "/zh" : ""}${note.href}`} key={note.slug} hidden={!ids.has(note.slug)} data-motion-scene="context"><div className="journal-card-art"><span>{String(lifeNotes.indexOf(note) + 1).padStart(2, "0")}</span><NoteArt motif={note.motif}/></div><div className="journal-card-copy"><p className="eyebrow">{note[locale].category}</p><h3>{note[locale].title}</h3><p>{note[locale].deck}</p><footer><time dateTime={note.date}>{noteDate(note.date, locale)}</time><span className="journal-reading-time">{zh ? `约 ${noteMinutes(note,locale)} 分钟 · 阅读 ↗` : `${noteMinutes(note,locale)} min read ↗`}</span></footer></div></Link>)}</div>{!matches.length ? <div className="journal-empty"><h3>{zh ? "还没有匹配的札记。" : "No notes match yet."}</h3><p>{zh ? "可以缩短关键词，或换个主题再找找。" : "Try fewer keywords or a different topic."}</p><button type="button" onClick={reset}>{zh ? "显示全部札记" : "Show all notes"}</button></div> : null}</div>;
}
