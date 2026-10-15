import Link from "next/link";
import { hrefFor, navigation, routes, type Locale, type RouteKey } from "@/lib/site";

export function SiteHeader({ locale, route, alternateHref }: { locale: Locale; route?: RouteKey; alternateHref?: string }) {
  const labels = navigation[locale];
  const alternative = locale === "en" ? "zh" : "en";
  return (
    <header className="site-header">
      <Link className="brand" href={hrefFor(locale)} aria-label={locale === "en" ? "Ronaldo Li, home" : "Ronaldo Li，首页"}><span aria-hidden="true">LJL</span><strong>Ronaldo Li</strong></Link>
      <nav aria-label={locale === "en" ? "Primary navigation" : "主导航"}>
        <ul>{routes.map((item) => <li key={item}><Link href={hrefFor(locale, item)} aria-current={route === item ? "page" : undefined}>{labels[item]}</Link></li>)}</ul>
      </nav>
      <Link className="language-link" href={alternateHref ?? hrefFor(alternative, route)} lang={alternative === "zh" ? "zh-CN" : "en"} hrefLang={alternative === "zh" ? "zh-CN" : "en"} aria-label={locale === "en" ? "阅读此页的中文版" : "Read this page in English"}>{locale === "en" ? "中文" : "English"}</Link>
    </header>
  );
}

