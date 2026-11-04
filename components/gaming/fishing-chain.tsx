"use client";

import { useState } from "react";
import { chainYield, fishingChains, fishingStages } from "@/lib/fishing-chain";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
import styles from "./fishing-chain.module.css";

export function FishingChain({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const [scenario, setScenario] = useState(0);
  const [gate, setGate] = useState(0);
  const [lift, setLift] = useState(10);
  const example = fishingChains[scenario];
  const baseline = chainYield(example.rates);
  const adjusted = chainYield(example.rates, gate, lift);
  const format = new Intl.NumberFormat(zh ? "zh-CN" : "en", { maximumFractionDigits: 2 });
  const expected = adjusted[2].remaining;
  const difference = expected - baseline[2].remaining;

  return (
    <section id="fishing-chain" className={styles.lab} aria-labelledby="fishing-chain-title">
      <header>
        <p className="eyebrow">{zh ? "三关推演 / 虚构算例" : "THREE GATES / ILLUSTRATIVE MODEL"}</p>
        <h2 id="fishing-chain-title" tabIndex={-1} data-reading-section="">{zh ? "如果只能改善一关。" : "If you could improve just one gate."}</h2>
        <p>{zh ? "从 100 个假想的到场窗口出发。每一关只看已经通过上一关的窗口。挑一种卡点，给一关提高几个百分点，再看最终能多留下多少。" : "Start with 100 imagined attended windows. Each gate uses only the windows that passed the one before. Pick a bottleneck, improve one conditional rate, and see what reaches the end."}</p>
      </header>
      <div className={styles.scenarios} role="group" aria-label={zh ? "选择卡点" : "Choose a bottleneck"}>
        {fishingChains.map((item, i) => (
          <button key={item.id} type="button" disabled={!ready} aria-pressed={scenario === i} onClick={() => setScenario(i)}>{item[locale].title}</button>
        ))}
      </div>
      <div className={styles.controls}>
        <label>{zh ? "只改善这一关" : "Improve only this gate"}
          <select value={gate} disabled={!ready} onChange={event => setGate(Number(event.currentTarget.value))}>
            {fishingStages.map((stage, i) => <option key={stage.en} value={i}>{stage[locale]}</option>)}
          </select>
        </label>
        <label>{zh ? "提高的百分点" : "Percentage-point lift"} <strong>+{lift}</strong>
          <input type="range" min="0" max="20" value={lift} disabled={!ready}
            aria-valuetext={lift + (zh ? " 个百分点" : " percentage points")}
            onChange={event => setLift(event.currentTarget.valueAsNumber)} />
        </label>
      </div>
      <ol className={styles.gates}>
        {adjusted.map(({ conditional, remaining }, i) => (
          <li key={fishingStages[i].en}>
            <h3>{fishingStages[i][locale]}</h3>
            <p>{zh ? "本关通过率" : "Conditional pass rate"} · {baseline[i].conditional}% → <strong>{conditional}%</strong></p>
            <span className={styles.track} aria-hidden="true"><span style={{ width: remaining + "%" }} /></span>
            <p>{zh ? "每百窗预计通过至此" : "Expected through this gate per 100"} · <strong>{format.format(remaining)}</strong></p>
          </li>
        ))}
      </ol>
      <p className={styles.result} role="status" aria-atomic="true">{zh
        ? `每百窗预计有 ${format.format(expected)} 窗至少上鱼一次，比原设定多 ${format.format(difference)} 窗。`
        : `Windows with a landing, per 100: ${format.format(expected)}, up ${format.format(difference)} from the baseline.`}</p>
      <section className={styles.compare} aria-labelledby="fishing-chain-compare">
        <h3 id="fishing-chain-compare">{zh ? "同样的提升，放在哪一关？" : "Where would the same lift go furthest?"}</h3>
        <p>{zh ? "把当前提升幅度依次放到三关，只比较每百窗多出多少个上鱼窗口。点选一关，可以回看上面的过程。" : "Apply the same lift to each gate in turn. Compare the extra windows with a landing per 100, then select a gate to inspect the chain above."}</p>
        <div className={styles.scenarios} role="group" aria-label={zh ? "比较提升位置" : "Compare where to apply the lift"}>
          {fishingStages.map((stage, i) => (
            <button type="button" key={stage.en} disabled={!ready} aria-pressed={gate === i} onClick={() => setGate(i)}>
              {stage[locale]} · +{format.format(chainYield(example.rates, i, lift)[2].remaining - baseline[2].remaining)}
            </button>
          ))}
        </div>
      </section>
      <div className={styles.context}>
        <div><h3>{zh ? "这个算例卡在哪？" : "Where does this example stall?"}</h3><p>{example[locale].observation}</p></div>
        <div><h3>{zh ? "下次可以多记什么？" : "What would you record next?"}</h3><p>{example[locale].next}</p></div>
      </div>
      <details>
        <summary>{zh ? "分母和公式怎么读？" : "How do the denominators work?"}</summary>
        <p>{zh ? "最终期望 = 100 × 前置机会率 × 已有机会时的鱼识触发率 × 已开鱼识时的上鱼率。三项是条件概率，直接相乘无需假设三个事件彼此独立。这个演示只改其中一项，并把其他两项固定。" : "Expected landings = 100 × chance of an opportunity × chance of Intuition given that opportunity × chance of landing given Intuition. These are conditional rates, so multiplication does not require independence between the gates. The illustration changes one rate and holds the other two fixed."}</p>
        <p>{zh ? "小数表示多批相同条件下的平均期望。数值都是虚构输入，与真实鱼种、实测成功率和玩家记录分开。" : "A fractional count is an expectation across comparable batches. All inputs are invented and are separate from actual fish, measured rates and player records."}</p>
      </details>
      <noscript><p>{zh ? "当前显示固定算例。启用 JavaScript 可调整卡点和通过率。" : "A fixed example is shown. Enable JavaScript to change the bottleneck and lift."}</p></noscript>
    </section>
  );
}
