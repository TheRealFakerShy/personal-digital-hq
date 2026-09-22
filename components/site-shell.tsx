import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale, RouteKey } from "@/lib/site";

export function SiteShell({ children, locale, route }: { children: ReactNode; locale: Locale; route?: RouteKey }) {
  return <>
    <a className="skip-link" href="#main-content">{locale === "en" ? "Skip to content" : "跳至主要内容"}</a>
    <SiteHeader locale={locale} route={route} />
    <main id="main-content" tabIndex={-1}>{children}</main>
    <SiteFooter locale={locale} />
  </>;
}
