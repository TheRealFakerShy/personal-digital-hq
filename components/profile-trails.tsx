"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { profileTrails, tourStopHref } from "@/lib/profile-trails";
import type { Locale } from "@/lib/site";
const subscribe = () => () => {};
export function ProfileTrails({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useSyncExternalStore(subscribe, () => true, () => false), [selected, setSelected] = useState("systems");
  return <section className="profile-trails" id="personal-tours" data-motion-scene="section" aria-labelledby="personal-tours-title" data-enhanced={ready || undefined}>
    <header><p className="eyebrow">{zh ? "人物导览 / 从你的兴趣出发" : "Personal tours / Start with your curiosity"}</p><h2 id="personal-tours-title">{zh ? "认识我，可以有不同的起点。" : "There is more than one way in."}</h2><p>{zh ? "选一个你感兴趣的问题，沿着三个停靠点认识我。经历、方法和兴趣，在具体的故事里连接起来。" : "Choose a question and follow three stops through my background, working methods and interests. The connections live in the stories."}</p></header>
    <div className="tour-select" role="group" aria-label={zh ? "选择人物导览" : "Choose a personal tour"}>{profileTrails.map((trail, i) => <button type="button" key={trail.id} disabled={!ready} aria-pressed={selected === trail.id} aria-controls={`tour-${trail.id}`} onClick={() => setSelected(trail.id)} data-signal={trail.signal}><span>0{i + 1}</span>{trail[locale][0]}<b aria-hidden="true">↗</b></button>)}</div>
    {profileTrails.map(trail => <div key={trail.id} id={`tour-${trail.id}`} className="tour-panel" hidden={ready && selected !== trail.id} data-signal={trail.signal}><div className="tour-orbit" aria-hidden="true"><svg viewBox="0 0 320 320"><circle cx="160" cy="160" r="128"/><circle cx="160" cy="160" r="96"/><path d="M160 32 Q30 220 271 224 Q160 305 49 224 Q290 220 160 32Z"/><g><circle cx="160" cy="32" r="8"/><circle cx="271" cy="224" r="8"/><circle cx="49" cy="224" r="8"/></g><text x="160" y="164" textAnchor="middle">RL</text></svg><span>{zh ? "三个停靠点 · 一个视角" : "THREE STOPS · ONE PERSPECTIVE"}</span></div><div><h3>{trail[locale][0]}</h3><p>{trail[locale][1]}</p><ol>{trail.stops.map((stop, i) => <li key={stop.path}><Link href={tourStopHref(trail, i, locale)}><span>0{i + 1}</span><div><strong>{stop[locale][0]}</strong><p>{stop[locale][1]}</p></div><b aria-hidden="true">↗</b></Link></li>)}</ol></div></div>)}
  </section>;
}
