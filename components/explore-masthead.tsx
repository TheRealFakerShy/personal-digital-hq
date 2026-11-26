import Image from "next/image";
import Link from "next/link";
import { windTunnelPath, windTunnelTitle } from "@/lib/decision-wind-tunnel";
import { parallelPath, parallelTitle } from "@/lib/parallel-stories";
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
        <p>{zh ? "看作品、拆解一次决策，或跑一场自己的比赛。" : "Open a project, take a decision apart, or run a race of your own."}</p>
      </div>
      <nav aria-label={zh ? "探索页索引" : "Explore page index"} className={styles.jumps}>
        <a href="#content-library">{zh ? "搜索全部内容" : "Search the collection"}</a>
        <a href="#atlas-catalogue-title">{zh ? "读专题" : "Read the features"}</a>
        <a href="#exploration-studio">{zh ? "挑一个实验" : "Try an experiment"}</a>
        <a href="#reading-list">{zh ? "稍后阅读" : "Reading list"}</a>
      </nav>
    </div>
    <div className={styles.gallery}>
      <Link href={prefix + parallelPath} className={styles.lead} data-surface-motion="true">
        <div className={styles.doubleFrame} aria-hidden="true">
          <Image src="/work/kopi-and-co/screen-1.webp" width={1440} height={1000} alt="" unoptimized />
          <Image src="/covers/race-day-small.webp" width={760} height={507} alt="" unoptimized />
        </div>
        <div>
          <h2>{parallelTitle[locale]}</h2>
          <p>{zh ? "把咖啡店的周一和一次赛车进站放上双屏，看看两个故事在哪里转弯。" : "Compare a Monday at Kopi & Co with a racing pit stop. See where both stories turn."}</p>
          <span>{zh ? "开始放映" : "Start screening"}</span>
        </div>
      </Link>
      <div className={styles.features}>
        <Link href={prefix + windTunnelPath} className={styles.feature} data-surface-motion="true">
          <div className={styles.figure}><div className={styles.prism} aria-hidden="true" /></div>
          <div><h2>{windTunnelTitle[locale]}</h2><p>{zh ? "拖动优先级，看六组情境赢家易主。" : "Shift three priorities and watch a new plan take the lead."}</p></div>
        </Link>
        {features.map(item => <Link href={prefix + item.path} key={item.path} className={styles.feature} data-surface-motion="true">
          <div className={styles.figure}><Image src={item.art} width={item.width} height={item.height} alt="" unoptimized /></div>
          <div><h2>{item[locale][0]}</h2><p>{item[locale][1]}</p></div>
        </Link>)}
      </div>
    </div>
  </header>;
}
