import { ReadingPositionControl } from "@/components/community/reading-position";
import { PageDiscussion } from "@/components/community/page-discussion";
import { SceneMotion } from "@/components/scene-motion";
import { TourContinuity } from "@/components/tour-continuity";
import { FieldTrailContinuity } from "@/components/field-trail-continuity";
import { CustomRouteContinuity } from "@/components/custom-route-continuity";
import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale, RouteKey } from "@/lib/site";

export function SiteShell({ children, locale, route, alternateHref }: { children: ReactNode; locale: Locale; route?: RouteKey; alternateHref?: string }) {
  return <>
    <a className="skip-link" href="#main-content">{locale === "en" ? "Skip to content" : "跳至主要内容"}</a>
    <span id="site-start" aria-hidden="true" />
    <SiteHeader locale={locale} route={route} alternateHref={alternateHref} />
    <main id="main-content" tabIndex={-1} data-site-section={route}><SceneMotion /><Suspense fallback={null}><FieldTrailContinuity locale={locale} /><CustomRouteContinuity locale={locale} /></Suspense><div data-reading-root="">{children}</div><ReadingPositionControl locale={locale} /><PageDiscussion locale={locale} /><Suspense fallback={null}><TourContinuity locale={locale} /></Suspense></main>
    <SiteFooter locale={locale} />
  </>;
}

