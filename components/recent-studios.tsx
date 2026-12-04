import { FoundryEntry } from "@/components/form-foundry/foundry-page";
import { EchoEntry } from "@/components/echo-atlas/echo-page";
import { GardenEntry } from "@/components/signal-garden/garden-page";
import type { Locale } from "@/lib/site";
import styles from "./form-foundry/foundry.module.css";

export function RecentStudios({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={styles.recent} aria-labelledby="recent-studios-title"><header><p className={styles.kicker}>{zh ? "最近新增" : "RECENT ADDITIONS"}</p><h2 id="recent-studios-title">{zh ? "想塑造一个形体，还是去走一段路？" : "Shape a form, or set out on a voyage?"}</h2><p>{zh ? "展开一个入口，带着好奇心开始。" : "Open an entrance and follow your curiosity."}</p></header><div className={styles.studioChoices}>
    <details name="recent-studios" open><summary><strong>{zh ? "形态铸造室" : "Form Foundry"}</strong><span>{zh ? "塑造与导出三维形体" : "Shape and export 3D forms"}</span></summary><FoundryEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "回声航图" : "Echo Atlas"}</strong><span>{zh ? "测绘一片未知海域" : "Survey an unseen sea"}</span></summary><EchoEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "信号花园" : "Signal Garden"}</strong><span>{zh ? "种下逐代演化的图案" : "Plant an evolving pattern"}</span></summary><GardenEntry locale={locale}/></details>
  </div></section>;
}
