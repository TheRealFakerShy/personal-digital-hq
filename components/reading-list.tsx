"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/lib/site";
import { publishedContent, type PublishedKind } from "@/lib/published-content";
import { toggleReadingList, useReadingList } from "@/lib/reading-list";

export function SaveReading({ locale, kind }: { locale: Locale; kind: PublishedKind }) {
  const zh = locale === "zh";
  const { ids, ready } = useReadingList();
  const [notice, setNotice] = useState("");
  const saved = ids.includes(kind);
  return <div className="save-reading"><button type="button" disabled={!ready} aria-pressed={saved} aria-label={`${saved ? zh ? "取消收藏" : "Remove saved story" : zh ? "稍后阅读" : "Save for later"}: ${publishedContent.find(item => item.id === kind)![locale][0]}`} onClick={() => {
    const result = toggleReadingList(kind);
    setNotice(result.persisted ? result.saved ? zh ? "已加入此浏览器的阅读清单。" : "Saved in this browser." : zh ? "已从阅读清单移除。" : "Removed from your list." : zh ? "浏览器不允许保存；清单暂存在当前页面会话中。" : "Storage is unavailable; this list lasts for this page session.");
  }}><svg viewBox="0 0 24 24" width="18" height="18" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z" /></svg>{saved ? zh ? "已收藏" : "Saved" : zh ? "稍后阅读" : "Save for later"}</button><span role="status">{notice}</span></div>;
}

export function ReadingList({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const { ids, ready } = useReadingList();
  return <section className="reading-list" id="reading-list" aria-labelledby="reading-list-title"><header><div><p className="eyebrow">{zh ? "由你选择 / 稍后回来" : "Your collection / Return to a question"}</p><h2 id="reading-list-title">{zh ? "留一点好奇，给下一次。" : "Keep a question for later."}</h2></div><output aria-label={zh ? "已收藏数量" : "Saved count"}>{ready ? ids.length.toString().padStart(2, "0") : "—"}</output></header><p className="reading-list-note">{zh ? "只在此浏览器保存你主动收藏的文章，不记录阅读进度，也不跨设备同步。可随时取消收藏。" : "Only the stories you choose are saved in this browser. No reading progress or cross-device sync. Remove any story whenever you like."}</p>{ready && ids.length === 0 && <p className="reading-list-empty">{zh ? "清单还是空的。从下方挑选一篇，或者先随意探索。" : "Nothing saved yet. Pick a story below, or keep exploring first."}</p>}{!ready && <p className="reading-list-empty">{zh ? "开启 JavaScript 后可使用收藏；所有文章仍可直接打开。" : "Enable JavaScript to save stories. Every article remains available below."}</p>}<ul>{publishedContent.map(item => <li key={item.id} data-saved={ids.includes(item.id) || undefined}><Link href={`${zh ? "/zh" : ""}${item.path}`}><small>{item.label}</small><strong>{item[locale][0]}</strong></Link><SaveReading locale={locale} kind={item.id} /></li>)}</ul></section>;
}
