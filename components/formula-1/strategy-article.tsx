import { PitWallEntry } from "@/components/formula-1/pit-wall-entry";
import { ArticleConnections } from "@/components/article-connections";
import { DecisionRoom } from "@/components/formula-1/decision-room";
import { PodcastRoom } from "@/components/formula-1/podcast-room";
import { ExploreFurther } from "@/components/explore-further";
import { ReadingGuide } from "@/components/reading-guide";
import Link from "next/link";
import type { Locale } from "@/lib/site";
import { strategyContent, strategySources } from "@/lib/strategy-content";
import { StrategyLab } from "@/components/formula-1/strategy-lab";
import { RelatedReading } from "@/components/related-reading";

export function StrategyArticle({ locale }: { locale: Locale }) {
  const t = strategyContent[locale];
  return <article id="formula-1-article" tabIndex={-1} className="strategy-article" lang={locale === "zh" ? "zh-CN" : "en"}>
    <header className="strategy-hero" data-motion-scene="hero">
      <Link href={`${locale === "zh" ? "/zh" : ""}/formula-1`}>← {t.back}</Link>
      <div className="strategy-hero-grid"><div><p className="eyebrow">{t.label}</p><h1>{t.title}</h1><p className="strategy-thesis">{t.thesis}</p><p>{t.intro}</p><a className="strategy-jump" href="#strategy-desk">{t.jump} <span aria-hidden="true">↓</span></a><Link className="race-film-crosslink" href={((locale === "zh" ? "/zh" : "") + "/formula-1/race-film?film=1.hungary-2019.48.44.33.gap#film-console")}>{locale === "zh" ? "回放实测第 48 圈" : "Replay the observed lap 48"} ↗</Link></div>
        <div className="strategy-orbit" aria-hidden="true"><div className="strategy-orbit-rings"><i /><i /><i /></div><span>POSITION<br />↕<br />PACE</span><strong>48<span>→</span>67</strong><small>HUNGARY / 2019</small></div>
      </div>
    </header>
    <ReadingGuide locale={locale} kind="formula-1" /><ArticleConnections locale={locale} kind="formula-1" />
    <section className="strategy-history" data-motion-scene="section" aria-labelledby="history-title"><p className="eyebrow">{t.history}</p><h2 tabIndex={-1} data-reading-section="" id="history-title">{t.historyTitle}</h2><ol>{t.timeline.map(item => <li key={item.lap}><span className="strategy-lap"><small>{locale === "zh" ? "圈" : "LAP"}</small>{item.lap}</span><div><h3>{item.title}</h3><p>{item.body}</p></div></li>)}</ol><p className="strategy-observation">{t.observation} <a href="#strategy-sources">{locale === "zh" ? "查看来源 ↓" : "See sources ↓"}</a></p></section>
    <section className="strategy-reading" aria-labelledby="reading-title"><div><p className="eyebrow">{t.interpretation}</p><h2 tabIndex={-1} data-reading-section="" id="reading-title">{t.interpretationTitle}</h2></div><div>{t.analysis.map(text => <p key={text}>{text}</p>)}<p className="strategy-bridge">{t.bridge}</p></div></section>
    <StrategyLab locale={locale} /><DecisionRoom locale={locale} /><PitWallEntry locale={locale}/>
    <section className="strategy-lessons" data-motion-scene="section" aria-labelledby="lessons-title"><p className="eyebrow">{t.learningLabel}</p><h2 tabIndex={-1} data-reading-section="" id="lessons-title">{t.learningTitle}</h2><ol>{t.lessons.map(([title, body], i) => <li key={title}><span aria-hidden="true">0{i + 1}</span><h3>{title}</h3><p>{body}</p></li>)}</ol></section>
    <section className="strategy-sources" id="strategy-sources" tabIndex={-1} data-reading-section="" aria-labelledby="sources-title"><h2 tabIndex={-1} data-reading-section="" id="sources-title">{t.sources}</h2><p>{t.sourceNote}</p><ol>{Object.values(strategySources).map((href, i) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{t.sourceNames[i]} ↗</a></li>)}</ol></section>
    <PodcastRoom locale={locale} /><ExploreFurther locale={locale} kind="formula-1" />
    <RelatedReading locale={locale} current="formula-1" />
  </article>;
}
