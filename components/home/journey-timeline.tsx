import type { HomeContent } from "@/lib/home-content";

export function JourneyTimeline({
  content,
}: {
  content: HomeContent["journey"];
}) {
  return (
    <section
      className="journey section-pad"
      aria-labelledby="journey-title"
      data-c2-region="journey"
    >
      <div className="journey-intro">
        <p className="eyebrow">{content.label}</p>
        <h2 id="journey-title">{content.title}</h2>
        <p>{content.body}</p>
      </div>
      <ol data-c2-journey>
        {content.items.map((item, index) => (
          <li key={item.place} data-c2-milestone={index + 1}>
            <span>0{index + 1}</span>
            <strong>{item.place}</strong>
            <small>{item.location}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}
