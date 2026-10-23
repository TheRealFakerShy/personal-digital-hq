"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { navigationEntries, searchNavigation } from "@/lib/quick-navigation";
import { UiIcon } from "@/components/ui-icon";
import type { Locale } from "@/lib/site";

export function QuickNavigator({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null), trigger = useRef<HTMLAnchorElement>(null);
  const [opened, setOpened] = useState(false), [query, setQuery] = useState("");
  const entries = useMemo(() => navigationEntries(locale), [locale]);
  const matches = searchNavigation(entries, query), results = matches.slice(0, 10);
  const show = useCallback(() => {
    if (!dialog.current?.showModal) return false;
    setQuery(""); setOpened(true);
    if (!dialog.current.open) dialog.current.showModal();
    input.current?.focus();
    return true;
  }, []);
  const close = () => dialog.current?.close();
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.isComposing || event.altKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      const otherDialog=document.querySelector("dialog[open]");
      if(otherDialog&&otherDialog!==dialog.current)return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, [contenteditable="true"]') && !dialog.current?.contains(target)) return;
      if (show()) event.preventDefault();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [show]);
  useEffect(() => {
    if (!opened) return;
    const root = document.documentElement, previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = previous; };
  }, [opened]);
  function resultLinks() { return Array.from(dialog.current?.querySelectorAll<HTMLAnchorElement>(".navigator-results a") ?? []); }
  return <>
    <a ref={trigger} className="utility-button navigator-trigger" href={`${zh ? "/zh" : ""}/explore`} aria-label={zh ? "快速导航" : "Quick navigation"} aria-haspopup="dialog" aria-controls="quick-navigator" title={zh ? "快速导航 · Ctrl / ⌘ K" : "Quick navigation · Ctrl / ⌘ K"} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && show()) event.preventDefault(); }}><UiIcon name="search"/></a>
    <dialog ref={dialog} id="quick-navigator" className="quick-navigator" aria-labelledby="navigator-title" aria-describedby="navigator-hint" onClose={() => { setOpened(false); trigger.current?.focus({ preventScroll: true }); }} onKeyDown={event => { if (event.key === "Escape" && !event.nativeEvent.isComposing) { event.preventDefault(); close(); return; } if (event.key !== "Tab") return; const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input, a[href]')); const first = focusable[0], last = focusable.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }} onClick={event => { if (event.target !== event.currentTarget) return; const box = event.currentTarget.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close(); }}>
      <header><div><p className="eyebrow">RONALDO LI / HQ</p><p className="navigator-title" id="navigator-title">{zh ? "想从哪里开始？" : "Where shall we go?"}</p></div><button type="button" className="navigator-close" onClick={close} aria-label={zh ? "关闭快速导航" : "Close quick navigation"}>× <kbd>Esc</kbd></button></header>
      <form role="search" onSubmit={event => { event.preventDefault(); resultLinks()[0]?.click(); }}><label htmlFor="navigator-query">{zh ? "查找页面、案例、实验或概念" : "Find a page, story, experiment or idea"}</label><div className="navigator-search"><UiIcon name="search"/><input ref={input} id="navigator-query" type="search" maxLength={120} autoComplete="off" spellCheck={false} value={query} placeholder={zh ? "试试：碧空之心、策略、简历…" : "Try: Skyfrond, strategy, CV…"} aria-describedby="navigator-hint navigator-count" onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); const links = resultLinks(); (event.key === "ArrowDown" ? links[0] : links.at(-1))?.focus(); } }}/>{query ? <button type="button" onClick={() => { setQuery(""); input.current?.focus(); }} aria-label={zh ? "清空查找内容" : "Clear search"}>×</button> : <kbd>↵</kbd>}</div></form>
      <p className="navigator-count" id="navigator-count" role="status">{query.trim() ? (zh ? `${matches.length} 项结果${matches.length > 10 ? " · 显示前 10 项" : ""}` : `${matches.length} ${matches.length === 1 ? "result" : "results"}${matches.length > 10 ? " · showing the first 10" : ""}`) : (zh ? "精选入口" : "Selected starting points")}</p>
      <div className="navigator-body"><ul className="navigator-results">{opened ? results.map(entry => <li key={entry.id}><Link prefetch={false} href={entry.href} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) close(); }} onKeyDown={event => { if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return; event.preventDefault(); const links = resultLinks(), index = links.indexOf(event.currentTarget), next = index + (event.key === "ArrowDown" ? 1 : -1); if (next < 0 || next >= links.length) input.current?.focus(); else links[next].focus(); }}><span className="navigator-category">{entry.category}</span><strong>{entry.title}</strong><small>{entry.detail}</small><b aria-hidden="true">↗</b></Link></li>) : null}</ul>
      {opened && !results.length ? <div className="navigator-empty"><h3>{zh ? "换个关键词，再找一找。" : "Try another way in."}</h3><p>{zh ? "可以试试中英文名称，或直接浏览探索页。" : "Try an English or Chinese name, or browse the Explore page."}</p><Link href={`${zh ? "/zh" : ""}/explore`} onClick={close}>{zh ? "进入探索页" : "Open Explore"} ↗</Link></div> : null}</div>
      <footer id="navigator-hint"><span><kbd>↑</kbd> <kbd>↓</kbd> {zh ? "选择" : "choose"} <kbd>↵</kbd> {zh ? "前往" : "go"}</span><span>{zh ? "中英文都能查找 · 搜索内容仅留在浏览器" : "Search in English or Chinese · your query stays in this browser"}</span></footer>
    </dialog>
  </>;
}
