import Link from "next/link";
import { districts } from "@/lib/district";
import { districtNotes } from "@/lib/district-notes";
import { districtApi, districtDescription, districtDesk, districtTitle } from "@/lib/district-route";
import type { Locale } from "@/lib/site";
import { DistrictArtwork } from "./district-feature";
import { DistrictLab } from "./district-lab";
import styles from "./district.module.css";

export function DistrictPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero}>
      <DistrictArtwork priority/>
      <div>
        <Link href={prefix + "/explore"}>{zh ? "探索" : "Explore"}</Link>
        <h1>{districtTitle[locale]}</h1>
        <p>{districtDescription[locale]}</p>
        <a className={styles.cta} href={"#" + districtDesk}>{zh ? "打开地图" : "Open the map"}</a>
      </div>
    </header>
    <DistrictLab locale={locale}/>
    <noscript><section className={styles.sources}>
      <h2>{zh ? "三个街区的设计任务" : "Three district design briefs"}</h2>
      {districts.map(study => <div key={study.id}><h3>{study.title[locale]}</h3><p>{study.brief[locale]}</p></div>)}
    </section></noscript>
    <section className={styles.sources} aria-labelledby="district-method">
      <h2 id="district-method">{zh ? "读懂地图" : "Read the map"}</h2>
      <p>{zh ? "选定一种地块工具，再点选地图。用键盘时，可用方向键移动，按回车或空格落笔。A、B、C 和建筑占用的地块固定。铺了新地块才花预算，还原后这笔费用会退回。" : "Choose a terrain tool and select a cell. With a keyboard, move through the map with arrow keys and press Enter or Space to apply it. A, B, C and building cells stay fixed. Replacing an original cell costs credits. Restoring it returns those credits."}</p>
      <p>{zh ? "普通步道每格 2 个步行单位，台阶每格 1 个。暴雨时低洼通道关闭，有盖连廊能挡雨。晴热时，树荫和连廊都能减少曝晒。优先遮蔽时，每经过一格无遮蔽地块，路线搜索会额外计 3 个单位。地图单独显示实际步行代价与无遮蔽格数。" : "Most paths cost two walk units per cell. Steps cost one. A downpour closes low crossings, and covered walks keep rain off that part of the route. Trees and covered walks both shade a hot walk. The shelter preference adds three units per exposed cell to the path search. The map reports walking cost and exposure separately."}</p>
      <p>{zh ? "设计任务验收会在步行单位和无遮蔽格数的上限内寻找可行路线。下凹绿地按预留地块计数。街区、天气和费用使用演练设定，封面为生成插图。" : "Brief checks look for a feasible route within both limits. Rain gardens count as land set aside. Districts, weather and budgets are illustrative inputs, and the cover is a generated illustration."}</p>
      <p><a href={districtApi}>{zh ? "下载三份设计任务与地块规则（JSON）" : "Download the design briefs and terrain rules (JSON)"}</a></p>
    </section>
    <section className={styles.sources} aria-labelledby="district-reading">
      <h2 id="district-reading">{zh ? "从街区回到原作" : "From the block to the original work"}</h2>
      <div className={styles.sourceGrid}>{districts.map(study => <Link key={study.id} href={prefix + study.source}><strong>{study.sourceLabel[locale]}</strong><span>{study.title[locale]}</span></Link>)}</div>
      <ul>{districtNotes.map(note => <li key={note.slug}><Link href={prefix + note.href}>{note[locale].title}</Link></li>)}</ul>
    </section>
  </article>;
}
