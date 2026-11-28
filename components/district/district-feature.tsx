import Image from "next/image";
import Link from "next/link";
import { districts } from "@/lib/district";
import { districtDesk, districtPath, districtPreset, districtTitle } from "@/lib/district-route";
import type { Locale } from "@/lib/site";
import styles from "./district.module.css";

function localizedPath(locale: Locale) {
  return (locale === "zh" ? "/zh" : "") + districtPath;
}

function districtHref(locale: Locale, study: (typeof districts)[number]) {
  return localizedPath(locale) + "?" + districtPreset + "=" + study.id + "#" + districtDesk;
}

export function DistrictArtwork({ priority = false }: { priority?: boolean }) {
  return <picture className={styles.art}>
    <source media="(max-width: 720px)" srcSet="/covers/district-workshop-small.webp"/>
    <Image src="/covers/district-workshop.webp" alt="" width={1200} height={800} unoptimized
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}/>
  </picture>;
}

export function DistrictFeature({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={styles.feature} aria-labelledby="district-feature-title">
    <div>
      <h2 id="district-feature-title">{districtTitle[locale]}</h2>
      <p>{zh ? "给街区铺路、种树、加连廊，切到暴雨或烈日，再看看谁走得通。" : "Lay paths, add shade and build a covered walk. Bring on the heat or the rain and see who can still get through."}</p>
      <Link className={styles.cta} href={localizedPath(locale)}>{zh ? "开始设计街区" : "Design a district"}</Link>
      <div className={styles.caseLinks}>{districts.map(study => <Link key={study.id} href={districtHref(locale, study)}>{study.title[locale]}</Link>)}</div>
    </div>
    <DistrictArtwork/>
  </section>;
}

export function DistrictEntry({ locale, id }: { locale: Locale; id: string }) {
  const study = districts.find(item => item.id === id);
  if (!study) return null;
  return <Link className={styles.entry} href={districtHref(locale, study)}>
    <strong>{study.title[locale]}</strong><span>{locale === "zh" ? "在街区设计台动手改图" : "Open this design in District Workshop"}</span>
  </Link>;
}
