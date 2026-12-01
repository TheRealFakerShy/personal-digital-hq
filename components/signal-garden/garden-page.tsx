import Link from "next/link";
import type { Locale } from "@/lib/site";
import { gardenDescription, gardenHeight, gardenPath, gardenSpecimens, gardenTitle, gardenWidth, ruleCode, specimenSetup } from "@/lib/signal-garden";
import { GardenConsole } from "./garden-console";
import styles from "./garden.module.css";

function SeedArt({ cells, hero = false }: { cells: number[]; hero?: boolean }) {
  return <svg viewBox={`0 0 ${gardenWidth * 10} ${gardenHeight * 10}`} className={hero ? styles.heroArt : styles.seedArt} aria-hidden="true">
    <rect width="480" height="320" rx="12" fill="#071b1b"/>
    {cells.map((value, i) => value ? <rect key={i} x={(i % gardenWidth) * 10 + 1} y={Math.floor(i / gardenWidth) * 10 + 1} width="8" height="8" rx="2" fill={value === 1 ? "#8fffe0" : "#fead72"}/> : null)}
  </svg>;
}
export function GardenEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={styles.entry} id="signal-garden-feature" aria-labelledby="garden-entry-title">
    <div className={styles.entryArt} aria-hidden="true"><SeedArt cells={gardenSpecimens[1].cells}/></div>
    <div><p className={styles.kicker}>{zh ? "一小格，很多种未来" : "SMALL CELLS. MANY FUTURES."}</p><h2 id="garden-entry-title">{gardenTitle[locale]}</h2><p>{gardenDescription[locale]}</p><Link href={(zh ? "/zh" : "") + gardenPath + "#garden-console"}>{zh ? "种下你的第一格" : "Plant your first cell"}</Link></div>
  </section>;
}
export function GardenPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero}>
      <div><Link href={prefix + "/life"}>{zh ? "生活与随笔" : "Life & Notes"}</Link><p className={styles.kicker}>{zh ? "LJL / 生成艺术与微小世界" : "LJL / GENERATIVE ART & SMALL WORLDS"}</p><h1>{gardenTitle[locale]}</h1><p className={styles.deck}>{gardenDescription[locale]}</p><div className={styles.heroLinks}><a className={styles.primary} href="#garden-console">{zh ? "打开花园" : "Open the garden"}</a><a href="#garden-specimens">{zh ? "先看看六组种子" : "Meet the six seeds"}</a></div><p className={styles.heroMeta}>{zh ? "六组起点 · 四套规则 · 无数种亲手改写" : "Six beginnings · Four rules · Your next variation"}</p></div>
      <div className={styles.heroVisual}><div className={styles.orbit}/><SeedArt hero cells={gardenSpecimens[1].cells}/><span className={styles.heroCaption}>{zh ? "脉冲星 / 同一个起点，三个相位" : "PULSAR / ONE SEED, THREE PHASES"}</span></div>
    </header>
    <GardenConsole locale={locale}/>
    <section className={styles.specimens} id="garden-specimens" aria-labelledby="garden-specimens-title">
      <div className={styles.sectionHeading}><p className={styles.kicker}>{zh ? "标本簿" : "THE SEED LIBRARY"}</p><h2 id="garden-specimens-title">{zh ? "六组种子，六种追问" : "Six seeds. Six questions."}</h2><p>{zh ? "滑翔机、脉冲星和 R 五格图案是经典元胞自动机图案。这里的六组摆放与实验提问，为这片花园而写。" : "Gliders, pulsars and the R-pentomino are classic cellular-automaton patterns. These six arrangements and experiment prompts were composed for the garden."}</p></div>
      <div className={styles.specimenGrid}>{gardenSpecimens.map((item, i) => <article key={item.id}>
        <SeedArt cells={item.cells}/><div><span className={styles.specimenRule}>{ruleCode(specimenSetup(i).rule)}</span><h3>{item.title[locale]}</h3><p>{item.brief[locale]}</p><p className={styles.question}>{item.question[locale]}</p><a href={`${prefix}${gardenPath}?start=${i}#garden-console`}>{zh ? "从这组种子开始" : "Begin with this seed"}</a></div>
      </article>)}</div>
    </section>
    <section className={styles.reading} aria-labelledby="garden-reading-title">
      <div className={styles.readingLead}><p className={styles.kicker}>{zh ? "读懂这片微小世界" : "READ THE SMALL WORLD"}</p><h2 id="garden-reading-title">{zh ? "规则没有改变，画面一直在变。" : "The rules stay small. The picture keeps changing."}</h2></div>
      <div className={styles.readingBody}>
        <h3>{zh ? "每次只看八位邻居" : "Eight neighbours at a time"}</h3><p>{zh ? "每一格都观察周围八格，并与整张画布同步更新。B3/S23 表示：空白格恰有三个活跃邻居时新生；活跃格有两个或三个活跃邻居时存活。所有判断使用上一代的状态，因此从左往右画、从右往左画，计算结果相同。" : "Every cell observes its eight neighbours and updates with the whole field. B3/S23 means an empty cell is born with exactly three active neighbours; an active cell survives with two or three. Every decision uses the previous generation, so the update order cannot change the result."}</p>
        <h3>{zh ? "停着、往复，还是向前走" : "Still, repeating, travelling"}</h3><p>{zh ? "四格方块在生命游戏里可以保持不变；三格直线会在横竖两种形态之间往复；滑翔机则每四代移动一个对角格。活跃格数量相同，不代表画面相同。固定一个起点为 A，比较不同格数与时间轴，能看清变化在哪里。" : "A four-cell block can stay still in Life. A three-cell line alternates between horizontal and vertical. A glider moves one cell diagonally every four generations. Equal populations can hide different pictures. Pin a seed as A and use the cell-difference count alongside the timeline to locate the change."}</p>
        <h3>{zh ? "边界也是规则的一部分" : "The edge is part of the rule"}</h3><p>{zh ? "这块画布有 48 列、32 行。首尾相连时，越过右边缘会从左边继续，顶部与底部也相连；关闭后，画布外永远空白。同一个图案在碰到边缘后，可能走向完全不同的结果。播放覆盖第 0 到 256 代，任意一帧都可以成为下一次生长的起点。" : "The field has 48 columns and 32 rows. With connected edges, the right side meets the left and the top meets the bottom. With a closed border, everything outside stays empty. The same pattern can take a different course after reaching an edge. Explore generations 0 through 256, then use any frame as the seed of another run."}</p>
        <h3>{zh ? "给信号一个冷却期" : "Give the signal a cooling phase"}</h3><p>{zh ? "Seeds 与 Brian’s Brain 都在恰有两个活跃邻居时新生。Seeds 的活跃格下一代就清空；Brian’s Brain 的活跃格先冷却一代，不能立刻被再次触发。冷却格用第二种颜色表示。把「信号经过之后」固定为 A，再切换规则，就能对照这一个步骤的影响。" : "Seeds and Brian’s Brain both create a cell with exactly two active neighbours. In Seeds, an active cell becomes empty in the next generation. In Brian’s Brain, it cools for a generation and cannot be triggered immediately. The second colour marks cooling cells. Pin “After the signal” as A, then switch rules to isolate that extra step."}</p>
        <div className={styles.sources}><h3>{zh ? "规则与格式参考" : "Rule and format references"}</h3><p>{zh ? "演化规则参考 Golly 的 Generations 文档；RLE 导入与导出采用其中的双态及三态记法。" : "The rule descriptions follow Golly’s Generations documentation. RLE imports and exports use its two-state and three-state notation."}</p><a href="https://golly.sourceforge.io/Help/Algorithms/Generations.html" target="_blank" rel="noreferrer">Golly · Generations</a><a href="https://golly.sourceforge.io/Help/formats.html" target="_blank" rel="noreferrer">Golly · RLE</a><a href="/api/signal-garden.json" download>{zh ? "六组种子与规则（JSON）" : "Six seeds and rules (JSON)"}</a></div>
      </div>
    </section>
    <nav className={styles.connections} aria-label={zh ? "继续创作" : "Continue creating"}>
      <Link href={prefix + "/life/orbit-studio"}><span>{zh ? "从格子走向曲线" : "From cells to curves"}</span><strong>{zh ? "轨迹绘图室" : "Orbit Studio"}</strong><p>{zh ? "让旋转的向量带着笔走，留下另一种生成艺术。" : "Let rotating vectors guide a pen into another kind of generative artwork."}</p></Link>
      <Link href={prefix + "/life/frame-studio"}><span>{zh ? "从生长走向构图" : "From growth to composition"}</span><strong>{zh ? "城市取景室" : "City Frame Studio"}</strong><p>{zh ? "重新取景、调色，并排比较同一幅场景的两种呈现。" : "Reframe, grade and compare two interpretations of the same scene."}</p></Link>
    </nav>
  </article>;
}
