"use client";

import Link from "next/link";
import { useState } from "react";
import { lifeNotes, noteDate } from "@/lib/life-notes";
import { filterJournal, type JournalTopic } from "@/lib/journal-filter";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
import { NoteArt } from "./note-art";

export function JournalBrowser({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useHydrated(), [topic, setTopic] = useState<JournalTopic>("all"), [query, setQuery] = useState(""), [order, setOrder] = useState("newest");
  const topics = zh ? { all: "全部札记", everyday: "生活观察", learning: "学习与尝试", design: "设计与使用" } : { all: "All notes", everyday: "Everyday observations", learning: "Learning & trying", design: "Design & use" };
  const matches = filterJournal(lifeNotes, topic, query), ids = new Set(matches.map(n => n.slug)), sorted = order === "oldest" ? [...lifeNotes].reverse() : lifeNotes;
  function reset() { setTopic("all"); setQuery(""); setOrder("newest"); }
  return <div className="journal-browser"><div className="journal-controls"><div className="journal-topics" role="group" aria-label={zh ? "按主题筛选札记" : "Filter notes by topic"}>{(Object.keys(topics) as JournalTopic[]).map(key => <button key={key} type="button" disabled={!ready} aria-pressed={topic === key} onClick={() => setTopic(key)}>{topics[key]}</button>)}</div><div className="journal-search-row"><label htmlFor="journal-search"><span>{zh ? "找一篇札记" : "Find a field note"}</span><input id="journal-search" type="search" maxLength={160} disabled={!ready} value={query} placeholder={zh ? "标题、正文，中文或英文" : "Title or text, in either language"} onChange={event => setQuery(event.target.value)}/></label><label htmlFor="journal-order"><span>{zh ? "札记日期" : "Note date"}</span><select id="journal-order" disabled={!ready} value={order} onChange={event => setOrder(event.target.value)}><option value="newest">{zh ? "由新到旧" : "Newest first"}</option><option value="oldest">{zh ? "由旧到新" : "Oldest first"}</option></select></label><button type="button" disabled={!ready} onClick={reset}>{zh ? "重置筛选" : "Reset filters"}</button></div></div><p className="journal-match-count" role="status">{zh ? `${matches.length} / ${lifeNotes.length} 篇札记` : `${matches.length} of ${lifeNotes.length} notes`}</p><div className="journal-grid">{sorted.map(note => <Link className="journal-card" href={`${zh ? "/zh" : ""}${note.href}`} key={note.slug} hidden={!ids.has(note.slug)} data-motion-scene="context"><div className="journal-card-art"><span>{String(lifeNotes.indexOf(note) + 1).padStart(2, "0")}</span><NoteArt motif={note.motif}/></div><div className="journal-card-copy"><p className="eyebrow">{note[locale].category}</p><h3>{note[locale].title}</h3><p>{note[locale].deck}</p><footer><time dateTime={note.date}>{noteDate(note.date, locale)}</time><span>{zh ? "阅读札记 ↗" : "Read the note ↗"}</span></footer></div></Link>)}</div>{!matches.length ? <div className="journal-empty"><h3>{zh ? "还没有匹配的札记。" : "No notes match yet."}</h3><p>{zh ? "可以缩短关键词，或换个主题再找找。" : "Try fewer keywords or a different topic."}</p><button type="button" onClick={reset}>{zh ? "显示全部札记" : "Show all notes"}</button></div> : null}</div>;
}
