import Link from "next/link";
import type { HomeContent } from "@/lib/home-content";
import { hrefFor, type Locale } from "@/lib/site";
import { CoverGallery } from "@/components/home/cover-gallery";

export function Hero({ content, locale }: { content: HomeContent["hero"]; locale: Locale }) {
  const zh = locale === "zh";

  return <section className="hero editorial-cover" aria-labelledby="hero-title">
    <div className="hero-copy">
      <p className="cover-location"><i aria-hidden="true"/>{zh ? "北京 · 新加坡" : "Beijing · Singapore"}</p>
      <h1 id="hero-title">{zh ? "李京霖" : "Ronaldo Li"}</h1>
      <p className="cover-headline">{content.title}</p>
      <p className="lede">{content.statement}</p>
      <div className="hero-actions">
        <Link className="button button--primary" href="#signals" data-surface-motion="true"><span>{content.primary}</span></Link>
        <Link className="button" href={hrefFor(locale, "about")}>{content.secondary}</Link>
      </div>
    </div>
    <CoverGallery locale={locale} />
  </section>;
}
