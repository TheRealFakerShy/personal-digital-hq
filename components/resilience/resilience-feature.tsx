import Link from "next/link";
import { resilienceDesk, resiliencePath, resilienceQuery, resilienceTitle } from "@/lib/resilience-route";
import { setupCode, studies, studySetup, type Topic } from "@/lib/resilience";
import type { Locale } from "@/lib/site";
import styles from "./resilience.module.css";

const topics: Record<Topic, Record<Locale, string>> = {
  work: { en: "Work", zh: "工作" },
  "formula-1": { en: "Formula 1", zh: "F1" },
  gaming: { en: "Gaming", zh: "游戏" },
  life: { en: "Singapore", zh: "新加坡" },
};

function localPath(locale: Locale) {
  return (locale === "zh" ? "/zh" : "") + resiliencePath;
}

function drillLink(locale: Locale, study: (typeof studies)[number]) {
  return localPath(locale) + "?" + resilienceQuery + "=" + setupCode(studySetup(study)) + "#" + resilienceDesk;
}

export function ResilienceArtwork() {
  return <div className={styles.art} aria-hidden="true"><span><i/></span><span><i/></span><span><i/></span></div>;
}

export function ResilienceFeature({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const path = localPath(locale);
  return <section className={styles.feature} aria-labelledby="resilience-feature-title">
    <div>
      <h2 id="resilience-feature-title">{resilienceTitle[locale]}</h2>
      <p>{zh ? "关掉一条主线路，看看故障传到哪里。再试试同样的预算能买回哪项服务。" : "Take a primary system offline, trace the fallout, then see how much service you can recover on a fixed budget."}</p>
      <Link className={styles.cta} href={path}>{zh ? "进入演练室" : "Open the lab"}</Link>
    </div>
    <div className={styles.featureLinks}>{studies.map(study => <Link href={drillLink(locale, study)} key={study.id}>
      <span>{topics[study.topic][locale]}</span><strong>{study.title[locale]}</strong>
    </Link>)}</div>
  </section>;
}

export function ResilienceChapterLink({ locale, topic }: { locale: Locale; topic: Topic }) {
  const study = studies.find(item => item.topic === topic);
  if (!study) return null;
  return <Link className={styles.chapter} data-race-entry={topic === "formula-1" ? "" : undefined} href={drillLink(locale, study)}>
    <p><strong>{study.title[locale]}</strong>{study.question[locale]}</p>
    <span>{locale === "zh" ? "开始演练" : "Run the drill"}</span>
  </Link>;
}
