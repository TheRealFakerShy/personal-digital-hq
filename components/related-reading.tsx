import Link from "next/link";
import type { Locale } from "@/lib/site";

const readings = [
  { id: "work", path: "/work/kopi-and-co", label: "01 / WORK", en: ["Three outlets. One Monday decision.", "Make a choice inside a real constraint."], zh: ["三家门店，一个周一决策。", "在真实约束中形成可执行的选择。"] },
  { id: "formula-1", path: "/formula-1/the-cost-of-a-stop", label: "02 / FORMULA 1", en: ["The cost of a stop.", "Trade position for pace. Test the assumptions."], zh: ["一次进站的代价。", "用位置换速度，亲手检验假设。"] },
  { id: "gaming", path: "/gaming/windows-and-chance", label: "03 / GAMING", en: ["Prepared, still uncertain.", "Explore where preparation meets probability."], zh: ["准备之后，仍有随机。", "观察准备与概率如何共同影响结果。"] },
] as const;

export function RelatedReading({ locale, current }: { locale: Locale; current: string }) {
  return <section className="related-reading" aria-labelledby="reading-paths-title">
    <header><p className="eyebrow">{locale === "zh" ? "换一个视角 / 继续探索" : "Another lens / Keep exploring"}</p><h2 id="reading-paths-title">{locale === "zh" ? "同一份好奇，不同的现场。" : "The same curiosity. A different arena."}</h2></header>
    <div>{readings.filter(item => item.id !== current).map(item => <Link key={item.id} href={`${locale === "zh" ? "/zh" : ""}${item.path}`} data-signal={item.id}><span className="eyebrow">{item.label}</span><h3>{item[locale][0]} <span aria-hidden="true">↗</span></h3><p>{item[locale][1]}</p></Link>)}</div>
  </section>;
}
