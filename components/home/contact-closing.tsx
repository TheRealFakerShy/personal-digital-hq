import { BrandMark } from "@/components/brand-mark";
import { PublicProfiles } from "@/components/public-profiles";
import type { Locale } from "@/lib/site";
import type { HomeContent } from "@/lib/home-content";

export function ContactClosing({
  content, locale,
}: {
  locale: Locale;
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
        <div className="contact-mark"><BrandMark /></div>
      </div>
      <div>
        <p className="eyebrow">{content.label}</p>
        <h2 id="contact-title">{content.title}</h2>
        <p>{content.body}</p>
        <PublicProfiles locale={locale} compact />
      </div>
    </section>
  );
}

