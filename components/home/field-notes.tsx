import type { HomeContent } from "@/lib/home-content";

export function FieldNotes({
  content,
}: {
  content: HomeContent["fieldNotes"];
}) {
  return (
    <section className="field-notes section-pad" aria-labelledby="field-title">
      <div className="field-intro">
        <p className="eyebrow">{content.label}</p>
        <h2 id="field-title">{content.title}</h2>
        <p>{content.body}</p>
      </div>
      <div className="field-grid">
        {content.items.map((item, index) => (
          <article key={item.title}>
            <span>0{index + 1}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
