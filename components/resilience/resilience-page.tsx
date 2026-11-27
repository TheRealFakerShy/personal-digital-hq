import Link from "next/link";
import { resilienceApi, resilienceDesk, resilienceDescription, resilienceTitle } from "@/lib/resilience-route";
import { studies } from "@/lib/resilience";
import { resilienceNote } from "@/lib/resilience-note";
import type { Locale } from "@/lib/site";
import { ResilienceArtwork } from "./resilience-feature";
import { ResilienceLab } from "./resilience-lab";
import styles from "./resilience.module.css";

const sourceNames = {
  en: ["OCBC case study", "Qualifying Desk", "Raid Desk", "Singapore chapter"],
  zh: ["OCBC 项目案例", "排位发车台", "高难攻略台", "新加坡篇"],
};

export function ResiliencePage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero}>
      <div>
        <Link className={styles.routeLabel} href={prefix + "/explore"}>{zh ? "探索" : "Explore"}</Link>
        <h1>{resilienceTitle[locale]}</h1>
        <p>{resilienceDescription[locale]}</p>
        <a href={"#" + resilienceDesk} className={styles.cta}>{zh ? "开始演练" : "Start the drill"}</a>
      </div>
      <ResilienceArtwork/>
    </header>
    <ResilienceLab locale={locale}/>
    <noscript><section className={styles.sources} aria-labelledby="resilience-static-studies">
      <h2 id="resilience-static-studies">{zh ? "阅读四个演练情境" : "Read the four scenarios"}</h2>
      {studies.map(study => <div key={study.id}><h3>{study.title[locale]}</h3><p>{study.brief[locale]}</p><p>{study.question[locale]}</p></div>)}
    </section></noscript>
    <section className={styles.sources} aria-labelledby="resilience-sources">
      <h2 id="resilience-sources">{zh ? "四个主题的出处" : "The four starting points"}</h2>
      <p>{zh ? "每个情境都以站内一篇原作或工具为起点。图里的故障、成本和分值为演练设定。" : "An existing project or tool grounds each scenario. The incidents, costs and scores are illustrative inputs for the drills."}</p>
      <div className={styles.sourceGrid}>{studies.map((study, index) => <Link key={study.id} href={prefix + study.source}>
        <strong>{sourceNames[locale][index]}</strong><span>{study.title[locale]}</span>
      </Link>)}</div>
      <p><Link href={prefix + resilienceNote.href}>{zh ? "读札记《备用方案真的独立吗？》" : "Read “Does the backup have its own route?”"}</Link></p>
      <p><a href={resilienceApi}>{zh ? "下载四组演练数据（JSON）" : "Get all four scenario definitions (JSON)"}</a></p>
    </section>
  </article>;
}
