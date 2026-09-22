import Link from "next/link";
import { homeContent } from "@/lib/home-content";
import { hrefFor, type Locale } from "@/lib/site";

function SignalCore({ compact = false }: { compact?: boolean }) {
  return <div className={`signal-core${compact ? " signal-core--compact" : ""}`} aria-hidden="true">
    <span className="core-orbit core-orbit--a" /><span className="core-orbit core-orbit--b" /><span className="core-orbit core-orbit--c" />
    <span className="core-axis" /><span className="core-center">LJL<small>04 / 01</small></span>
    <i className="core-node node-work" /><i className="core-node node-f1" /><i className="core-node node-gaming" /><i className="core-node node-life" />
  </div>;
}

export function Home({ locale }: { locale: Locale }) {
  const c = homeContent[locale];
  const zh = locale === "zh";
  return <div className="home" lang={zh ? "zh-CN" : "en"}>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy"><p className="eyebrow">{c.hero.overline}</p><h1 id="hero-title">{c.hero.title}</h1><p className="lede">{c.hero.statement}</p>
        <div className="hero-actions"><Link className="button button--primary" href="#signals">{c.hero.primary}</Link><Link className="button" href={hrefFor(locale, "about")}>{c.hero.secondary}<span aria-hidden="true">↗</span></Link></div>
      </div><div className="hero-art"><SignalCore /><p className="instrument">SIGNAL CORE <span>RONALDOLI.COM</span></p></div>
      <p className="hero-coordinate" aria-hidden="true">01°17′N / 103°51′E<br />CURRENT CHAPTER — SINGAPORE</p>
    </section>

    <section className="identity-strip" aria-label={zh ? "身份信息" : "Identity markers"}>{c.identity.map((item, i) => <p key={item}><span>0{i + 1}</span>{item}</p>)}</section>

    <section className="thesis section-pad" aria-labelledby="thesis-title"><p className="eyebrow">{c.thesis.label}</p><div><h2 id="thesis-title">{c.thesis.title}</h2><p>{c.thesis.body}</p></div></section>

    <section className="signal-engine section-pad" id="signals" aria-labelledby="signals-title">
      <header className="section-heading"><p className="eyebrow">01—04 / {zh ? "信号系统" : "Signal system"}</p><h2 id="signals-title">{zh ? "四种信号，共享同一条思考主线。" : "Four signals. One connected way of thinking."}</h2></header>
      <div className="signal-layout"><div className="signal-stage"><SignalCore compact /><p>{zh ? "一颗心智 / 四种视角" : "ONE MIND / FOUR LENSES"}</p></div>
        <div className="signal-stories">{c.signals.map((signal, i) => <article className={`signal-story signal-${signal.id}`} key={signal.id}>
          <div className="signal-number"><span>0{i + 1}</span><i /></div><div><p className="eyebrow">{signal.kicker}</p><h3>{signal.label}</h3><p className="signal-thesis">{signal.thesis}</p><p className="signal-proof">{signal.proof}</p><Link className="text-link" href={hrefFor(locale, signal.id)}>{signal.link}<span aria-hidden="true">↗</span></Link></div>
        </article>)}</div>
      </div>
    </section>

    <section className="threads section-pad" aria-labelledby="threads-title"><header className="section-heading"><p className="eyebrow">{zh ? "精选线索 / 03" : "Selected threads / 03"}</p><h2 id="threads-title">{zh ? "值得继续追踪的问题。" : "Questions worth following further."}</h2></header>
      <div className="thread-list">{c.threads.map((thread, i) => <Link href={hrefFor(locale, thread.signal)} className={`thread signal-${thread.signal}`} key={thread.title}><span className="thread-index">0{i + 1}</span><div><p className="eyebrow">{thread.label}</p><h3>{thread.title}</h3><p>{thread.summary}</p></div><span className="thread-arrow" aria-hidden="true">↗</span></Link>)}</div>
    </section>

    <section className="field-notes section-pad" aria-labelledby="field-title"><div className="field-intro"><p className="eyebrow">{c.fieldNotes.label}</p><h2 id="field-title">{c.fieldNotes.title}</h2><p>{c.fieldNotes.body}</p></div><div className="field-grid">{c.fieldNotes.items.map((item, i) => <article key={item.title}><span>0{i + 1}</span><h3>{item.title}</h3><p>{item.body}</p></article>)}</div></section>

    <section className="now section-pad" aria-labelledby="now-title"><header><p className="eyebrow">{c.now.label}</p><h2 id="now-title">{c.now.title}</h2><time dateTime="2026-09-22">{c.now.date}</time></header><dl>{c.now.items.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></section>

    <section className="journey section-pad" aria-labelledby="journey-title"><div className="journey-intro"><p className="eyebrow">{c.journey.label}</p><h2 id="journey-title">{c.journey.title}</h2><p>{c.journey.body}</p></div><ol>{c.journey.items.map((item, i) => <li key={item.place}><span>0{i + 1}</span><strong>{item.place}</strong><small>{item.location}</small></li>)}</ol></section>

    <section className="contact-closing section-pad" aria-labelledby="contact-title"><div className="contact-mark" aria-hidden="true">LJL</div><div><p className="eyebrow">{c.contact.label}</p><h2 id="contact-title">{c.contact.title}</h2><p>{c.contact.body}</p><a className="button button--primary" href="https://github.com/TheRealFakerShy">{c.contact.action}<span aria-hidden="true">↗</span></a></div></section>
  </div>;
}
