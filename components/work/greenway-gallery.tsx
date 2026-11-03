import Link from "next/link";
import { FrontierControls } from "@/components/work/frontier-controls";
import { frontierOptions } from "@/lib/greenway-frontier";
import { ScreenshotViewer } from "@/components/work/screenshot-viewer";
import type { Locale } from "@/lib/site";

import { greenwayPlates as plates } from "@/lib/greenway-plates";


function FrontierExercise({ locale }: { locale: Locale }) {
  const zh = locale === "zh";

  return (
    <section id="greenway-frontier" className="greenway-frontier-exercise" aria-labelledby="greenway-frontier-title">
      <header>
        <p className="eyebrow">{zh ? "读图练习 / 本站示例" : "READING EXERCISE / WORKED EXAMPLE"}</p>
        <h3 id="greenway-frontier-title">{zh ? "三个候选，能先排除哪个？" : "Which of three options can you rule out?"}</h3>
        <p>{zh
          ? "回看原图：向右，模型满意度更高；向下，模型成本更低。下面用三组虚构数字练习同样的比较。成本用示例单位表示，满意度是示例评分。"
          : "Look back at the original figure. Right means higher modelled satisfaction. Down means lower modelled cost. Practise the same comparison with three invented options, using illustrative cost units and satisfaction scores."}</p>
      </header>
      <ul className="greenway-frontier-options">
        {frontierOptions.map(({ id, cost, performance }) => (
          <li key={id}>
            <strong>{zh ? `方案 ${id}` : `Option ${id}`}</strong>
            <dl>
              <div><dt>{zh ? "成本" : "Cost"}</dt><dd>{cost}</dd></div>
              <div><dt>{zh ? "满意度" : "Satisfaction"}</dt><dd>{performance}</dd></div>
            </dl>
          </li>
        ))}
      </ul>
      <FrontierControls locale={locale} />
      <noscript><style>{".greenway-frontier-controls { display: none; }"}</style><p>{zh ? "启用 JavaScript 可调整门槛。也可以直接展开下面的算例。" : "Enable JavaScript to adjust the limits, or open the worked examples below."}</p></noscript>
      <div className="greenway-drawers">
        <details>
          <summary><strong>{zh ? "先做两两比较" : "Compare the options in pairs"}</strong><span>{zh ? "查看哪些方案值得留下" : "See which options survive"} ＋</span></summary>
          <div className="greenway-frontier-answer">
            <p>{zh
              ? "A 与 C 的满意度都是 4，A 少花 18 个成本单位，所以 A 支配 C。B 也比 C 便宜，满意度还高 1 分。只按这两项比较，可以先排除 C。"
              : "A and C both score 4, but A costs 18 units less, so A dominates C. B also costs less than C and scores one point higher. On these two measures, you can rule out C."}</p>
            <p>{zh
              ? "A 与 B 则各有优势。选 B 要多花 12 个成本单位，换来 1 分满意度。两个方案都留在这组候选的帕累托前沿，决定还要往下做。"
              : "A and B each have an advantage. B costs 12 more units and gains one point of satisfaction. Both sit on the Pareto frontier for these three options, leaving a decision to make."}</p>
          </div>
        </details>
        <details>
          <summary><strong>{zh ? "再带着约束做选择" : "Make a choice under constraints"}</strong><span>{zh ? "查看预算和门槛怎样改变结果" : "See what budget and minimum score change"} ＋</span></summary>
          <div className="greenway-frontier-answer">
            <p>{zh
              ? "预算最多 65，三者中只有 A 可行。满意度至少要 5，则只有 B 达标。两条约束同时成立时，三个方案都不可行，此时要重新生成候选，或与决策者确认哪一条约束有调整空间。"
              : "With a budget cap of 65, only A is feasible. With a minimum satisfaction score of 5, only B qualifies. Apply both constraints and none qualify. Generate more candidates or ask the decision maker which constraint has room to move."}</p>
            <p>{zh
              ? "回到原报告，可以继续问两件事：满意度把哪些人的需要算了进去？如果某项输入变化，眼下的成本或评分优势还能保住吗？下面两张原图分别提供了追查的起点。"
              : "Back in the report, ask whose needs contribute to satisfaction and whether the advantage survives a change in the inputs. The next two original figures offer starting points for those questions."}</p>
          </div>
        </details>
      </div>
    </section>
  );
}

