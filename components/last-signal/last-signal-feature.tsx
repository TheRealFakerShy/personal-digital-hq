import Image from "next/image";
import Link from "next/link";
import { lastSignalPath, signalDescription, signalTitle } from "@/lib/last-signal";
import type { Locale } from "@/lib/site";
import styles from "./last-signal.module.css";

export function LastSignalArt({ priority = false, sizes = "100vw" }: { priority?: boolean; sizes?: string }) {
  return <picture className={styles.art}>
    <source media="(max-width: 720px)" srcSet="/covers/last-signal-small.webp" />
    <Image src="/covers/last-signal.webp" alt="" width={1200} height={800} sizes={sizes} priority={priority} unoptimized />
  </picture>;
}

export function LastSignalFeature({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section id="last-signal-feature" className={styles.invite} aria-labelledby="last-signal-feature-title">
    <div className={styles.inviteImage}><LastSignalArt sizes="(max-width: 720px) 100vw, 60vw" /><span aria-hidden="true">22:38</span></div>
    <div className={styles.inviteCopy}>
      <p>{zh ? "原创互动小说" : "An original interactive novella"}</p>
      <h2 id="last-signal-feature-title">{signalTitle[locale]}</h2>
      <p>{signalDescription[locale]}</p>
      <Link href={(zh ? "/zh" : "") + lastSignalPath}>{zh ? "走进值班室" : "Enter the dispatch booth"} <span aria-hidden="true">↗</span></Link>
    </div>
  </section>;
}
