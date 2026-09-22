import type { HomeContent } from "@/lib/home-content";

export function IdentityAndThesis({
  identity,
  thesis,
}: {
  identity: HomeContent["identity"];
  thesis: HomeContent["thesis"];
}) {
  return (
    <>
      <section className="identity-strip" aria-label={identity.accessibleLabel}>
        {identity.items.map((item, index) => (
          <p key={item}>
            <span>0{index + 1}</span>
            {item}
          </p>
        ))}
      </section>
      <section className="thesis section-pad" aria-labelledby="thesis-title">
        <p className="eyebrow">{thesis.label}</p>
        <div>
          <h2 id="thesis-title">{thesis.title}</h2>
          <p>{thesis.body}</p>
        </div>
      </section>
    </>
  );
}
