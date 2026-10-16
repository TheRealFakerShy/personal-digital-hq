"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SensitivityMap } from "@/components/formula-1/sensitivity-map";
import { createStrategyLocation } from "@/lib/strategy-location";
import type { Locale } from "@/lib/site";
import { decodeStrategyState, encodeStrategy, referenceAt, strategyBounds, strategyCsv, strategyPresets, strategySeries, type StrategyInputs, type StrategyKey, type StrategyState } from "@/lib/strategy-model";

const copy = {
  en: {
    label: "02 / An interactive thought experiment", title: "Take the pit wall.",
    intro: "Trade position for pace. Change one assumption and watch the catch window move.",
    note: "Illustrative assumptions · not a replay of Hungary 2019 or a race forecast.",
    pin: "Pin current as A", clear: "Remove comparison", reference: "A · Fixed assumptions", exploring: "B · Exploring", comparison: "Compare the decisions", common: "Initial gap and remaining laps are shared. A keeps its pit loss, pace, trend and traffic assumptions while you explore B.", vs: "B compared with A at the finish", faster: "s quicker", slower: "s slower", same: "Same projected time", sharePair: "Share this comparison",
    presets: "Example scenarios", surge: "Late surge", traffic: "Traffic tax", converge: "Tyres converge",
    gap: "Gap before stopping", pit: "Pit-lane time loss", pace: "First-lap pace advantage", trend: "Advantage change each lap", laps: "Laps remaining", trafficLabel: "Traffic cost each lap",
    catch: "First modelled catch", none: "Beyond the horizon", projected: "Projected final gap", delta: "Time gained vs staying out", lap: "Lap", seconds: "s", behind: "behind", ahead: "ahead", equal: "level", loses: "lost", gains: "gained",
    chart: "Projected gap to the leader (s) by elapsed lap", chase: "Stop & chase", stay: "Stay out · equal pace", zero: "Catch line", axis: "Elapsed laps", inspect: "Inspect elapsed lap", replay: "Replay", pause: "Pause", export: "Export scenario CSV", share: "Share this scenario", shareReady: "Scenario link copied.", shareManual: "Scenario link is ready. Select and copy it below.", link: "Scenario link", reduced: "Reduced motion is on. Use the lap slider to inspect the curve.", noJs: "JavaScript enables the controls. This fixed example assumes a 2 s gap, 20 s pit loss, and 22 laps remaining.",
    model: "Open the model & lap table", explanation: "Staying out assumes equal pace to the leader: its gap stays constant. After stopping, pace advantage changes linearly each lap; a constant traffic cost is subtracted. Both positive and negative pace advantages are allowed as the stint evolves.",
    formula: "Gap after n laps = initial gap + pit loss − n × (first-lap advantage − traffic cost) − advantage change × n × (n − 1) / 2.",
    boundary: "A zero crossing means the model has recovered the time gap. It does not simulate an overtake. After crossing, the curve continues as a relative-time projection. Warm-up, fuel, tyre cliffs, rival stops, incidents and race rules are not modelled.", recovered: "Time recovered", inputHint: "Seconds unless labelled as laps. A positive trend grows the advantage; a negative trend erodes it.",
  },
  zh: {
    label: "02 / 可以动手的思想实验", title: "坐上策略席。", intro: "用位置换速度。改变一个假设，看看追及窗口如何移动。", note: "示例假设 · 并非 2019 匈牙利站复盘数据或比赛预测。",
    pin: "将当前方案固定为 A", clear: "移除对照", reference: "A · 固定假设", exploring: "B · 正在探索", comparison: "比较两套方案", common: "初始差距与剩余圈数共用。调整 B 时，A 的进站损失、速度、趋势及受阻时间假设保持固定。", vs: "终点时 B 与 A 相比", faster: "秒更快", slower: "秒更慢", same: "预计时间相同", sharePair: "分享这组对照",
    presets: "示例情景", surge: "后程加速", traffic: "车流影响", converge: "胎速趋同",
    gap: "进站前的差距", pit: "进站通道时间损失", pace: "首圈速度优势", trend: "每圈优势变化量", laps: "剩余圈数", trafficLabel: "每圈受阻损失",
    catch: "首次模拟追及", none: "剩余圈数内未追及", projected: "预计完赛时间差", delta: "相比留在赛道的时间收益", lap: "圈", seconds: "秒", behind: "落后", ahead: "领先", equal: "持平", loses: "损失", gains: "收回",
    chart: "随已行驶圈数变化的预计差距（秒）", chase: "进站后追击", stay: "留在赛道 · 等速", zero: "追及线", axis: "已行驶圈数", inspect: "检查已行驶圈数", replay: "回放", pause: "暂停", export: "导出情景 CSV", share: "分享当前情景", shareReady: "情景链接已复制。", shareManual: "情景链接已生成，可在下方选中复制。", link: "情景链接", reduced: "已启用减少动态效果。可以拖动圈数滑块检查曲线。", noJs: "启用 JavaScript 后可调整参数。当前固定示例假设差距 2 秒、进站损失 20 秒、剩余 22 圈。",
    model: "展开模型与逐圈数据", explanation: "留在赛道的基线假定与领跑者等速，因此差距恒定。进站后，速度优势每圈线性变化，并扣除固定的每圈受阻损失。随着长距离推进，速度优势可以为正，也可以为负。",
    formula: "n 圈后差距 = 初始差距 + 进站损失 − n ×（首圈优势 − 受阻损失）− 每圈优势变化量 × n × (n − 1) / 2。",
    boundary: "穿过零点表示模型已收回时间差，不代表完成超车。追上后，曲线继续显示模型计算的相对时间差。暖胎、油量、轮胎悬崖、对手进站、事故及比赛规则均未建模。", recovered: "已收回时间", inputHint: "除圈数外均以秒计。正趋势使优势逐圈增长，负趋势使优势逐圈消退。",
  },
} as const;

