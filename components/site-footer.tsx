import { feedHref } from "@/lib/note-feeds";
import Link from "next/link";
import { VisitorObservatory } from "@/components/visitor-observatory";
import { BrandMark } from "@/components/brand-mark";
import type { Locale } from "@/lib/site";

export function SiteFooter({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <><VisitorObservatory locale={locale} /><footer className="site-footer">
    <p><BrandMark /> © Ronaldo Li / Jinglin Li / 李京霖 · TheFakerShy</p>
    <nav className="footer-navigation" aria-label={zh ? "页尾导航" : "Footer navigation"}>
      <Link className="footer-atlas" href={prefix + "/explore"}>{zh ? "探索全部内容" : "Explore the signal atlas"}</Link>
      <Link href={prefix + "/contact"}>{zh ? "联系" : "Contact"}</Link>
      <a className="footer-feed" href={feedHref(locale)}>{zh ? "札记订阅 RSS" : "Notes RSS"}</a>
      <Link href="#site-start">{zh ? "回到顶部" : "Back to top"}</Link>
    </nav>
  </footer></>;
}
