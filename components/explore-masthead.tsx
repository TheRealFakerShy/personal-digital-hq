import Image from "next/image";
import Link from "next/link";
import { ResilienceArtwork } from "@/components/resilience/resilience-feature";
import { resiliencePath, resilienceTitle } from "@/lib/resilience-route";
import { relayPath, relayTitle } from "@/lib/flow-relay";
import { windTunnelPath, windTunnelTitle } from "@/lib/decision-wind-tunnel";
import type { Locale } from "@/lib/site";
import styles from "./explore-masthead.module.css";

const features = [
  { path: "/explore/field-archive", art: "/work/greenway/cost-performance.webp", width: 1194, height: 1212, en: ["Open the project archive", "Compare the original work, figures and decisions across projects."], zh: ["翻开项目档案", "并排看不同时期的作品、原图和项目决策。"] },
  { path: "/formula-1/championship", art: "/covers/race-day-small.webp", width: 760, height: 507, en: ["Race a championship", "Qualify, race and score points across three calendars."], zh: ["跑一季赛车冠军赛", "从排位到正赛，用三套赛历争积分。"] },
  { path: "/life/singapore", art: "/covers/singapore-blue-hour-small.webp", width: 760, height: 428, en: ["Read the Singapore chapter", "Walk through streets, meals and the places between classes."], zh: ["读新加坡篇", "从上课路、街巷和吃饭的地方开始读。"] },
];

export function ExploreMasthead({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <header className={`atlas-hero ${styles.masthead}`} data-motion-scene="atlas">
    <div className={styles.headline}>
      <div>
        <h1>{zh ? "探索" : "Explore"}</h1>
        <p>{zh ? "看一份原始项目，跑一场赛事，或沿着城市札记走进新加坡。" : "Open an original project, race a season, or wander into Singapore through the city notes."}</p>
      </div>
      <nav aria-label={zh ? "探索页索引" : "Explore page index"} className={styles.jumps}>
        <a href="#content-library">{zh ? "搜索全部内容" : "Search the collection"}</a>
        <a href="#atlas-catalogue-title">{zh ? "读专题" : "Read the features"}</a>
        <a href="#exploration-studio">{zh ? "挑一个实验" : "Try an experiment"}</a>
        <a href="#reading-list">{zh ? "稍后阅读" : "Reading list"}</a>
        <Link href={prefix + windTunnelPath}>{windTunnelTitle[locale]}</Link>
        <Link href={prefix + relayPath}>{relayTitle[locale]}</Link>
      </nav>
    </div>
    <div className={styles.gallery}>
      <Link href={prefix + resiliencePath} className={styles.lead} data-surface-motion="true">
        <div className={styles.artwork}><ResilienceArtwork/></div>
        <div>
          <h2>{resilienceTitle[locale]}</h2>
          <p>{zh ? "断开一条线路，追踪四种情境中的连锁故障，再用手里的预算拼出备用方案。" : "Follow the fallout across four dependency maps, then build a backup plan within budget."}</p>
          <span>{zh ? "开始故障演练" : "Run a disruption drill"}</span>
        </div>
      </Link>
      <div className={styles.features}>
        {features.map(item => <Link href={prefix + item.path} key={item.path} className={styles.feature} data-surface-motion="true">
          <div className={styles.figure}><Image src={item.art} width={item.width} height={item.height} alt="" unoptimized /></div>
          <div><h2>{item[locale][0]}</h2><p>{item[locale][1]}</p></div>
        </Link>)}
      </div>
    </div>
  </header>;
}
