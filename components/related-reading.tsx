import { publishedContent } from "@/lib/published-content";
import Link from "next/link";
import type { Locale } from "@/lib/site";

export function RelatedReading({ locale, current }: { locale: Locale; current: string }) {
  return <section className="related-reading" aria-labelledby="reading-paths-title">
    <header><p className="eyebrow">{locale === "zh" ? "换一个视角 / 继续探索" : "Another lens / Keep exploring"}</p><h2 id="reading-paths-title">{locale === "zh" ? "同一份好奇，不同的现场。" : "The same curiosity. A different arena."}</h2></header>
    <div>{publishedContent.filter(item => item.id !== current).map(item => <Link key={item.id} href={`${locale === "zh" ? "/zh" : ""}${item.path}`} data-signal={item.id}><span className="eyebrow">{item.label}</span><h3>{item[locale][0]} <span aria-hidden="true">↗</span></h3><p>{item[locale][1]}</p></Link>)}</div>
  </section>;
}
