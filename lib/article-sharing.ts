import type { Metadata } from "next";
import cards from "@/design/article-cards.json";
import { siteUrl, type Locale } from "@/lib/site";

export function articleSharing(kind: keyof typeof cards, locale: Locale): Pick<Metadata, "openGraph" | "twitter"> {
  const card = cards[kind];
  const copy = card[locale];
  const title = copy.lines.join(locale === "zh" ? "" : " ");
  const image = { url: `${siteUrl}/social/${kind}-${locale}.png`, width: 1200, height: 630, alt: `${title} — Ronaldo Li` };
  return {
    openGraph: { type: "article", title, description: copy.description, url: `${siteUrl}${locale === "zh" ? "/zh" : ""}${card.path}`, siteName: "Ronaldo Li", locale: locale === "zh" ? "zh_CN" : "en_US", alternateLocale: locale === "zh" ? "en_US" : "zh_CN", images: [image], authors: ["Ronaldo Li"] },
    twitter: { card: "summary_large_image", title, description: copy.description, images: [image] },
  };
}
