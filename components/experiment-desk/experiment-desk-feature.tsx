import Image from "next/image";
import Link from "next/link";
import { deskAnchor, deskPath, deskTitle } from "@/lib/experiment-record";
import type { Locale } from "@/lib/site";
import styles from "./experiment-desk.module.css";

export function ExperimentArt({ priority = false }: { priority?: boolean }) {
  return <picture className={styles.art}>
    <source media="(max-width: 720px)" srcSet="/covers/experiment-desk-small.webp"/>
    <Image src="/covers/experiment-desk.webp" alt="" width={1200} height={800} unoptimized
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}/>
  </picture>;
}

export function ExperimentFeature({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const path = (zh ? "/zh" : "") + deskPath;
  return <section className={styles.feature} aria-labelledby="desk-feature-title">
    <div>
      <h2 id="desk-feature-title">{deskTitle[locale]}</h2>
      <p>{zh ? "把两次实验放在一起，看完差多少，再回到原工具重跑。" : "Place two runs side by side, check what changed, then reopen either one in its original studio."}</p>
      <Link className={styles.cta} href={path}>{zh ? "进入实验对照台" : "Open Experiment Desk"}</Link>
      <ul>
        <li><Link href={path + "?example=lunch#" + deskAnchor}>{zh ? "午市增援以后，最后一单提前了几拍？" : "How much sooner does the last café order finish?"}</Link></li>
        <li><Link href={path + "?example=pit#" + deskAnchor}>{zh ? "只看速度，维修墙会怎样叫车进站？" : "What pit call wins when pace is the only priority?"}</Link></li>
      </ul>
    </div>
    <ExperimentArt/>
  </section>;
}
