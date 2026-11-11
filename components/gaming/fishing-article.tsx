import { ArticleConnections } from "@/components/article-connections";
import { fishLinks } from "@/lib/external-resources";
import { ExploreFurther } from "@/components/explore-further";
import { ReadingGuide } from "@/components/reading-guide";
import { RelatedReading } from "@/components/related-reading";
import Link from "next/link";
import type { FishingContent } from "@/lib/fishing-content";
import { SampleConfidence } from "@/components/gaming/sample-confidence";
import { FishingWindowLabEntry } from "@/components/gaming/fishing-window-lab-case";
import { FishingChain } from "@/components/gaming/fishing-chain";
import { ProbabilityLab } from "@/components/gaming/probability-lab";

export function FishingArticle({ content }: { content: FishingContent }) {
  const prefix = content.locale === "zh" ? "/zh" : "";
  return <article id="gaming-article" tabIndex={-1} className="fishing-article" lang={content.locale === "zh" ? "zh-CN" : "en"}>
    <header className="fishing-hero" data-motion-scene="hero"><Link href={`${prefix}/gaming`}>← {content.back}</Link><p className="eyebrow">{content.overline}</p><h1>{content.title}</h1><p className="fishing-thesis">{content.thesis}</p><p>{content.introduction}</p><a href="#fishing-sample">{content.locale === "zh" ? "从自己的计数，看看样本有多稳" : "Try what your own window counts can tell you"} ↓</a></header>
    <ReadingGuide locale={content.locale} kind="gaming" /><ArticleConnections locale={content.locale} kind="gaming" />
    <section className="fishing-story" aria-labelledby="fishing-story-title"><div><p className="eyebrow">01 / {content.locale === "zh" ? "真实观察" : "An observation"}</p><h2 tabIndex={-1} data-reading-section="" id="fishing-story-title"><a className="fish-name-link" href={content.locale === "zh" ? fishLinks.yugao : fishLinks.englishWiki} target="_blank" rel="noopener noreferrer">{content.storyHeading}<span aria-hidden="true"> ↗</span><span className="sr-only">{content.locale === "zh" ? "（在新标签页打开鱼类资料）" : " (opens fish information in a new tab)"}</span></a></h2></div><div>{content.story.map(text => <p key={text}>{text}</p>)}</div></section>
    <section className="fishing-layers" data-motion-scene="section" aria-labelledby="fishing-layers-title"><h2 tabIndex={-1} data-reading-section="" id="fishing-layers-title">{content.layersHeading}</h2><ol>{content.layers.map((layer, i) => <li key={layer.title}><span>0{i + 1}</span><h3>{layer.title}</h3><p>{layer.body}</p></li>)}</ol></section>
    <ProbabilityLab locale={content.locale} />
    <FishingChain locale={content.locale} />
    <SampleConfidence locale={content.locale} />
    <FishingWindowLabEntry locale={content.locale} />
    <section className="fishing-learning" data-motion-scene="section" aria-labelledby="fishing-learning-title"><h2 tabIndex={-1} data-reading-section="" id="fishing-learning-title">{content.learningHeading}</h2><ol>{content.learning.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.body}</p></li>)}</ol></section>
    <footer className="fishing-close"><h2>{content.closingHeading}</h2><p>{content.closing}</p><p className="fishing-disclosure">{content.disclosure}</p><Link href={`${prefix}/work`}>{content.workLink} ↗</Link><Link href={`${prefix}/gaming`}>← {content.back}</Link></footer>
    <ExploreFurther locale={content.locale} kind="gaming" />
    <RelatedReading locale={content.locale} current="gaming" />
  </article>;
}
