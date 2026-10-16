"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/site";
import {cvReadingBlocks} from "@/lib/cv-text";

type CvPage = { image: string; width: number; height: number; blocks: string[] };
const subscribe = () => () => {};
const client = () => true;
const server = () => false;

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return text;
  const parts = [];
  let from = 0;
  const lower = text.toLocaleLowerCase();
  const needle = query.toLocaleLowerCase();
  for (let at = lower.indexOf(needle); at !== -1; at = lower.indexOf(needle, from)) {
    parts.push(text.slice(from, at), <mark key={at}>{text.slice(at, at + query.length)}</mark>);
    from = at + query.length;
  }
  return <>{parts}{text.slice(from)}</>;
}

export function CvReader({ locale, documentLanguage, pages: sourcePages }: { locale: Locale; documentLanguage: Locale; pages: CvPage[] }) {
  const pages=sourcePages.map(page=>({...page,blocks:cvReadingBlocks(page.blocks,documentLanguage)}));
  const zh = locale === "zh";
  const ready = useSyncExternalStore(subscribe, client, server);
  const [mode, setMode] = useState<"layout" | "text">("layout");
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const search = query.trim().slice(0, 100);
  const matches = pages.flatMap((p, i) => p.blocks.some(b => b.toLocaleLowerCase().includes(search.toLocaleLowerCase())) && search ? [i + 1] : []);

  function goTo(value: number) {
    setPage(value);
    const panel = mode === "layout" ? stage.current : text.current;
    const sheet = panel?.querySelector<HTMLElement>(`[data-cv-page="${value}"]`);
    if (panel && sheet) panel.scrollTo({ top: sheet.offsetTop - 16, behavior: "instant" });
  }

  function syncPage(panel: HTMLDivElement | null) {
    if (!panel) return;
    const current = [...panel.querySelectorAll<HTMLElement>("[data-cv-page]")].filter(sheet => sheet.offsetTop <= panel.scrollTop + panel.clientHeight * .4).at(-1);
    setPage(Number(current?.dataset.cvPage ?? 1));
  }

  async function fullscreen() {
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (root.current?.requestFullscreen) {
      try { await root.current.requestFullscreen(); return; } catch { /* In-page expanded view remains available. */ }
    }
    setExpanded(value => !value);
    setNotice(zh ? "当前浏览器使用页内展开视图。" : "This browser uses an expanded in-page view.");
  }

  return <div ref={root} className="cv-reader" data-expanded={expanded || undefined} onKeyDown={event => { if (event.key === "Escape") { if (document.fullscreenElement === root.current) void document.exitFullscreen().catch(() => {}); setExpanded(false); } }}>
    <div className="cv-toolbar">
      <div className="cv-mode" role="group" aria-label={zh ? "阅读视图" : "Reading view"}>{(["layout", "text"] as const).map(value => <button key={value} type="button" disabled={!ready} aria-pressed={mode === value} onClick={() => { setMode(value); setPage(1); stage.current?.scrollTo(0, 0); text.current?.scrollTo(0, 0); }}>{value === "layout" ? zh ? "原稿版式" : "Original layout" : zh ? "文字阅读" : "Text view"}</button>)}</div>
      <label className="cv-page-select">{zh ? "页码" : "Page"}<select value={page} disabled={!ready} onChange={e => goTo(Number(e.target.value))}>{pages.map((_, i) => <option key={i} value={i + 1}>{i + 1} / {pages.length}</option>)}</select></label>
      <div className="cv-zoom" role="group" aria-label={zh ? "版式缩放" : "Layout zoom"}><button type="button" disabled={!ready || mode === "text" || zoom <= 100} onClick={() => setZoom(value => value - 25)} aria-label={zh ? "缩小" : "Zoom out"}>−</button><output>{zoom}%</output><button type="button" disabled={!ready || mode === "text" || zoom >= 250} onClick={() => setZoom(value => value + 25)} aria-label={zh ? "放大" : "Zoom in"}>＋</button><button type="button" disabled={!ready || mode === "text"} onClick={() => setZoom(100)}>{zh ? "适合宽度" : "Fit width"}</button></div>
      <button className="cv-fullscreen" type="button" disabled={!ready} onClick={fullscreen}>{zh ? "全屏 / 展开" : "Fullscreen / Expand"} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6" /></svg></button>
      {expanded && <button type="button" onClick={() => setExpanded(false)}>{zh ? "收起" : "Collapse"}</button>}
    </div>
    <details className="cv-search"><summary>{zh ? "在简历中查找" : "Find in this CV"}</summary><label>{zh ? "输入关键词（自动打开文字视图）" : "Keyword (opens text view)"}<input type="search" maxLength={100} disabled={!ready} value={query} onChange={e => { setQuery(e.target.value); if (e.target.value.trim()) setMode("text"); }} placeholder={documentLanguage === "zh" ? "系统工程 / 康奈尔" : "Systems / Cornell"} /></label><p role="status">{search ? matches.length ? `${zh ? "包含关键词的页码：" : "Matching pages: "}${matches.join(" · ")}` : zh ? "未找到匹配内容。" : "No matches found." : zh ? "支持中文或英文关键词；不区分大小写。" : "Chinese or English keywords; case insensitive."}</p>{search && matches.map(value => <button type="button" key={value} onClick={() => goTo(value)}>{zh ? "第 " : "Page "}{value}{zh ? " 页" : ""} ↓</button>)}</details>
    {!ready && <p className="cv-reader-note">{zh ? "所有页面和文字均可直接阅读；开启 JavaScript 后可使用缩放、查找与全屏。" : "All pages and text are readable below. Enable JavaScript for zoom, search and fullscreen."}</p>}
    <p className="cv-reader-note">{zh ? "版式区域可独立滚动；手机上建议使用文字阅读。按 Esc 退出浏览器全屏。" : "Scroll inside the document. On a phone, try Text view. Press Esc to leave browser fullscreen."}</p>
    <div ref={stage} className="cv-stage" hidden={mode !== "layout"} tabIndex={0} role="region" aria-label={zh ? "简历原稿版式预览" : "CV original-layout preview"} onScroll={() => syncPage(stage.current)}>
      {pages.map((p, i) => <figure key={p.image} className="cv-sheet" data-cv-page={i + 1} style={{ width: `${zoom}%` }}><figcaption>{zh ? "第 " : "Page "}{i + 1} / {pages.length}</figcaption><Image unoptimized src={p.image} width={p.width} height={p.height} loading={i === 0 ? "eager" : "lazy"} alt={zh ? `简历第 ${i + 1} 页。完整文字可在「文字阅读」视图或下方文字区域查看。` : `CV page ${i + 1}. Accessible text is available under Read the text below.`} /></figure>)}
    </div>
    <div ref={text} onScroll={() => syncPage(text.current)} className="cv-text" hidden={mode !== "text" && ready} tabIndex={0} role="region" aria-label={zh ? "简历文字" : "CV text"} lang={documentLanguage === "zh" ? "zh-CN" : "en"}>
      {pages.map((p, i) => <section key={p.image} data-cv-page={i + 1}><h2>{zh ? "第 " : "Page "}{i + 1} / {pages.length}</h2>{p.blocks.map((block, j) => <p key={j}><Highlight text={block} query={search} /></p>)}</section>)}
    </div>
    {ready && mode === "layout" && <details className="cv-accessible-text"><summary>{zh ? "阅读文字（屏幕阅读器与纯文本）" : "Read the text (screen readers & plain text)"}</summary><div lang={documentLanguage === "zh" ? "zh-CN" : "en"}>{pages.map((p, i) => <section key={p.image}><h2>{zh ? "第 " : "Page "}{i + 1} / {pages.length}</h2>{p.blocks.map((block, j) => <p key={j}>{block}</p>)}</section>)}</div></details>}
    <p className="cv-reader-note" role="status">{notice}</p>
  </div>;
}
