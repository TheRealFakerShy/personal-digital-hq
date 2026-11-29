import Image from "next/image";
import Link from "next/link";
import { shiftCases, shiftGridDescription, shiftGridPath, shiftGridTitle, shiftIds, type ShiftId } from "@/lib/shift-grid";
import { shiftGridNotes } from "@/lib/shift-grid-notes";
import type { Locale } from "@/lib/site";
import { ShiftConsole } from "./shift-console";
import styles from "./shift-grid.module.css";

function ShiftCover({ eager = false }: { eager?: boolean }) {
  return <picture className={styles.cover}>
    <source media="(max-width: 680px)" srcSet="/covers/shift-grid-small.webp" />
    <Image src="/covers/shift-grid.webp" width={1200} height={800} alt="" unoptimized priority={eager} />
  </picture>;
}

export function ShiftGridEntry({ locale, puzzle }: { locale: Locale; puzzle?: ShiftId }) {
  const zh = locale === "zh";
  const selected = puzzle ? shiftCases[puzzle] : null;
  const href = (zh ? "/zh" : "") + shiftGridPath + (puzzle ? `?puzzle=${puzzle}#shift-console` : "");
  return <section id="shift-grid-feature" className={styles.feature} aria-labelledby="shift-grid-feature-title">
    <ShiftCover />
    <div>
      <h2 id="shift-grid-feature-title">{(selected?.title ?? shiftGridTitle)[locale]}</h2>
      <p>{(selected?.briefing ?? shiftGridDescription)[locale]}</p>
      <Link href={href}>{puzzle ? (zh ? "在调度台排这一班" : "Schedule this shift") : (zh ? "打开调度台" : "Open the schedule board")} ↗</Link>
    </div>
  </section>;
}

export function ShiftGridPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero}>
      <div>
        <Link href={prefix + "/explore"}>{zh ? "← 探索" : "← Explore"}</Link>
        <h1>{shiftGridTitle[locale]}</h1>
        <p>{shiftGridDescription[locale]}</p>
        <div className={styles.heroActions}>
          <a href="#shift-console">{zh ? "开始调度" : "Start scheduling"}</a>
          <a href="#shift-cases">{zh ? "翻看八道关卡" : "Read the eight puzzles"}</a>
        </div>
      </div>
      <ShiftCover eager />
    </header>
    <ShiftConsole locale={locale} />
    <section id="shift-cases" className={styles.cases} aria-labelledby="shift-cases-title">
      <h2 id="shift-cases-title">{zh ? "八道调度关卡" : "Eight shifts to schedule"}</h2>
      <div className={styles.caseGrid}>{shiftIds.map(id => {
        const puzzle = shiftCases[id];
        return <article key={id}>
          <h3>{puzzle.title[locale]}</h3>
          <p>{puzzle.briefing[locale]}</p>
          <p>{zh ? `${puzzle.tasks.length} 项任务 · 第 ${puzzle.horizon} 格截止` : `${puzzle.tasks.length} jobs · cutoff at ${puzzle.horizon}`}</p>
          <a href={`${prefix}${shiftGridPath}?puzzle=${id}#shift-console`}>{zh ? "进入这一关" : "Open this shift"} ↗</a>
          <details>
            <summary>{zh ? "展开规则和任务" : "Read rules and jobs"}</summary>
            <ul>{puzzle.tasks.map(task => <li key={task.title.en}>
              <strong>{task.title[locale]}</strong><span>{puzzle.lanes[task.lane][locale]} · {task.duration} · {task.release}–{task.due}</span>
              {!!task.after.length && <span>{zh ? "须先完成 " : "After "}{task.after.map(index => puzzle.tasks[index].title[locale]).join(zh ? "、" : ", ")}</span>}
            </li>)}</ul>
            <ul>{puzzle.closures.map(block => <li key={block.title.en}>{block.title[locale]} · {puzzle.lanes[block.lane][locale]} {block.start}–{block.end}</li>)}</ul>
            <Link href={prefix + puzzle.related.href}>{puzzle.related.title[locale]} ↗</Link>
          </details>
        </article>;
      })}</div>
    </section>
    <section className={styles.notes} aria-labelledby="shift-notes-title">
      <h2 id="shift-notes-title">{zh ? "排程之外" : "Beyond the schedule"}</h2>
      <p>{zh ? "这些关卡是原创情境。每个工位同时只能处理一项任务，任务一旦开始，中途连续进行。接手任务可以在前一项结束的同一时段开始。" : "These are original scenarios. A station handles one job at a time, and a job runs continuously once it starts. A dependent job may begin at the same moment its predecessor finishes."}</p>
      <ul>{shiftGridNotes.map(note => <li key={note.slug}><Link href={prefix + note.href}>{note[locale].title}</Link><p>{note[locale].deck}</p></li>)}</ul>
      <p><a href="/api/shift-grid.json" download="shift-grid.json">{zh ? "下载关卡与最优解（JSON）" : "Download puzzles and solutions (JSON)"}</a></p>
    </section>
  </article>;
}
