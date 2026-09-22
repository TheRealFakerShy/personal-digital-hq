import Link from "next/link";
import { hrefFor, navigation, pages, type Locale } from "@/lib/site";

const signals = ["work", "formula-1", "gaming", "life"] as const;
export function Home({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <div lang={zh ? "zh-CN" : "en"}>
    <section className="hero"><p className="eyebrow">Ronaldo Li · LJL</p><h1>{zh ? "一颗心智，四种信号。" : "One mind. Four signals."}</h1><p className="lede">{zh ? "系统揭示连接，策略指明方向，故事让答案值得被记住。" : "Systems show what connects. Strategy reveals where to move. Stories make the answer worth remembering."}</p><div className="orbit" aria-hidden="true"><span>LJL</span></div></section>
    <section className="signals" aria-labelledby={`signals-${locale}`}><div className="section-heading"><p className="eyebrow">01—04</p><h2 id={`signals-${locale}`}>{zh ? "四个同等重要的编辑信号" : "Four equal editorial signals"}</h2></div><div className="signal-grid">{signals.map((signal, index) => <Link className={`signal-card signal-${signal}`} href={hrefFor(locale, signal)} key={signal}><span>0{index + 1}</span><h3>{navigation[locale][signal]}</h3><p>{pages[locale][signal][1]}</p></Link>)}</div></section>
    <section className="manifesto"><p>{zh ? "这不是一份被兴趣点缀的简历，而是一座持续生长的个人数字总部。" : "Not a résumé decorated with interests, but a personal digital headquarters built to grow over time."}</p></section>
  </div>;
}
