import Link from "next/link";
import { ReadingGuide } from "@/components/reading-guide";
import { ReadingSurface } from "@/components/reading-surface";
import { dataStudioExamples } from "@/lib/data-studio-examples";
import type { Locale } from "@/lib/site";
import { DataStudioLab } from "./data-studio-lab";
import s from "./data-studio.module.css";

const studies = [
  {
    en: ["Which arrivals waited longest?", "Compare A_wait_s and B_wait_s across arrival_s. The two runs use the same arrivals and service times. Switch to a histogram to see whether the extra counter reduces only a few long waits or shifts the whole distribution."],
    zh: ["最长的等待发生在哪？", "以到达时间为横轴，对照 A、B 两组等待秒数。两次实验使用同一批顾客和服务时长。再切到直方图，看多开一个柜台是减少了少数长等待，还是让多数顾客都等得更短。"],
  },
  {
    en: ["When did the lead change?", "Plot A_minus_B_s by lap. A positive value means A has used more time than B. Compare the two jumps around the pit laps, then switch the value columns to A_running_s and B_running_s to inspect the running pace."],
    zh: ["优势在哪一圈转手？", "按圈画出 A_minus_B_s。正值代表 A 的累计用时比 B 多。先看两次进站附近的跳变，再换成 A_running_s 和 B_running_s，比较两套方案的行驶节奏。"],
  },
  {
    en: ["Where do the first laps diverge?", "Follow the speed traces of the first two cars in the Race Vault demo through the first car’s opening lap. Select a point around the first dip, then open the replay to see what both cars were doing at that time."],
    zh: ["两辆赛车从哪里拉开？", "用回放示例里第一辆车的首圈时长，对照前两辆车的速度。选中第一个低谷附近的数据点，再按时间回到赛车回放室，看看那一刻两辆车在做什么。"],
  },
  {
    en: ["How does speed vary around your circuit?", "Plot the Harbour Loop reference car against distance. Find where it loses speed before the infield, then open Circuit Workshop and move a control point. The reference driver follows the new layout when you generate another lap there."],
    zh: ["一圈里哪里需要提前收油？", "把港湾环线参考车的速度按距离铺开，找出它进内场前的减速区。回到赛道工坊挪动一个控制点，再生成参考圈，看看新线路把减速点推到了哪里。"],
  },
  {
    en: ["How many windows are worth attending?", "Plot A_caught_pct and B_caught_pct against windows. Switch to A_no_catch_pct and B_no_catch_pct to see how fast the chance of coming back empty falls. Change the prerequisite bite rate in the lab and send your own comparison here."],
    zh: ["多跑几个窗口，能多多少机会？", "以窗口数为横轴，比较 A、B 的累计成功率。再把纵轴换成 A_no_catch_pct 和 B_no_catch_pct，看看空手而归的概率下降多快。回实验台改前置鱼咬钩率，再把自己的数据送进来。"],
  },
];

export function DataStudioCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const examples = dataStudioExamples(locale);
  return <article id="data-studio-article" className={s.page}>
    <header className={s.hero}>
      <div className={s.heroInner}>
        <Link href={`${prefix}/explore`}>← {zh ? "探索" : "Explore"}</Link>
        <h1>{zh ? "数据画室" : "Data Studio"}</h1>
        <p>{zh ? "把一张表变成图，沿着数据点回到原始记录。从赛车和排队实验开始，或导入自己的 CSV。" : "Turn a table into a chart and follow a plotted point back to its source row. Start with racing and queue experiments, or bring your own CSV."}</p>
        <a href="#data-lab-title">{zh ? "开始画图" : "Start plotting"} ↓</a>
      </div>
    </header>
    <ReadingSurface locale={locale} minutes={8}>
      <ReadingGuide locale={locale} kind="data-studio" />
      <div className={s.body}>
        <section aria-labelledby="data-lab-title">
          <h2 id="data-lab-title" tabIndex={-1} data-reading-section="">{zh ? "画图与查表" : "Plot and inspect"}</h2>
          <DataStudioLab locale={locale} examples={examples} />
        </section>
        <section aria-labelledby="data-studies-title">
          <h2 id="data-studies-title" tabIndex={-1} data-reading-section="">{zh ? "五张表，五个问题" : "Five tables, five questions"}</h2>
          <div className={s.studies}>{studies.map((study, index) => <article key={examples[index].id}>
            <h3>{study[locale][0]}</h3>
            <Link href={prefix + examples[index].source} className={s.source}>{examples[index].name} ↗</Link>
            <p>{study[locale][1]}</p>
          </article>)}</div>
        </section>
        <section aria-labelledby="data-reading-title">
          <h2 id="data-reading-title" tabIndex={-1} data-reading-section="">{zh ? "把图读回原表" : "Read the chart back into the table"}</h2>
          <p>{zh ? "折线图适合观察随时间或距离的变化。横轴有重复值时，可以先切成散点图，查看同一位置上有多少记录。两列使用相同单位时，可放在同一张图里比较。" : "Use a line chart for changes over time or distance. When X values repeat, switch to a scatter plot to see how many observations share a position. Compare two columns on one chart when their units match."}</p>
          <p>{zh ? "直方图按同一套区间统计两列的记录数。把区间从 6 个调到 24 个，再看高峰是否还在原处。回到数据表核对空白值，避免把缺失的数据看成零。" : "The histogram counts both columns over shared intervals. Try six intervals and then twenty-four to see which peaks persist. Check missing cells in the table so a gap is never read as zero."}</p>
          <p>{zh ? "五套站内样例都来自模拟。图表保留原始行号，空白和非数值单独统计。导出的 CSV 保留当前筛选后的所有列，PNG 保留当前图表。" : "The five site datasets are simulated. Charts retain source row numbers and report blank or nonnumeric values separately. CSV export keeps all columns in the filtered selection, and PNG captures the current chart."}</p>
        </section>
      </div>
    </ReadingSurface>
  </article>;
}

export function DataStudioEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} aria-labelledby="data-studio-entry-title">
    <h2 id="data-studio-entry-title">{zh ? "数据画室" : "Data Studio"}</h2>
    <p>{zh ? "打开赛车或排队实验的数据，也可导入自己的表格。切换图表、筛选记录、对照原表，再把图和数据带走。" : "Open a racing or queue dataset or bring your own table. Switch chart types, filter rows, check the source data and export the result."}</p>
    <Link href={`${zh ? "/zh" : ""}/explore/data-studio`}>{zh ? "打开数据画室" : "Open Data Studio"} ↗</Link>
  </section>;
}
