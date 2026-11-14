import Link from "next/link";
import { conceptPath } from "@/lib/concept-routes";
import type { Locale } from "@/lib/site";

export function ConceptCompassEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section>
    <h2>{zh ? "问题罗盘" : "Question Compass"}</h2>
    <p>{zh ? "从「什么时候值得等？」出发，一路试过排位放车、雨中进站、鱼窗和步道阴影。" : "Start with “When is waiting worth it?” and try a qualifying release, a rain stop, a fishing window and a shaded walk."}</p>
    <Link href={(zh ? "/zh" : "") + conceptPath}>{zh ? "打开问题罗盘" : "Open Question Compass"} ↗</Link>
  </section>;
}
