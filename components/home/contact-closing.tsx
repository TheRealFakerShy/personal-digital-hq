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
      data-c2-region="contact"
    >
      <div className="contact-aperture" aria-hidden="true">
        <span className="contact-horizon" />
        <div className="contact-mark">LJL</div>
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
