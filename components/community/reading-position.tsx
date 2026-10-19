"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { discussionPath } from "@/lib/community";
import { readingCatalogue } from "@/lib/reading-catalogue";
import { positionHref } from "@/lib/reading-positions";
import { removeReadingPosition, saveReadingPosition, useReadingPositions } from "@/lib/reading-position-store";
import type { Locale } from "@/lib/site";

function PositionControl({ path, locale }: { path: string; locale: Locale }) {
  const zh = locale === "zh", { positions, ready } = useReadingPositions(), saved = positions.find(item => item.path === path), [message, setMessage] = useState("");
  function save() {
    const article = document.querySelector("main [data-reading-root]") || document.querySelector("main"); if (!article) return;
    const top = document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0;
    const headings = [...article.querySelectorAll<HTMLElement>("h1[id],h2[id],h3[id],p.note-paragraph[id],[data-reading-section][id]")].filter(element => element.getClientRects().length && /^[a-zA-Z][a-zA-Z0-9_:.-]{0,99}$/.test(element.id));
    const target = headings.filter(element => element.getBoundingClientRect().top <= top + 90).at(-1);
    const rect = article.getBoundingClientRect(), percent = Math.round(Math.min(1, Math.max(0, (top - rect.top) / Math.max(1, rect.height - innerHeight + top))) * 100);
    const result = saveReadingPosition({ path, anchor: target?.id || "", percent, locale, savedAt: new Date().toISOString() });
    setMessage(result.persisted ? zh ? "当前位置已记在此浏览器，可从阅读空间继续。" : "Position saved in this browser. Resume from your reading space." : zh ? "浏览器不允许保存；位置仅保留在当前页面会话。" : "Storage is unavailable; this position lasts for this page session.");
  }
  return <aside className="reading-position" aria-label={zh ? "保存阅读位置" : "Save reading position"}><details><summary>{zh ? "阅读标记" : "Reading marker"}<span aria-hidden="true"> ＋</span></summary><div className="position-panel"><div><strong>{zh ? "下次，从这里接着读。" : "Pick up from here next time."}</strong><p>{zh ? "手动记下当前章节或段落，不会自动记录浏览过程。" : "Save the current section or paragraph manually. Browsing is not recorded automatically."}</p></div><div className="position-actions"><button type="button" disabled={!ready} onClick={save}>{zh ? "保存当前阅读位置" : "Save current reading position"}</button>{saved ? <Link href={positionHref(saved, locale)}>{zh ? `回到已存位置（约 ${saved.percent}%）` : `Return to saved position (about ${saved.percent}%)`} ↗</Link> : null}<Link href={`${zh ? "/zh" : ""}/account#continue-reading`}>{zh ? "打开继续阅读" : "Open continue reading"} ↗</Link></div><p role="status">{message}</p></div></details></aside>;
}
export function ReadingPositionControl({ locale }: { locale: Locale }) { const path = discussionPath(usePathname()); return path ? <PositionControl key={path} path={path} locale={locale} /> : null; }
export function ContinueReading({ locale }: { locale: Locale }) {
  const zh = locale === "zh", { positions, ready } = useReadingPositions(), [message, setMessage] = useState("");
  return <section className="continue-reading" id="continue-reading" aria-labelledby="continue-reading-title"><p className="eyebrow">{zh ? "留给下次 / 手动保存的位置" : "FOR NEXT TIME / POSITIONS YOU SAVED"}</p><h2 id="continue-reading-title">{zh ? "接着上次往下读。" : "Continue where you left a marker."}</h2><p>{zh ? "这里仅显示你主动保存的位置。切换语言，也能回到对应章节；百分比用于大致定位。" : "Only positions you choose to save appear here. Switch languages and return to the matching section; percentages are approximate."}</p><ol>{positions.map(position => <li key={position.path}><Link href={positionHref(position, locale)}><strong>{readingCatalogue.find(item => item.path === position.path)?.title[locale] || position.path}</strong><span>{zh ? `约 ${position.percent}% · 继续阅读` : `About ${position.percent}% · continue reading`} ↗</span></Link><button type="button" aria-label={`${zh ? "移除阅读位置" : "Remove reading position"}: ${readingCatalogue.find(item => item.path === position.path)?.title[locale] || position.path}`} onClick={() => { const persisted = removeReadingPosition(position.path); setMessage(persisted ? zh ? "已移除这个阅读位置。" : "Reading position removed." : zh ? "当前会话已移除；浏览器存储不可写，请检查设备中的旧副本。" : "Removed for this session; storage is not writable, so check for an older copy on the device."); }}>×</button></li>)}</ol>{ready && !positions.length ? <p>{zh ? "还没有保存的位置。打开一篇内容，在右下角“阅读标记”中保存当前位置。" : "No positions saved yet. Open a story and save a position from its bottom-corner reading marker."}</p> : null}<p role="status">{message}</p></section>;
}
