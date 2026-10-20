import { lifeNotes, type LifeNote } from "@/lib/life-notes";
import { siteUrl, type Locale } from "@/lib/site";
export const feedHref = (locale: Locale, format: "rss" | "json" = "rss") => `${siteUrl}${locale === "zh" ? "/zh" : ""}/feed.${format === "rss" ? "xml" : "json"}`;
export const xmlText = (text: string) => text.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character]!);
const title = (locale: Locale) => locale === "zh" ? "Ronaldo Li · 生活与随笔" : "Ronaldo Li · Life & Notes";
const language = (locale: Locale) => locale === "zh" ? "zh-CN" : "en-GB";
const home = (locale: Locale) => `${siteUrl}${locale === "zh" ? "/zh" : ""}/life`;
const url = (note: LifeNote, locale: Locale) => `${siteUrl}${locale === "zh" ? "/zh" : ""}${note.href}`;
export function rssNotes(locale: Locale, notes: readonly LifeNote[] = lifeNotes) {
  const rows = [...notes].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  // Dates are authored calendar dates, not measured publication timestamps.
  // Omit optional pubDate/lastBuildDate instead of inventing a time of publication.
  const entries = rows.map(note => { const copy = note[locale]; const html = `<p>${xmlText(copy.deck)}</p>` + copy.paragraphs.map(p => `<p>${xmlText(p)}</p>`).join("") + `<p><a href="${xmlText(url(note, locale))}">${locale === "zh" ? "回到原文与关联内容" : "Read the original and related material"}</a></p>`; return `<item><title>${xmlText(copy.title)}</title><link>${xmlText(url(note, locale))}</link><guid isPermaLink="true">${xmlText(url(note, locale))}</guid><category>${xmlText(copy.category)}</category><description>${xmlText(html)}</description></item>`; }).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xmlText(title(locale))}</title><link>${xmlText(home(locale))}</link><description>${locale === "zh" ? "关于城市、学习、设计与游戏的个人札记。" : "Personal field notes on cities, learning, design and games."}</description><language>${language(locale)}</language><atom:link href="${xmlText(feedHref(locale))}" rel="self" type="application/rss+xml"/>${entries}</channel></rss>\n`;
}
export function jsonNotes(locale: Locale, notes: readonly LifeNote[] = lifeNotes) {
  return { version: "https://jsonfeed.org/version/1.1", title: title(locale), home_page_url: home(locale), feed_url: feedHref(locale, "json"), language: language(locale), authors: [{ name: "Jinglin “Ronaldo” Li", url: siteUrl }], items: [...notes].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)).map(note => ({ id: url(note, locale), url: url(note, locale), title: note[locale].title, summary: note[locale].deck, content_text: note[locale].paragraphs.join("\n\n"), tags: [note[locale].category], language: language(locale), _ljl: { authored_date: note.date } })) };
}
