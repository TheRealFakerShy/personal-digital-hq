"use client";

import { useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/site";

const copy = {
  en: { label: "An illustrative experiment", title: "Same preparation. Different runs.", note: "These are hypothetical inputs, not FFXIV catch-rate measurements. Assume every attended window is independent and has the same chance of success.", chance: "Assumed success chance per window", windows: "Windows attended", success: "At least one success", failure: "Still no success", median: "Windows for 50% cumulative chance", ninety: "Windows for 90% cumulative chance", chart: "Cumulative chance across 30 attended windows", unit: "windows", reset: "Reset example", formula: "Chance of at least one success = 1 − (1 − p)ⁿ. Here p is the assumed per-window chance and n is windows attended.", noJs: "Interactive controls require JavaScript. This fixed example uses 20% per window across six windows." },
  zh: { label: "一个示例实验", title: "相同准备，也可能经历不同结果。", note: "这里是可调整的假设，不是 FF14 实测掉率。模型假定每个已参加窗口彼此独立，且成功率相同。", chance: "假设的每窗成功率", windows: "已参加的窗口数", success: "至少成功一次", failure: "仍未成功", median: "累计成功率达到 50% 所需窗口", ninety: "累计成功率达到 90% 所需窗口", chart: "参加 30 个窗口以内的累计成功率", unit: "个窗口", reset: "重置示例", formula: "至少成功一次的概率 = 1 − (1 − p)ⁿ。p 是假设的每窗成功率，n 是已参加窗口数。", noJs: "交互控件需要 JavaScript。下方显示每窗 20%、参加六个窗口的固定示例。" },
} as const;

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function ProbabilityLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [chance, setChance] = useState(20);
  const [windows, setWindows] = useState(6);
  const p = chance / 100;
  const cumulative = (n: number) => 1 - (1 - p) ** n;
  const percentile = (q: number) => Math.ceil(Math.log(1 - q) / Math.log(1 - p));
  const percent = (v: number) => `${(100 * v).toFixed(1)}%`;

  return <section className="probability-lab" aria-labelledby="probability-title">
    <header><p className="eyebrow">{t.label}</p><h2 tabIndex={-1} data-reading-section="" id="probability-title">{t.title}</h2><p>{t.note}</p></header>
    {!hydrated && <p>{t.noJs}</p>}
    <fieldset className="probability-controls" disabled={!hydrated}>
      <label htmlFor="window-chance"><span>{t.chance}<strong>{chance}%</strong></span><input id="window-chance" type="range" min="1" max="80" value={chance} onChange={event => setChance(Number(event.target.value))} /></label>
      <label htmlFor="window-count"><span>{t.windows}<strong>{windows}</strong></span><input id="window-count" type="range" min="1" max="30" value={windows} onChange={event => setWindows(Number(event.target.value))} /></label>
    </fieldset>
    <div className="probability-results" aria-live="polite" aria-atomic="true"><div><span>{t.success}</span><output>{percent(cumulative(windows))}</output></div><div><span>{t.failure}</span><output>{percent(1 - cumulative(windows))}</output></div></div>
    <div className="probability-chart" role="img" aria-label={`${t.chart}; ${windows} ${t.unit}: ${percent(cumulative(windows))}`}>
      {Array.from({ length: 30 }, (_, i) => <span key={i} className={i + 1 <= windows ? "is-selected" : undefined} style={{ height: `${cumulative(i + 1) * 100}%` }} />)}
    </div>
    <div className="probability-axis" aria-hidden="true"><span>1</span><span>10</span><span>20</span><span>30</span></div>
    <dl className="probability-percentiles"><div><dt>{t.median}</dt><dd>{percentile(.5)} {t.unit}</dd></div><div><dt>{t.ninety}</dt><dd>{percentile(.9)} {t.unit}</dd></div></dl>
    <footer><p>{t.formula}</p><button type="button" disabled={!hydrated} onClick={() => { setChance(20); setWindows(6); }}>{t.reset}</button></footer>
  </section>;
}
