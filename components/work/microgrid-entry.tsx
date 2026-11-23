import Link from "next/link";
import { gridPath } from "@/lib/microgrid-studies";
import type { Locale } from "@/lib/site";
import s from "./microgrid-lab.module.css";

export function MicrogridEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <aside className={s.invitation} aria-labelledby="microgrid-entry-title">
    <h2 id="microgrid-entry-title">{zh ? "微电网调度台" : "Microgrid Dispatch"}</h2>
    <p>{zh ? "给校园安排一天的光伏和储能。对比最低电费、最低碳排和停电时还能供多少电。"
      : "Schedule a day of solar and storage for a campus. Compare the bill, the emissions and how much demand you can serve when the grid goes down."}</p>
    <Link href={(zh ? "/zh" : "") + gridPath}>{zh ? "打开微电网调度台" : "Open Microgrid Dispatch"}</Link>
  </aside>;
}
