import Link from "next/link";
import { contourPath } from "@/lib/contour-studies";
import type { Locale } from "@/lib/site";
import s from "./contour-press.module.css";

export function ContourEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <aside className={s.invitation} aria-labelledby="contour-entry-title">
    <h2 id="contour-entry-title">{zh ? "等高线印刷室" : "Contour Press"}</h2>
    <p>{zh ? "从六幅原创地形出发，改水位、描岸线、配油墨，印出自己的地图海报。"
      : "Start from six original terrains. Move the shoreline, choose an ink and print your own map poster."}</p>
    <Link href={(zh ? "/zh" : "") + contourPath}>{zh ? "打开等高线印刷室" : "Open Contour Press"}</Link>
  </aside>;
}
