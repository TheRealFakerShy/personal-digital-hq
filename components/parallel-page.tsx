import Link from "next/link";
import { ParallelStories } from "@/components/parallel-stories";
import { parallelDescription, parallelTitle, stories } from "@/lib/parallel-stories";
import type { Locale } from "@/lib/site";
import styles from "./parallel-stories.module.css";

export function ParallelPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero} data-motion-scene="hero">
      <div>
        <Link href={prefix + "/explore"}>{zh ? "探索" : "Explore"}</Link>
        <h1>{parallelTitle[locale]}</h1>
        <p>{parallelDescription[locale]}</p>
      </div>
      <nav aria-label={zh ? "放映室索引" : "Screening room index"}>
        <a href="#parallel-player">{zh ? "开始放映" : "Start screening"}</a>
        <a href="#parallel-transcripts">{zh ? "读八篇分镜" : "Read the eight stories"}</a>
      </nav>
    </header>
    <ParallelStories locale={locale} />
    <section id="parallel-transcripts" className={styles.transcripts} aria-labelledby="parallel-transcript-title">
      <h2 id="parallel-transcript-title">{zh ? "八篇分镜" : "The eight storyboards"}</h2>
      <div className={styles.storyList}>
        {Object.entries(stories).map(([id, story]) => <details key={id}>
          <summary>{story.title[locale]}</summary>
          <p>{story.intro[locale]}</p>
          <ol>{story.beats.map(frame => <li key={frame.at}>
            <h3>{frame.title[locale]}</h3><p>{frame.text[locale]}</p>
            <Link href={prefix + frame.link} prefetch={false}>{zh ? "打开这一段原作" : "Open this part of the source"}</Link>
          </li>)}</ol>
        </details>)}
      </div>
      <a href="/api/parallel-stories.json">{zh ? "下载全部分镜数据（JSON）" : "Download all storyboards (JSON)"}</a>
    </section>
  </article>;
}
