"use client";

import { useState } from "react";
import { oneOrMore, sampleCount, sampleExamples, wilsonInterval } from "@/lib/fishing-sample";
import { useHydrated } from "@/lib/use-hydrated";
import { saveBrowserFile } from "@/lib/browser-download";
import type { Locale } from "@/lib/site";
import styles from "./sample-confidence.module.css";

export function SampleConfidence({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const [windows, setWindows] = useState("20");
  const [successes, setSuccesses] = useState("4");
  const [future, setFuture] = useState(6);
  const n = sampleCount(windows);
  const x = sampleCount(successes);
  const interval = n === null || x === null ? null : wilsonInterval(x, n);
  const format = new Intl.NumberFormat(zh ? "zh-CN" : "en", { style: "percent", maximumFractionDigits: 1 });
  const percent = (value: number) => format.format(value);
  const assumptions = zh
    ? "按可比、独立且成功概率相同的窗口计算。每个窗口只记是否至少上鱼一次。"
    : "Assume comparable, independent windows with one shared success probability. Each window counts once according to whether it produced at least one landing.";
  const memo = interval ? [
    zh ? "# 窗口样本手记" : "# Window sample notebook", "",
    `${x} / ${n}`, assumptions, "",
    (zh ? "观测比例" : "Observed rate") + ": " + percent(interval.observed),
    "Wilson 95%: " + percent(interval.lower) + " – " + percent(interval.upper),
    "", (zh ? "后续窗口敏感性演算" : "Sensitivity across future windows") + ": " + future,
    ...[interval.lower, interval.observed, interval.upper].map(rate => "p=" + percent(rate) + " → " + percent(oneOrMore(rate, future))),
    "", "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm", "",
  ].join("\n") : "";

  return (
    <section id="fishing-sample" className={styles.lab} aria-labelledby="fishing-sample-title">
      <header>
        <p className="eyebrow">{zh ? "从计数到区间 / 样本实验" : "FROM COUNTS TO INTERVALS / SAMPLE LAB"}</p>
        <h2 id="fishing-sample-title" tabIndex={-1} data-reading-section="">{zh ? "同样是 20%，有多稳？" : "The same 20%. How much does it tell you?"}</h2>
        <p>{zh ? "一次成功、五个窗口，和二十次成功、一百个窗口，观测比例都是 20%。先换三组算例，再试一组你记录完整的窗口。" : "One successful window out of five and twenty out of a hundred both give 20%. Compare three examples, then try a complete set of your own comparable records."}</p>
      </header>
      <div className={styles.presets} role="group" aria-label={zh ? "比较样本量" : "Compare sample sizes"}>
        {sampleExamples.map(item => (
          <button key={item.windows} type="button" disabled={!ready}
            aria-pressed={windows === String(item.windows) && successes === String(item.successes)}
            onClick={() => { setWindows(String(item.windows)); setSuccesses(String(item.successes)); }}>
            {item.successes} / {item.windows} · 20%
          </button>
        ))}
      </div>
      <div className={styles.inputs}>
        <label>{zh ? "记录完整的可比窗口数" : "Comparable windows with complete records"}
          <input type="text" inputMode="numeric" maxLength={5} disabled={!ready} value={windows}
            onChange={event => setWindows(event.currentTarget.value)} />
        </label>
        <label>{zh ? "其中至少上鱼一次的窗口数" : "Windows with at least one landing"}
          <input type="text" inputMode="numeric" maxLength={5} disabled={!ready} value={successes}
            onChange={event => setSuccesses(event.currentTarget.value)} />
        </label>
      </div>
      <p className={styles.assumptions}>{assumptions}</p>
      {!interval ? <p role="alert">{zh ? "总窗口数需为 1–10000 的整数，成功窗口数需介于 0 和总数之间。" : "Enter 1–10000 total windows and an integer success count between zero and the total."}</p> : <>
        <div className={styles.result} role="status" aria-atomic="true">
          <p>{zh ? "观测比例" : "Observed rate"} · <strong>{percent(interval.observed)}</strong></p>
          <p>{zh ? "Wilson 95% 置信区间" : "Wilson 95% confidence interval"} · <strong>{percent(interval.lower)} – {percent(interval.upper)}</strong></p>
        </div>
        <div className={styles.axis} aria-hidden="true">
          <span className={styles.interval} style={{ left: interval.lower * 100 + "%", width: (interval.upper - interval.lower) * 100 + "%" }} />
          <span className={styles.point} style={{ left: interval.observed * 100 + "%" }} />
        </div>
        <div className={styles.ends} aria-hidden="true"><span>0%</span><span>100%</span></div>
        <section className={styles.projection} aria-labelledby="sample-sensitivity-title">
          <h3 id="sample-sensitivity-title">{zh ? "把不确定性带到后面几窗。" : "Carry the uncertainty into later windows."}</h3>
          <label>{zh ? "后续参加的窗口数" : "Future windows attended"} <strong>{future}</strong>
            <input type="range" min="1" max="30" value={future} disabled={!ready} onChange={event => setFuture(event.currentTarget.valueAsNumber)} />
          </label>
          <p>{zh ? "分别把区间下端、观测比例和区间上端当作假设成功率，用 1 − (1 − p)ⁿ 计算至少成功一次。三项用于比较对 p 的敏感程度。" : "Use the lower endpoint, observed rate and upper endpoint as three assumed values of p. Calculate at least one success using 1 − (1 − p)ⁿ to compare sensitivity to p."}</p>
          <dl className={styles.three}>
            {[interval.lower, interval.observed, interval.upper].map((rate, i) => (
              <div key={i}>
                <dt>{(zh ? ["取区间下端", "取观测比例", "取区间上端"] : ["Lower endpoint", "Observed rate", "Upper endpoint"])[i]} · p={percent(rate)}</dt>
                <dd>{percent(oneOrMore(rate, future))}</dd>
              </div>
            ))}
          </dl>
          <p>{zh ? "这些是三个假设下的演算结果，未来某一批窗口的实际表现仍会波动。" : "These are calculations under three assumptions. Outcomes in a particular future batch can still vary."}</p>
        </section>
        <button type="button" className={styles.download} disabled={!ready} onClick={() => saveBrowserFile(memo, "fishing-window-sample-" + locale + ".md", "text/markdown;charset=utf-8")}>{zh ? "下载这组计算" : "Download this calculation"} ↓</button>
      </>}
      <details className={styles.guide}>
        <summary>{zh ? "怎样准备一组能比较的记录？" : "What makes the records comparable?"}</summary>
        <ol>
          <li>{zh ? "先写清样本单位：从到场开始算一个窗口，不把同一窗口里的多杆混成多个窗口。" : "Define the unit first. One attended window stays one window, even if you cast several times."}</li>
          <li>{zh ? "把成功和未成功的窗口一起记录。只挑有截图或记忆深刻的那几次，会改变样本。" : "Include successful and unsuccessful windows. Keeping only memorable sessions changes the sample."}</li>
          <li>{zh ? "方法、目标或准备明显改变时，先分组比较，再决定是否适合合并。" : "When the target, method or preparation changes substantially, inspect separate groups before pooling them."}</li>
        </ol>
      </details>
      <details className={styles.guide}>
        <summary>{zh ? "区间怎样解释？" : "How should you read the interval?"}</summary>
        <p>{zh ? "95% 指这套区间方法在重复抽样下的覆盖目标。Wilson 是近似方法，实际覆盖会随样本量和真实成功率变化。一次算出的区间有助于呈现估计精度；0 次成功也不必把真实成功率定为 0。" : "The 95% refers to a repeated-sampling coverage target for the interval procedure. Wilson is approximate, so actual coverage varies with sample size and the true rate. The interval helps express precision; zero observed successes does not fix the true probability at zero."}</p>
        <a href="https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm" target="_blank" rel="noreferrer">{zh ? "NIST 公式与方法说明" : "NIST formula and method notes"} ↗</a>
      </details>
    </section>
  );
}
