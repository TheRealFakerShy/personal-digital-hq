"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { pointsByPlace } from "@/lib/race-championship";
import { garagePath } from "@/lib/race-garage";
import { stewardsPath } from "@/lib/stewards-room";
import { liveRaceApi, liveRaceCsv, liveRaceLaps, liveRacePath, liveRacePitLaps, liveRaceSearch, readLiveRace, type LiveRace } from "@/lib/race-live";
import { weatherLabPath, weatherRun } from "@/lib/race-weather-lab";
import { conditionAt, liveRaceTrace, paces, tyres, weekendSearch, type Pace, type Tyre } from "@/lib/race-weekend-sim";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./race-live.module.css";

const changed = "ljl-live-strategy";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(changed, notify);
  };
}
const now = () => location.search;
const empty = () => "";

const drills = [
  { seed: "harbour-19", budget: 1, en: ["One stop to spend", "Keep a tyre change in reserve, or spend it at the first sign of trouble."], zh: ["一停挑战", "换胎机会只够一次。遇到局势变化时，决定现在用掉还是留给后半程。"] },
  { seed: "closing-laps", budget: 0, en: ["Stay out to the flag", "Make the start tyre last and find speed by switching pace."], zh: ["零停跑到方格旗", "一套胎跑到底。每圈调整节奏，看看能否把轮胎留到最后再用。"] },
  { seed: "pit-wall-19", budget: 3, en: ["Three windows", "Every pit window is available. Weigh the cost of each one as conditions unfold."], zh: ["三次进站窗口", "三次窗口都可用。随着赛况揭晓，判断哪次进站真正值得。"] },
] as const;

