"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { directoryItems, directoryLabels, filterDirectory, type DirectoryCategory } from "@/lib/content-directory";
import { builderPath, readStops, routeMarkdown, routePresets, routeSearch, routeStopHref, stopLimit } from "@/lib/route-builder";
import { siteUrl, type Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./route-builder.module.css";

const items = new Map(directoryItems.filter(item => item.href !== builderPath).map(item => [item.id, item]));
const allowed = new Set(items.keys());
const changed = "ljl-route-builder";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(changed, notify);
  };
}
const browserSearch = () => location.search;
const staticSearch = () => "";
const pageSize = 8;

export function RouteBuilder({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, browserSearch, staticSearch);
  const stops = readStops(search, allowed);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DirectoryCategory>("all");
  const [limit, setLimit] = useState(pageSize);
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");
  const available = filterDirectory(category, query).filter(item => allowed.has(item.id));
  const full = stops.length >= stopLimit;

  function update(next: readonly string[]) {
    window.history.replaceState(null, "", location.pathname + routeSearch(next) + location.hash);
    window.dispatchEvent(new Event(changed));
    setStatus("");
    setFallback("");
  }

  function move(id: string, offset: number) {
    const next = readStops(location.search, allowed);
    const i = next.indexOf(id);
    const j = i + offset;
    if (i < 0 || j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    update(next);
    setStatus(zh ? `已移到第 ${j + 1} 站。` : `Moved to stop ${j + 1}.`);
  }

  async function share() {
    const searchAtClick = location.search;
    const url = siteUrl + prefix + builderPath + routeSearch(stops) + "#route-editor";
    try {
      await navigator.clipboard.writeText(url);
      if (location.search !== searchAtClick) return;
      setFallback("");
      setStatus(zh ? "路线链接已复制。" : "Route link copied.");
    } catch {
      if (location.search === searchAtClick) setFallback(url);
    }
  }

  function download() {
    const records = stops.map(id => {
      const item = items.get(id)!;
      return { title: item[locale][0], description: item[locale][1], href: siteUrl + prefix + item.href };
    });
    try {
      saveBrowserFile(routeMarkdown(records, locale), "site-route.md", "text/markdown;charset=utf-8");
      setStatus(zh ? "路线文件已准备下载。" : "Route file ready to download.");
    } catch {
      setStatus(zh ? "下载失败，请重试。" : "Download unavailable. Try again.");
    }
  }

  return <div className={s.editor} id="route-editor">
    <section className={s.catalogue} aria-labelledby="route-catalogue">
      <h2 id="route-catalogue">{zh ? "挑选想去的页面" : "Choose your stops"}</h2>
      <div className={s.fields}>
        <label>{zh ? "搜索站内内容" : "Search site content"}
          <input type="search" value={query} disabled={!ready} maxLength={160} onChange={event => { setQuery(event.target.value); setLimit(pageSize); }} />
        </label>
        <label>{zh ? "栏目" : "Section"}
          <select value={category} disabled={!ready} onChange={event => { setCategory(event.target.value as DirectoryCategory); setLimit(pageSize); }}>
            {Object.entries(directoryLabels[locale]).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      <ul className={s.results}>
        {available.slice(0, limit).map(item => {
          const chosen = stops.includes(item.id);
          const title = item[locale][0];
          return <li key={item.id}>
            <div><span>{directoryLabels[locale][item.category]}</span><strong>{title}</strong></div>
            <button type="button" disabled={!ready || chosen || full} aria-label={zh ? `加入${title}` : `Add ${title}`}
              onClick={() => {
                const current = readStops(location.search, allowed);
                if (current.length < stopLimit && !current.includes(item.id)) update([...current, item.id]);
              }}>{chosen ? (zh ? "已加入" : "Added") : (zh ? "加入" : "Add")}</button>
          </li>;
        })}
      </ul>
      {!available.length && <p role="status">{zh ? "没有找到匹配的内容。" : "No matching pages."}</p>}
      {available.length > limit && <button type="button" disabled={!ready} onClick={() => setLimit(limit + pageSize)}>{zh ? "显示更多" : "Show more"}</button>}
    </section>
    <section className={s.sequence} aria-labelledby="route-sequence">
      <header><h2 id="route-sequence" tabIndex={-1}>{zh ? "我的路线" : "My route"}</h2><span data-testid="route-count">{stops.length}/{stopLimit}</span></header>
      <ol className={s.stops}>
        {stops.map((id, index) => {
          const item = items.get(id)!;
          const [title, description] = item[locale];
          return <li key={id} data-stop={id}>
            <div><Link href={routeStopHref(prefix, item.href, stops, index)} prefetch={false}>{title} ↗</Link><p>{description}</p></div>
            <div className={s.actions}>
              <button type="button" disabled={!ready || index === 0} aria-label={zh ? `上移${title}` : `Move ${title} up`} onClick={() => move(id, -1)}>↑</button>
              <button type="button" disabled={!ready || index === stops.length - 1} aria-label={zh ? `下移${title}` : `Move ${title} down`} onClick={() => move(id, 1)}>↓</button>
              <button type="button" disabled={!ready} aria-label={zh ? `移除${title}` : `Remove ${title}`}
                onClick={() => update(readStops(location.search, allowed).filter(value => value !== id))}>{zh ? "移除" : "Remove"}</button>
            </div>
          </li>;
        })}
      </ol>
      {!stops.length && <p>{zh ? "从目录加入第一站，或载入一条现成路线。" : "Add a stop from the catalogue or load a ready-made route."}</p>}
      <div className={s.actions}>
        <button type="button" disabled={!ready} onClick={share}>{zh ? "复制路线链接" : "Copy route link"}</button>
        <button type="button" disabled={!ready || !stops.length} onClick={download}>{zh ? "下载 Markdown" : "Download Markdown"}</button>
        <button type="button" disabled={!ready || !stops.length} onClick={() => update([])}>{zh ? "清空路线" : "Clear route"}</button>
      </div>
      {status && <p role="status">{status}</p>}
      {fallback && <label>{zh ? "路线链接" : "Route link"}<input readOnly value={fallback} onFocus={event => event.currentTarget.select()} /></label>}
    </section>
    <section className={s.presets} aria-labelledby="route-presets">
      <h2 id="route-presets">{zh ? "六条现成路线" : "Six routes to start with"}</h2>
      <div className={s.cards}>{routePresets.map(preset => <article key={preset.id}>
        <h3>{preset[locale][0]}</h3><p>{preset[locale][1]}</p>
        <ol>{preset.stops.map(id => {
          const item = items.get(id)!;
          return <li key={id}><Link href={prefix + item.href}>{item[locale][0]}</Link></li>;
        })}</ol>
        <button type="button" disabled={!ready} aria-label={zh ? `载入${preset.zh[0]}` : `Load ${preset.en[0]}`}
          onClick={() => { update(preset.stops); document.getElementById("route-sequence")?.focus(); }}>
          {zh ? "替换为这条路线" : "Use this route"}
        </button>
      </article>)}</div>
    </section>
  </div>;
}
