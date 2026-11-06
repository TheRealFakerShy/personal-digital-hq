"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { explorationHref, explorationSelection, explorationTools, type ExplorationSelection, type ExplorationTool } from "@/lib/exploration-studio";
import type { Locale } from "@/lib/site";
import styles from "./exploration-studio.module.css";

const changed = "ljl-exploration-studio-change";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  window.addEventListener(changed, callback);
  window.addEventListener("ljl-time-route-change", callback);
  window.addEventListener("ljl-cross-lens-change", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
    window.removeEventListener(changed, callback);
    window.removeEventListener("ljl-time-route-change", callback);
    window.removeEventListener("ljl-cross-lens-change", callback);
  };
}

export function ExplorationStudio({ locale, children }: { locale: Locale; children: Record<ExplorationTool, ReactNode> }) {
  const zh = locale === "zh";
  const root = useRef<HTMLElement>(null);
  const ready = useHydrated();
  const selection = useSyncExternalStore(subscribe,
    () => explorationSelection(location.search, location.hash), () => "time-route");
  const search = useSyncExternalStore(subscribe, () => location.search, () => "");

  useEffect(() => {
    const studio = root.current;
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!studio || !header) return;
    const measure = () => studio.style.setProperty("--studio-offset", header.getBoundingClientRect().height + 32 + "px");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    const frame = requestAnimationFrame(() => {
      const id = location.hash.slice(1);
      if (id !== "exploration-studio" && !explorationTools.some(tool => tool.id === id)) return;
      const target = document.getElementById(id);
      if (target && target.getBoundingClientRect().top < header.getBoundingClientRect().bottom) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      studio.style.removeProperty("--studio-offset");
    };
  }, []);

  function open(id: ExplorationSelection) {
    const url = new URL(location.href);
    const next = new URL(explorationHref(id, url.search), url);
    window.history.pushState(null, "", next);
    window.dispatchEvent(new Event(changed));
    requestAnimationFrame(() => {
      const target = document.getElementById(id === "all" ? "exploration-studio" : "studio-panel-" + id);
      target?.scrollIntoView({ block: "start", behavior: "instant" });
      target?.focus({ preventScroll: true });
    });
  }

  return (
    <section ref={root} id="exploration-studio" className={styles.studio} aria-labelledby="exploration-studio-title" tabIndex={-1}>
      <header className={styles.header}>
        <div>
          <p className="eyebrow">{zh ? "探索工作台 / 四种玩法" : "EXPLORATION STUDIO / FOUR WAYS TO BEGIN"}</p>
          <h2 id="exploration-studio-title">{zh ? "让好奇心，找到下一步。" : "Give curiosity somewhere to go."}</h2>
          <p>{zh ? "想读一点、做一次判断，还是动手改几个条件？选一张卡，从眼前最想试的事开始。" : "Read a little, make a call, or change an assumption. Pick the kind of exploration you want to try first."}</p>
        </div>
        <div className={styles.mark} aria-hidden="true"><span>READ</span><span>CHOOSE</span><span>TEST</span><span>CONNECT</span></div>
      </header>
      <nav className={styles.choices} aria-label={zh ? "选择探索玩法" : "Choose how to explore"}>
        {explorationTools.map(tool => (
          <a key={tool.id} href={explorationHref(tool.id, search)} aria-current={selection === tool.id ? "true" : undefined}
            onClick={event => { if (ready && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); open(tool.id); } }}>
            <span>{tool.number} / {tool[locale].verb}</span>
            <h3 id={"studio-choice-" + tool.id}>{tool[locale].title}</h3>
            <p>{tool[locale].deck}</p>
            <small>{tool[locale].result} ↗</small>
          </a>
        ))}
      </nav>
      <div className={styles.toolbar}>
        <p>{zh ? "切换玩法会保留本页当前填写的内容。浏览器会按各工具自己的规则保存记录。" : "Switching tools keeps your current inputs on this page. Each tool explains how its records are saved."}</p>
        <a href={explorationHref("all", search)} aria-current={selection === "all" ? "true" : undefined}
          onClick={event => { if (ready && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); open("all"); } }}>{zh ? "全部展开" : "Expand all"} ↓</a>
      </div>
      {explorationTools.map((tool, index) => (
        <div key={tool.id} id={"studio-panel-" + tool.id} className={styles.panel}
          hidden={ready && selection !== "all" && selection !== tool.id} role="region"
          aria-labelledby={"studio-choice-" + tool.id} tabIndex={-1}>
          <details className={styles.guide}>
            <summary>{zh ? "从哪里开始？" : "Where do I start?"} · {tool[locale].title}</summary>
            <ol>{tool[locale].steps.map(step => <li key={step}>{step}</li>)}</ol>
          </details>
          {children[tool.id]}
          <div className={styles.next}>
            <span>{tool[locale].result}</span>
            <a href={explorationHref(explorationTools[(index + 1) % explorationTools.length].id, search)}
              onClick={event => { if (ready && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); open(explorationTools[(index + 1) % explorationTools.length].id); } }}>
              {zh ? "接着试" : "Try next"} · {explorationTools[(index + 1) % explorationTools.length][locale].title} →
            </a>
          </div>
        </div>
      ))}
    </section>
  );
}
