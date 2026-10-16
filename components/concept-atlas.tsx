"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Locale } from "@/lib/site";
import { publishedContent } from "@/lib/published-content";
import { concepts, conceptFromHash, articleFor, connectionHref } from "@/lib/connections";
import { conceptHashSnapshot, subscribeConceptHash } from "@/lib/concept-location";

const subscribe = () => () => {};
const yes = () => true;
const no = () => false;

export function ConceptAtlas({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useSyncExternalStore(subscribe, yes, no);
  const hash = useSyncExternalStore(subscribeConceptHash, conceptHashSnapshot, () => "");
  const selected = conceptFromHash(hash);
  function select(id: string) {
    if (window.location.hash === `#concept=${id}`) return;
    window.history.pushState(window.history.state, "", `#concept=${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  return <section className="concept-atlas" aria-labelledby="concept-atlas-title" data-motion-scene="section"><header><p className="eyebrow">{zh ? "概念图 / 跨过领域的边界" : "Connections / Across the boundaries"}</p><h2 id="concept-atlas-title">{zh ? "不同现场，共同的问题。" : "Different arenas. Connected questions."}</h2><p>{zh ? "这是一张基于已发布内容整理的阅读地图。切换概念，看它如何连接工作案例、赛道策略与游戏中的随机。连线表示阅读关联，不代表这些领域遵循相同机制。" : "An editorial map of the published stories. Select an idea to connect a work case, race strategy and chance in a game. A line suggests a reading connection, not an identical mechanism."}</p></header>
    <div className="concept-controls" role="group" aria-label={zh ? "选择概念" : "Choose a concept"}>{concepts.map((concept, i) => <button key={concept.id} type="button" disabled={!ready} aria-pressed={selected.id === concept.id} aria-controls="concept-insight" onClick={() => select(concept.id)}><small>0{i + 1}</small>{concept[locale][0]}</button>)}</div>
    <div className="concept-diagram" aria-hidden="true"><svg viewBox="0 0 800 410"><defs><linearGradient id="connection-line"><stop stopColor="var(--work)" /><stop offset="1" stopColor="var(--life)" /></linearGradient></defs>{concepts.flatMap((concept, i) => concept.connections.map(connection => {
      const y = 45 + i * 64;
      const end = 95 + publishedContent.findIndex(item => item.id === connection.kind) * 110;
      return <path key={`${selected.id}-${concept.id}-${connection.kind}`} className={selected.id === concept.id ? "concept-wire is-active" : "concept-wire"} d={`M240 ${y} C390 ${y},405 ${end},550 ${end}`} />;
    }))}{concepts.map((concept, i) => <g key={concept.id} className={selected.id === concept.id ? "concept-node is-active" : "concept-node"}><rect x="20" y={25 + i * 64} width="220" height="40" rx="20" /><text x="42" y={50 + i * 64}>{concept[locale][0]}</text><circle cx="220" cy={45 + i * 64} r="4" /></g>)}{publishedContent.map((item, i) => <g key={item.id} className="concept-destination" data-signal={item.id} data-active={selected.connections.some(connection => connection.kind === item.id) || undefined}><rect x="550" y={65 + i * 110} width="230" height="60" rx="8" /><text x="572" y={88 + i * 110}>{item.label}</text><text className="concept-destination-title" x="572" y={110 + i * 110}>{zh ? ["周一的决策", "进站的代价", "准备与随机"][i] : ["The Monday decision", "The cost of a stop", "Prepared, still uncertain"][i]}</text></g>)}</svg><span>{zh ? "选择概念，沿连线进入对应段落。" : "Choose an idea. Follow a connection into the story."}</span></div>
    <div id="concept-insight" className="concept-insight"><div className="concept-definition" role="status" aria-atomic="true"><p className="eyebrow">{zh ? "当前视角" : "CURRENT LENS"}</p><h3>{selected[locale][0]}</h3><p>{selected[locale][1]}</p><a href={`#concept=${selected.id}`} className="concept-permalink">{zh ? "此概念的链接" : "Link to this concept"} ↗</a></div><div className="concept-connections">{selected.connections.map(connection => <Link key={connection.kind} href={connectionHref(connection, locale)} data-signal={connection.kind}><small>{articleFor(connection.kind).label}</small><h4>{articleFor(connection.kind)[locale][0]}</h4><p>{connection[locale]}</p><span>{zh ? "打开对应段落" : "Open the relevant passage"} ↗</span></Link>)}</div></div>
    {!ready && <div className="concept-static"><p>{zh ? "开启 JavaScript 后可切换图中视角。以下所有概念和阅读链接都可直接使用。" : "Enable JavaScript to switch the map. Every concept and reading link is also available below."}</p>{concepts.slice(1).map(concept => <details key={concept.id}><summary>{concept[locale][0]}</summary><p>{concept[locale][1]}</p><ul>{concept.connections.map(connection => <li key={connection.kind}><Link href={connectionHref(connection, locale)}>{articleFor(connection.kind)[locale][0]} — {connection[locale]}</Link></li>)}</ul></details>)}</div>}
  </section>;
}
