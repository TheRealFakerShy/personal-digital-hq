import Link from "next/link";
import { learningStops } from "@/lib/learning-atlas";
import type { Locale } from "@/lib/site";
import { LearningAtlas } from "./learning-atlas";
import styles from "./learning-atlas.module.css";

export function LearningAtlasCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article id="learning-atlas">
    <header className={styles.hero}>
      <div className={styles.inner}>
        <Link href={prefix + "/about"}>← {zh ? "关于我" : "About me"}</Link>
        <h1>{zh ? "求学地图" : "Learning Atlas"}</h1>
        <p>{zh ? "从布卢明顿的信息学，到伊萨卡的系统工程，再到新加坡的管理学。沿着一个问题走，看看三段学习各留下了什么。" : "Informatics in Bloomington, systems engineering in Ithaca, and management in Singapore. Follow one question through the work each stage left behind."}</p>
        <ol className={styles.itinerary}>{learningStops.map(stop => <li key={stop.period}>
          <span>{stop.period}</span><strong>{stop.place[locale]}</strong><span>{stop.field[locale]}</span>
        </li>)}</ol>
      </div>
    </header>
    <div className={styles.inner}>
      <LearningAtlas locale={locale} />
      <section className={styles.reflection} aria-labelledby="learning-next">
        <h2 id="learning-next">{zh ? "最后一节课之后" : "After the last class"}</h2>
        <p>{zh ? "11 月 12 日，新加坡国立大学这段学习的最后一节课结束了。回头翻开三段求学留下的材料，有些问题从一开始就跟着我：谁会用这套东西？凭什么选这一版？交出去以后，别人还能不能接着做？" : "My last class at NUS ended on 12 November 2026. Looking back through the work from these three chapters, a few questions keep surfacing. Who will use this? What supports this version? Can someone else carry it forward once I hand it over?"}</p>
        <p>{zh ? "把学生时代留在这里的一种办法，是让项目继续被打开。先挑一张图、一份原型或一段随笔，从当时留下的东西开始读。" : "One way to keep that part of life close is to keep the work open. Pick a figure, a prototype or a field note and start with something the project left behind."}</p>
        <nav className={styles.links} aria-label={zh ? "继续阅读" : "Further reading"}>
          <Link href={prefix + "/life/singapore"}>{zh ? "在新加坡的这一年" : "The Singapore chapter"} ↗</Link>
          <Link href={prefix + "/explore/field-archive"}>{zh ? "作品与经历档案" : "Work & Notes Archive"} ↗</Link>
        </nav>
      </section>
    </div>
  </article>;
}

export function LearningAtlasEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={styles.entry} aria-labelledby="learning-atlas-entry">
    <h2 id="learning-atlas-entry">{zh ? "求学地图" : "Learning Atlas"}</h2>
    <p>{zh ? "布卢明顿、伊萨卡、新加坡。从五个问题出发，翻开三段求学留下的作品。" : "Bloomington, Ithaca, Singapore. Five questions lead back to the work from three stages of study."}</p>
    <Link href={(zh ? "/zh" : "") + "/explore/learning-atlas"}>{zh ? "打开求学地图" : "Open the Learning Atlas"} ↗</Link>
  </section>;
}
