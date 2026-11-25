"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Locale } from "@/lib/site";
import { guideSections, type ReadingGuideKey } from "@/lib/reading-guides";

export function ReadingGuide({ locale, kind }: { locale: Locale; kind: ReadingGuideKey }) {
  const sections = guideSections(kind, locale);
  const guide = useRef<HTMLElement>(null);
  const [position, setPosition] = useState({ percent: 0, active: "", enhanced: false });

  useEffect(() => {
    const rail = guide.current;
    const article = rail?.closest("article");
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!rail || !article || !header) return;
    const targets = guideSections(kind, locale).flatMap(section => {
      const element = document.getElementById(section.id);
      return element ? [element] : [];
    });
    let frame = 0;
    let lastActive = "";
    let pendingAnchor = location.hash;
    function measure() {
      frame = 0;
      const top = header!.getBoundingClientRect().bottom + 8;
      rail!.style.setProperty("--reader-top", `${top}px`);
      const offset = top + rail!.offsetHeight + 20;
      article!.style.setProperty("--reading-offset", `${offset}px`);
      if (pendingAnchor) {
        const anchor = targets.find(target => pendingAnchor === "#" + target.id);
        pendingAnchor = "";
        if (anchor) {
          const anchorTop = anchor.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: Math.max(0, anchorTop - offset), behavior: "instant" });
        }
      }
      const bounds = article!.getBoundingClientRect();
      const start = Math.max(0, bounds.top + window.scrollY - offset);
      const end = bounds.bottom + window.scrollY - window.innerHeight;
      const percent = Math.round(Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start))) * 100);
      // A native jump may happen before hydration supplies the measured offset.
      // Keep a visible heading active within one navigation row of reading space.
      const readingBand = offset + Math.max(10, rail!.offsetHeight);
      const active = targets.filter(target => target.getBoundingClientRect().top <= readingBand).at(-1)?.id ?? targets[0]?.id ?? "";
      setPosition(previous => previous.percent === percent && previous.active === active && previous.enhanced ? previous : { percent, active, enhanced: true });
      if (active !== lastActive) {
        const nav = rail!.querySelector("nav");
        const link = rail!.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
        if (nav && link) nav.scrollLeft = link.offsetLeft - nav.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
        lastActive = active;
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    function alignAnchor() {
      pendingAnchor = location.hash;
      schedule();
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(article); observer.observe(header); observer.observe(rail);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", alignAnchor);
    schedule();
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.removeEventListener("hashchange", alignAnchor);
      article.style.removeProperty("--reading-offset"); rail.style.removeProperty("--reader-top");
    };
  }, [kind, locale]);

  return <aside ref={guide} className="reading-guide" data-enhanced={position.enhanced || undefined} data-signal={kind} style={{ "--reading-progress": position.percent / 100 } as CSSProperties} aria-label={locale === "zh" ? "文章阅读导航" : "Article reading guide"}>
    <div className="reading-guide-label"><span>{locale === "zh" ? "本文导航" : "ON THIS PAGE"}</span><output aria-label={locale === "zh" ? "页面阅读位置" : "Page scroll position"}>{position.enhanced ? `${position.percent}%` : locale === "zh" ? "目录" : "INDEX"}</output></div>
    <nav aria-label={locale === "zh" ? "文章章节" : "Article sections"}><ol>{sections.map((section, index) => <li key={section.id}><a href={`#${section.id}`} aria-current={position.enhanced && position.active === section.id ? "location" : undefined}><span aria-hidden="true">0{index + 1}</span>{section.label}</a></li>)}</ol></nav>
    <a className="reading-guide-top" href="#main-content" aria-label={locale === "zh" ? "回到文章开头" : "Back to article start"}>↑</a>
    <span className="reading-guide-track" aria-hidden="true"><i /></span>
  </aside>;
}