export function RaceLive({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, now, empty);
  const state = useMemo(() => readLiveRace(search), [search]);
  const nextLap = state.calls.length + 1;
  const finished = nextLap > liveRaceLaps;
  const [pace, setPace] = useState<Pace>("manage");
  const [pit, setPit] = useState<Tyre | null>(null);
  const [inspect, setInspect] = useState<number | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const rows = useMemo(() => liveRaceTrace({ ...state.baseline, tyre: state.tyre }, state.calls, state.weather), [state]);
  const reference = useMemo(() => weatherRun(state.baseline, state.weather), [state]);
  const lap = Math.min(inspect ?? rows.length, rows.length);
  const row = rows[lap - 1];
  const referenceRow = reference[lap - 1];
  const final = rows[liveRaceLaps - 1];
  const baseFinish = reference[liveRaceLaps - 1];
  const nextCondition = conditionAt(state.weather, Math.min(nextLap, liveRaceLaps));
  const pitAllowed = liveRacePitLaps.includes(nextLap) && state.stops < state.budget;
  const conditionName = zh ? { dry: "干地", rain: "降雨", safety: "安全车" } : { dry: "Dry", rain: "Rain", safety: "Safety car" };
  const tyreName = zh ? { soft: "软胎", medium: "中性胎", wet: "雨胎" } : { soft: "Soft", medium: "Medium", wet: "Wet" };
  const paceName = zh ? { attack: "进攻", manage: "均衡", save: "保胎" } : { attack: "Attack", manage: "Balanced", save: "Save tyres" };
  const track = state.baseline.scenario.title[locale];
  const cleanChallenge = prefix + liveRacePath + liveRaceSearch({ ...state, calls: [] }) + "#live-console";
  const otherEdition = (zh ? "" : "/zh") + liveRacePath + liveRaceSearch(state) + "#live-console";

  function replace(next: Pick<LiveRace, "seed" | "baseline" | "tyre" | "budget" | "calls">) {
    history.replaceState(null, "", liveRaceSearch(next) + location.hash);
    setPit(null);
    setInspect(null);
    setExportFailed(false);
    dispatchEvent(new Event(changed));
  }

  return <article className={s.page}>
    <header className={s.hero}><div className={s.wrap}>
      <nav className={s.actions} aria-label={zh ? "页面导航" : "Page navigation"}>
        <Link href={prefix + weatherLabPath}>← {zh ? "赛况压力测试" : "Weather Lab"}</Link>
        <LanguageLink href={otherEdition} zh={zh} />
      </nav>
      <h1>{zh ? "19 号临场指挥" : "Car 19 Live Strategy"}</h1>
      <p>{zh ? "十二圈，赛况只提前公布一圈。每圈选节奏，在进站窗口做决定，完赛后对照预案。" : "Twelve laps, with conditions revealed one lap ahead. Call the pace, use your pit windows, and compare with the pre-race plan at the flag."}</p>
      <a href="#live-console">{zh ? "进入维修墙" : "Enter the pit wall"} ↓</a>
    </div></header>
    <div className={s.wrap}>
      <section className={s.console} id="live-console" aria-label={zh ? "临场指挥台" : "Live strategy console"}>
        <div className={s.control}>
          <h2>{track} · P{state.baseline.grid}</h2>
          <div key={nextLap} className={s.signal} data-condition={nextCondition}>
            <span>{finished ? (zh ? "方格旗" : "Chequered flag") : (zh ? `第 ${nextLap} 圈` : `Lap ${nextLap}`)}</span>
            <strong data-testid="live-signal">{finished ? (zh ? "比赛结束" : "Race complete") : conditionName[nextCondition]}</strong>
          </div>
          <p>{zh ? "剩余停站次数" : "Stops remaining"} <strong>{state.budget - state.stops}</strong> · {zh ? "挑战码" : "Challenge code"} <code>{state.seed}</code></p>
          {!finished && <fieldset disabled={!ready}>
            <legend>{zh ? "本圈指令" : "Call this lap"}</legend>
            {!rows.length && <>
              <label>{zh ? "起步胎" : "Starting tyre"}<select value={state.tyre} onChange={event => replace({ ...state, tyre: event.target.value as Tyre })}>
                {tyres.map(value => <option key={value} value={value}>{tyreName[value]}</option>)}
              </select></label>
              <label>{zh ? "最多停站" : "Stop limit"}<select value={state.budget} onChange={event => replace({ ...state, budget: Number(event.target.value) })}>
                {[0, 1, 2, 3].map(value => <option key={value} value={value}>{value}</option>)}
              </select></label>
            </>}
            <label>{zh ? "驾驶节奏" : "Pace"}<select value={pace} onChange={event => setPace(event.target.value as Pace)}>
              {paces.map(value => <option key={value} value={value}>{paceName[value]}</option>)}
            </select></label>
            {pitAllowed && <label>{zh ? "换胎" : "Pit call"}<select value={pit ?? ""} onChange={event => setPit(tyres.find(value => value === event.target.value) ?? null)}>
              <option value="">{zh ? "留在赛道" : "Stay out"}</option>
              {tyres.map(value => <option key={value} value={value}>{tyreName[value]}</option>)}
            </select></label>}
            <button className={s.primary} type="button" onClick={() => {
              if (location.search !== search) return;
              replace({ ...state, calls: [...state.calls, { pace, pit: pitAllowed ? pit : null }] });
            }}>{zh ? "执行本圈" : "Run this lap"} →</button>
          </fieldset>}
          {finished && final && <dl className={s.finish} aria-label={zh ? "完赛复盘" : "Finish comparison"}>
            <div><dt>{zh ? "你的成绩" : "Your finish"}</dt><dd>P{final.position} · {pointsByPlace[final.position - 1]} {zh ? "分" : "pts"}</dd></div>
            <div><dt>{zh ? "赛前预案" : "Pre-race plan"}</dt><dd>P{baseFinish.position} · {pointsByPlace[baseFinish.position - 1]} {zh ? "分" : "pts"}</dd></div>
            <div><dt>{zh ? "相对预案用时差" : "Time delta to plan"}</dt><dd>{(final.cars[final.position - 1].time - baseFinish.cars[baseFinish.position - 1].time).toFixed(2)} s</dd></div>
          </dl>}
          <div className={s.actions}>
            <button type="button" disabled={!ready} onClick={() => setShowShare(!showShare)} aria-expanded={showShare}>{zh ? "分享这场挑战" : "Share this challenge"}</button>
            {!!state.calls.length && <button type="button" disabled={!ready} onClick={() => replace({ ...state, calls: [] })}>{zh ? "从起点重跑" : "Restart this challenge"}</button>}
          </div>
          {showShare && <label>{zh ? "复制挑战链接" : "Copy challenge link"}
            <input readOnly value={location.origin + cleanChallenge} onFocus={event => event.currentTarget.select()} />
          </label>}
        </div>
        <div className={s.timing}>
          <h2>{zh ? "计时塔" : "Timing tower"}</h2>
          <p role="status" data-testid="live-progress">{rows.length} / {liveRaceLaps} {zh ? "圈" : "laps"}</p>
          <div className={s.laps} role="group" aria-label={zh ? "逐圈记录" : "Lap history"}>
            {Array.from({ length: liveRaceLaps }, (_, index) => {
              const entry = rows[index];
              const current = index + 1 === nextLap;
              const revealed = entry?.condition ?? (current ? nextCondition : undefined);
              return <button type="button" key={index} disabled={!entry || !ready} aria-pressed={lap === index + 1}
                data-condition={revealed} aria-label={`${zh ? "第 " : "Lap "}${index + 1}${zh ? " 圈" : ""} · ${revealed ? conditionName[revealed] : (zh ? "待揭晓" : "Unrevealed")}`}
                onClick={() => setInspect(index + 1)}>
                <strong>{index + 1}</strong><small>{entry ? `P${entry.position}` : current ? "→" : "·"}</small>
              </button>;
            })}
          </div>
          {row && <>
            <h3>{zh ? `第 ${lap} 圈` : `Lap ${lap}`} · {conditionName[row.condition]}{row.pit && (zh ? " · 进站" : " · Pit stop")}</h3>
            <table className={s.table}>
              <thead><tr><th scope="col">{zh ? "赛车" : "Car"}</th><th scope="col">{zh ? "距领跑" : "Gap"}</th><th scope="col">{zh ? "轮胎／磨损" : "Tyre / wear"}</th></tr></thead>
              <tbody>{row.cars.map((car, index) => <tr key={car.id} data-player={car.id === "19"}>
                <th scope="row">P{index + 1} · #{car.id}</th>
                <td>{index ? `+${(car.time - row.cars[0].time).toFixed(2)} s` : (zh ? "领跑" : "Leader")}</td>
                <td>{tyreName[car.tyre]} · {Math.round(car.wear)}%</td>
              </tr>)}</tbody>
            </table>
            {finished && <p>{zh ? "同圈预案" : "Plan on this lap"} · P{referenceRow.position} · {zh ? "累计用时差" : "Cumulative delta"}{" "}
              <strong>{(row.cars[row.position - 1].time - referenceRow.cars[referenceRow.position - 1].time).toFixed(2)} s</strong>
            </p>}
          </>}
          {finished && <div className={s.actions}>
            <button type="button" onClick={() => {
              try {
                saveBrowserFile(liveRaceCsv(state, rows, reference), "car-19-live-strategy.csv", "text/csv;charset=utf-8");
                setExportFailed(false);
              } catch { setExportFailed(true); }
            }}>{zh ? "导出逐圈 CSV" : "Export lap CSV"}</button>
            <Link href={prefix + garagePath + weekendSearch(state.baseline)}>{zh ? "在策略车库改预案" : "Revise the plan in Strategy Garage"} ↗</Link>
          </div>}
          {exportFailed && <p role="status">{zh ? "下载失败，请重试。" : "Download failed. Try again."}</p>}
        </div>
      </section>
      <section className={s.drills} aria-labelledby="live-drills">
        <h2 id="live-drills">{zh ? "挑一场挑战" : "Choose a challenge"}</h2>
        <div>{drills.map(drill => <article key={drill.seed}>
          <h3>{drill[locale][0]}</h3><p>{drill[locale][1]}</p>
          <a href={prefix + liveRacePath + `?seed=${drill.seed}&budget=${drill.budget}#live-console`}>
            {zh ? "进入挑战" : "Enter challenge"} ↗
          </a>
        </article>)}</div>
        <div className={s.actions}>
          <button type="button" disabled={!ready} onClick={() => {
            const seed = window.crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
            replace(readLiveRace("?seed=" + seed));
            document.getElementById("live-console")?.scrollIntoView();
          }}>{zh ? "抽取新赛况" : "Draw a new race"}</button>
          <a href={liveRaceApi}>{zh ? "挑战规则 JSON" : "Challenge rules JSON"} ↗</a>
          <Link href={prefix + stewardsPath}>{zh ? "到赛会调查室查判罚" : "Review an incident in Stewards’ Room"} ↗</Link>
        </div>
        <p>{zh ? "第 4、7、10 圈开放进站。刷新页面会恢复当前指令，分享链接从发车开始。" : "Pit windows open on laps 4, 7 and 10. Refresh to resume your run. Shared links start on the grid."}</p>
      </section>
    </div>
  </article>;
}
