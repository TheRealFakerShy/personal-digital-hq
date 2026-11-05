"use client";

import {DecisionTheatreEntry} from "@/components/decision-theatre-entry";
import {FieldReadingTrails} from "@/components/field-reading-trails";
import { ConceptAtlas } from "@/components/concept-atlas";
import { ReadingTrails } from "@/components/reading-trails";
import { ReadingList } from "@/components/reading-list";
import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { publishedContent, type PublishedKind } from "@/lib/published-content";
import type { Locale } from "@/lib/site";

const subscribe = () => () => {};
const labels = { en: { all: "All signals", work: "Decisions", "formula-1": "Racecraft", gaming: "Chance" }, zh: { all: "全部主题", work: "决策", "formula-1": "赛道策略", gaming: "机会与随机" } } as const;

export function ArticleAtlas({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [filter, setFilter] = useState<"all" | PublishedKind>("all");
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const entries = publishedContent.filter(item => filter === "all" || filter === item.id);
  const prefix = zh ? "/zh" : "";
  return <article className="article-atlas">
    <header className="atlas-hero" data-motion-scene="atlas"><p className="eyebrow">{zh ? "探索 / 已发布的故事与实验" : "Explore / Published stories & experiments"}</p><h1>{zh ? "从一个问题，走向另一种可能。" : "Follow a question. Find another possibility."}</h1><p>{zh ? "从咖啡店运营、比赛策略和捕鱼经历出发，聊聊怎样作决定。读完故事，也可以动手试试其中的实验。" : "Three different arenas. One continuous curiosity. Choose a question, then move from reading to testing an idea yourself."}</p><div className="atlas-count" aria-hidden="true"><strong>03</strong><span>{zh ? "故事 / 案例" : "STORIES / STUDIES"}</span></div></header>
    <DecisionTheatreEntry locale={locale}/><div className="atlas-shortcuts"><a href="#exploration-studio">{zh ? "选择一种玩法" : "Choose a way to explore"} ↓</a><a href="#time-route">{zh ? "按时间安排路线" : "Build a timed route"} ↓</a><a href="#concept-atlas-title">{zh ? "按概念探索" : "Explore by idea"} ↓</a><a href="#reading-trails-title">{zh ? "跟随主题路线" : "Follow a reading trail"} ↓</a><a href="#field-reading-trails-title">{zh ? "跨栏目专题与手记" : "Cross-pillar routes & workbooks"} ↓</a><a href="#reading-list">{zh ? "稍后阅读清单" : "Your reading list"} ↓</a></div>
    <section className="atlas-catalogue" aria-labelledby="atlas-catalogue-title"><div className="atlas-catalogue-top"><h2 id="atlas-catalogue-title">{zh ? "让好奇决定方向。" : "Let curiosity choose the route."}</h2><div className="atlas-filters" role="group" aria-label={zh ? "按兴趣筛选" : "Filter by interest"}>{(["all", "work", "formula-1", "gaming"] as const).map(id => <button type="button" key={id} disabled={!ready} aria-pressed={filter === id} onClick={() => setFilter(id)}>{labels[locale][id]} <span>{id === "all" ? "03" : "01"}</span></button>)}</div></div><p className="atlas-result" role="status">{zh ? `${entries.length} 篇已发布内容` : `${entries.length} published ${entries.length === 1 ? "story" : "stories"}`}</p>
      <div className="atlas-grid">{entries.map(item => <Link className="atlas-card" data-signal={item.id} data-motion-scene="card" key={item.id} href={`${prefix}${item.path}`}><div className="atlas-card-image"><Image src={`/social/${item.id}-${locale}.png`} alt="" width={1200} height={630} unoptimized loading="lazy" /></div><div className="atlas-card-copy"><span className="eyebrow">{item.label}</span><h3>{item[locale][0]}</h3><p>{item[locale][1]}</p><small>{item[locale][2]}</small><span className="atlas-card-action">{zh ? "沿这条线索阅读" : "Follow this thread"}<i aria-hidden="true">↗</i></span></div></Link>)}</div>
    </section>
    <ConceptAtlas locale={locale} /><ReadingTrails locale={locale} /><FieldReadingTrails locale={locale}/><ReadingList locale={locale} />
    <section className="atlas-laboratory" data-motion-scene="context" aria-labelledby="atlas-lab-title"><div><p className="eyebrow">{zh ? "动手试一试 / 两个实验" : "Try a question / Two experiments"}</p><h2 id="atlas-lab-title">{zh ? "换一个假设，看看结果怎么变。" : "Change an assumption. Watch the outcome move."}</h2><p>{zh ? "读完之后，也可以亲手调整参数，看看不同选择会带来什么变化。" : "Both experiments expose their assumptions and boundaries, so the feedback is something you can reason about."}</p></div><div><Link href={`${prefix}/formula-1/the-cost-of-a-stop#strategy-desk`}>{zh ? "用速度换回位置" : "Trade pace for position"}<span>STRATEGY ↗</span></Link><Link href={`${prefix}/gaming/windows-and-chance#probability-title`}>{zh ? "准备之后还有多少随机？" : "How much uncertainty remains?"}<span>PROBABILITY ↗</span></Link></div></section>
  </article>;
}
