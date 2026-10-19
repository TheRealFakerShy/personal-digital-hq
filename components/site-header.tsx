import { AutomaticLanguage, LanguageLink } from "@/components/language-preference";
import { QuickNavigator } from "@/components/quick-navigator";
import { PortraitLanguageLink } from "@/components/portrait-language-link";
import { ExploreLanguageLink } from "@/components/explore-language-link";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { HeaderControls } from "@/components/header-controls";
import { UiIcon } from "@/components/ui-icon";
import { hrefFor, navigation, publicLinks, routes, type Locale, type RouteKey } from "@/lib/site";

export function SiteHeader({ locale, route, alternateHref }: { locale: Locale; route?: RouteKey; alternateHref?: string }) {
  const labels = navigation[locale];
  const alternative = locale === "en" ? "zh" : "en";
  const zh = locale === "zh";
  return <header className="site-header">
    <Link className="brand" href={hrefFor(locale)} aria-label={zh ? "Ronaldo Li，首页" : "Ronaldo Li, home"}><BrandMark /><div><strong>Ronaldo Li</strong><small>PERSONAL DIGITAL HQ</small></div></Link>
    <nav aria-label={zh ? "主导航" : "Primary navigation"}><ul>{routes.map((item, i) => <li key={item}><Link href={hrefFor(locale, item)} data-nav-signal={item} aria-current={route === item ? "page" : undefined}><span className="nav-index" aria-hidden="true">0{i + 1}</span>{labels[item]}</Link></li>)}</ul></nav>
    <div className="header-utilities"><QuickNavigator locale={locale} /><Link className="utility-button account-button" href={`${zh ? "/zh" : ""}/account`} aria-label={zh ? "账户与阅读空间" : "Account & reading space"} title={zh ? "账户与阅读空间" : "Account & reading space"}><UiIcon name="account" /></Link><a className="utility-button social-button" href={publicLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn / Jinglin (Ronaldo) Li" title="LinkedIn"><UiIcon name="linkedin" /></a><a className="utility-button social-button" href={publicLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub / TheRealFakerShy" title="GitHub"><UiIcon name="github" /></a><span className="utility-divider" aria-hidden="true" /><HeaderControls locale={locale} /><details className="header-menu language-menu"><summary className="utility-button" aria-label={zh ? "选择语言" : "Choose language"}><UiIcon name="globe" /><span>{zh ? "中" : "EN"}</span><i aria-hidden="true">⌄</i></summary><div className="header-popover"><p className="menu-caption">{zh ? "阅读语言" : "Reading language"}</p><span className="language-current" aria-current="true">{zh ? "简体中文" : "English"}<b aria-hidden="true">✓</b></span>{alternateHref?.endsWith("/explore") ? <ExploreLanguageLink href={alternateHref} zh={zh} /> : route === "about" ? <PortraitLanguageLink href={hrefFor(alternative, "about")} zh={zh} /> : <LanguageLink href={alternateHref ?? hrefFor(alternative, route)} zh={zh} />}<AutomaticLanguage locale={locale}/><p className="menu-note">{zh ? "切换语言，留在同一篇内容。" : "Switch language. Keep your place in the story."}</p></div></details></div>
  </header>;
}
