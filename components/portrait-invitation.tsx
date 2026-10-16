import Link from "next/link";
import { portrait, portraitHref, portraitIds } from "@/lib/portrait";
import type { Locale } from "@/lib/site";

export function PortraitInvitation({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className="portrait-invitation" aria-labelledby="portrait-invitation-title"><div><p className="eyebrow">{zh ? "换个角度 / 认识我" : "Another angle / Meet the person"}</p><h2 id="portrait-invitation-title">{zh ? "从你好奇的那一面开始。" : "Start with the side that interests you."}</h2><p>{zh ? "背景、兴趣与思考方式，在这里连接起来。" : "Background, interests and ways of thinking, brought into focus."}</p></div><div>{portraitIds.map((id, i) => <Link key={id} href={portraitHref(locale, id)}><small aria-hidden="true">0{i + 1}</small><span>{portrait[locale][id].label}</span><b aria-hidden="true">↗</b></Link>)}</div></section>;
}
