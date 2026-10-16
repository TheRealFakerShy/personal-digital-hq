"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { BrandMark } from "@/components/brand-mark";
import { portrait, portraitFromHash, portraitIds } from "@/lib/portrait";
import type { Locale } from "@/lib/site";

const subscribe = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
const getHash = () => window.location.hash;
const readySubscribe = () => () => {};

export function PortraitStudio({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const hash = useSyncExternalStore(subscribe, getHash, () => "");
  const ready = useSyncExternalStore(readySubscribe, () => true, () => false);
  const selected = portraitFromHash(hash);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    const reset = () => { cancelAnimationFrame(frame); frame = 0; element.style.removeProperty("--portrait-x"); element.style.removeProperty("--portrait-y"); };
    const move = (event: PointerEvent) => {
      if (motion.matches || !pointer.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = element.getBoundingClientRect();
        element.style.setProperty("--portrait-x", `${Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1)) * 5}deg`);
        element.style.setProperty("--portrait-y", `${Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1)) * -5}deg`);
      });
    };
    element.addEventListener("pointermove", move); element.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset); pointer.addEventListener("change", reset);
    return () => { reset(); element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", reset); motion.removeEventListener("change", reset); pointer.removeEventListener("change", reset); };
  }, []);

  return <section className="portrait-studio" id="portrait" data-lens={selected} data-enhanced={ready || undefined} aria-labelledby="portrait-title">
    <header className="portrait-heading"><p className="eyebrow">{zh ? "人物侧写 / 四种视角" : "A portrait / Four perspectives"}</p><h2 id="portrait-title">{zh ? <><span>不止一种方式，</span><span>认识我。</span></> : "More than one way to know me."}</h2><p>{zh ? "换一个视角，看看我关注什么、怎样思考，以及可以从哪里继续了解。" : "Change the perspective. See what holds my attention, how I approach it, and where you can look closer."}</p></header>
    <div className="portrait-composition">
      <div className="portrait-stage" ref={stage} aria-hidden="true"><div className="portrait-optics"><svg viewBox="0 0 600 600" fill="none"><defs><radialGradient id="portrait-glow"><stop stopColor="currentColor" stopOpacity=".22"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></radialGradient></defs><circle cx="300" cy="300" r="275" fill="url(#portrait-glow)"/><g className="portrait-grid"><circle cx="300" cy="300" r="232"/><circle cx="300" cy="300" r="175"/><ellipse cx="300" cy="300" rx="262" ry="85" transform="rotate(-35 300 300)"/><path d="M30 300H570M300 30V570M109 109L491 491M109 491L491 109"/>{Array.from({length: 24}, (_, i) => <path key={i} d="M300 50V59" transform={`rotate(${i * 15} 300 300)`}/>)}</g><g className="portrait-facets">{portraitIds.map((id, i) => <g key={id} data-facet={id} data-active={id === selected || undefined} transform={`rotate(${i * 90} 300 300)`}><path className="portrait-plane" d="M300 87 463 250 300 340 221 250Z"/><path d="M300 87V340M221 250H463"/><circle cx="300" cy="87" r="5"/></g>)}</g><circle className="portrait-hub" cx="300" cy="300" r="62"/></svg><div className="portrait-monogram"><BrandMark /></div></div><div className="portrait-coordinates"><span>JINGLIN LI<br/>RONALDO / LJL</span><span>01 — 04<br/>{selected.toUpperCase()}</span></div></div>
      <div className="portrait-interaction"><div className="portrait-controls" role="group" aria-label={zh ? "选择人物视角" : "Choose a perspective"}>{portraitIds.map((id, index) => <button id={`portrait-${id}`} key={id} type="button" disabled={!ready} aria-pressed={selected === id} aria-controls={`portrait-panel-${id}`} onClick={() => { const next = `#portrait-${id}`; if (window.location.hash !== next) { window.history.pushState(null, "", next); window.dispatchEvent(new HashChangeEvent("hashchange")); } }}><span aria-hidden="true">0{index + 1}</span>{portrait[locale][id].label}</button>)}</div>
      <p className="portrait-status" role="status">{zh ? "当前视角" : "CURRENT PERSPECTIVE"} <span>0{portraitIds.indexOf(selected) + 1} / 04</span></p>
      <div className="portrait-panels">{portraitIds.map(id => { const item = portrait[locale][id]; return <section id={`portrait-panel-${id}`} key={id} hidden={ready && selected !== id} aria-labelledby={`portrait-title-${id}`} className="portrait-panel"><p className="portrait-question">{item.question}</p><h3 id={`portrait-title-${id}`}>{item.title}</h3><p>{item.approach}</p><div className="portrait-evidence"><h4>{zh ? "从这些内容看见" : "See it in the work"}</h4><p>{item.evidence}</p></div><p className="portrait-boundary">{item.boundary}</p><div className="portrait-links">{item.links.map(link => <Link key={link.path} href={`${zh ? "/zh" : ""}${link.path}`}>{link.label}<span aria-hidden="true">↗</span></Link>)}</div></section>; })}</div></div>
    </div><p className="portrait-footnote">{zh ? "从四个侧面，认识同一个我。沿着每个视角中的链接，可以继续查看具体案例与背景。" : "Four perspectives, one person. Follow the links in each perspective to look closer at the stories and background."}</p>
  </section>;
}
