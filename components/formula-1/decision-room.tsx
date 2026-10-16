"use client";

import { useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/site";
import { decisionOutcomes } from "@/lib/decision-room";
import { encodeStrategy } from "@/lib/strategy-model";

const subscribe = () => () => {};
const yes = () => true;
const no = () => false;

export function DecisionRoom({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useSyncExternalStore(subscribe, yes, no);
  const [laps, setLaps] = useState(22);
  const [call, setCall] = useState<"stop" | "stay" | null>(null);
  const rows = decisionOutcomes(laps);
  const values = rows.map(row => call === "stop" ? row.stop : row.stay);
  const gap = (value: number) => `${Math.abs(value).toFixed(1)} ${zh ? "秒" : "s"} ${value < 0 ? zh ? "领先" : "ahead" : zh ? "落后" : "behind"}`;
  const names = zh ? ["干净空气，优势增长", "持续交通，优势受阻", "没有交通，新胎优势衰减"] : ["Clear air, growing advantage", "Traffic limits the advantage", "Clear air, fading tyre advantage"];

  return <section className="decision-room" aria-labelledby="decision-title">
    <header><p className="eyebrow">{zh ? "决策推演 / 先选择，再检验" : "Decision room / Make the call. Then test it."}</p><h2 id="decision-title" data-reading-section="" tabIndex={-1}>{zh ? "如果未来有三种走向？" : "One call. Three possible futures."}</h2><p>{zh ? "你落后 3 秒。一次额外进站损失 20 秒，新胎首圈有 1.1 秒优势。先选择剩余距离，再决定进站还是留在赛道；随后同时检验三种假设。" : "You trail by 3 seconds. An extra stop costs 20 seconds, with a 1.1-second first-lap tyre advantage. Choose a horizon and make the call, then test it against three assumptions."}</p></header>
    <fieldset disabled={!ready} className="decision-horizon"><legend>{zh ? "距离终点" : "Laps to the finish"}</legend>{[14, 22, 30].map(n => <button type="button" key={n} aria-pressed={laps === n} onClick={() => { setLaps(n); setCall(null); }}>{n} {zh ? "圈" : "laps"}</button>)}</fieldset>
    <div className="decision-calls" role="group" aria-label={zh ? "选择你的策略" : "Choose your strategy"}><button type="button" disabled={!ready} aria-pressed={call === "stop"} onClick={() => setCall("stop")}><small>01 / BOX</small><strong>{zh ? "现在进站" : "Box this lap"}</strong><span>{zh ? "先付出 20 秒，再靠轮胎追回。" : "Spend 20 seconds. Recover on fresher tyres."}</span></button><button type="button" disabled={!ready} aria-pressed={call === "stay"} onClick={() => setCall("stay")}><small>02 / STAY</small><strong>{zh ? "留在赛道" : "Stay out"}</strong><span>{zh ? "不付进站成本，维持等速基线。" : "Keep track position on an equal-pace baseline."}</span></button></div>
    <p className="decision-verdict" role="status">{call ? `${zh ? "你的选择：" : "Your call: "}${call === "stop" ? zh ? "进站" : "Box" : zh ? "留在赛道" : "Stay out"} · ${zh ? "在列出的三种情景中，最大完赛落后为 " : "Largest finishing deficit among these cases: "}${Math.max(...values, 0).toFixed(1)} ${zh ? "秒。" : "s."}` : zh ? "选择策略后，查看它在不同条件下的表现。下表始终保留两种选择的计算结果。" : "Make a call to inspect its resilience. The table always keeps both choices visible."}</p>
    <div className="decision-worlds">{rows.map((row, i) => <article key={row.id} data-choice={call ?? "none"}><p className="eyebrow">0{i + 1} / {zh ? "假设情景" : "STRESS CASE"}</p><h3>{names[i]}</h3><svg viewBox="0 0 240 90" aria-hidden="true"><line x1="0" y1="42" x2="240" y2="42" className="decision-zero" /><polyline points={row.series.map((r, j) => `${j / laps * 240},${Math.max(5, Math.min(85, 42 + r.gap * 1.3))}`).join(" ")} /><line x1="0" y1="45.9" x2="240" y2="45.9" className="decision-stay" /></svg><p className="decision-assumptions">{zh ? "每圈交通损失 " : "Traffic loss / lap: "}{row.traffic.toFixed(1)} s · {zh ? "优势变化 " : "Advantage trend: "}{row.trend > 0 ? "+" : ""}{row.trend.toFixed(2)} s/{zh ? "圈" : "lap"}</p><dl><div data-picked={call === "stop" || undefined}><dt>{zh ? "进站" : "Box"}</dt><dd>{gap(row.stop)}</dd></div><div data-picked={call === "stay" || undefined}><dt>{zh ? "留在赛道" : "Stay"}</dt><dd>{gap(row.stay)}</dd></div></dl><a href={encodeStrategy(row.inputs)} onClick={() => { document.getElementById("strategy-desk")?.scrollIntoView({ behavior: "instant", block: "start" }); document.getElementById("strategy-desk")?.focus({ preventScroll: true }); }}>{zh ? "带入策略实验台" : "Inspect at the strategy desk"} ↑</a></article>)}</div>
    <p className="decision-method">{zh ? "读图：实线为进站方案，虚线为留在赛道；向下表示更落后。三种情景没有分配发生概率，不能据此计算胜率。留在赛道假定与对手等速；进站方案沿用上方模型，不包含真实超车、对手应对或安全车。这里比较的是相对时间，而不是比赛预测。" : "Chart key: solid = box, dashed = stay; down means further behind. The cases have no assigned probabilities, so they do not produce a win rate. Staying out assumes equal pace to the rival. Boxing uses the desk’s model, without overtaking, rival responses or safety cars. This compares relative time, not race outcomes."}</p>
    <details className="decision-glossary"><summary>{zh ? "三个概念，快速理解" : "Three concepts, unpacked"}</summary><dl><div><dt>{zh ? "进站损失（pit loss）" : "Pit loss"}</dt><dd>{zh ? "驶入、限速通过进站通道、停车与驶出，相对继续在赛道行驶所损失的总时间，不只是换胎动作的两三秒。" : "The total time lost entering, travelling through and leaving the pit lane, including the stop, relative to staying on track."}</dd></div><div><dt>{zh ? "干净空气（clear air）" : "Clear air"}</dt><dd>{zh ? "前方没有紧贴的赛车，较少受到前车尾流干扰。本模型用每圈交通损失近似拥堵影响，并未模拟空气动力学。" : "Running without a car immediately ahead and its disturbed airflow. The model approximates traffic through a per-lap cost, rather than simulating aerodynamics."}</dd></div><div><dt>{zh ? "稳健性（robustness）" : "Robustness"}</dt><dd>{zh ? "不只看最理想情况，也观察条件变差时选择会怎样。这里的最差值只覆盖列出的三种情景，并非所有可能的未来。" : "Examining a choice when assumptions worsen, as well as when they work out. The worst case here covers only these three authored conditions."}</dd></div></dl></details>
  </section>;
}
