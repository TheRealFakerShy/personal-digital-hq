import type { HomeContent } from "@/lib/home-content";

export function HomeThesis({ thesis }: { thesis: HomeContent["thesis"] }) {
  return (
    <section className="thesis section-pad" aria-labelledby="thesis-title">
      <p className="eyebrow">{thesis.label}</p>
      <div>
        <h2 id="thesis-title">{thesis.title}</h2>
        <p>{thesis.body}</p>
      </div>
    </section>
  );
}
