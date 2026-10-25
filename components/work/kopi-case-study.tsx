import { EvidenceEntry } from "@/components/work/evidence-entry";
import { CaseMaterials } from "@/components/work/case-materials";
import { KopiProcess } from "@/components/work/kopi-process";
import {CaseConnections} from "@/components/work/case-connections";
import { ArticleConnections } from "@/components/article-connections";
import { ReadingGuide } from "@/components/reading-guide";
import { RelatedReading } from "@/components/related-reading";
import Link from "next/link";
import { PrototypeViewer } from "@/components/work/prototype-viewer";
import { ScreenshotViewer } from "@/components/work/screenshot-viewer";
import type { KopiCaseContent } from "@/lib/kopi-case-content";

export function KopiCaseStudy({ content }: { content: KopiCaseContent }) {
  const workHref = content.locale === "zh" ? "/zh/work" : "/work";

  return (
    <article id="work-article" tabIndex={-1} className="kopi-case" lang={content.locale === "zh" ? "zh-CN" : "en"}>
      <header className="kopi-hero" data-motion-scene="hero">
        <div className="kopi-hero__topline"><Link href={workHref}>{content.breadcrumb}</Link><span>CASE / 01</span></div>
        <div className="kopi-hero__grid">
          <div className="kopi-hero__copy"><p className="eyebrow">{content.overline}</p><h1>{content.title}</h1><p className="kopi-thesis">{content.thesis}</p><p className="kopi-context">{content.context}</p></div>
          <div className="kopi-forty" aria-label={content.facts[0].label}><strong>40</strong><span>MIN</span><i aria-hidden="true" /></div>
        </div>
        <dl className="kopi-facts">{content.facts.map((fact) => <div key={fact.label}><dt>{fact.value}</dt><dd>{fact.label}</dd></div>)}</dl>
      </header>
    <ReadingGuide locale={content.locale} kind="work" /><p className="kopi-theatre-link"><Link href={`${workHref}/decision-theatre`}>{content.locale === "zh" ? "把这份任务交给你：进入决策剧场" : "Your turn: take the brief into the decision episode"} ↗</Link></p><ArticleConnections locale={content.locale} kind="work" />

      <section className="kopi-brief" data-motion-scene="section" aria-labelledby="kopi-brief-heading">
        <div><p className="eyebrow">{content.ui.brief}</p><h2 tabIndex={-1} data-reading-section="" id="kopi-brief-heading">{content.briefHeading}</h2>{content.briefBody.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        <ol>{content.decisions.map((decision) => <li key={decision.number}><span>{decision.number}</span><h3>{decision.title}</h3><p>{decision.body}</p></li>)}</ol>
      </section>

      <section className="kopi-system" data-motion-scene="section" aria-labelledby="kopi-system-heading">
        <div className="kopi-section-lead"><p className="eyebrow">{content.systemLabel}</p><h2 tabIndex={-1} data-reading-section="" id="kopi-system-heading">{content.systemHeading}</h2><p>{content.systemBody}</p></div>
        <div className="kopi-screens">{content.screens.map((screen) => <figure key={screen.number}>
          <div className="kopi-screen-frame"><ScreenshotViewer src={screen.image} alt={screen.alt} label={content.ui.enlarge} closeLabel={content.ui.close} originalLabel={content.ui.original} priority={screen.number === "01"} /></div>
          <figcaption><span>{screen.number}</span><div><h3>{screen.title}</h3><p>{screen.body}</p><a className="kopi-evidence-download" href={screen.image} download>{content.locale === "zh" ? "下载此图" : "Download this screen"} ↓</a></div></figcaption>
        </figure>)}</div>
      </section>

      <KopiProcess locale={content.locale} />
      <EvidenceEntry locale={content.locale}/>
      <PrototypeViewer locale={content.locale} />

      <section className="kopi-lessons" data-motion-scene="section" aria-labelledby="kopi-lessons-heading">
        <div className="kopi-section-lead kopi-section-lead--dark"><p className="eyebrow">{content.lessonsLabel}</p><h2 tabIndex={-1} data-reading-section="" id="kopi-lessons-heading">{content.lessonsHeading}</h2></div>
        <ol>{content.lessons.map((lesson) => <li key={lesson.number}><div className="kopi-lesson-index"><span>{lesson.number}</span><small>{lesson.label}</small></div><div><h3>{lesson.title}</h3><p>{lesson.body}</p><strong>{lesson.correction}</strong></div></li>)}</ol>
      </section>

      <section className="kopi-boundaries" aria-labelledby="kopi-boundaries-heading">
        <div className="kopi-section-lead"><p className="eyebrow">{content.boundariesLabel}</p><h2 tabIndex={-1} data-reading-section="" id="kopi-boundaries-heading">{content.boundariesHeading}</h2></div>
        <div className="kopi-boundary-grid">{content.boundaries.map((boundary) => <article key={boundary.title}><h3>{boundary.title}</h3><p><span>{content.ui.can}</span>{boundary.can}</p><p><span>{content.ui.cannot}</span>{boundary.cannot}</p><p><span>{content.ui.response}</span>{boundary.response}</p></article>)}</div>
        <blockquote>{content.principle}</blockquote>
      </section>

      <section className="kopi-contribution" aria-labelledby="kopi-contribution-heading">
        <h2 tabIndex={-1} data-reading-section="" id="kopi-contribution-heading">{content.contributionHeading}</h2><p>{content.contributionIntro}</p>
        <ol>{content.contributions.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.body}</p></li>)}</ol>
        <h3 className="kopi-lineage-heading">{content.lineageHeading}</h3>
        <div className="kopi-lineage">{content.lineage.map((item) => <article key={item.title}><h4>{item.title}</h4><p>{item.body}</p></article>)}</div>
      </section>

      <section className="kopi-disclosure" aria-labelledby="kopi-disclosure-heading">
        <div><p className="eyebrow">{content.ui.disclosure}</p><h2 tabIndex={-1} data-reading-section="" id="kopi-disclosure-heading">{content.disclosureHeading}</h2>{content.disclosureBody.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        <aside><h3>{content.teamHeading}</h3><p>{content.teamBody}</p><ul>{content.team.map((member) => <li key={member}>{member}</li>)}</ul></aside>
      </section>

      <footer className="kopi-close"><p className="eyebrow">{content.closeLabel}</p><h2>{content.closeHeading}</h2><p>{content.closeBody}</p><Link href={workHref}>← {content.back}</Link></footer>
    <CaseMaterials locale={content.locale} current="kopi"/>
    <RelatedReading locale={content.locale} current="work" />
    <p className="original-exhibition-link"><Link href={`${content.locale==="zh"?"/zh":""}/exhibition#piece=kopi-monday&with=greenway-needs-to-goals&view=single&detail=attention`}>{content.locale==="zh"?"到原作展厅，把界面与模型原图并排细看":"Enter the exhibition and compare the interface with an original model figure"} ↗</Link></p><CaseConnections locale={content.locale} current="kopi"/></article>
  );
}

