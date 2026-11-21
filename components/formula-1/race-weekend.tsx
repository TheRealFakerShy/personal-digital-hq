"use client";

import { preserveRouteSearch } from "@/lib/route-builder";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { qualifyingSearch } from "@/lib/qualifying-desk";
import { garagePath } from "@/lib/race-garage";
import { championshipPath, championshipSearch, preserveChampionship, readChampionship, recordChampionshipRound, saveChampionship, saveChampionshipDraft } from "@/lib/race-championship";
import { reviewPath } from "@/lib/race-strategy-review";
import {
  defaultWeekend, paces, raceCondition, raceTrace, readWeekend, stintLaps, stints, tyres,
  weekendCsv, weekendPath, weekendRaces, weekendSearch, type Pace, type Tyre, type Weekend,
} from "@/lib/race-weekend-sim";
import { siteUrl, type Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { RacePitForecast } from "./race-pit-forecast";
import s from "./race-weekend.module.css";

const changed = "ljl-race-weekend";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(changed, notify);
  };
}
const searchNow = () => location.search;
const searchStatic = () => "";

export function RaceWeekend({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, searchNow, searchStatic);
  const weekend = useMemo(() => readWeekend(search), [search]);
  const season = useMemo(() => readChampionship(search), [search]);
  const championshipRound = season?.calendar.rounds[season.runs.length];
  const { scenario, plan, grid, tyre, calls } = weekend;
  const rows = useMemo(() => raceTrace(weekend), [weekend]);
  const baseline = useMemo(() => raceTrace(weekend, true), [weekend]);
  const [pace, setPace] = useState<Pace>("manage");
  const [pit, setPit] = useState<Tyre | null>(null);
  const [inspect, setInspect] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [fallback, setFallback] = useState("");
  const next = rows.length + 1;
  const finished = calls.length === stints;
  const result = season && finished ? recordChampionshipRound(season, weekend) : null;
  const current = Math.min(inspect ?? rows.length, rows.length);
  const row = rows[current - 1];
  const reference = baseline[current - 1];
  const player = row?.cars[row.position - 1];
  const tyreName = zh ? { soft: "软胎", medium: "中性胎", wet: "雨胎" } : { soft: "Soft", medium: "Medium", wet: "Wet" };
  const paceName = zh ? { attack: "进攻", manage: "均衡", save: "保胎" } : { attack: "Attack", manage: "Balanced", save: "Save tyres" };
  const conditions = zh ? { dry: "干地", rain: "降雨", safety: "安全车" } : { dry: "Dry", rain: "Rain", safety: "Safety car" };
  const active = playing && current < rows.length;

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setInspect(current + 1), 500);
    return () => window.clearTimeout(timer);
  }, [active, current]);

  function replace(nextWeekend: Weekend) {
    window.history.replaceState(null, "", location.pathname + preserveChampionship(preserveRouteSearch(weekendSearch(nextWeekend), location.search), location.search) + location.hash);
    if (season) saveChampionshipDraft(season, nextWeekend);
    window.dispatchEvent(new Event(changed));
    setInspect(null);
    setPlaying(false);
    setPit(null);
    setFeedback("");
    setFallback("");
  }

  async function share() {
    const original = location.search;
    const url = siteUrl + prefix + weekendPath + weekendSearch(weekend) + "#weekend-console";
    try {
      await navigator.clipboard.writeText(url);
      if (original === location.search) {
        setFeedback(zh ? "比赛链接已复制。" : "Race link copied.");
        setFallback("");
      }
    } catch {
      if (original === location.search) setFallback(url);
    }
  }

  return <div className={s.console} id="weekend-console" data-testid="race-weekend">
    <section className={s.control} aria-labelledby="weekend-call">
      <h2 id="weekend-call">{zh ? "维修墙指令" : "Make the call"}</h2>
      {season && championshipRound === scenario.id && <p><Link href={prefix + championshipPath + championshipSearch(season) + "#season-board"}>
        {season.calendar[locale]} · {zh ? `第 ${season.runs.length + 1} 站` : `Round ${season.runs.length + 1}`} ↗
      </Link></p>}
      <label>{zh ? "比赛场景" : "Race scenario"}
        <select value={scenario.id} disabled={!ready || championshipRound === scenario.id} onChange={event => {
          replace(defaultWeekend(event.target.value));
          setPace("manage");
        }}>
          {weekendRaces.map(race => <option key={race.id} value={race.id}>{race[locale]}</option>)}
        </select>
      </label>
      <p>{zh ? "排位起跑位" : "Starting grid"} <strong data-testid="weekend-grid">P{grid}</strong> · <Link href={prefix + "/formula-1/qualifying-desk" + preserveChampionship(qualifyingSearch(scenario, plan), search)}>{zh ? "调整排位方案" : "Open qualifying plan"} ↗</Link></p>
      <ol className={s.forecast} aria-label={zh ? "逐圈天气与赛况" : "Lap forecast"}>
        {Array.from({ length: stints * stintLaps }, (_, index) => {
          const lap = index + 1;
          const condition = raceCondition(scenario.id, lap);
          return <li key={lap} data-condition={condition} data-current={lap === current}>
            <span>{lap}</span><small>{conditions[condition]}</small>
          </li>;
        })}
      </ol>
      {!finished && <fieldset disabled={!ready}>
        <legend>{zh ? `第 ${next}–${next + stintLaps - 1} 圈` : `Laps ${next}–${next + stintLaps - 1}`}</legend>
        <label>{zh ? "驾驶节奏" : "Race pace"}
          <select value={pace} onChange={event => setPace(event.target.value as Pace)}>
            {paces.map(value => <option key={value} value={value}>{paceName[value]}</option>)}
          </select>
        </label>
        <label>{calls.length ? (zh ? "本段开始时进站" : "Pit at the start of this stint") : (zh ? "起步轮胎" : "Starting tyre")}
          <select value={calls.length ? pit ?? "" : tyre} onChange={event => {
            const chosen = tyres.find(value => value === event.target.value);
            if (calls.length) setPit(chosen ?? null);
            else if (chosen) replace({ ...weekend, tyre: chosen });
          }}>
            {calls.length > 0 && <option value="">{zh ? "留在赛道" : "Stay out"}</option>}
            {tyres.map(value => <option key={value} value={value}>{tyreName[value]}</option>)}
          </select>
        </label>
        {calls.length > 0 && <RacePitForecast locale={locale} weekend={weekend} pace={pace} pit={pit} ready={ready} onPick={setPit} />}
        <button type="button" onClick={() => {
          const live = readWeekend(location.search);
          if (live.calls.length !== calls.length || live.calls.length === stints) return;
          replace({ ...live, calls: [...live.calls, { pace, pit: live.calls.length ? pit : null }] });
        }}>{zh ? "执行接下来三圈" : "Run the next three laps"}</button>
      </fieldset>}
      <div className={s.actions}>
        <button type="button" disabled={!ready || !calls.length} onClick={() => replace({ ...weekend, calls: calls.slice(0, -1) })}>
          {zh ? "撤销上一段" : "Undo last stint"}
        </button>
        <button type="button" disabled={!ready || !calls.length} onClick={() => { replace({ ...weekend, calls: [] }); setPace("manage"); }}>
          {zh ? "重跑正赛" : "Restart race"}
        </button>
      </div>
      {calls.length > 0 && <ol className={s.calls} aria-label={zh ? "已执行指令" : "Executed calls"}>
        {calls.map((call, index) => <li key={index}>
          <strong>{index * stintLaps + 1}–{(index + 1) * stintLaps}</strong>
          <span>{paceName[call.pace]} · {index === 0 ? tyreName[tyre] : call.pit ? tyreName[call.pit] : (zh ? "留在赛道" : "Stay out")}</span>
        </li>)}
      </ol>}
    </section>
    <section className={s.timing} aria-labelledby="weekend-timing">
      <h2 id="weekend-timing">{zh ? "逐圈计时" : "Race timing"}</h2>
      <p role="status" className={s.headline} data-testid="weekend-progress">
        {finished ? (zh ? "正赛完赛" : "Race complete") : (zh ? "正赛进度" : "Race progress")} <strong>{rows.length}/{stints * stintLaps}</strong>
      </p>
      {row && reference && player ? <>
        <div className={s.stats}>
          <div><span>{zh ? `第 ${row.lap} 圈` : `Lap ${row.lap}`}</span><strong>P{row.position}</strong></div>
          <div><span>{zh ? "同起跑位参考策略" : "Reference strategy"}</span><strong>P{reference.position}</strong></div>
          <div><span>{zh ? "轮胎 / 磨损" : "Tyre / wear"}</span><strong data-testid="weekend-tyre">{tyreName[player.tyre]} · {player.wear.toFixed(0)}%</strong>
            <meter className={s.tyreMeter} min={0} max={100} low={35} high={70} optimum={0} value={player.wear}
              aria-label={zh ? "轮胎磨损" : "Tyre wear"} />
          </div>
        </div>
        <label>{zh ? "回放圈数" : "Replay lap"} <output>{row.lap} · {conditions[row.condition]}{row.pit && ` · ${zh ? "进站换" : "Pitted for "}${tyreName[row.pit]}`}</output>
          <input type="range" min="1" max={rows.length} value={current} disabled={!ready}
            aria-label={zh ? "回放圈数" : "Replay lap"}
            onChange={event => { setPlaying(false); setInspect(Number(event.target.value)); }} />
        </label>
        <button type="button" disabled={!ready} onClick={() => {
          if (!active && current === rows.length) setInspect(1);
          setPlaying(!active);
        }}>{active ? (zh ? "暂停回放" : "Pause replay") : (zh ? "播放回放" : "Play replay")}</button>
        <table className={s.table}>
          <thead><tr><th scope="col">{zh ? "赛车" : "Car"}</th><th scope="col">{zh ? "距领跑" : "Gap"}</th><th scope="col">{zh ? "轮胎" : "Tyre"}</th></tr></thead>
          <tbody>{row.cars.map((car, index) => <tr key={car.id} data-player={car.id === "19"}>
            <th scope="row">P{index + 1} · #{car.id}</th><td>{index ? "+" + (car.time - row.cars[0].time).toFixed(2) + " s" : (zh ? "领跑" : "Leader")}</td><td>{tyreName[car.tyre]}</td>
          </tr>)}</tbody>
        </table>
        <div className={s.replay} role="group" aria-label={zh ? "跳到指定圈" : "Jump to lap"}>
          {rows.map(frame => <button type="button" key={frame.lap} aria-pressed={frame.lap === current}
            aria-label={zh ? `第 ${frame.lap} 圈 · P${frame.position}${frame.pit ? " · 进站" : ""}`
              : `Lap ${frame.lap} · P${frame.position}${frame.pit ? " · pit stop" : ""}`}
            data-pit={!!frame.pit} onClick={() => { setPlaying(false); setInspect(frame.lap); }}>
            <small>{frame.lap}</small><strong>P{frame.position}</strong>
          </button>)}
        </div>
        <p>{zh ? "累计用时差（你的策略 − 参考）" : "Elapsed delta (your strategy − reference)"} <strong>{(player.time - reference.cars[reference.position - 1].time).toFixed(2)} s</strong></p>
      </> : <p>{zh ? "选好起步轮胎和节奏，发车后可逐圈检查四辆车的位置和差距。" : "Choose a starting tyre and pace to see four cars race, then inspect their positions and gaps lap by lap."}</p>}
      <div className={s.actions}>
        {finished && <Link href={prefix + garagePath + preserveChampionship(preserveRouteSearch(weekendSearch(weekend), search), search) + "#garage-console"}>{zh ? "在策略车库比较" : "Compare in Strategy Garage"} ↗</Link>}
        {result && <Link href={prefix + championshipPath + championshipSearch(result) + "#season-board"}
          onClick={event => {
            if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) saveChampionship(result);
          }}>{zh ? "记录本场积分" : "Record championship result"} ↗</Link>}
        {finished && <Link href={prefix + reviewPath + preserveRouteSearch(weekendSearch(weekend), search) + "#strategy-desk"}>{zh ? "对照进站策略" : "Compare pit strategies"} ↗</Link>}
        <button type="button" disabled={!ready} onClick={share}>{zh ? "复制比赛链接" : "Copy race link"}</button>
        <button type="button" disabled={!ready || !rows.length} onClick={() => {
          try {
            saveBrowserFile(weekendCsv(weekend, rows, baseline), "race-weekend.csv", "text/csv;charset=utf-8");
            setFeedback(zh ? "CSV 已准备下载。" : "CSV ready to download.");
          } catch {
            setFeedback(zh ? "下载失败，请重试。" : "Download unavailable. Try again.");
          }
        }}>{zh ? "导出逐圈 CSV" : "Export lap CSV"}</button>
      </div>
      {feedback && <p role="status">{feedback}</p>}
      {fallback && <label>{zh ? "比赛链接" : "Race link"}<input readOnly value={fallback} onFocus={event => event.currentTarget.select()} /></label>}
    </section>
  </div>;
}
