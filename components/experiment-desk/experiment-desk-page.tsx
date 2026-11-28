import Link from "next/link";
import { deskNotes } from "@/lib/experiment-desk-notes";
import { deskAnchor, deskApi, deskDescription, deskTitle } from "@/lib/experiment-record";
import { deskExamples, toolNames } from "@/lib/experiment-results";
import type { Locale } from "@/lib/site";
import { ExperimentArt } from "./experiment-desk-feature";
import { ExperimentWorkspace } from "./experiment-workspace";
import styles from "./experiment-desk.module.css";

export function ExperimentDeskPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero}>
      <ExperimentArt priority/>
      <div>
        <Link href={prefix + "/explore"}>{zh ? "探索" : "Explore"}</Link>
        <h1>{deskTitle[locale]}</h1>
        <p>{deskDescription[locale]}</p>
        <a className={styles.cta} href={"#" + deskAnchor}>{zh ? "打开对照台" : "Start comparing"}</a>
      </div>
    </header>
    <ExperimentWorkspace locale={locale}/>
    <section className={styles.sources} aria-labelledby="experiment-sources">
      <h2 id="experiment-sources">{zh ? "继续做一次实验" : "Run another experiment"}</h2>
      <p>{zh ? "在原工具调整方案，点击「存到实验对照台」，就能把这次配置带回这里。数值直接按原工具的模型计算，同一情境可以显示指标差值。" : "Change a setting in its studio and select Save to Experiment Desk. The desk recomputes results from the studio model and shows metric changes for matching scenarios."}</p>
      <ul>{deskExamples.map(item => <li key={item.id}><Link href={prefix + ({
        district: "/explore/district", relay: "/explore/flow-relay", resilience: "/explore/resilience", wind: "/explore/decision-wind-tunnel",
      })[item.pair[0].tool]}>{toolNames[item.pair[0].tool][locale]}</Link></li>)}</ul>
      <ul>{deskNotes.map(note => <li key={note.slug}><Link href={prefix + note.href}>{note[locale].title}</Link></li>)}</ul>
      <p><a href={deskApi}>{zh ? "下载四组示例和计算结果（JSON）" : "Download the four examples with their computed results (JSON)"}</a></p>
    </section>
  </article>;
}
