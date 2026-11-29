import Image from "next/image";
import Link from "next/link";
import { encodeFrameRecipe, frameApi, frameDeck, framePath, frameSceneIds, frameScenes, frameTitle } from "@/lib/frame-studio";
import { frameStudioNotes } from "@/lib/frame-studio-notes";
import type { Locale } from "@/lib/site";
import { FrameEditor } from "./frame-editor";
import { FrameCover } from "./frame-studio-feature";
import styles from "./frame-studio.module.css";

export function FrameStudioPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <Link href={prefix + "/life"}>{zh ? "← 生活与随笔" : "← Life & Notes"}</Link>
        <h1>{frameTitle[locale]}</h1>
        <p>{frameDeck[locale]}</p>
        <nav aria-label={zh ? "取景室导航" : "Studio navigation"}>
          <a href="#frame-editor">{zh ? "开始取景" : "Start framing"}</a>
          <a href="#frame-studies">{zh ? "看取景手记" : "Read the field studies"}</a>
        </nav>
      </div>
      <div className={styles.heroArt}><FrameCover priority /><div aria-hidden="true" /></div>
    </header>
    <FrameEditor locale={locale} />
    <section id="frame-studies" className={styles.studies} aria-labelledby="frame-studies-title">
      <header>
        <h2 id="frame-studies-title">{zh ? "五幅图，十种看法" : "Five scenes, ten studies"}</h2>
        <p>{zh ? "配图为站内创作的示意场景。每幅图附两种取景思路，可以直接打开对应构图。" : "These site-made illustrations each have two framing studies. Open either one in the editor."}</p>
      </header>
      <div className={styles.studyGrid}>{frameSceneIds.map(id => {
        const scene = frameScenes[id];
        return <article key={id}>
          <Image src={scene.image} alt={scene.alt[locale]} width={scene.width} height={scene.height} unoptimized loading="lazy" />
          <div>
            <h3>{scene.label[locale]}</h3>
            <p>{scene.description[locale]}</p>
            <ul>{scene.studies.map(study => <li key={study.label.en}>
              <a href={`${prefix}${framePath}?frame=${encodeFrameRecipe({ ...study.settings, scene: id })}#frame-editor`}>{study.label[locale]}</a>
              <p>{study.description[locale]}</p>
            </li>)}</ul>
            <Link href={prefix + scene.href}>{scene.related[locale]} <span aria-hidden="true">↗</span></Link>
          </div>
        </article>;
      })}</div>
    </section>
    <section className={styles.notes} aria-labelledby="frame-notes-title">
      <h2 id="frame-notes-title">{zh ? "取景之外" : "Beyond the frame"}</h2>
      <ul>{frameStudioNotes.map(note => <li key={note.slug}>
        <Link href={prefix + note.href}>{note[locale].title}</Link><p>{note[locale].deck}</p>
      </li>)}</ul>
      <p><a href={frameApi} download="frame-studio.json">{zh ? "下载五幅图的构图配方（JSON）" : "Download the scene recipes (JSON)"}</a></p>
      <noscript><p>{zh ? "可以直接阅读五组取景手记。启用脚本后可调整画框、切换调色与导出 PNG。" : "Read the five studies on this page. Enable JavaScript to adjust the crop, switch tones and export a PNG."}</p></noscript>
    </section>
  </article>;
}
