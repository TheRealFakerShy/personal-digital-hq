"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { garagePath, garageSettings } from "@/lib/race-garage";
import { liveRacePath, liveRaceStart } from "@/lib/race-live";
import { readWeatherSettings, rankWeatherPlans, weatherCsv, weatherLabApi, weatherLabPath, weatherResults, weatherRun, weatherScenarios, type ScenarioId } from "@/lib/race-weather-lab";
import { qualifyingScenarios } from "@/lib/qualifying-desk";
import { defaultWeekend, stintLaps, stints, weekendPath, weekendSearch } from "@/lib/race-weekend-sim";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./race-weather-lab.module.css";

const changed = "ljl-race-weather";
const browserSearch = () => location.search;
const staticSearch = () => "";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(changed, notify);
  };
}

const laps = stints * stintLaps;
const fmt = (value: number) => value.toFixed(2);

export function RaceWeatherLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, browserSearch, staticSearch);
  const settings = useMemo(() => readWeatherSettings(search), [search]);
  const baselineKey = weekendSearch(garageSettings(search).baseline);
  const baseline = useMemo(() => garageSettings(baselineKey).baseline, [baselineKey]);
  const results = useMemo(() => weatherResults(baseline), [baseline]);
  const ranked = useMemo(() => rankWeatherPlans(results, settings.ids, settings.budget, settings.ranking), [results, settings]);
  const selection = ranked.find(row => row.plan.id === settings.plan) ?? ranked[0];
  const [weatherId, setWeatherId] = useState<ScenarioId>("dry");
  const [lap, setLap] = useState(laps);
  const [shareOpen, setShareOpen] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const scenarios = weatherScenarios.filter(weather => settings.ids.includes(weather.id));
  const weather = scenarios.find(item => item.id === weatherId) ?? scenarios[0];
  const original = weatherRun(baseline, weather);
  const replay = weatherRun(selection.plan.candidate, weather);
  const baselineRow = original[lap - 1];
  const selectedRow = replay[lap - 1];
  const delta = selectedRow.cars[selectedRow.position - 1].time - baselineRow.cars[baselineRow.position - 1].time;
  const tyre = zh ? { soft: "软胎", medium: "中性胎", wet: "雨胎" } : { soft: "Soft", medium: "Medium", wet: "Wet" };
  const pace = zh ? { attack: "进攻", manage: "均衡", save: "保胎" } : { attack: "Attack", manage: "Balanced", save: "Save tyres" };
  const condition = zh ? { dry: "干地", rain: "降雨", safety: "安全车" } : { dry: "Dry", rain: "Rain", safety: "Safety car" };
  const visibleRows = ranked.slice(0, 6);
  if (!visibleRows.includes(selection)) visibleRows.push(selection);

  function update(key: string, value: string) {
    const params = new URLSearchParams(search);
    params.set(key, value);
    history.replaceState(null, "", "?" + params + location.hash);
    setDownloadFailed(false);
    dispatchEvent(new Event(changed));
  }

  const shareParams = new URLSearchParams(search);
  shareParams.set("plan", selection.plan.id);
  const shareSuffix = "?" + shareParams + "#weather-console";
  const planLabel = (plan: typeof selection.plan) => `${tyre[plan.tyre]} · ${pace[plan.pace]}`;
  const stopLabel = (plan: typeof selection.plan) => plan.stops.length
    ? plan.stops.map(stop => zh ? `第 ${stop.lap} 圈 ${tyre[stop.tyre]}` : `L${stop.lap} ${tyre[stop.tyre]}`).join(" / ")
    : zh ? "零停" : "No stops";

  return <article className={s.page}>
    <header className={s.hero}><div className={s.wrap}>
      <nav aria-label={zh ? "页面导航" : "Page navigation"}>
        <Link href={prefix + garagePath}>← {zh ? "策略车库" : "Strategy Garage"}</Link>
        <LanguageLink href={(zh ? "" : "/zh") + weatherLabPath + shareSuffix} zh={zh} />
      </nav>
      <h1>{zh ? "19 号赛况压力测试" : "Car 19 Weather Lab"}</h1>
      <p>{zh ? "同一条赛道，同一个发车位。把 576 套预案放进六种赛况，看看天气打乱计划时，哪套策略还能保住分数。" : "Same circuit, same grid slot. Run 576 plans across six race conditions and see which strategies still score when the weather changes."}</p>
    </div></header>
    <div className={s.wrap}>
      <section className={s.console} id="weather-console" aria-label={zh ? "赛况压力测试台" : "Weather test console"}>
        <fieldset disabled={!ready} className={s.settings}>
          <legend>{zh ? "赛前设定" : "Race setup"} · P{baseline.grid}</legend>
          <label>{zh ? "赛道基础条件" : "Base circuit"}
            <select value={baseline.scenario.id} onChange={event => {
              const params = new URLSearchParams(weekendSearch(defaultWeekend(event.target.value)));
              for (const [key, value] of new URLSearchParams(search)) {
                if (key === "budget" || key === "weather" || key === "rank") params.set(key, value);
              }
              history.replaceState(null, "", "?" + params + location.hash);
              setLap(laps);
              setDownloadFailed(false);
              dispatchEvent(new Event(changed));
            }}>{qualifyingScenarios.map(race => <option key={race.id} value={race.id}>{race.title[locale]}</option>)}</select>
          </label>
          <label>{zh ? "最多停站" : "Stop limit"}
            <select value={settings.budget} onChange={event => update("budget", event.target.value)}>
              {[0, 1, 2, 3].map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label>{zh ? "排序目标" : "Ranking objective"}
            <select value={settings.ranking} onChange={event => update("rank", event.target.value)}>
              <option value="worst">{zh ? "最高保底积分" : "Best points floor"}</option>
              <option value="average">{zh ? "最高平均积分" : "Highest average points"}</option>
              <option value="regret">{zh ? "最小最大用时损失" : "Smallest worst time loss"}</option>
            </select>
          </label>
        </fieldset>
        <fieldset disabled={!ready} className={s.scenarios}>
          <legend>{zh ? "纳入比较的赛况" : "Conditions to compare"}</legend>
          {weatherScenarios.map(item => {
            const enabled = settings.ids.includes(item.id);
            return <label key={item.id}><input type="checkbox" checked={enabled} disabled={enabled && settings.ids.length === 1} onChange={() => {
              const ids = enabled ? settings.ids.filter(id => id !== item.id) : [...settings.ids, item.id];
              update("weather", ids.join(","));
            }} />{item[locale]}</label>;
          })}
        </fieldset>
        <div className={s.grid}>
          <section className={s.list}>
            <h2>{zh ? "预案排行" : "Plan ranking"}</h2>
            <p aria-live="polite">{zh ? `${ranked.length} 套预案 × ${scenarios.length} 种赛况` : `${ranked.length} plans × ${scenarios.length} conditions`}</p>
            <ol>{visibleRows.map(row => <li key={row.plan.id}>
              <button type="button" aria-pressed={selection.plan.id === row.plan.id} disabled={!ready} onClick={() => update("plan", row.plan.id)}>
                <strong>{planLabel(row.plan)}</strong>
                <span>{stopLabel(row.plan)}</span>
                <small>{zh ? "保底／平均" : "Floor / mean"} {row.worst} / {row.average.toFixed(1)} · {zh ? "最大损失" : "Max loss"} {fmt(row.regret)} s</small>
              </button>
            </li>)}</ol>
            <p className={s.note}>{zh ? "各赛况等权。用时损失以同一赛况和停站上限内最快的预案为基准。" : "Conditions have equal weight. Time loss is measured against the fastest eligible plan in each condition."}</p>
          </section>
          <section className={s.compare}>
            <h2>{zh ? "当前预案的赛况矩阵" : "Selected plan by condition"}</h2>
            <div className={s.outcomes}>{scenarios.map((item, index) => {
              const result = selection.outcomes[index];
              return <button type="button" key={item.id} disabled={!ready} aria-pressed={weather.id === item.id} onClick={() => setWeatherId(item.id)}>
                <span>{item[locale]}</span><strong>P{result.position} · {result.points} {zh ? "分" : "pts"}</strong>
                <small>+{fmt(result.regret)} s</small>
              </button>;
            })}</div>
            <h3>{zh ? "逐圈对照" : "Lap comparison"} · {weather[locale]}</h3>
            <label className={s.range}>{zh ? "查看圈数" : "Inspect lap"}
              <input type="range" min={1} max={laps} value={lap} disabled={!ready} onChange={event => setLap(Number(event.target.value))} />
            </label>
            <p data-testid="weather-lap">{zh ? `第 ${lap} 圈` : `Lap ${lap}`} · {condition[replay[lap - 1].condition]}</p>
            <div className={s.compareRows}>{[original, replay].map((rows, index) => {
              const row = rows[lap - 1];
              const car = row.cars[row.position - 1];
              return <div key={index}>
                <span>{index === 0 ? (zh ? "原方案" : "Baseline") : (zh ? "当前预案" : "Selected")}</span>
                <strong>P{row.position} · {tyre[car.tyre]}{row.pit && (zh ? " · 进站" : " · Pit stop")}</strong>
                <small>{fmt(car.time)} s · {zh ? "磨损" : "Wear"} {Math.round(car.wear)}%</small>
              </div>;
            })}</div>
            <p className={s.note}>{zh ? "累计用时差" : "Cumulative delta"} · <strong>{delta >= .005 ? "+" : ""}{fmt(Math.abs(delta) < .005 ? 0 : delta)} s</strong></p>
            <div className={s.strip} role="group" aria-label={zh ? "跳转至指定圈" : "Jump to lap"}>
              {replay.map(row => <button key={row.lap} type="button" disabled={!ready} data-condition={row.condition}
                aria-pressed={lap === row.lap} aria-label={zh ? `第 ${row.lap} 圈 · ${condition[row.condition]}` : `Lap ${row.lap} · ${condition[row.condition]}`}
                onClick={() => setLap(row.lap)}>{row.lap}</button>)}
            </div>
            <div className={s.actions}>
              <button type="button" disabled={!ready} onClick={() => {
                try {
                  saveBrowserFile(weatherCsv(ranked, settings.ids), "car-19-weather-matrix.csv", "text/csv;charset=utf-8");
                  setDownloadFailed(false);
                } catch { setDownloadFailed(true); }
              }}>{zh ? "下载赛况矩阵 CSV" : "Download weather matrix CSV"}</button>
              <button type="button" disabled={!ready} aria-expanded={shareOpen} onClick={() => setShareOpen(!shareOpen)}>{zh ? "分享预案" : "Share plan"}</button>
            </div>
            {shareOpen && <label className={s.range}>{zh ? "复制链接" : "Copy link"}
              <input className={s.share} readOnly value={location.origin + prefix + weatherLabPath + shareSuffix} onFocus={event => event.currentTarget.select()} />
            </label>}
            {downloadFailed && <p role="status">{zh ? "下载失败，请重试。" : "Download failed. Try again."}</p>}
          </section>
        </div>
      </section>
      <section className={s.drills} aria-labelledby="weather-drills">
        <h2 id="weather-drills">{zh ? "三组赛前演练" : "Three pre-race drills"}</h2>
        <div>
          {[
            { id: "metro", budget: 1, weather: "dry,early,middle,late", en: ["Rain without a reliable start time", "With one stop available, compare protecting the worst result with maximising the average."], zh: ["雨会来，时间未定", "只允许停一次。对照保底积分最高与平均积分最高的策略。"] },
            { id: "yellow", budget: 2, weather: "late,crossover", en: ["A discounted stop", "Add a safety car before the rain. Compare which plan gives away the least time to the fastest strategy."], zh: ["安全车给了一个换胎窗口", "在降雨前加一段安全车，比较哪套预案最接近当时的最快策略。"] },
            { id: "granite", budget: 0, weather: "dry,restart,middle", en: ["No spare set", "Lock the stop limit to zero and see which starting tyre is most resilient."], zh: ["手里没有备用胎", "把停站上限锁在零，看看气候和安全车变化时哪款起步胎最稳。"] },
          ].map(drill => <article key={drill.id}>
            <h3>{drill[locale][0]}</h3><p>{drill[locale][1]}</p>
            <a href={prefix + weatherLabPath + weekendSearch(defaultWeekend(drill.id)) + `&budget=${drill.budget}&weather=${drill.weather}#weather-console`}>
              {zh ? "打开演练" : "Load drill"} ↗
            </a>
          </article>)}
        </div>
        <div className={s.actions}>
          <Link href={prefix + liveRacePath + liveRaceStart(selection.plan.candidate, settings.budget) + "#live-console"}>
            {zh ? "带预案进入临场挑战" : "Take this plan into Live Strategy"} ↗
          </Link>
          <Link href={prefix + weekendPath + weekendSearch(selection.plan.candidate) + "#weekend-console"}>{zh ? "用赛道默认赛况回放预案" : "Replay plan in the circuit’s default conditions"} ↗</Link>
          <a href={weatherLabApi}>{zh ? "赛况和规则 JSON" : "Conditions and scoring JSON"} ↗</a>
        </div>
      </section>
    </div>
  </article>;
}
