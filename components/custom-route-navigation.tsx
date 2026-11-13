"use client";

import Link from "next/link";
import { directoryItems } from "@/lib/content-directory";
import { builderPath, readStops, routeSearch, routeStopHref } from "@/lib/route-builder";
import type { Locale } from "@/lib/site";
import s from "./route-builder.module.css";

const items = new Map(directoryItems.filter(item => item.href !== builderPath).map(item => [item.id, item]));
const allowed = new Set(items.keys());

export default function RouteNavigation({ locale, route, index, path }: { locale: Locale; route: string; index: number; path: string }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const stops = readStops("?" + new URLSearchParams({ stops: route }), allowed);
  const item = items.get(stops[index]);
  if (!item || path.replace(/\/$/, "") !== prefix + item.href.split(/[?#]/)[0]) return null;
  const next = items.get(stops[index + 1]);
  const prev = items.get(stops[index - 1]);
  const editor = prefix + builderPath + routeSearch(stops) + "#route-editor";
  return <aside className={s.continuity} aria-label={zh ? "自选路线" : "Custom route"}>
    <p>{zh ? `第 ${index + 1} / ${stops.length} 站` : `Stop ${index + 1} of ${stops.length}`} · <strong>{item[locale][0]}</strong></p>
    <nav aria-label={zh ? "路线站点" : "Route stops"}>
      {prev && <Link href={routeStopHref(prefix, prev.href, stops, index - 1)}>← {zh ? "上一站" : "Previous stop"}</Link>}
      {next && <Link href={routeStopHref(prefix, next.href, stops, index + 1)}>{zh ? "下一站" : "Next stop"} →</Link>}
      <Link href={editor}>{next ? (zh ? "编辑路线" : "Edit route") : (zh ? "走完了，回到路线" : "Finish and return to route")} ↗</Link>
    </nav>
  </aside>;
}
