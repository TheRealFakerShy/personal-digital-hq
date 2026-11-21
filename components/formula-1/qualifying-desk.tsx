"use client";

import { preserveRouteSearch } from "@/lib/route-builder";
import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { championshipPath, championshipSearch, preserveChampionship, readChampionship } from "@/lib/race-championship";
import { weekendPath } from "@/lib/race-weekend-sim";
import {
  bestRelease, lastRelease, prepDuration, prepModes, qualifyingCsv, qualifyingLap, qualifyingScenarios,
  qualifyingSearch, readQualifyingPlan, releaseOptions, rivalLap, type QualifyingScenario, type ReleasePlan,
} from "@/lib/qualifying-desk";
import { siteUrl, type Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./qualifying-desk.module.css";

function raceStartSearch(scenario: QualifyingScenario, plan: ReleasePlan, search: string) {
  const qualifying = preserveChampionship(qualifyingSearch(scenario, plan), search);
  const params = new URLSearchParams(search);
  const route = params.get("customRoute");
  const stop = params.get("routeStop");
  if (!route || route.length > 1024 || stop === null || !/^[0-6]$/.test(stop)) return qualifying;
  const index = Number(stop);
  const ids = route.split(",");
  if (ids[index] !== "qualifying-desk" || ids[index + 1] !== "race-weekend") return qualifying;
  const next = new URLSearchParams(qualifying);
  next.set("customRoute", route);
  next.set("routeStop", String(index + 1));
  return "?" + next;
}

const changeEvent = "ljl-qualifying-plan";
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(changeEvent, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(changeEvent, notify);
  };
}
const browserSearch = () => location.search;
const staticSearch = () => "";

function qualifyingClock(seconds: number, decimals = 0) {
  const rounded = Number(seconds.toFixed(decimals));
  const minutes = Math.floor(rounded / 60);
  return `${minutes}:${(rounded - minutes * 60).toFixed(decimals).padStart(decimals ? 3 + decimals : 2, "0")}`;
}

