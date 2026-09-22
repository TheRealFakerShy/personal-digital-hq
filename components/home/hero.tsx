import Link from "next/link";
import type { HomeContent } from "@/lib/home-content";
import { hrefFor, type Locale } from "@/lib/site";
import { SignalCore } from "@/components/home/signal-core";

export function Hero({
  content,
  locale,
}: {
  content: HomeContent["hero"];
  locale: Locale;
}) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">{content.overline}</p>
        <h1 id="hero-title">{content.title}</h1>
        <p className="lede">{content.statement}</p>
        <div className="hero-actions">
          <Link className="button button--primary" href="#signals">
            {content.primary}
          </Link>
          <Link className="button" href={hrefFor(locale, "about")}>
            {content.secondary}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="hero-art">
        <SignalCore />
        <p className="instrument">
          SIGNAL CORE <span>RONALDOLI.COM</span>
        </p>
      </div>
      <p className="hero-coordinate" aria-hidden="true">
        01°17′N / 103°51′E
        <br />
        CURRENT CHAPTER — SINGAPORE
      </p>
    </section>
  );
}
