import Link from "next/link";
import type { Locale } from "@/lib/site";
import { readingTrails, connectionHref, articleFor } from "@/lib/connections";

export function ReadingTrails({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className="reading-trails" aria-labelledby="reading-trails-title"><header><p className="eyebrow">{zh ? "主题路线 / 三站，换三个视角" : "Reading trails / Three stops. Three lenses."}</p><h2 id="reading-trails-title">{zh ? "带着一个问题出发。" : "Start with one question."}</h2><p>{zh ? "两条编辑整理的路线，直接抵达有关的段落。顺序只是建议，你可以从任何一站开始。" : "Two editorial routes, linked directly to the relevant passages. The order is a suggestion; begin at any stop."}</p></header><div className="reading-trail-grid">{readingTrails.map(trail => <article key={trail.id}><p className="eyebrow">{trail.id === "proof" ? "01 / EVIDENCE" : "02 / UNCERTAINTY"}</p><h3>{trail[locale][0]}</h3><p>{trail[locale][1]}</p><ol>{trail.stops.map((stop, i) => <li key={stop.kind}><span aria-hidden="true">0{i + 1}</span><Link href={connectionHref(stop, locale)} data-signal={stop.kind}><strong>{articleFor(stop.kind)[locale][0]}</strong><small>{stop[locale]}</small><b aria-hidden="true">↗</b></Link></li>)}</ol></article>)}</div></section>;
}
