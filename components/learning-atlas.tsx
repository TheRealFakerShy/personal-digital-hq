"use client";

import Link from "next/link";
import { useSyncExternalStore, type MouseEvent } from "react";
import { learningSelection, learningLenses, learningStops } from "@/lib/learning-atlas";
import { preserveRouteSearch } from "@/lib/route-builder";
import type { Locale } from "@/lib/site";
import styles from "./learning-atlas.module.css";

const changed = "ljl-learning-atlas";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(changed, notify);
  };
}
const browserSearch = () => location.search;
const staticSearch = () => "";

export function LearningAtlas({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const search = useSyncExternalStore(subscribe, browserSearch, staticSearch);
  const { theme, city } = learningSelection(search);
  const visible = theme ? [theme] : learningLenses;
  const selectedCity = learningStops[city];

  function filterHref(lens?: string, place?: string) {
    const params = new URLSearchParams();
    if (lens) params.set("lens", lens);
    if (place) params.set("city", place);
    const query = params.toString();
    return prefix + "/explore/learning-atlas" + preserveRouteSearch(query ? "?" + query : "", search);
  }

  function select(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(event.currentTarget.href);
    if (url.href === location.href) return;
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(changed));
  }

  return <section className={styles.atlas} aria-labelledby="learning-atlas-topics">
    <h2 id="learning-atlas-topics">{zh ? "沿着一个问题走" : "Follow a question"}</h2>
    <div className={styles.filterGroups}>
      <nav className={styles.filters} aria-label={zh ? "阅读线索" : "Reading themes"}>
        {[{ id: "", title: { en: "All themes", zh: "全部主题" } }, ...learningLenses].map(({ id, title }) => (
          <a key={id} href={filterHref(id, selectedCity?.id)} aria-current={(theme?.id ?? "") === id ? "true" : undefined}
            onClick={select}>{title[locale]}</a>
        ))}
      </nav>
      <nav className={styles.filters} aria-label={zh ? "求学城市" : "Study cities"}>
        {[{ id: "", place: { en: "All cities", zh: "全部城市" } }, ...learningStops].map(({ id, place }) => (
          <a key={id} href={filterHref(theme?.id, id)} aria-current={(selectedCity?.id ?? "") === id ? "true" : undefined}
            onClick={select}>{place[locale]}</a>
        ))}
      </nav>
    </div>
    <p role="status" className="sr-only">
      {theme?.title[locale] ?? (zh ? "全部主题" : "All themes")} · {selectedCity?.place[locale] ?? (zh ? "全部城市" : "All cities")}
    </p>
    {visible.map(lens => <section className={styles.lens} key={lens.id} aria-labelledby={"learning-" + lens.id}>
      <header>
        <span>{lens.title[locale]}</span>
        <h3 id={"learning-" + lens.id}>{lens.question[locale]}</h3>
      </header>
      <ol className={styles.stops} data-single={!!selectedCity}>{lens.readings.map((reading, index) => {
        if (selectedCity && index !== city) return null;
        const stop = learningStops[index];
        const [title, description] = reading[locale];
        return <li key={reading.path}>
          <div className={styles.stop}>{stop.place[locale]} <span>{stop.period}</span></div>
          <h4>{title}</h4>
          <p>{description}</p>
          <Link href={prefix + reading.path}>{zh ? "展开阅读" : "Open the reading"} ↗<span className="sr-only"> {title}</span></Link>
        </li>;
      })}</ol>
    </section>)}
  </section>;
}
