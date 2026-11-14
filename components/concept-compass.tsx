"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { conceptFeed, conceptPath, conceptRoutes, conceptStops } from "@/lib/concept-routes";
import { builderPath, routeSearch, routeStopHref } from "@/lib/route-builder";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { LanguageLink } from "./language-preference";
import s from "./concept-compass.module.css";

const storageKey = "ljl-concept-routes-v1";
const changed = "ljl-concept-compass";
let unsaved: string | null = null;
const allowed = new Set(conceptRoutes.flatMap(topic => topic.stops.map(([id]) => `${topic.id}/${id}`)));

function subscribe(callback: () => void) {
  const events = [changed, "popstate", "storage"];
  events.forEach(name => window.addEventListener(name, callback));
  return () => events.forEach(name => window.removeEventListener(name, callback));
}

function readProgress() {
  try { return unsaved ?? localStorage.getItem(storageKey) ?? "[]"; }
  catch { return unsaved ?? "[]"; }
}

function progressFrom(value: string) {
  try {
    const stored: unknown = JSON.parse(value);
    return new Set(Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string" && allowed.has(id)) : []);
  } catch { return new Set<string>(); }
}

function toggle(key: string) {
  const progress = progressFrom(readProgress());
  if (!progress.delete(key)) progress.add(key);
  const snapshot = JSON.stringify([...progress]);
  try { localStorage.setItem(storageKey, snapshot); unsaved = null; }
  catch { unsaved = snapshot; }
  window.dispatchEvent(new Event(changed));
}

const readSearch = () => window.location.search;
const emptySearch = () => "";
const emptyProgress = () => "[]";

export function ConceptCompass({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const language = zh ? 1 : 0;
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, readSearch, emptySearch);
  const chosen = new URLSearchParams(search).get("topic");
  const active = conceptRoutes.find(topic => topic.id === chosen) ?? conceptRoutes[0];
  const progress = progressFrom(useSyncExternalStore(subscribe, readProgress, emptyProgress));
  const [copy, setCopy] = useState<{ topic: string; url: string; copied: boolean } | null>(null);
  const stops = conceptStops(active, locale);
  const ids = stops.map(stop => stop.id);
  const completed = ids.filter(id => progress.has(`${active.id}/${id}`)).length;
  const share = copy?.topic === active.id ? copy : null;

  return <article className={s.page}>
    <header className={s.hero}>
      <div className={s.heroInner}>
        <nav className={s.heroNav} aria-label={zh ? "页面导航" : "Page navigation"}>
          <Link href={prefix + "/explore"}>← {zh ? "探索" : "Explore"}</Link>
          <LanguageLink href={(zh ? "" : "/zh") + conceptPath + "?topic=" + active.id} zh={zh} />
        </nav>
        <h1>{zh ? "问题罗盘" : "Question Compass"}</h1>
        <p>{zh ? "从一个问题出发，走过赛车、工作、城市和创作。每一站都有一件可以动手做的事。" : "Start with a question. Follow it across racing, work, cities and making, with something to try at each stop."}</p>
      </div>
    </header>
    <div className={s.body}>
      <nav className={s.choices} aria-label={zh ? "选择一个问题" : "Choose a question"}>
        {conceptRoutes.map(topic => <a key={topic.id}
          href={prefix + conceptPath + "?topic=" + topic.id}
          aria-current={active.id === topic.id ? "true" : undefined}
          onClick={event => {
            if (!ready || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const query = new URLSearchParams(location.search);
            query.set("topic", topic.id);
            if (chosen !== topic.id) history.pushState(null, "", "?" + query);
            setCopy(null);
            window.dispatchEvent(new Event(changed));
          }}>{topic.label[language]}</a>)}
      </nav>
      <div className={s.question}>
        <h2>{active.question[language]}</h2>
        <span aria-live="polite">{zh ? `已走 ${completed} / ${stops.length} 站` : `${completed} / ${stops.length} visited`}</span>
      </div>
      <ol key={active.id} className={s.stops}>
        {stops.map((stop, index) => {
          const key = `${active.id}/${stop.id}`;
          const visited = progress.has(key);
          return <li key={key} style={{ "--i": index } as CSSProperties}>
            <h3>{stop.heading}</h3>
            <p>{stop.prompt}</p>
            <div>
              <Link href={routeStopHref(prefix, stop.href, ids, index)}>{stop.title} ↗</Link>
              <button type="button" aria-pressed={visited} disabled={!ready} onClick={() => toggle(key)}>
                {visited ? (zh ? "✓ 已走过" : "✓ Visited") : (zh ? "标记走过" : "Mark visited")}
              </button>
            </div>
          </li>;
        })}
      </ol>
      <div className={s.actions}>
        <Link href={prefix + builderPath + routeSearch(ids)}>{zh ? "在路线编辑器里调整四站" : "Edit these four stops"} ↗</Link>
        <button type="button" disabled={!ready} onClick={async () => {
          const url = new URL(prefix + conceptPath, location.origin);
          url.searchParams.set("topic", active.id);
          const value = url.href;
          setCopy({ topic: active.id, url: value, copied: false });
          try {
            await navigator.clipboard.writeText(value);
            setCopy(previous => previous?.url === value ? { ...previous, copied: true } : previous);
          } catch { /* The URL remains selectable. */ }
        }}>{zh ? "分享这个问题" : "Share this question"}</button>
        <a href={conceptFeed}>{zh ? "双语路线 JSON" : "Bilingual routes JSON"} ↗</a>
      </div>
      {share && <label className={s.share}>{share.copied ? (zh ? "链接已复制" : "Link copied") : (zh ? "复制路线链接" : "Copy the route link")}
        <input readOnly value={share.url} onFocus={event => event.currentTarget.select()} />
      </label>}
      <details className={s.all}>
        <summary>{zh ? "浏览全部八条路线" : "Browse all eight routes"}</summary>
        {conceptRoutes.map(topic => <section key={topic.id}>
          <h3>{topic.question[language]}</h3>
          <ul>{conceptStops(topic, locale).map(stop => <li key={stop.id}><Link href={prefix + stop.href}>{stop.heading}</Link> · {stop.prompt}</li>)}</ul>
        </section>)}
      </details>
    </div>
  </article>;
}
