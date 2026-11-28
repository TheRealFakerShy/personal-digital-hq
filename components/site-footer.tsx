import { feedHref } from "@/lib/note-feeds";
import Link from "next/link";
import { VisitorObservatory } from "@/components/visitor-observatory";
import { BrandMark } from "@/components/brand-mark";
import { deskPath, deskTitle } from "@/lib/experiment-record";
import { hrefFor, navigation, type Locale } from "@/lib/site";

export function SiteFooter({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <><VisitorObservatory locale={locale} /><footer className="site-footer editorial-footer">
    <div className="footer-identity">
      <BrandMark />
      <div><strong>{zh ? "李京霖" : "Ronaldo Li"}</strong><p>Jinglin Li · TheFakerShy</p></div>
    </div>
    <nav className="footer-chapters" aria-label={zh ? "页尾频道" : "Footer chapters"}>
      {(["work", "formula-1", "gaming", "life"] as const).map(route => <Link key={route} href={hrefFor(locale, route)}>{navigation[locale][route]}</Link>)}
    </nav>
    <nav className="footer-navigation" aria-label={zh ? "页尾导航" : "Footer navigation"}>
      <Link href={prefix + deskPath}>{deskTitle[locale]}</Link>
      <Link className="footer-atlas" href={prefix + "/explore"}>{zh ? "探索全部内容" : "Explore the signal atlas"}</Link>
      <Link href={prefix + "/contact"}>{zh ? "联系" : "Contact"}</Link>
      <a className="footer-feed" href={feedHref(locale)}>{zh ? "札记订阅 RSS" : "Notes RSS"}</a>
      <Link href="#site-start">{zh ? "回到顶部" : "Back to top"}</Link>
    </nav>
  </footer></>;
}
