import Image from "next/image";
import Link from "next/link";
import { ReadingGuide } from "@/components/reading-guide";
import { ReadingSurface } from "@/components/reading-surface";
import { archiveEssays, archiveStudies, fieldArchiveRecords } from "@/lib/field-archive-content";
import type { Locale } from "@/lib/site";
import { ArchivePairLink, FieldArchiveLab } from "./field-archive-lab";
import s from "./field-archive.module.css";

export function FieldArchiveCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const records = fieldArchiveRecords(locale);
  return <article id="field-archive-article" className={s.page}>
    <header className={s.hero}>
      <div className={s.heroInner}>
        <div>
          <Link href={`${prefix}/about`}>← {zh ? "关于我" : "About me"}</Link>
          <h1>{zh ? "作品与经历档案" : "Work & Notes Archive"}</h1>
          <p>{zh ? "从课程项目和实习，到新加坡的日常观察，再到赛车、数据和创作工具。按年份或主题查找，也可以把两项放在一起，看它们怎样处理相似的问题。" : "Explore course projects and internships alongside observations from Singapore and tools for racing, data and making. Browse by year or topic, or compare two records that approach a similar question."}</p>
          <a href="#archive-lab-title">{zh ? "浏览档案" : "Browse the archive"} ↓</a>
        </div>
        <figure>
          <Image src="/work/greenway/needs-to-goals.webp" alt={zh ? "康奈尔绿道项目从需求推导设计目标的图表" : "A diagram connecting needs to goals in the Cornell greenway project"} width={1485} height={831} unoptimized />
          <figcaption>
            <Link href={`${prefix}/work#project-greenway`}>{zh ? "绿道设计原作 · 康奈尔大学，2023 年" : "Original greenway study · Cornell, 2023"} ↗</Link>
          </figcaption>
        </figure>
      </div>
    </header>
    <ReadingSurface locale={locale} minutes={9}>
      <ReadingGuide locale={locale} kind="field-archive" />
      <div className={s.body}>
        <section aria-labelledby="archive-lab-title">
          <h2 id="archive-lab-title" tabIndex={-1} data-reading-section="">{zh ? "浏览与对照" : "Browse and compare"}</h2>
          <FieldArchiveLab locale={locale} records={records} comparisons={archiveStudies.map(study => ({ title: study[locale][0], ids: study.ids }))} />
        </section>
        <section aria-labelledby="archive-studies-title">
          <h2 id="archive-studies-title" tabIndex={-1} data-reading-section="">{zh ? "六组对照阅读" : "Six pairs to read together"}</h2>
          <div className={s.studies}>{archiveStudies.map(study => <article key={study.ids.join(",")}>
            <h3>{study[locale][0]}</h3>
            <p>{study[locale][1]}</p>
            <ul>{study.ids.map(id => {
              const record = records.find(item => item.id === id)!;
              return <li key={id}><Link href={prefix + record.href}>{record.title} ↗</Link></li>;
            })}</ul>
            <ArchivePairLink href={`${prefix}/explore/field-archive?compare=${encodeURIComponent(study.ids.join(","))}#archive-comparison`}>
              {zh ? "并排查看这两项" : "Compare these two records"} ↑
            </ArchivePairLink>
          </article>)}</div>
        </section>
        <section aria-labelledby="archive-essays-title">
          <h2 id="archive-essays-title" tabIndex={-1} data-reading-section="">{zh ? "三篇档案导读" : "Three archive essays"}</h2>
          <div className={s.essays}>{archiveEssays.map(essay => <article key={essay.ids.join(",")}>
            <h3>{essay[locale].title}</h3>
            {essay[locale].paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <ul>{essay.ids.map(id => {
              const record = records.find(item => item.id === id)!;
              return <li key={id}><Link href={prefix + record.href}>{record.title} ↗</Link></li>;
            })}</ul>
          </article>)}</div>
        </section>
      </div>
    </ReadingSurface>
  </article>;
}

export function FieldArchiveEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} aria-labelledby="field-archive-entry-title">
    <h2 id="field-archive-entry-title">{zh ? "作品与经历档案" : "Work & Notes Archive"}</h2>
    <p>{zh ? "按年份、类型和主题查找我的项目、随笔与工具。可以并排对照两项，再打开原作。" : "Find my projects, notes and tools by year, type and topic. Compare two records and open the original work."}</p>
    <Link href={`${zh ? "/zh" : ""}/explore/field-archive`}>{zh ? "打开档案" : "Open the archive"} ↗</Link>
  </section>;
}
