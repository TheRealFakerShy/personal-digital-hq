"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";

const shelves = {
  all: { en: "All", zh: "全部" },
  race: { en: "Track", zh: "赛道" },
  create: { en: "Make", zh: "创作" },
  systems: { en: "Systems", zh: "系统" },
} as const;
type Shelf = keyof typeof shelves;

const projects = [
  { category: "create", motif: "contour", image: "/contour/tidal-fold.webp", href: "/life/contour-press",
    en: ["Contour Press", "Raise the sea, split an island and print the coastline you made."],
    zh: ["等高线印刷室", "抬高水位，看陆地断成两片，再把你画出的岸线印成海报。"] },
  { category: "race", motif: "race", href: "/formula-1/apex-circuit",
    en: ["Apex Circuit", "Brake for the next corner, chase a faster lap or invite a friend to race."],
    zh: ["弯心竞速", "找刹车点、追单圈，或约朋友一起跑。"] },
  { category: "systems", motif: "transit", href: "/life/transit-lab",
    en: ["Transit Transfer Lab", "Find the last minute you can leave when your direct train stops running."],
    zh: ["轨道换乘实验室", "直达车暂停时，找出最晚还能准时到达的进站时间。"] },
  { category: "race", motif: "evidence", href: "/formula-1/stewards-room",
    en: ["Stewards’ Room", "Pause the replay, inspect both cars and decide who had the corner."],
    zh: ["赛会调查室", "暂停回放，逐帧看两车位置，然后给出你的判定。"] },
  { category: "create", motif: "orbit", href: "/life/orbit-studio",
    en: ["Orbit Studio", "Set two arms spinning and turn their motion into a drawing."],
    zh: ["轨迹绘图室", "让两根摆臂一起转，把它们的运动画成一张图。"] },
  { category: "systems", motif: "grid", href: "/work/microgrid",
    en: ["Microgrid Dispatch", "Store the afternoon sun and see what is still running after the grid goes down."],
    zh: ["微电网调度台", "把午后的光伏电存起来，看看停电后还能供上哪些负荷。"] },
  { category: "create", motif: "print", image: "/art/moonlit-catfish.webp", href: "/life/edition-atelier",
    en: ["Edition Atelier", "Frame an original scene, set the type and take home a poster."],
    zh: ["创意装帧工坊", "给原创画面选尺寸、裁图、排字，做成能下载的海报。"] },
  { category: "systems", motif: "sun", href: "/life/shade-studio",
    en: ["Shade Studio", "Sketch a canopy and find a departure window with enough shade."],
    zh: ["街区日照台", "给步行路线加一座遮阳棚，找出阴凉合适的出发时段。"] },
] as const;

export function StudioShelf({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [selected, setSelected] = useState<Shelf>("all");
  const [railEdges, setRailEdges] = useState({ previous: false, next: false });
  const ready = useHydrated();
  const list = useRef<HTMLUListElement>(null);
  const items = projects.filter(project => selected === "all" || project.category === selected);
  const prefix = zh ? "/zh" : "";
  useEffect(() => {
    const rail = list.current;
    if (!ready || !rail) return;
    const measure = () => {
      const edges = { previous: rail.scrollLeft > 2, next: rail.scrollLeft + rail.clientWidth + 2 < rail.scrollWidth };
      setRailEdges(current => current.previous === edges.previous && current.next === edges.next ? current : edges);
    };
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(rail);
    const scheduled = requestAnimationFrame(measure);
    rail.addEventListener("scroll", measure, { passive: true });
    return () => {
      cancelAnimationFrame(scheduled);
      observer?.disconnect();
      rail.removeEventListener("scroll", measure);
    };
  }, [ready, selected]);
  const move = (direction: number) => {
    const rail = list.current;
    const first = rail?.firstElementChild;
    if (!rail || !first) return;
    const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
    rail.scrollBy({ left: direction * (first.getBoundingClientRect().width + gap) });
  };
  return <section className="studio-shelf" aria-labelledby="studio-shelf-title" data-motion-scene="section">
    <header>
      <h2 id="studio-shelf-title">{zh ? "动手玩一会儿" : "The studio shelf"}</h2>
      <div className="shelf-tools" hidden={!ready}>
        <div className="shelf-filters" role="group" aria-label={zh ? "工作室分类" : "Studio categories"}>
          {(Object.keys(shelves) as Shelf[]).map(key => <button key={key} type="button" aria-controls="studio-rail" aria-pressed={selected === key} onClick={() => {
            setSelected(key);
            list.current?.scrollTo({ left: 0, behavior: "instant" });
          }}>{shelves[key][locale]}</button>)}
        </div>
        <div className="shelf-arrows">
          <button type="button" aria-disabled={!railEdges.previous} onClick={() => { if (railEdges.previous) move(-1); }} aria-label={zh ? "向前浏览工作室" : "Previous studios"} aria-controls="studio-rail">‹</button>
          <button type="button" aria-disabled={!railEdges.next} onClick={() => { if (railEdges.next) move(1); }} aria-label={zh ? "向后浏览工作室" : "Next studios"} aria-controls="studio-rail">›</button>
        </div>
      </div>
    </header>
    <ul id="studio-rail" className="studio-rail" ref={list} data-shelf-filter={selected}>
      {items.map((project, index) => {
        const artwork = "image" in project ? <Image src={project.image} alt="" width={480} height={346} unoptimized /> : <span aria-hidden="true" className="shelf-geometry" />;
        return <li key={project.href} style={{ "--shelf-order": index } as CSSProperties}>
          <Link href={prefix + project.href} className="studio-card"
            transitionTypes={project.motif === "contour" ? ["contour-print"] : undefined}
            data-surface-motion="true" data-studio-motif={project.motif}>
            {project.motif === "contour" ? <ViewTransition name="featured-contour-print" default="none" share={{ default: "none", "contour-print": "contour-shared" }}>
              <div className="studio-art">{artwork}</div>
            </ViewTransition> : <div className="studio-art">{artwork}</div>}
            <div className="studio-card-copy"><h3>{project[locale][0]}</h3><p>{project[locale][1]}</p></div>
          </Link>
        </li>;
      })}
    </ul>
  </section>;
}
