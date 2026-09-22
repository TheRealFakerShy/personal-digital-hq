import type { ReactNode } from "react";
import type { Locale, RouteKey } from "@/lib/site";

export function PageIntro({ children, locale, route, title, summary }: { children?: ReactNode; locale: Locale; route: RouteKey; title: string; summary: string }) {
  return (
    <article className={`page-intro signal-${route}`} lang={locale === "zh" ? "zh-CN" : "en"}>
      <p className="eyebrow">{locale === "en" ? "Signal" : "信号"} / {route.toUpperCase()}</p>
      <h1>{title}</h1><p className="lede">{summary}</p>
      <div className="rule" aria-hidden="true" />
      {children ? <div className="prose">{children}</div> : <p>{locale === "en" ? "This section is intentionally concise while its first editorial work is prepared." : "首批内容正在准备中，因此当前页面有意保持简洁。"}</p>}
    </article>
  );
}
