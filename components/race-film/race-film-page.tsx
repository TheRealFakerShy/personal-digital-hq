import Image from "next/image";
import Link from "next/link";
import { filmApi, filmCases, filmHref, filmIds, defaultFilmView, filmSource } from "@/lib/race-film";
import { raceFilmNote } from "@/lib/race-film-note";
import { filmDeck, filmPath, filmTitle } from "@/lib/race-film-entry";
import type { Locale } from "@/lib/site";
import { FilmConsole } from "./film-console";
import styles from "./race-film.module.css";

function FilmCover({ eager = false }: { eager?: boolean }) {
  return <picture className={styles.cover}>
    <source media="(max-width: 680px)" srcSet="/covers/race-film-small.webp" />
    <Image src="/covers/race-film.webp" width={1200} height={800} alt="" priority={eager} unoptimized />
  </picture>;
}

export function FilmEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={styles.entry} id="race-film-feature" data-race-entry="" aria-labelledby="race-film-feature-title">
    <div>
      <h2 id="race-film-feature-title">{filmTitle[locale]}</h2>
      <p>{filmDeck[locale]}</p>
      <Link href={(zh ? "/zh" : "") + filmPath}>{zh ? "选择一场比赛" : "Choose a race"} ↗</Link>
    </div>
    <FilmCover />
  </section>;
}

export function RaceFilmPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <article className={styles.page} data-film-page="">
    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <Link href={(zh ? "/zh" : "") + "/formula-1"}>← Formula 1</Link>
        <h1>{filmTitle[locale]}</h1>
        <p>{filmDeck[locale]}</p>
        <div className={styles.heroActions}>
          <a href="#film-console">{zh ? "开始回放" : "Start replay"}</a>
          <a href="#film-archive">{zh ? "三场比赛的看点" : "Explore the three races"}</a>
        </div>
      </div>
      <FilmCover eager />
    </header>
    <FilmConsole locale={locale} />
    <section id="film-archive" aria-labelledby="film-archive-title" className={styles.archive}>
      <h2 id="film-archive-title">{zh ? "三场比赛的看点" : "Three races to look closer at"}</h2>
      <div className={styles.archiveGrid}>{filmIds.map(id => {
        const study = filmCases[id];
        return <article key={id}>
          <h3>{study.label[locale]}</h3><p>{study.overview[locale]}</p>
          <ul>{study.chapters.map(chapter => <li key={chapter.lap}>
            <a href={filmHref({ ...defaultFilmView(id), lap: chapter.lap }, locale)}><strong>L{chapter.lap} · {chapter.title[locale]}</strong></a>
            <p>{chapter.copy[locale]}</p>
          </li>)}</ul>
          <a href={filmApi(id)}>{zh ? "本场数据（JSON）" : "Race data (JSON)"}</a>
        </article>;
      })}</div>
    </section>
    <section id="film-method" aria-labelledby="film-method-title" className={styles.method}>
      <h2 id="film-method-title">{zh ? "怎样读这张图" : "How to read the traces"}</h2>
      <p>{zh
        ? "累计时间差按同一圈号比较 B 的累计用时减 A 的累计用时。正值表示 A 较早通过该圈计时线。车辆被套圈时，图上的点仍然按各自完成的圈次对齐。过线名次以来源逐圈计时为准，完赛分类另见 JSON。"
        : "The elapsed gap subtracts A’s cumulative time from B’s for the same numbered lap. Positive means A crossed that timing line earlier. Lapped cars still align by their own completed lap counts. Lap positions come from the timing feed. Final classifications are available separately in JSON."}</p>
      <p>{zh
        ? "没有共同完整计时时，累计时间差留空。进站记录使用来源的进站圈和时长，包含该圈的圈速也照原值保留。它适合看换胎前后的实测变化。"
        : "The elapsed gap is blank when either cumulative time is incomplete. Stops use the reported lap and duration, and the original lap time remains visible on pit laps. This keeps the measured change around a stop inspectable."}</p>
      <p>{zh ? "数据经整理与对齐。来源：" : "Normalized and aligned timing data from "}
        <a href={filmSource.url}>{filmSource.name}</a> · <a href={filmSource.licenseUrl}>{filmSource.license}</a> · <time dateTime={filmSource.retrieved}>{filmSource.retrieved}</time>
      </p>
      <p><Link href={(zh ? "/zh" : "") + raceFilmNote.href}>{raceFilmNote[locale].title} ↗</Link></p>
    </section>
  </article>;
}