export function GreenwayGallery({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  function image(plate: typeof plates[number]) { return <ScreenshotViewer src={`/work/greenway/${plate.id}.webp`} alt={plate[locale].alt} label={zh ? "放大原图" : "Enlarge original figure"} closeLabel={zh ? "关闭原图" : "Close figure"} originalLabel={zh ? "单独打开图像" : "Open image separately"} priority={false} width={plate.width} height={plate.height}/>; }
  return <section className="greenway-gallery" aria-labelledby="greenway-gallery-title"><header><p className="eyebrow">ORIGINAL PLATES / CORNELL / 17 MAY 2023</p><h2 id="greenway-gallery-title" tabIndex={-1} data-reading-section="">{zh ? "把原作展开，看看分析怎样往前走。" : "Open the figures. Follow the analysis."}</h2><p>{zh ? "从需要出发，生成候选，再检查比较结果。三张团队原图，把文字里的过程接得更具体。" : "Start with needs, generate candidates, then question the comparison. Three original team figures give the written account a closer view."}</p></header>
    <figure className="greenway-featured"><div className="greenway-plate">{image(plates[0])}</div><figcaption><p className="eyebrow">{plates[0].figure} / {zh ? "原报告第" : "REPORT PP."} {plates[0].page} {zh ? "页" : ""}</p><h3>{plates[0][locale].title}</h3><p>{plates[0][locale].body}</p><blockquote>{plates[0][locale].question}</blockquote><p className="greenway-qualification">{zh ? "报告使用生成架构与模拟问卷输入。图中的位置是课程模型结果，不能直接当作某条现实绿道的效果。" : "The report uses generated architectures and simulated survey inputs. Positions in this plot are course-model results, rather than measured effects of an actual greenway."}</p></figcaption></figure>
    <FrontierExercise locale={locale}/>
    <div className="greenway-drawers">{plates.slice(1).map(plate => <details key={plate.id}><summary><span className="eyebrow">{plate.figure} / {zh ? "第" : "P."} {plate.page} {zh ? "页" : ""}</span><strong>{plate[locale].title}</strong><span>{zh ? "展开原图与导读" : "Open the figure and commentary"} ＋</span></summary><figure><div className="greenway-plate">{image(plate)}</div><figcaption><p>{plate[locale].body}</p><blockquote>{plate[locale].question}</blockquote></figcaption></figure></details>)}</div>
    <footer><Link href={`${prefix}/exhibition#piece=greenway-cost-performance&with=kopi-monday&view=compare`}>{zh?"进入展厅，把模型原图与界面并排看":"Compare the model figure with an interface in the exhibition"} ↗</Link><p>{zh ? "来源：《Pedestrian Greenway Optimization System》团队报告，SYSEN 5400，2023 年 5 月 17 日。页码按原报告标注；图 3.9 的图像与标题分列第 34、35 页。图像保留英文原作，中文为本站导读。" : "Source: Pedestrian Greenway Optimization System team report, SYSEN 5400, 17 May 2023. Page numbers follow the original report; Figure 3.9 spans the image on p. 34 and caption on p. 35. Figure labels retain the English original; commentary is authored for this site."}</p><Link href={`${prefix}/work#project-greenway`}>{zh ? "对照我的参与与项目复盘" : "Read my contribution and retrospective"} ↗</Link><Link href={`${prefix}/work/evidence-studio`}>{zh ? "换到 Kopi，试试不同决定需要哪些材料" : "Try how different decisions need different evidence in Kopi"} ↗</Link></footer>
  </section>;
}
