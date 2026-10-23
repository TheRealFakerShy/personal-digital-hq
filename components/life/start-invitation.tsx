import Link from "next/link";
import type { Locale } from "@/lib/site";
export function StartInvitation({ locale, context }: { locale: Locale; context: "race" | "gaming" | "play" }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  return <section className="start-invitation" aria-labelledby={`start-invitation-${context}`}><div><p className="eyebrow">LJL / ORIGINAL PLAY NO. 03</p><h2 id={`start-invitation-${context}`}>{zh ? "这一次，等你起步。" : "Your turn at the lights."}</h2><p>{zh ? "五盏灯、随机等待、两种玩法。试一次起步，再看看五回合里的节奏与判断。" : "Five lights, an unpredictable wait and two modes. Try a start, then review five rounds of timing and decisions."}</p><Link href={`${prefix}/life/start-sequence`}>{zh ? "进入「起步时刻」" : "Play Start Sequence"} ↗</Link></div><div className="start-invitation-lights" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <i key={n}/>)}</div></section>;
}