const keys = Object.keys(strategyBounds) as StrategyKey[];
const subscribeMotion = (cb: () => void) => { const media = window.matchMedia("(prefers-reduced-motion: reduce)"); media.addEventListener("change", cb); return () => media.removeEventListener("change", cb); };
const motionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const subscribeHydration = () => () => {};

export function StrategyLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [location] = useState(createStrategyLocation);
  const hash = useSyncExternalStore(location.subscribe, location.getSnapshot, location.getServerSnapshot);
  const reduced = useSyncExternalStore(subscribeMotion, motionSnapshot, () => false);
  const [edited, setEdited] = useState<(StrategyState & { hash: string }) | null>(null);
  const scenario = edited?.hash === hash ? edited : decodeStrategyState(hash) ?? { current: strategyPresets.surge, reference: null };
  const p = scenario.current;
  const reference = scenario.reference ? referenceAt(p, scenario.reference) : null;
  const referenceRows = reference ? strategySeries(reference) : null;
  const referenceLast = referenceRows?.at(-1);
  const difference = referenceLast ? referenceLast.gap - strategySeries(p).at(-1)!.gap : 0;
  const [lap, setLap] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shared, setShared] = useState({ url: "", copied: false });
  const rows = strategySeries(p);
  const last = rows[rows.length - 1];
  const current = rows[Math.min(lap, p.laps)];
  const catchLap = rows.find(row => row.gap <= 0)?.lap;
  const gain = last.stay - last.gap;
  const signed = (value: number) => Math.abs(value) < .00001 ? t.equal : `${Math.abs(value).toFixed(1)} ${t.seconds} ${value > 0 ? t.behind : t.ahead}`;
  const update = (inputs: StrategyInputs) => { setEdited({ hash, current: inputs, reference: scenario.reference }); setLap(0); setPlaying(false); setShared({ url: "", copied: false }); };

  useEffect(() => {
    if (!playing || reduced || lap >= p.laps) return;
    const timer = window.setInterval(() => setLap(value => Math.min(value + 1, p.laps)), 450);
    const visibility = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", visibility);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", visibility); };
  }, [playing, reduced, lap, p.laps]);

  const allRows = [...rows, ...(referenceRows ?? [])];
  const low = Math.min(-3, ...allRows.map(row => row.gap)) - 2;
  const high = Math.max(...allRows.map(row => row.gap), p.gap) + 3;
  const x = (n: number) => 56 + n / p.laps * 668;
  const y = (n: number) => 24 + (high - n) / (high - low) * 244;
  const points = rows.map(row => `${x(row.lap)},${y(row.gap)}`).join(" ");
  const running = playing && !reduced && lap < p.laps;

  function download() {
    const url = URL.createObjectURL(new Blob([strategyCsv(p, reference)], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "ronaldo-strategy-scenario.csv"; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}${encodeStrategy(p, reference)}`;
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    let copied = false;
    try { await navigator.clipboard.writeText(url); copied = true; } catch { /* The selectable URL remains available. */ }
    setShared({ url, copied });
  }

  return <section className="strategy-lab" id="strategy-desk" tabIndex={-1} data-reading-section="" aria-labelledby="strategy-desk-title">
    <header><div><p className="eyebrow">{t.label}</p><h2 id="strategy-desk-title">{t.title}</h2><p>{t.intro}</p></div><span className="strategy-model-badge">MODEL / 01<br />{t.note}</span></header>
    {!hydrated && <p className="strategy-fallback">{t.noJs}</p>}
    <div className="strategy-presets" role="group" aria-label={t.presets}>{Object.entries(strategyPresets).map(([key, inputs]) => <button key={key} type="button" disabled={!hydrated} aria-pressed={keys.every(k => p[k] === inputs[k])} onClick={() => update(inputs)}>{t[key as "surge" | "traffic" | "converge"]}</button>)}</div>
    <section className="strategy-comparison" aria-labelledby="strategy-compare-title"><div><h3 id="strategy-compare-title">{t.comparison}</h3><p>{t.common}</p></div><div className="strategy-comparison-buttons"><button type="button" disabled={!hydrated} onClick={() => { setEdited({ hash, current: p, reference: { ...p } }); setShared({ url: "", copied: false }); }}>{t.pin} <span aria-hidden="true">⊕</span></button>{reference && <button type="button" onClick={() => { setEdited({ hash, current: p, reference: null }); setShared({ url: "", copied: false }); }}>{t.clear} ×</button>}</div>
      {reference && <div className="strategy-reference" data-reference-active="true"><div><strong>{t.reference}</strong><dl>{(["pit", "pace", "trend", "traffic"] as const).map(key => <div key={key}><dt>{key === "traffic" ? t.trafficLabel : t[key]}</dt><dd>{reference[key].toFixed(key === "trend" ? 2 : 1)} {t.seconds}</dd></div>)}</dl></div><div className="strategy-comparison-outcome" aria-live="polite"><span>{t.vs}</span><output data-result="comparison">{Math.abs(difference) < .00001 ? t.same : `${Math.abs(difference).toFixed(1)} ${difference > 0 ? t.faster : t.slower}`}</output><small>{t.reference}: {signed(referenceLast!.gap)}</small></div></div>}
    </section>
    <div className="strategy-console">
      <fieldset className="strategy-inputs" disabled={!hydrated}><legend>{locale === "zh" ? "设置假设" : "Set the assumptions"}</legend><p>{t.inputHint}</p>{keys.map(key => <label key={key} htmlFor={`strategy-${key}`}><span>{key === "traffic" ? t.trafficLabel : t[key]}<output>{p[key].toFixed(key === "trend" ? 2 : key === "laps" ? 0 : 1)}{key !== "laps" && ` ${t.seconds}`}</output></span><input id={`strategy-${key}`} type="range" min={strategyBounds[key][0]} max={strategyBounds[key][1]} step={strategyBounds[key][2]} value={p[key]} onChange={event => update({ ...p, [key]: Number(event.target.value) })} /></label>)}</fieldset>
      <div className="strategy-instruments">
        <dl className="strategy-results" aria-live="polite" aria-atomic="true"><div><dt>{t.catch}</dt><dd data-result="catch">{catchLap === undefined ? t.none : locale === "zh" ? `第 ${catchLap} 圈` : `${t.lap} ${catchLap}`}</dd></div><div><dt>{t.projected}</dt><dd data-result="gap">{signed(last.gap)}</dd></div><div><dt>{t.delta}</dt><dd data-result="gain">{Math.abs(gain).toFixed(1)} {t.seconds} {gain < 0 ? t.loses : t.gains}</dd></div></dl>
        <figure className="strategy-chart"><figcaption>{t.chart}</figcaption><svg viewBox="0 0 760 350" role="img" aria-label={`${t.chart}. ${t.lap} ${current.lap}: ${signed(current.gap)}.`}>
          {[0, 1, 2, 3].map(i => { const value = high - (high - low) * i / 3; return <g className="strategy-grid" key={i}><line x1="56" x2="724" y1={y(value)} y2={y(value)} /><text x="47" y={y(value) + 4} textAnchor="end">{value.toFixed(0)}</text></g>; })}
          <line className="strategy-zero" x1="56" x2="724" y1={y(0)} y2={y(0)} /><line className="strategy-stay" x1="56" x2="724" y1={y(p.gap)} y2={y(p.gap)} /><polyline className="strategy-chase" points={points} />{referenceRows && <polyline className="strategy-reference-line" points={referenceRows.map(row => `${x(row.lap)},${y(row.gap)}`).join(" ")} />}
          {catchLap !== undefined && <line className="strategy-catch" x1={x(catchLap)} x2={x(catchLap)} y1="24" y2="268" />}
          <line className="strategy-cursor" x1={x(current.lap)} x2={x(current.lap)} y1="24" y2="268" /><circle className="strategy-dot" cx={x(current.lap)} cy={y(current.gap)} r="5" />
          {[0, Math.round(p.laps / 2), p.laps].map(n => <text className="strategy-axis" key={n} x={x(n)} y="288" textAnchor="middle">{n}</text>)}<text className="strategy-axis" x="390" y="338" textAnchor="middle">{t.axis}</text>
        </svg><div className="strategy-legend"><span className="chase-key">{reference ? t.exploring : t.chase}</span>{reference && <span className="reference-key">{t.reference}</span>}<span className="stay-key">{t.stay}</span><span className="zero-key">{t.zero}</span></div></figure>
        <div className="strategy-scrubber"><button type="button" disabled={!hydrated || reduced} onClick={() => { if (lap >= p.laps) setLap(0); setPlaying(!running); }}>{running ? t.pause : t.replay} <span aria-hidden="true">{running ? "Ⅱ" : "▷"}</span></button><label htmlFor="strategy-inspect"><span>{t.inspect}<output>{current.lap} / {p.laps} · {signed(current.gap)}</output></span><input id="strategy-inspect" type="range" disabled={!hydrated} min="0" max={p.laps} value={current.lap} onChange={event => { setLap(Number(event.target.value)); setPlaying(false); }} /></label></div>
        {reduced && <p className="strategy-motion-note">{t.reduced}</p>}
      </div>
    </div>
    <SensitivityMap inputs={p} onChoose={update} locale={locale} ready={hydrated} />
    <div className="strategy-actions"><button type="button" disabled={!hydrated} onClick={download}>{t.export} ↓</button><button type="button" disabled={!hydrated} onClick={share}>{reference ? t.sharePair : t.share} ↗</button></div>
    {shared.url && <div className="strategy-share"><p role="status">{shared.copied ? t.shareReady : t.shareManual}</p><label htmlFor="strategy-share-url">{t.link}</label><input id="strategy-share-url" readOnly value={shared.url} onFocus={event => event.target.select()} /></div>}
    <details className="strategy-method"><summary>{t.model}</summary><p>{t.explanation}</p><p className="strategy-formula">{t.formula}</p><p>{t.boundary}</p><div className="strategy-table-wrap" tabIndex={0} role="region" aria-label={t.chart}><table><caption>{t.chart} · {t.seconds}</caption><thead><tr><th scope="col">{t.lap}</th><th scope="col">{t.chase}</th><th scope="col">{t.stay}</th><th scope="col">{t.recovered}</th>{referenceRows && <th scope="col">{t.reference}</th>}</tr></thead><tbody>{rows.map(row => <tr key={row.lap}><th scope="row">{row.lap}</th><td>{row.gap.toFixed(2)}</td><td>{row.stay.toFixed(2)}</td><td>{row.recovered.toFixed(2)}</td>{referenceRows && <td>{referenceRows[row.lap].gap.toFixed(2)}</td>}</tr>)}</tbody></table></div></details>
  </section>;
}
