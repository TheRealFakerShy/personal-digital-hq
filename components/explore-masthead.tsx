import { framePath, frameScenes, frameTitle } from "@/lib/frame-studio";
import Image from "next/image";
import Link from "next/link";
import { ExperimentArt } from "@/components/experiment-desk/experiment-desk-feature";
import { deskPath, deskTitle } from "@/lib/experiment-record";
import { districtPath, districtTitle } from "@/lib/district-route";
import { resiliencePath, resilienceTitle } from "@/lib/resilience-route";
import { relayPath, relayTitle } from "@/lib/flow-relay";
import { windTunnelPath, windTunnelTitle } from "@/lib/decision-wind-tunnel";
import type { Locale } from "@/lib/site";
import styles from "./explore-masthead.module.css";

const features = [
  { path: framePath, art: frameScenes.crossing.thumb, width: 320, height: 213, en: [frameTitle.en, "Reframe a scene and compare two edits."], zh: [frameTitle.zh, "换个画框，看看同一幅图还能怎样讲。"] },
  { path: districtPath, art: "/covers/district-workshop-small.webp", width: 672, height: 448, en: [districtTitle.en, "Redraw a district and test walking routes in the rain."], zh: [districtTitle.zh, "亲手改一张街区地图，再试走暴雨路线。"] },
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
        <Link href={prefix + "/explore/field-archive"}>{zh ? "作品档案" : "Project archive"}</Link>
        <Link href={prefix + resiliencePath}>{resilienceTitle[locale]}</Link>
        <Link href={prefix + windTunnelPath}>{windTunnelTitle[locale]}</Link>
        <Link href={prefix + relayPath}>{relayTitle[locale]}</Link>
      </nav>
    </div>
    <div className={styles.gallery}>
      <Link href={prefix + deskPath} className={styles.lead} data-surface-motion="true">
        <div className={styles.artwork}><ExperimentArt/></div>
        <div>
          <h2>{deskTitle[locale]}</h2>
          <p>{zh ? "把两次实验并排，看到差多少，再回到原工具复跑。" : "Put two runs side by side, check what changed, and reopen either run at the original settings."}</p>
          <span>{zh ? "开始对照实验" : "Compare two experiments"}</span>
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
