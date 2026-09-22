import type { HomeContent } from "@/lib/home-content";

export function ContactClosing({
  content,
}: {
  content: HomeContent["contact"];
}) {
  return (
    <section
      className="contact-closing section-pad"
      aria-labelledby="contact-title"
    >
      <div className="contact-mark" aria-hidden="true">
        LJL
      </div>
      <div>
        <p className="eyebrow">{content.label}</p>
        <h2 id="contact-title">{content.title}</h2>
        <p>{content.body}</p>
        <a
          className="button button--primary"
          href="https://github.com/TheRealFakerShy"
        >
          {content.action}
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
