import Link from "next/link";
import type { HomeContent } from "@/lib/home-content";
import { hrefFor, type Locale } from "@/lib/site";
import { SignalCore } from "@/components/home/signal-core";

export function SignalStoryEngine({
  content,
  locale,
}: {
  content: HomeContent["signalEngine"];
  locale: Locale;
}) {
  return (
    <section
      className="signal-engine section-pad"
      id="signals"
      aria-labelledby="signals-title"
    >
      <header className="section-heading">
        <p className="eyebrow">{content.label}</p>
        <h2 id="signals-title">{content.title}</h2>
      </header>
      <div className="signal-layout">
        <div className="signal-stage" data-active-signal="work">
          <SignalCore compact />
          <div className="signal-instrument" aria-hidden="true">
            <span className="signal-instrument__index">01 / 04</span>
            <span className="signal-instrument__name">
              {content.items[0].label}
            </span>
          </div>
          <p className="signal-stage-caption">{content.stageCaption}</p>
        </div>
        <div className="signal-stories">
          {content.items.map((signal, index) => (
            <article
              className={`signal-story signal-${signal.id}`}
              key={signal.id}
              data-signal={signal.id}
              aria-current={index === 0 ? "true" : undefined}
            >
              <div className="signal-number">
                <span>0{index + 1}</span>
                <i />
              </div>
              <div>
                <p className="eyebrow">{signal.kicker}</p>
                <h3>{signal.label}</h3>
                <p className="signal-thesis">{signal.thesis}</p>
                <p className="signal-proof">{signal.proof}</p>
                <Link className="text-link" href={hrefFor(locale, signal.id)}>
                  {signal.link}
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
