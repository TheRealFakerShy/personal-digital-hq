import Link from "next/link";
import type { Locale } from "@/lib/site";
import type { PublishedKind } from "@/lib/published-content";
import { concepts, articleFor, connectionHref } from "@/lib/connections";
import { SaveReading } from "@/components/reading-list";

export function ArticleConnections({ locale, kind }: { locale: Locale; kind: PublishedKind }) {
  const zh = locale === "zh";
  const related = concepts.filter(concept => concept.connections.some(item => item.kind === kind));
  return <section className="article-connections" data-signal={kind} aria-labelledby="article-connections-title"><header><div><p className="eyebrow">{zh ? "阅读工具 / 看懂，也串起来" : "Reading tools / Understand & connect"}</p><h2 id="article-connections-title">{zh ? "这篇内容里的几个概念。" : "A few ideas inside this story."}</h2></div><SaveReading locale={locale} kind={kind} /></header><p className="connections-hint">{zh ? "展开一个概念，看看它在这里的含义，以及另一个领域如何提出相近的问题。" : "Open a concept to see its meaning here, then follow a related question into another field."}</p><div className="article-concept-grid">{related.map(concept => <details key={concept.id}><summary>{concept[locale][0]}<span aria-hidden="true">＋</span></summary><p>{concept[locale][1]}</p><p className="concept-here"><strong>{zh ? "在这篇内容中：" : "In this story: "}</strong>{concept.connections.find(item => item.kind === kind)![locale]}</p><ul>{concept.connections.filter(item => item.kind !== kind).map(item => <li key={item.kind}><Link href={connectionHref(item, locale)}>{articleFor(item.kind)[locale][0]} <span aria-hidden="true">↗</span></Link><small>{item[locale]}</small></li>)}</ul><Link className="concept-atlas-link" href={`${zh ? "/zh" : ""}/explore#concept=${concept.id}`}>{zh ? "在概念图中展开" : "Explore this connection"} ↗</Link></details>)}</div></section>;
}
