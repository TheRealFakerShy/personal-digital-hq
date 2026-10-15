import Link from "next/link";
import type { HomeContent } from "@/lib/home-content";
import { hrefFor, type Locale } from "@/lib/site";

export function SelectedThreads({
  content,
  locale,
}: {
  content: HomeContent["selectedThreads"];
  locale: Locale;
}) {
  return (
    <section
      className="threads section-pad"
      aria-labelledby="threads-title"
      data-c2-region="threads"
    >
      <header className="section-heading">
        <p className="eyebrow">{content.label}</p>
        <h2 id="threads-title">{content.title}</h2>
      </header>
      <div className="thread-list">
        {content.items.map((thread, index) => (
          <Link
            href={thread.href ?? hrefFor(locale, thread.signal)}
            className={`thread signal-${thread.signal}`}
            key={thread.title}
            data-c2-thread={index + 1}
          >
            <span className="thread-index">0{index + 1}</span>
            <div>
              <p className="eyebrow">{thread.label}</p>
              <h3>{thread.title}</h3>
              <p>{thread.summary}</p>
            </div>
            <span className="thread-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        ))}
      </div>
      <Link className="atlas-entry" href={`${locale === "zh" ? "/zh" : ""}/explore`}>{locale === "zh" ? "打开完整信号图谱" : "Open the complete signal atlas"}<span aria-hidden="true">↗</span></Link>
    </section>
  );
}

