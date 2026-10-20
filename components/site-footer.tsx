import { feedHref } from "@/lib/note-feeds";
import Link from "next/link";
import { VisitorObservatory } from "@/components/visitor-observatory";
import { BrandMark } from "@/components/brand-mark";
import type { Locale } from "@/lib/site";

export function SiteFooter({ locale }: { locale: Locale }) {
  return <><VisitorObservatory locale={locale} /><footer className="site-footer"><p><BrandMark /> · Ronaldo Li / Jinglin Li / 李京霖 · TheFakerShy</p><p><Link className="footer-atlas" href={`${locale === "zh" ? "/zh" : ""}/explore`}>{locale === "zh" ? "探索全部内容" : "Explore the signal atlas"} ↗</Link> · <a className="footer-feed" href={feedHref(locale)}>{locale === "zh" ? "札记订阅 RSS" : "Notes RSS"} ↗</a></p></footer></>;
}

