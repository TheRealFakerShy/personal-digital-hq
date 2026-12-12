"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { CoverArtwork } from "@/components/cover-artwork";
import { coverStories } from "@/lib/cover-stories";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";

export function CoverGallery({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const [index, setIndex] = useState(0);
  const group = useRef<HTMLDivElement>(null);
  const story = coverStories[index];
  const copy = story[locale];

  function key(event: KeyboardEvent<HTMLButtonElement>) {
    const last = coverStories.length - 1;
    let next = index;
    if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    setIndex(next);
    group.current?.querySelectorAll("button")[next]?.focus();
  }

  return <div className="cover-gallery" data-cover={story.id}>
    <div className="cover-tabs" role="tablist" aria-label={zh ? "切换首页封面" : "Featured stories"} hidden={!ready} ref={group} style={{ "--cover-tab": index } as CSSProperties}>
      {coverStories.map((item, i) => <button key={item.id} type="button" role="tab"
        id={`cover-tab-${item.id}`} aria-controls="cover-panel" tabIndex={i === index ? 0 : -1}
        aria-selected={i === index} onClick={() => setIndex(i)} onKeyDown={key}><span aria-hidden="true">0{i+1}</span>{item[locale].tab}</button>)}
    </div>
    <div id="cover-panel" className="cover-panel" role={ready ? "tabpanel" : undefined} aria-labelledby={ready ? `cover-tab-${story.id}` : undefined}>
      <CoverArtwork story={story} key={story.id} eager={index === 0} />
      <div className="cover-caption" key={"copy-" + story.id}>
        <small aria-hidden="true">0{index+1} / 04</small><h2>{copy.title}</h2>
        <p>{copy.description}</p>
        <Link href={prefix + story.path} className="cover-story-link" data-surface-motion="true"><span>{copy.action}</span><span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  </div>;
}
