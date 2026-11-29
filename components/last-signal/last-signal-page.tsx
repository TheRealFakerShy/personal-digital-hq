import Link from "next/link";
import { lastSignalApi, signalTitle } from "@/lib/last-signal";
import { evaluateSignalRoute, signalSampleRoute } from "@/lib/last-signal-model";
import { signalEndings, signalScenes } from "@/lib/last-signal-story";
import { lastSignalNotes } from "@/lib/last-signal-notes";
import type { Locale } from "@/lib/site";
import { LastSignalArt } from "./last-signal-feature";
import { LastSignalReader } from "./last-signal-reader";
import styles from "./last-signal.module.css";

export function LastSignalPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const sample = evaluateSignalRoute(signalSampleRoute)!;
  const ending = signalEndings[sample.ending!];
  return <article className={styles.page}>
    <header className={styles.hero}>
      <LastSignalArt priority />
      <div className={styles.heroContents}>
        <Link className={styles.back} href={prefix + "/explore"}>{zh ? "← 探索" : "← Explore"}</Link>
        <div>
          <p className={styles.genre}>{zh ? "原创互动小说 · 虚构港口" : "An original novella in an imagined harbour"}</p>
          <h1>{signalTitle[locale]}</h1>
          <p className={styles.deck}>{zh ? "22:38，雨刚小了一点。码头只剩一班渡轮，值班室最迟得在 23:40 决定它过不过海。" : "At 22:38 the rain eases. One ferry remains at the terminal. By 23:40 the dispatch booth must decide whether it crosses."}</p>
          <div className={styles.heroActions}>
            <a className={styles.primary} href="#last-signal-reader">{zh ? "接手夜班" : "Take the night shift"}</a>
            <a href="#last-signal-sample">{zh ? "读一条完整路线" : "Read a complete route"}</a>
          </div>
        </div>
        <p className={styles.heroFacts}>{zh ? "四章 / 每条路线十二次选择 / 五种结局" : "Four chapters / Twelve choices per route / Five endings"}</p>
      </div>
    </header>
    <LastSignalReader locale={locale} />
    <section className={styles.afterword} aria-labelledby="last-signal-afterword">
      <div>
        <h2 id="last-signal-afterword">{zh ? "码头故事之外" : "Beyond the ferry terminal"}</h2>
        <p>{zh ? "两篇札记，分别讲码头怎么运转，和选择怎样在几幕之后得到回应。" : "Two writing notes on how the terminal works and how an early choice can get an answer several scenes later."}</p>
        <ul className={styles.noteList}>{lastSignalNotes.map(note => <li key={note.slug}><Link href={prefix + note.href}>{note[locale].title}</Link><p>{note[locale].deck}</p></li>)}</ul>
      </div>
      <div>
        <details id="last-signal-sample" className={styles.instrument}>
          <summary>{zh ? "读一条完整路线 · 含一个结局" : "Read a complete route · reveals one ending"}</summary>
          <ol className={styles.sample}>{sample.steps.map(({ scene, choice }) => <li key={scene}>
            <h3>{signalScenes[scene].title[locale]}</h3>
            <p>{signalScenes[scene].text[locale]}</p>
            <p><strong>{choice.label[locale]}</strong> {choice.result[locale]}</p>
          </li>)}</ol>
          <h3>{ending.title[locale]}</h3>
          <p>{ending.text[locale]}</p>
        </details>
        <details className={styles.instrument}>
          <summary>{zh ? "故事数据 · 含全部结局" : "Story data · contains all endings"}</summary>
          <p><a href={lastSignalApi} download="last-signal.json">{zh ? "下载双语章节、选项和结局（JSON）" : "Download the bilingual scenes, choices and endings (JSON)"}</a></p>
        </details>
      </div>
    </section>
  </article>;
}
