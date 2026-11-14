"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { defaultWeekend, raceTrace, weekendPath, weekendRaces, weekendSearch } from "@/lib/race-weekend-sim";
import { readStrategyReview, stopAlternatives, strategyDeltas, strategyReviewCsv } from "@/lib/race-strategy-review";
import { preserveRouteSearch } from "@/lib/route-builder";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./race-strategy-review.module.css";

const eventName = "ljl-strategy-review";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(eventName, notify);
  };
}
const getSearch = () => location.search;
const getServerSearch = () => "";

export function RaceStrategyReview({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const { plan, comparison } = useMemo(() => readStrategyReview(search), [search]);
  const original = useMemo(() => raceTrace(plan), [plan]);
  const alternatives = useMemo(() => stopAlternatives(plan), [plan]);
  const chosen = alternatives.find(item => item.id === comparison) ?? alternatives.find(item => item.stops.length < 2) ?? alternatives[0];
  const stopCount = Math.max(1, chosen.stops.length);
  const visible = alternatives.filter(item => Math.max(1, item.stops.length) === stopCount);
  const [lap, setLap] = useState(12);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const left = original[lap - 1];
  const right = chosen.rows[lap - 1];
  const final = original[original.length - 1];
  const aTime = final.cars[final.position - 1].time;
  const tyreNames = zh ? { soft: "软胎", medium: "中性胎", wet: "雨胎" } : { soft: "Soft", medium: "Medium", wet: "Wet" };
  const conditions = zh ? { dry: "干地", rain: "降雨", safety: "安全车" } : { dry: "Dry", rain: "Rain", safety: "Safety car" };
  const label = (item: typeof chosen) => item.stops.length
    ? item.stops.map(({ lap, tyre }) => zh ? `第 ${lap} 圈 · ${tyreNames[tyre]}` : `Lap ${lap} · ${tyreNames[tyre]}`).join(" / ")
    : (zh ? "全程不进站" : "Stay out");
  const deltas = strategyDeltas(original, chosen.rows);
  const swings = deltas.map((value, index) => ({ lap: index + 1, delta: value - (deltas[index - 1] ?? 0) }));
  const largestSwings = [...swings].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .filter(item => Math.abs(item.delta) >= .005).slice(0, 3);
  const max = Math.max(1, ...deltas.map(Math.abs));
  const signed = (value: number) => (value >= .005 ? "+" : "") + (Math.abs(value) < .005 ? "0.00" : value.toFixed(2)) + " s";

  function update(query: URLSearchParams, resetLap = false) {
    history.replaceState(null, "", location.pathname + preserveRouteSearch("?" + query, location.search) + location.hash);
    window.dispatchEvent(new Event(eventName));
    if (resetLap) setLap(12);
    setDownloadFailed(false);
  }

  function selectComparison(id: string) {
    const params = new URLSearchParams(weekendSearch(plan));
    params.set("comparison", id);
    update(params);
  }

  return <section className={s.desk} id="strategy-desk" aria-label={zh ? "正赛策略对照" : "Race strategy comparison"}>
    <header className={s.tools}>
      <label>{zh ? "赛况" : "Race scenario"}
        <select disabled={!ready} value={plan.scenario.id} onChange={event => update(new URLSearchParams(weekendSearch(defaultWeekend(event.target.value))), true)}>
          {weekendRaces.map(race => <option value={race.id} key={race.id}>{race[locale]}</option>)}
        </select>
      </label>
      <p>{zh ? "同起跑位" : "Same grid slot"} <strong>P{plan.grid}</strong> · {zh ? "同起步轮胎" : "Same starting tyre"} <strong>{tyreNames[plan.tyre]}</strong></p>
    </header>
    <div className={s.panels}>
      <div className={s.panel}>
        <h2>{zh ? "进站方案" : "Pit plans"}</h2>
        <p>{zh ? "保留 A 的起步胎和各段节奏。64 套方案按停站次数分组，各组按完赛用时排序。" : "Keep A's starting tyre and stint pace. Browse 64 plans by stop count, ordered by finish time."}</p>
        <label className={s.stopCount}>{zh ? "停站次数" : "Pit stop count"}
          <select value={stopCount} disabled={!ready} onChange={event => {
            const count = Number(event.target.value);
            const first = alternatives.find(item => Math.max(1, item.stops.length) === count);
            if (first) selectComparison(first.id);
          }}>
            <option value={1}>{zh ? "零停或一停" : "Zero or one stop"}</option>
            <option value={2}>{zh ? "两停" : "Two stops"}</option>
            <option value={3}>{zh ? "三停" : "Three stops"}</option>
          </select>
        </label>
        <label className={s.compactOptions}>{zh ? "方案 B" : "Plan B"}
          <select value={chosen.id} disabled={!ready} onChange={event => selectComparison(event.target.value)}>
            {visible.map(item => <option key={item.id} value={item.id}>{label(item)} · P{item.position} · {signed(item.time - aTime)}</option>)}
          </select>
        </label>
        <ol className={s.options}>
          {visible.map(item => <li key={item.id}>
            <button type="button" disabled={!ready} aria-pressed={item.id === chosen.id} onClick={() => selectComparison(item.id)}>
              <span>{label(item)}</span><strong>P{item.position} · {signed(item.time - aTime)}</strong>
            </button>
          </li>)}
        </ol>
      </div>
      <div className={s.panel}>
        <h2>{zh ? "逐圈追踪用时差" : "Trace the gap lap by lap"}</h2>
        <div className={s.results}>
          <div><span>{zh ? "A · 原方案" : "A · Original plan"}</span><strong>P{final.position}</strong></div>
          <div><span>B · {label(chosen)}</span><strong>P{chosen.position}</strong></div>
          <div><span>{zh ? "完赛差 B − A" : "Finish delta B − A"}</span><strong data-testid="review-finish-delta">{signed(chosen.time - aTime)}</strong></div>
        </div>
        <label className={s.slider}>{zh ? "查看圈数" : "Inspect lap"}
          <input type="range" min="1" max={original.length} disabled={!ready} value={lap} onChange={event => setLap(Number(event.target.value))} />
        </label>
        <p className={s.readout} data-testid="review-lap">{zh ? `第 ${lap} 圈` : `Lap ${lap}`} · {conditions[left.condition]} · <strong>{signed(deltas[lap - 1])}</strong></p>
        <p>{zh ? "本圈差距变化" : "Gap change this lap"} <strong>{signed(swings[lap - 1].delta)}</strong></p>
        <dl className={s.lapDetails}>
          {[left, right].map((row, index) => <div key={index}>
            <dt>{index === 0 ? "A" : "B"} · P{row.position}</dt>
            <dd>{tyreNames[row.cars[row.position - 1].tyre]}{row.pit && (zh ? " · 进站" : " · Pit stop")}</dd>
          </div>)}
        </dl>
        <div className={s.chart} aria-hidden="true">{deltas.map((value, index) => (
          <div key={index} data-current={index + 1 === lap} data-slower={value > 0}>
            <i style={{ height: `${Math.abs(value) / max * 48}%` }} /><span>{index + 1}</span>
          </div>
        ))}</div>
        <p>{zh ? "上方表示 B 用时更长，下方表示 B 更快。" : "Bars above zero show B losing time. Bars below show B gaining time."}</p>
        {largestSwings.length > 0 && <div className={s.turns}>
          <h3>{zh ? "差距变化最大的圈" : "Largest lap swings"}</h3>
          <div>{largestSwings.map(item => <button key={item.lap} type="button" disabled={!ready} aria-pressed={item.lap === lap} onClick={() => setLap(item.lap)}>
            {zh ? `第 ${item.lap} 圈` : `Lap ${item.lap}`} · <strong>{signed(item.delta)}</strong>
          </button>)}</div>
        </div>}
        <div className={s.actions}>
          <Link href={prefix + weekendPath + preserveRouteSearch(weekendSearch(plan), search) + "#weekend-console"}>{zh ? "回放 A" : "Replay A"} ↗</Link>
          <Link href={prefix + weekendPath + preserveRouteSearch(weekendSearch(chosen.candidate), search) + "#weekend-console"}>{zh ? "回放 B" : "Replay B"} ↗</Link>
          <button type="button" disabled={!ready} onClick={() => {
            try {
              saveBrowserFile(strategyReviewCsv(plan, original, chosen.rows), "strategy-review.csv", "text/csv;charset=utf-8");
              setDownloadFailed(false);
            } catch {
              setDownloadFailed(true);
            }
          }}>{zh ? "下载对照 CSV" : "Download comparison CSV"}</button>
        </div>
        {downloadFailed && <p role="status">{zh ? "下载失败，请重试。" : "Download unavailable. Try again."}</p>}
      </div>
    </div>
  </section>;
}
