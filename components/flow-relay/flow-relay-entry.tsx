import Link from "next/link";
import { initialSetup, relayHash, relayPath, relayStudies, relayTitle } from "@/lib/flow-relay";
import { navigation, type Locale } from "@/lib/site";
import styles from "./flow-relay.module.css";

export function FlowRelayEntry({ locale, topic }: { locale: Locale; topic?: (typeof relayStudies)[number]["topic"] }) {
  const zh = locale === "zh";
  const path = (zh ? "/zh" : "") + relayPath;
  const study = relayStudies.find(item => item.topic === topic);
  if (study) {
    return <aside className={styles.pillarEntry}>
      <div><p>{relayTitle[locale]}</p><h2>{study.title[locale]}</h2><p>{study.brief[locale]}</p></div>
      <Link className={styles.primary} href={path + "#" + relayHash({ ...initialSetup, study: study.id })}>{zh ? "打开这个情境" : "Run this scenario"}</Link>
    </aside>;
  }
  return <section className={styles.entry} aria-labelledby="relay-entry-title">
    <header className={styles.entryHead}>
      <div><h2 id="relay-entry-title">{relayTitle[locale]}</h2><p>{zh ? "改一道交接规则，看看整条流程哪里受益、哪里开始积压。" : "Change one handoff rule and see which part of the system speeds up, and where the queue builds."}</p></div>
      <Link href={path} className={styles.primary}>{zh ? "打开实验台" : "Open the lab"}</Link>
    </header>
    <div className={styles.entryGrid}>{relayStudies.map(item => <Link href={path + "#" + relayHash({ ...initialSetup, study: item.id })} key={item.id} data-topic={item.topic}>
      <span>{navigation[locale][item.topic]}</span><strong>{item.title[locale]}</strong><small>{item.stations.map(station => station[locale]).join(" · ")}</small>
    </Link>)}</div>
  </section>;
}
