import Image from "next/image";
import Link from "next/link";
import { frameDeck, framePath, frameScenes, frameTitle } from "@/lib/frame-studio";
import type { Locale } from "@/lib/site";
import styles from "./frame-studio.module.css";

export function FrameCover({ priority = false }: { priority?: boolean }) {
  const { image, width, height } = frameScenes.crossing;
  return <picture className={styles.cover}>
    <source media="(max-width: 680px)" srcSet="/frame-studio/crossing-small.webp" />
    <Image src={image} width={width} height={height} alt="" unoptimized priority={priority} />
  </picture>;
}

export function FrameStudioFeature({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section id="frame-studio-feature" aria-labelledby="frame-studio-feature-title" className={styles.feature}>
    <div className={styles.featureArt}><FrameCover /><div aria-hidden="true" /></div>
    <div className={styles.featureCopy}>
      <h2 id="frame-studio-feature-title">{frameTitle[locale]}</h2>
      <p>{frameDeck[locale]}</p>
      <Link href={(zh ? "/zh" : "") + framePath}>{zh ? "打开取景室" : "Open the frame studio"} <span aria-hidden="true">↗</span></Link>
    </div>
  </section>;
}
