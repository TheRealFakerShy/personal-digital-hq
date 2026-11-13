import Link from "next/link";
import { builderPath } from "@/lib/route-builder";
import type { Locale } from "@/lib/site";
import { RouteBuilder } from "./route-builder";
import s from "./route-builder.module.css";

export function RouteBuilderCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <article>
    <header className={s.hero}>
      <div>
        <Link href={(zh ? "/zh" : "") + "/explore"}>← {zh ? "探索" : "Explore"}</Link>
        <h1>{zh ? "路线编辑器" : "Route Builder"}</h1>
        <p>{zh ? "从一个问题出发，挑几站自己走。把赛车、城市、原作和札记排成一条可以分享的路线。" : "Start with a question and choose where it takes you. Arrange races, cities, projects and field notes into a route you can share."}</p>
        <nav aria-label={zh ? "路线导航" : "Route navigation"}>
          <a href="#route-editor">{zh ? "开始编辑" : "Build a route"} ↓</a>
          <a href="#route-presets">{zh ? "六条现成路线" : "Six ready-made routes"} ↓</a>
        </nav>
      </div>
    </header>
    <RouteBuilder locale={locale} />
  </article>;
}

export function RouteBuilderEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} aria-labelledby="route-builder-entry">
    <h2 id="route-builder-entry">{zh ? "路线编辑器" : "Route Builder"}</h2>
    <p>{zh ? "从整个站里挑最多八站，自己排顺序。也可以从赛车、城市或创作路线出发，再改成自己的版本。" : "Pick up to eight stops from the site and arrange them yourself. Start with a racing, city or creative route and make it your own."}</p>
    <Link href={(zh ? "/zh" : "") + builderPath}>{zh ? "打开路线编辑器" : "Open Route Builder"} ↗</Link>
  </section>;
}
