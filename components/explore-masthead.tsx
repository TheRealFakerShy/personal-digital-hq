import Image from "next/image";
import Link from "next/link";
import { DistrictArtwork } from "@/components/district/district-feature";
import { districtPath, districtTitle } from "@/lib/district-route";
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
        <Link href={prefix + resiliencePath}>{resilienceTitle[locale]}</Link>
        <Link href={prefix + windTunnelPath}>{windTunnelTitle[locale]}</Link>
        <Link href={prefix + relayPath}>{relayTitle[locale]}</Link>
      </nav>
    </div>
    <div className={styles.gallery}>
      <Link href={prefix + districtPath} className={styles.lead} data-surface-motion="true">
        <div className={styles.artwork}><DistrictArtwork/></div>
        <div>
          <h2>{districtTitle[locale]}</h2>
          <p>{zh ? "亲手铺路、加树荫和连廊，再看暴雨和烈日下谁还走得通。" : "Place paths, shade and shelter, then see who can get through in the heat and in a downpour."}</p>
          <span>{zh ? "开始设计街区" : "Design a district"}</span>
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
