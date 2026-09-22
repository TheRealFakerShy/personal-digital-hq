import type { HomeContent } from "@/lib/home-content";

export function NowSnapshot({ content }: { content: HomeContent["now"] }) {
  return (
    <section
      className="now section-pad"
      aria-labelledby="now-title"
      data-c2-region="now"
    >
      <header>
        <p className="eyebrow">{content.label}</p>
        <h2 id="now-title">{content.title}</h2>
        <time dateTime={content.updatedAt}>{content.displayDate}</time>
      </header>
      <div className="now-instrument">
        <span className="now-position" aria-hidden="true" />
        <dl>
          {content.items.map((item) => (
            <div key={item.label} data-c2-now-item={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
