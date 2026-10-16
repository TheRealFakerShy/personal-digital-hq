import type { HomeContent } from "@/lib/home-content";
import Link from "next/link";
import { lifeNotes } from "@/lib/life-notes";
import type { Locale } from "@/lib/site";

export function FieldNotes({
  content,
  locale,
}: {
  content: HomeContent["fieldNotes"];
  locale: Locale;
}) {
  return (
    <section
      className="field-notes section-pad"
      aria-labelledby="field-title"
      data-c2-region="life"
    >
      <div className="life-atmosphere" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="field-intro">
        <p className="eyebrow">{content.label}</p>
        <h2 id="field-title">{content.title}</h2>
        <p>{content.body}</p>
      </div>
      <div className="field-grid">
        {lifeNotes.slice(0,3).map((note, index) => (
          <article key={note.slug} data-c2-note={index + 1}>
            <span>0{index + 1}</span>
            <h3><Link href={`${locale === "zh" ? "/zh" : ""}${note.href}`}>{note[locale].title}</Link></h3>
            <p>{note[locale].deck}</p>
          </article>
        ))}
      </div>
      <Link className="field-notes-more" href={`${locale === "zh" ? "/zh" : ""}/life`}>{locale === "zh" ? "翻阅全部生活札记" : "Open all field notes"} ↗</Link>
    </section>
  );
}

