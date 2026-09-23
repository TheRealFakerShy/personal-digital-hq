import Link from "next/link";
import type { PillarContent } from "@/lib/pillar-content";
import { hrefFor, navigation } from "@/lib/site";

function SignalField({ variant }: { variant: PillarContent["variant"] }) {
  return <div className={`pillar-signal pillar-signal--${variant}`} aria-hidden="true"><i /><i /><i /><span>{variant === "formula-1" ? "S1 / S2 / S3" : variant === "gaming" ? "PULL / LEARN / REPEAT" : variant === "life" ? "NOTICE / KEEP" : "INPUT / CHOICE"}</span></div>;
}

export function PillarPage({ content }: { content: PillarContent }) {
  const locale = content.locale;
  return <article className={`pillar pillar--${content.variant}`} lang={locale === "zh" ? "zh-CN" : "en"} data-pillar-variant={content.variant}>
    <header className="pillar-hero">
      <div className="pillar-hero__copy"><p className="eyebrow">{content.overline}</p><h1>{content.title}</h1><p className="pillar-thesis">{content.thesis}</p></div>
      <SignalField variant={content.variant} />
      <div className="pillar-introduction">{content.introduction.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    </header>
    <section className="pillar-lenses" aria-labelledby={`${content.id}-lenses`}>
      <div className="pillar-section-heading"><p className="eyebrow">{locale === "en" ? "Editorial lenses" : "编辑视角"}</p><h2 id={`${content.id}-lenses`}>{content.lensesHeading}</h2></div>
      <ol>{content.lenses.map((lens, index) => <li key={lens.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{lens.title}</h3><p>{lens.body}</p></li>)}</ol>
    </section>
    <section className="pillar-thread" aria-labelledby={`${content.id}-thread`}>
      <p className="eyebrow">{content.thread.marker}</p><div><h2 id={`${content.id}-thread`}>{content.thread.title}</h2><p>{content.thread.body}</p></div><aside aria-label={locale === "en" ? "Evidence and disclosure note" : "证据与说明"}>{content.thread.note}</aside>
    </section>
    <nav className="pillar-related" aria-labelledby={`${content.id}-related`}>
      <p className="eyebrow">{locale === "en" ? "Related paths" : "相关路径"}</p><h2 id={`${content.id}-related`}>{content.relatedHeading}</h2>
      <ul>{content.related.map((item) => <li key={item.route}><Link href={hrefFor(locale, item.route)}><span>{navigation[locale][item.route]}</span><small>{item.description}</small><b aria-hidden="true">↗</b></Link></li>)}</ul>
    </nav>
  </article>;
}