export function QualifyingDesk({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, browserSearch, staticSearch);
  const season = useMemo(() => readChampionship(search), [search]);
  const seasonRound = season?.calendar.rounds[season.runs.length];
  const { scenario, plan } = useMemo(() => readQualifyingPlan(search), [search]);
  const lap = useMemo(() => qualifyingLap(scenario, plan), [scenario, plan]);
  const options = useMemo(() => prepModes.map(prep => releaseOptions(scenario, prep)), [scenario]);
  const currentOptions = options[prepModes.indexOf(plan.prep)];
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const duration = Math.ceil(Math.max(lap.end, ...scenario.rivals.map(rival => rival.start + rivalLap(rival))));
  const at = Math.min(cursor, duration);
  const active = playing && at < duration;
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setCursor(value => Math.min(duration, value + 2)), 85);
    return () => window.clearInterval(timer);
  }, [active, duration]);
  const mode = zh ? { push: "抢出站", balanced: "均衡暖胎", build: "充分暖胎" }
    : { push: "Quick release", balanced: "Balanced warm-up", build: "Full warm-up" };
  const status = zh ? { valid: "有效圈", yellow: "黄旗作废", late: "开圈超时" }
    : { valid: "Valid lap", yellow: "Yellow flag", late: "Missed the cutoff" };
  const name = (car: string) => zh ? `${car} 号车` : `Car ${car}`;
  const stage = at >= lap.end ? status[lap.status]
    : at < plan.release ? (zh ? "等候出站" : "Waiting in the garage")
      : at < lap.start ? (zh ? "出场圈" : "Out-lap")
        : `S${lap.sectors.findIndex(sector => at < sector.end) + 1}`;
  const position = lap.position;
  const endState = position === null ? status[lap.status] : `P${position}`;
  const rows = [
    ...scenario.rivals.map(rival => ({ car: rival.car, time: rivalLap(rival), label: name(rival.car) })),
    ...(position === null ? [] : [{ car: "you", time: lap.time, label: zh ? "你的赛车" : "Your car" }]),
  ].sort((a, b) => a.time - b.time);

  function update(nextScenario: QualifyingScenario, next: ReleasePlan) {
    window.history.replaceState(null, "", location.pathname + preserveChampionship(preserveRouteSearch(qualifyingSearch(nextScenario, next), location.search), location.search) + location.hash);
    window.dispatchEvent(new Event(changeEvent));
    setCursor(0);
    setPlaying(false);
    setMessage("");
    setLink("");
  }

  async function share() {
    const search = location.search;
    const url = `${siteUrl}${zh ? "/zh" : ""}/formula-1/qualifying-desk${qualifyingSearch(scenario, plan)}#qualifying-controls`;
    try {
      await navigator.clipboard.writeText(url);
      if (location.search !== search) return;
      setMessage(zh ? "方案链接已复制。" : "Plan link copied.");
      setLink("");
    } catch {
      if (location.search !== search) return;
      setLink(url);
    }
  }

  function download() {
    try {
      saveBrowserFile(qualifyingCsv(scenario), `qualifying-${scenario.id}.csv`, "text/csv;charset=utf-8");
      setMessage(zh ? "CSV 已准备下载。" : "CSV ready to download.");
    } catch {
      setMessage(zh ? "下载失败，请重试。" : "Download unavailable. Try again.");
    }
  }

  function segment(from: number, to: number): CSSProperties {
    return { left: `${from / duration * 100}%`, width: `${(to - from) / duration * 100}%` };
  }

  return <div className={s.desk} data-testid="qualifying-desk">
    <section className={s.console} aria-labelledby="qualifying-controls">
      <div className={s.controls}>
        <h2 id="qualifying-controls" tabIndex={-1}>{zh ? "发车指令" : "Release control"}</h2>
        {season && seasonRound === scenario.id && <p><a href={(zh ? "/zh" : "") + championshipPath + championshipSearch(season) + "#season-board"}>
          {season.calendar[locale]} · {zh ? `第 ${season.runs.length + 1} 站` : `Round ${season.runs.length + 1}`} ↗
        </a></p>}
        <label className={s.control}>
          {zh ? "场景" : "Scenario"}
          <select disabled={!ready || seasonRound === scenario.id} value={scenario.id} onChange={event => {
            const next = qualifyingScenarios.find(item => item.id === event.target.value);
            if (next) update(next, next.opening);
          }}>
            {qualifyingScenarios.map(item => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}
          </select>
        </label>
        <p className={s.brief}>{scenario.brief[locale]}</p>
        <fieldset className={s.modes} disabled={!ready}>
          <legend>{zh ? "出场圈" : "Out-lap"}</legend>
          {prepModes.map(prep => <button type="button" key={prep} aria-pressed={prep === plan.prep}
            onClick={() => update(scenario, { ...plan, prep })}>{mode[prep]} <span>{prepDuration[prep]} s</span></button>)}
        </fieldset>
        <label className={s.control}>
          <span>{zh ? "出站时刻" : "Release time"} <output>{qualifyingClock(plan.release)}</output></span>
          <input type="range" min={scenario.opens ?? 0} max={lastRelease(scenario)} value={plan.release} disabled={!ready}
            aria-label={zh ? "出站时刻" : "Release time"} aria-valuetext={qualifyingClock(plan.release)}
            onChange={event => update(scenario, { ...plan, release: Number(event.target.value) })} />
        </label>
        <div className={s.slots} aria-hidden="true">
          {currentOptions.map(option => <i key={option.plan.release} data-status={option.status}
            data-selected={option.plan.release === plan.release} />)}
        </div>
        <ul className={s.legend} aria-label={zh ? "出站时刻图例" : "Release window key"}>
          {(["valid", "yellow", "late"] as const).map(key => <li key={key}><i data-status={key} />{status[key]}</li>)}
        </ul>
      </div>
      <div className={s.result}>
        <div className={s.resultHeader}>
          <div><p>{zh ? "模拟成绩" : "Simulated result"}</p><strong data-testid="qualifying-time">{qualifyingClock(lap.time, 3)}</strong></div>
          <span data-status={lap.status} data-testid="qualifying-status">{endState}</span>
        </div>
        <dl className={s.clocks}>
          <div><dt>{zh ? "开圈" : "Flying lap starts"}</dt><dd>{qualifyingClock(lap.start)}</dd></div>
          <div><dt>{zh ? "开圈截止" : "Start cutoff"}</dt><dd>{qualifyingClock(scenario.deadline)}</dd></div>
          <div><dt>{zh ? "截止余量" : "Margin at the line"}</dt><dd>{scenario.deadline - lap.start} s</dd></div>
        </dl>
        <div className={s.sectors}>{lap.sectors.map((sector, index) => <div key={index} data-yellow={sector.yellow}>
          <h3>S{index + 1} <strong>{sector.duration.toFixed(3)} s</strong></h3>
          <dl>
            <div><dt>{zh ? "暖胎损失" : "Warm-up loss"}</dt><dd>+{sector.cold.toFixed(3)} s</dd></div>
            <div><dt>{zh ? "路面收益" : "Track grip gain"}</dt><dd>−{sector.grip.toFixed(3)} s</dd></div>
            <div><dt>{sector.car ? name(sector.car) : (zh ? "慢车损失" : "Traffic loss")}</dt><dd>+{sector.loss.toFixed(3)} s</dd></div>
          </dl>
          {sector.yellow && <p className={s.flag}>{zh ? "黄旗覆盖本段" : "Yellow overlaps sector"}</p>}
        </div>)}</div>
        <p><a className={s.raceLink} href={(zh ? "/zh" : "") + weekendPath + raceStartSearch(scenario, plan, search) + "#weekend-console"}>
          {zh ? `从 P${lap.position ?? 4} 开始正赛` : `Start the race from P${lap.position ?? 4}`} ↗
        </a></p>
      </div>
    </section>

    <section className={s.timing} aria-labelledby="qualifying-replay">
      <div className={s.timingHeader}>
        <h2 id="qualifying-replay">{zh ? "赛道时间轴" : "Session timeline"}</h2>
        <button type="button" disabled={!ready} onClick={() => {
          if (!active && at === duration) setCursor(0);
          setPlaying(!active);
        }}>{active ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}</button>
      </div>
      <label className={s.control}>
        <span>{zh ? "回放时间" : "Replay time"} <output>{qualifyingClock(at)} · {stage}</output></span>
        <input type="range" min="0" max={duration} value={at} disabled={!ready} aria-label={zh ? "回放时间" : "Replay time"}
          aria-valuetext={`${qualifyingClock(at)} · ${stage}`} onChange={event => { setPlaying(false); setCursor(Number(event.target.value)); }} />
      </label>
      <div className={s.lanes}>
        <div className={s.lane}><span>{zh ? "你的赛车" : "Your car"}</span><div className={s.track}>
          <i data-kind="out" style={segment(plan.release, lap.start)} />
          {lap.sectors.map((sector, index) => <i key={index} data-kind={sector.yellow ? "yellow" : `s${index + 1}`}
            style={segment(sector.entry, sector.end)} />)}
          <b data-line="cutoff" style={{ left: `${scenario.deadline / duration * 100}%` }} />
          <b data-line="cursor" style={{ left: `${at / duration * 100}%` }} />
        </div></div>
        {scenario.rivals.map(rival => <div className={s.lane} key={rival.car}><span>{name(rival.car)}</span><div className={s.track}>
          <i data-kind="rival" style={segment(rival.start, rival.start + rivalLap(rival))} />
          <b data-line="cutoff" style={{ left: `${scenario.deadline / duration * 100}%` }} />
          <b data-line="cursor" style={{ left: `${at / duration * 100}%` }} />
        </div></div>)}
        {scenario.caution && <div className={s.lane}><span>S{scenario.caution.sector} {zh ? "黄旗" : "yellow"}</span><div className={s.track}>
          <i data-kind="yellow" style={segment(scenario.caution.from, scenario.caution.to)} />
          <b data-line="cursor" style={{ left: `${at / duration * 100}%` }} />
        </div></div>}
      </div>
    </section>

    <div className={s.timingBottom}>
      <section className={s.grid} aria-labelledby="qualifying-grid">
        <h2 id="qualifying-grid">{zh ? "排位成绩" : "Classification"}</h2>
        <ol>{rows.map(row => <li key={row.car} data-you={row.car === "you"}>
          <span>{row.label}</span><strong>{qualifyingClock(row.time, 3)}</strong>
        </li>)}</ol>
        {position === null && <p>{zh ? "你的赛车" : "Your car"} · {status[lap.status]}</p>}
      </section>
      <section className={s.grid} aria-labelledby="qualifying-analysis">
        <h2 id="qualifying-analysis">{zh ? "复盘发车策略" : "Review the release"}</h2>
        <details className={s.solutions}>
          <summary>{zh ? "查看三种暖胎的最快有效圈" : "Fastest valid lap for each warm-up"}</summary>
          <ul>{options.map((runs, index) => {
            const fastest = bestRelease(runs);
            const prep = prepModes[index];
            return <li key={prep}><span>{mode[prep]}</span>
              {fastest ? <button type="button" disabled={!ready} onClick={() => update(scenario, fastest.plan)}
                aria-label={zh ? `载入${mode[prep]}的最快方案` : `Load fastest ${mode[prep]} plan`}>
                {qualifyingClock(fastest.plan.release)} → {qualifyingClock(fastest.time, 3)}
              </button> : <span>{zh ? "无有效圈" : "No valid lap"}</span>}
            </li>;
          })}</ul>
        </details>
        <div className={s.actions}>
          <button type="button" disabled={!ready} onClick={share}>{zh ? "复制方案链接" : "Copy plan link"}</button>
          <button type="button" disabled={!ready} onClick={download}>{zh ? "导出所有出站方案 CSV" : "Export all releases as CSV"}</button>
        </div>
        {message && <p role="status">{message}</p>}
        {link && <label className={s.control}>{zh ? "方案链接" : "Plan link"}<input readOnly value={link}
          onFocus={event => event.currentTarget.select()} /></label>}
      </section>
    </div>
  </div>;
}
