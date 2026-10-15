import type { Locale } from "@/lib/site";
import { externalResources } from "@/lib/external-resources";

export function ExploreFurther({ locale, kind }: { locale: Locale; kind: "gaming" | "formula-1" }) {
  const t = externalResources[locale][kind];
  return <section className="context-dock" data-signal={kind} data-motion-scene="context" aria-labelledby={`${kind}-context-title`}>
    <header><p className="eyebrow">{t.label}</p><h2 tabIndex={-1} data-reading-section="" id={`${kind}-context-title`}>{t.title}</h2><p>{t.intro}</p><small>{t.note}</small></header>
    <div className="context-links">{t.resources.map((resource, index) => <a key={resource.href} href={resource.href} target="_blank" rel="noopener noreferrer" data-motion-item="" className="context-link"><span className="context-link-top"><small>{resource.tag}</small><span aria-hidden="true">0{index + 1}</span></span><h3>{resource.title}</h3><p>{resource.body}</p><span className="context-link-action">{resource.action}<i aria-hidden="true">↗</i></span><span className="sr-only">{locale === "zh" ? "（在新标签页打开）" : " (opens in a new tab)"}</span></a>)}</div>
  </section>;
}
