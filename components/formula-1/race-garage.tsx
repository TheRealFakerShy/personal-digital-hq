"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { preserveChampionship, readChampionship } from "@/lib/race-championship";
import { garageBaseline, garageBriefs, garageCataloguePath, garageCsv, garagePath, garagePlans, garageSettings } from "@/lib/race-garage";
import { preserveRouteSearch } from "@/lib/route-builder";
import { reviewPath, strategyDeltas } from "@/lib/race-strategy-review";
import { weatherLabPath } from "@/lib/race-weather-lab";
import { liveRacePath, liveRaceStart } from "@/lib/race-live";
import { defaultWeekend, paces, raceTrace, tyres, weekendPath, weekendRaces, weekendSearch } from "@/lib/race-weekend-sim";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./race-garage.module.css";

const change = "ljl-race-garage";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(change, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(change, notify);
  };
}
const searchNow = () => location.search;
const emptySearch = () => "";

const signed = (value: number) => {
  const rounded = Math.round(value * 100) / 100;
  return (rounded > 0 ? "+" : "") + rounded.toFixed(2) + " s";
};

export function RaceGarage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, searchNow, emptySearch);
  const { baseline, stops, tyre, pace, planId } = useMemo(() => garageSettings(search), [search]);
  const baselineKey = weekendSearch(baseline);
  const { reference, plans } = useMemo(() => {
    const { baseline } = garageSettings(baselineKey);
    return { reference: garageBaseline(baseline), plans: garagePlans(baseline) };
  }, [baselineKey]);
  const filtered = plans.filter(plan => plan.stops.length <= stops && (!tyre || tyre === plan.tyre) && (!pace || pace === plan.pace));
  const chosen = filtered.find(plan => plan.id === planId) ?? filtered[0];
  const [lap, setLap] = useState(12);
  const [page, setPage] = useState<number | null>(null);
  const [showLink, setShowLink] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const comparisonRows = useMemo(() => raceTrace(chosen.candidate), [chosen]);
  const deltas = strategyDeltas(reference.rows, comparisonRows);
  const max = Math.max(1, ...deltas.map(Math.abs));
  const original = reference.rows[lap - 1];
  const compared = comparisonRows[lap - 1];
  const tyreLabel = zh ? { soft: "软胎", medium: "中性胎", wet: "雨胎" } : { soft: "Soft", medium: "Medium", wet: "Wet" };
  const paceLabel = zh ? { attack: "进攻", manage: "均衡", save: "保胎" } : { attack: "Attack", manage: "Balanced", save: "Save tyres" };
  const conditionLabel = zh ? { dry: "干地", rain: "降雨", safety: "安全车" } : { dry: "Dry", rain: "Rain", safety: "Safety car" };
  const launchSearch = preserveChampionship(preserveRouteSearch(weekendSearch(chosen.candidate), search), search);
  const season = useMemo(() => readChampionship(search), [search]);
  const lockedScenario = season?.calendar.rounds[season.runs.length] === baseline.scenario.id;
  const pageCount = Math.ceil(filtered.length / 6);
  const currentPage = Math.min(page ?? Math.floor(filtered.indexOf(chosen) / 6), pageCount - 1);
  const shareParams = new URLSearchParams(search);
  shareParams.set("plan", chosen.id);
  const sharePath = prefix + garagePath + "?" + shareParams + "#garage-console";

  function changeFilter(name: string, value: string) {
    const query = new URLSearchParams(search);
    query.delete("plan");
    if (value) query.set(name, value);
    else query.delete(name);
    update("?" + query);
    setPage(null);
  }

  function update(next: string) {
    history.replaceState(null, "", location.pathname + preserveChampionship(preserveRouteSearch(next, search), search) + location.hash);
    setDownloadFailed(false);
    dispatchEvent(new Event(change));
  }

  return <article className={s.page}>
    <header className={s.hero}><div className={s.wrap}>
      <Link href={prefix + weekendPath}>← {zh ? "比赛周末" : "Race Weekend"}</Link>
      <h1>{zh ? "19 号策略车库" : "Car 19 Strategy Garage"}</h1>
      <p>{zh ? "同一个发车位，试尽 576 套方案。选起步胎、驾驶节奏和进站预算，再逐圈对照。" : "Run 576 plans from the same grid slot. Set a starting tyre, pace and stop limit, then compare lap by lap."}</p>
    </div></header>
    <div className={s.wrap}>
      <section className={s.console} id="garage-console" aria-label={zh ? "策略车库" : "Strategy garage"}>
        <fieldset className={s.filters} disabled={!ready}>
          <legend>{zh ? "设定条件" : "Set the conditions"} · P{baseline.grid}</legend>
          <label>{zh ? "赛况" : "Race scenario"}
            <select value={baseline.scenario.id} disabled={lockedScenario} onChange={event => {
              const query = new URLSearchParams(weekendSearch(defaultWeekend(event.target.value)));
              query.set("budget", String(stops));
              if (tyre) query.set("start", tyre);
              if (pace) query.set("pace", pace);
              update("?" + query);
              setPage(null);
              setLap(12);
            }}>
              {weekendRaces.map(race => <option key={race.id} value={race.id}>{race[locale]}</option>)}
            </select>
          </label>
          <label>{zh ? "最多停站" : "Stop limit"}
            <select value={stops} onChange={event => changeFilter("budget", event.target.value)}>
              {[0, 1, 2, 3].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label>{zh ? "起步胎" : "Starting tyre"}
            <select value={tyre ?? ""} onChange={event => changeFilter("start", event.target.value)}>
              <option value="">{zh ? "全部" : "All"}</option>
              {tyres.map(item => <option key={item} value={item}>{tyreLabel[item]}</option>)}
            </select>
          </label>
          <label>{zh ? "全程节奏" : "Race pace"}
            <select value={pace ?? ""} onChange={event => changeFilter("pace", event.target.value)}>
              <option value="">{zh ? "全部" : "All"}</option>
              {paces.map(item => <option key={item} value={item}>{paceLabel[item]}</option>)}
            </select>
          </label>
        </fieldset>
        <div className={s.panels}>
          <section className={s.list}>
            <h2>{zh ? "方案排行" : "Plan ranking"}</h2>
            <p>{zh ? `${filtered.length} 套符合条件，按完赛名次和用时排列。` : `${filtered.length} matching plans, ranked by finish position and time.`}</p>
            <ol start={currentPage * 6 + 1}>
              {filtered.slice(currentPage * 6, (currentPage + 1) * 6).map(plan => <li key={plan.id}>
                <button type="button" disabled={!ready} aria-pressed={chosen.id === plan.id} onClick={() => {
                  const params = new URLSearchParams(search);
                  params.set("plan", plan.id);
                  update("?" + params);
                }}>
                  <span>{tyreLabel[plan.tyre]} · {paceLabel[plan.pace]}</span>
                  <strong>P{plan.position} · {signed(plan.time - reference.time)}</strong>
                  <small>{plan.stops.length ? plan.stops.map(stop => zh ? `第 ${stop.lap} 圈 ${tyreLabel[stop.tyre]}` : `L${stop.lap} ${tyreLabel[stop.tyre]}`).join(" / ") : (zh ? "零停" : "No stops")}</small>
                </button>
              </li>)}
            </ol>
            {pageCount > 1 && <div className={s.actions}>
              <button type="button" disabled={!ready || currentPage === 0} onClick={() => setPage(currentPage - 1)}>{zh ? "上一页" : "Previous"}</button>
              <span aria-live="polite">{currentPage + 1} / {pageCount}</span>
              <button type="button" disabled={!ready || currentPage === pageCount - 1} onClick={() => setPage(currentPage + 1)}>{zh ? "下一页" : "Next"}</button>
            </div>}
          </section>
          <section className={s.compare}>
            <h2>{zh ? "原方案与当前方案" : "Baseline and selected plan"}</h2>
            <dl className={s.finish}>
              <div><dt>{zh ? "原方案" : "Baseline"}</dt><dd>P{reference.position}</dd></div>
              <div><dt>{zh ? "当前方案" : "Selected"}</dt><dd>P{chosen.position}</dd></div>
              <div><dt>{zh ? "完赛用时差" : "Time delta"}</dt><dd>{signed(chosen.time - reference.time)}</dd></div>
            </dl>
            <label className={s.inspect}>{zh ? "查看圈数" : "Inspect lap"}
              <input type="range" min={1} max={12} value={lap} disabled={!ready} onChange={event => setLap(Number(event.target.value))} />
            </label>
            <p data-testid="garage-lap">{zh ? `第 ${lap} 圈` : `Lap ${lap}`} · {conditionLabel[original.condition]} · <strong>{signed(deltas[lap - 1])}</strong></p>
            <div className={s.lapInfo}>{[original, compared].map((row, index) => <div key={index}>
              <span>{index === 0 ? (zh ? "原方案" : "Baseline") : (zh ? "当前方案" : "Selected")} · P{row.position}</span>
              <strong>{tyreLabel[row.cars[row.position - 1].tyre]}{row.pit && (zh ? " · 进站" : " · Pit stop")}</strong>
            </div>)}</div>
            <div className={s.chart} aria-hidden="true">{deltas.map((delta, index) => <div key={index}
              data-slower={delta > 0} data-active={lap === index + 1}>
              <i style={{ height: `${Math.abs(delta) / max * 48}%` }} /><span>{index + 1}</span>
            </div>)}</div>
            <p className={s.legend}>{zh ? "上方：当前方案用时更长。下方：当前方案更快。" : "Above zero: selected plan loses time. Below zero: it gains time."}</p>
            <div className={s.actions}>
              <Link href={prefix + weekendPath + launchSearch + "#weekend-console"}>{zh ? "进入比赛周末回放" : "Replay in Race Weekend"} ↗</Link>
              <button type="button" disabled={!ready} aria-expanded={showLink} aria-controls="garage-share" onClick={() => setShowLink(!showLink)}>
                {zh ? "分享当前方案" : "Share selected plan"}
              </button>
              <button type="button" disabled={!ready} onClick={() => {
                try {
                  saveBrowserFile(garageCsv(filtered), "car-19-garage.csv", "text/csv;charset=utf-8");
                  setDownloadFailed(false);
                } catch { setDownloadFailed(true); }
              }}>{zh ? "导出筛选结果 CSV" : "Download matching plans CSV"}</button>
            </div>
            <div id="garage-share" hidden={!showLink}>
              {showLink && <label className={s.inspect}>{zh ? "复制方案链接" : "Copy plan link"}
                <input className={s.share} readOnly value={location.origin + sharePath} onFocus={event => event.currentTarget.select()} />
              </label>}
            </div>
            {downloadFailed && <p role="status">{zh ? "下载失败，请重试。" : "Download failed. Try again."}</p>}
            <p className={s.legend}>{zh ? "每套候选沿用一种节奏跑全程。原方案保留来时的全部指令。" : "Each candidate uses one pace for the full race. The baseline retains its original calls."}</p>
          </section>
        </div>
      </section>
      <section className={s.briefs} aria-labelledby="garage-briefs">
        <h2 id="garage-briefs">{zh ? "五份赛前任务" : "Five garage briefs"}</h2>
        <div>{garageBriefs.map(brief => <article key={brief.id}>
          <h3>{brief[locale][0]}</h3><p>{brief[locale][1]}</p>
          <a href={prefix + garagePath + weekendSearch(defaultWeekend(brief.id)) + "&budget=" + brief.budget + "#garage-console"}
            aria-label={zh ? `载入任务 · ${brief.zh[0]}` : `Load brief · ${brief.en[0]}`}>
            {zh ? "载入任务" : "Load brief"} ↗
          </a>
        </article>)}</div>
        <div className={s.actions}>
          <Link href={prefix + liveRacePath + liveRaceStart(chosen.candidate, stops) + "#live-console"}>
            {zh ? "用这套预案参加临场挑战" : "Challenge this plan in Live Strategy"} ↗
          </Link>
          <Link href={prefix + weatherLabPath + baselineKey + "&budget=" + stops + "&plan=" + encodeURIComponent(chosen.id) + "#weather-console"}>
            {zh ? "测试降雨与安全车变化" : "Stress-test rain and safety-car timing"} ↗
          </Link>
          <Link href={prefix + reviewPath + baselineKey}>{zh ? "进站策略对照" : "Pit Strategy Review"} ↗</Link>
          <a href={garageCataloguePath}>{zh ? "任务目录 JSON" : "Brief catalogue JSON"} ↗</a>
        </div>
      </section>
    </div>
  </article>;
}
