"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { csvRow } from "@/lib/csv-row";
import type { Locale } from "@/lib/site";
import { networks, service, transitApi, transitPath, transitStudies, type RailNetwork } from "@/lib/transit-network";
import { chooseJourney, departureSweep, makeTimetable, readTransitPlan, routeTransit, transitQuery, transitTime, type Journey, type TransitPlan } from "@/lib/transit-routing";
import { useHydrated } from "@/lib/use-hydrated";
import { TransitMap } from "./transit-map";
import s from "./transit-lab.module.css";

const eventName = "transit-plan-change";
const readSearch = () => location.search;
const staticSearch = () => "";

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(eventName, notify);
  };
}

function updatePlan(plan: TransitPlan) {
  history.replaceState(null, "", transitQuery(plan) + location.hash);
  dispatchEvent(new Event(eventName));
}

export function TransitLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, readSearch, staticSearch);
  const plan = useMemo(() => readTransitPlan(search), [search]);
  const { study } = plan;
  const suffix = transitQuery(plan) + "#transit-desk";
  return <article className={s.page}>
    <header className={s.hero}><div className={s.wrap}>
      <nav aria-label={zh ? "页面导航" : "Page navigation"} className={s.actions}>
        <Link href={prefix + "/life"}>{zh ? "生活" : "Life"}</Link>
        <LanguageLink href={(zh ? "" : "/zh") + transitPath + suffix} zh={zh} />
      </nav>
      <h1>{zh ? "轨道换乘实验室" : "Transit Transfer Lab"}</h1>
      <p>{zh ? "在北京与新加坡两张虚构线网中，选站、换乘、绕过停运，找出准时到达的最后一分钟。" : "Pick stations, work around closures, and find the last minute you can leave in two fictional rail networks inspired by Beijing and Singapore."}</p>
    </div></header>
    <div className={s.wrap}>
      <nav className={s.studies} aria-label={zh ? "轨道案例" : "Transit studies"}>
        {Object.entries(networks).map(([id, network]) => <section key={id}>
          <h2>{network.name[locale]}</h2>
          <div className={s.actions}>{transitStudies.filter(item => item.network === id).map(item => {
            const query = "?study=" + item.id;
            return <a key={item.id} href={prefix + transitPath + query + "#transit-desk"} aria-current={study.id === item.id ? "true" : undefined} onClick={event => {
              if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !ready) return;
              event.preventDefault();
              if (study.id === item.id) return;
              history.pushState(null, "", query);
              dispatchEvent(new Event(eventName));
            }}>{item.title[locale]}</a>;
          })}</div>
        </section>)}
      </nav>
      <TransitDesk key={study.id} plan={plan} locale={locale} ready={ready} />
      <nav aria-label={zh ? "相关内容" : "Related reading"} className={s.actions}>
        <a href={transitApi}>{zh ? "线网与时刻表参数 JSON" : "Network and timetable JSON"}</a>
        <Link href={prefix + "/life/city-observatory"}>{zh ? "城市观测台" : "City Observatory"}</Link>
        <Link href={prefix + "/work/urban-systems"}>{zh ? "城市系统项目" : "Urban Systems project"}</Link>
      </nav>
    </div>
  </article>;
}

function TransitDesk({ plan, locale, ready }: { plan: TransitPlan; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const { study, origin, destination, start, stepFree, disrupted, recommendation } = plan;
  const network = networks[study.network];
  const affected = network.lines.find(line => line.id === study.incident.line)!;
  const interchange = network.stations.filter(station => network.lines.filter(line => line.stops.includes(station.id)).length > 1);
  const regularTimetable = useMemo(() => makeTimetable(network), [network]);
  const disruptedTimetable = useMemo(() => makeTimetable(network, study.incident), [network, study]);
  const timetable = disrupted ? disruptedTimetable : regularTimetable;
  const frontier = useMemo(() => routeTransit(timetable, plan), [timetable, plan]);
  const other = useMemo(() => routeTransit(disrupted ? regularTimetable : disruptedTimetable, plan), [regularTimetable, disruptedTimetable, disrupted, plan]);
  const journey = chooseJourney(frontier, recommendation);
  const otherJourney = chooseJourney(other, recommendation);
  const shareHref = (zh ? "/zh" : "") + transitPath + transitQuery(plan) + "#transit-desk";
  const [share, setShare] = useState(false);
  const change = (values: Partial<TransitPlan>) => updatePlan({ ...plan, ...values });

  return <section id="transit-desk" className={s.desk} aria-labelledby="transit-title">
    <header><h2 id="transit-title">{study.title[locale]}</h2><p>{study.prompt[locale]}</p></header>
    <div className={s.notice}>
      <strong>{affected.name[locale]}</strong>
      <span>{transitTime(study.incident.from)}–{transitTime(study.incident.to)} · {study.incident.delay === null
        ? (zh ? "暂停始发" : "Origin departures suspended")
        : (zh ? `始发晚点 ${study.incident.delay} 分钟` : `Origin departures delayed ${study.incident.delay} min`)}</span>
    </div>
    <fieldset className={s.controls} disabled={!ready}>
      <legend>{zh ? "行程设置" : "Journey settings"}</legend>
      <label>{zh ? "始发站" : "Origin"}<select value={origin} onChange={event => change({ origin: event.target.value })}>
        {network.stations.map(station => <option key={station.id} value={station.id}>{station.name[locale]}</option>)}
      </select></label>
      <label>{zh ? "目的站" : "Destination"}<select value={destination} onChange={event => change({ destination: event.target.value })}>
        {network.stations.map(station => <option key={station.id} value={station.id}>{station.name[locale]}</option>)}
      </select></label>
      <label>{zh ? "运行情况" : "Service"}<select value={disrupted ? "disrupted" : "normal"} onChange={event => change({ disrupted: event.target.value === "disrupted" })}>
        <option value="disrupted">{zh ? "受扰动" : "Disrupted"}</option><option value="normal">{zh ? "正常运行" : "Normal service"}</option>
      </select></label>
      <label>{zh ? "换乘通道" : "Transfer access"}<select value={stepFree ? "step-free" : "all"} onChange={event => change({ stepFree: event.target.value === "step-free" })}>
        <option value="all">{zh ? "所有通道" : "All passages"}</option><option value="step-free">{zh ? "无台阶换乘" : "Step-free transfers"}</option>
      </select></label>
      <label className={s.departure}>{zh ? "进站时间" : "Enter station at"} <output>{transitTime(start)}</output>
        <input type="range" aria-label={zh ? "进站时间" : "Enter station at"} min={service.earliestEntry} max={service.latestEntry} value={start} aria-valuetext={transitTime(start)}
          onChange={event => change({ start: Number(event.target.value) })} />
      </label>
    </fieldset>
    <fieldset className={s.choices} disabled={!ready}>
      <legend>{zh ? "路线对比" : "Compare routes"}</legend>
      {(["fast", "simple"] as const).map(mode => {
        const candidate = chooseJourney(frontier, mode);
        return <button key={mode} type="button" aria-pressed={recommendation === mode} onClick={() => change({ recommendation: mode })}>
          <span>{mode === "fast" ? (zh ? "最快到达" : "Earliest arrival") : (zh ? "最少换乘" : "Fewest transfers")}</span>
          {candidate ? <><strong>{transitTime(candidate.arrive)}</strong><span>{candidate.arrive - start} {zh ? "分钟" : "min"} · {transferText(candidate, locale)}</span></>
            : <span>{zh ? "无可用路线" : "No journey available"}</span>}
        </button>;
      })}
    </fieldset>
    <div className={s.comparison}>
      <span>{zh ? "到达目标" : "Target arrival"} <strong>{transitTime(study.deadline)}</strong></span>
      {journey && <span data-time={journey.arrive <= study.deadline ? "early" : "late"}>{timingText(journey.arrive, study.deadline, locale)}</span>}
      <span>{disrupted ? (zh ? "正常运行时" : "With normal service") : (zh ? "受扰动时" : "With disruption")} <strong>{otherJourney ? transitTime(otherJourney.arrive) : (zh ? "无路线" : "No route")}</strong></span>
    </div>
    <JourneyReplay key={transitQuery(plan)} journey={journey} network={network} start={start} locale={locale} ready={ready} />
    <DepartureChart timetable={timetable} plan={plan} locale={locale} ready={ready} />
    <details className={s.stationDetails}>
      <summary>{zh ? "换乘通道耗时" : "Station transfer times"}</summary>
      <table>
        <thead><tr><th scope="col">{zh ? "换乘站" : "Interchange"}</th><th scope="col">{zh ? "普通通道" : "Standard"}</th><th scope="col">{zh ? "无台阶通道" : "Step-free"}</th></tr></thead>
        <tbody>{interchange.map(station => <tr key={station.id}>
          <th scope="row">{station.name[locale]}</th><td>{station.transfer} {zh ? "分钟" : "min"}</td>
          <td>{station.stepFreeTransfer === null ? (zh ? "无通道" : "Unavailable") : `${station.stepFreeTransfer} ${zh ? "分钟" : "min"}`}</td>
        </tr>)}</tbody>
      </table>
    </details>
    <div className={s.actions}>
      <button type="button" disabled={!ready} onClick={() => setShare(!share)} aria-expanded={share}>{zh ? "分享此行程" : "Share this journey"}</button>
      <button type="button" disabled={!ready || !journey?.rides.length} onClick={() => {
        if (journey) saveBrowserFile(journeyCsv(journey, network, locale), "transit-journey.csv", "text/csv;charset=utf-8");
      }}>{zh ? "导出行程 CSV" : "Download journey CSV"}</button>
    </div>
    {share && <label className={s.share}>{zh ? "行程链接" : "Journey link"}<input readOnly onFocus={event => event.target.select()} value={location.origin + shareHref} /></label>}
  </section>;
}

function transferText(journey: Journey, locale: Locale) {
  const count = Math.max(0, journey.rides.length - 1);
  return locale === "zh" ? `换乘 ${count} 次` : `${count} ${count === 1 ? "transfer" : "transfers"}`;
}

function timingText(arrive: number, deadline: number, locale: Locale) {
  const delta = arrive - deadline;
  if (!delta) return locale === "zh" ? "刚好准时" : "On the deadline";
  return locale === "zh" ? `${delta < 0 ? "提前" : "超时"} ${Math.abs(delta)} 分钟` : `${Math.abs(delta)} min ${delta < 0 ? "early" : "late"}`;
}

function JourneyReplay({ journey, network, start, locale, ready }: { journey?: Journey; network: RailNetwork; start: number; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const [minute, setMinute] = useState(start);
  const [playing, setPlaying] = useState(false);
  const end = journey?.arrive ?? start;
  const active = playing && minute < end;
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setMinute(value => Math.min(end, value + .25)), 50);
    return () => clearInterval(timer);
  }, [active, end]);
  const stationName = (id: string) => network.stations.find(station => station.id === id)!.name[locale];

  return <section aria-labelledby="transit-replay">
    <h3 id="transit-replay">{zh ? "线路与行程回放" : "Network and journey replay"}</h3>
    <div className={s.mapFrame}>
      <TransitMap network={network} journey={journey} minute={minute} locale={locale} />
      <ul className={s.lines} aria-label={zh ? "线路图例" : "Network lines"}>
        {network.lines.map(line => <li key={line.id}><span style={{ background: line.color }} />{line.id} · {line.name[locale]}</li>)}
      </ul>
    </div>
    {!journey ? <p>{zh ? "这次没有可用路线。试试提前进站或切换运行情况。" : "No journey is available. Try an earlier departure or change the service."}</p>
      : !journey.rides.length ? <p>{zh ? "你已经在目的站。" : "You are already at your destination."}</p> : <>
        <div className={s.replayControls}>
          <button type="button" disabled={!ready} onClick={() => {
            if (minute >= end) setMinute(start);
            setPlaying(!active);
          }}>{active ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}</button>
          <label className={s.departure}>{zh ? "回放进度" : "Replay time"} <output aria-live="off">{transitTime(Math.floor(minute))}</output>
            <input type="range" aria-label={zh ? "回放进度" : "Replay time"} min={start} max={end} value={Math.floor(minute)} aria-valuetext={transitTime(Math.floor(minute))} disabled={!ready} onChange={event => {
              setPlaying(false);
              setMinute(Number(event.target.value));
            }} />
          </label>
        </div>
        <ol className={s.itinerary}>
          {journey.rides.map((ride, index) => {
            const transfer = index > 0;
            const wait = ride.board - (journey.rides[index - 1]?.arrive ?? start);
            return <li key={index} data-current={minute >= ride.board && minute < ride.arrive}>
              <span>{transitTime(ride.board)}–{transitTime(ride.arrive)}</span>
              <strong>{stationName(ride.stops[0].station)} → {stationName(ride.stops.at(-1)!.station)}</strong>
              <span>{ride.line} · {network.lines.find(line => line.id === ride.line)!.name[locale]} · {zh
                ? `${transfer ? "换乘含候车" : "候车"} ${wait} 分钟`
                : `${wait} min ${transfer ? "to change trains" : "waiting"}`}</span>
            </li>;
          })}
        </ol>
      </>}
  </section>;
}

function DepartureChart({ timetable, plan, locale, ready }: { timetable: ReturnType<typeof makeTimetable>; plan: TransitPlan; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const samples = useMemo(() => departureSweep(timetable, plan), [timetable, plan]);
  const max = Math.max(1, ...samples.map(item => (item.arrive ?? item.minute) - item.minute));
  const latest = samples.findLast(item => item.arrive !== undefined && item.arrive <= plan.study.deadline);
  const last = samples.at(-1)!;
  return <section className={s.sweep} aria-labelledby="transit-sweep">
    <h3 id="transit-sweep">{zh ? "出发时间扫描" : "Departure sweep"}</h3>
    <p>{latest ? <>{zh ? "扫描范围内最晚准时进站" : "Latest on-time departure in range"} <strong>{transitTime(latest.minute)}</strong></>
      : (zh ? "扫描范围内没有准时方案。" : "No departure in this range meets the target.")}</p>
    <div className={s.bars} style={{ gridTemplateColumns: `repeat(${samples.length}, minmax(0, 1fr))` }}>
      {samples.map(({ minute, arrive }) => {
        const label = `${transitTime(minute)} · ${arrive === undefined ? (zh ? "无路线" : "No route")
          : (zh ? `${transitTime(arrive)} 到达，耗时 ${arrive - minute} 分钟` : `arrive ${transitTime(arrive)}, ${arrive - minute} min`)}`;
        return <button key={minute} type="button" title={label} aria-label={label} disabled={!ready}
          aria-pressed={minute === plan.start} data-time={arrive === undefined ? "none" : arrive <= plan.study.deadline ? "early" : "late"}
          style={{ "--bar-height": `${arrive === undefined ? 10 : Math.max(10, (arrive - minute) / max * 100)}%` } as React.CSSProperties}
          tabIndex={minute === plan.start ? 0 : -1}
          onKeyDown={event => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === "Home" ? samples[0].minute : event.key === "End" ? last.minute : minute + (event.key === "ArrowLeft" ? -1 : 1);
            if (next < samples[0].minute || next > last.minute) return;
            updatePlan({ ...plan, start: next });
            requestAnimationFrame(() => document.querySelector<HTMLButtonElement>("[data-sweep-minute='" + next + "']")?.focus());
          }}
          data-sweep-minute={minute} onClick={() => updatePlan({ ...plan, start: minute })}><span /></button>;
      })}
    </div>
    <div className={s.axis}><span>{transitTime(samples[0].minute)}</span><strong>{transitTime(plan.start)}</strong><span>{transitTime(last.minute)}</span></div>
    <div className={s.sweepFooter}>
      <p className={s.legend}><span data-time="early">{zh ? "准时" : "On time"}</span><span data-time="late">{zh ? "超时" : "Late"}</span><span>{zh ? "柱高为总耗时" : "Bar height shows total travel time"}</span></p>
      <div className={s.actions}>
        <button type="button" disabled={!ready || plan.start === service.earliestEntry} onClick={() => updatePlan({ ...plan, start: plan.start - 1 })}>{zh ? "提前 1 分钟" : "1 min earlier"}</button>
        <button type="button" disabled={!ready || plan.start === service.latestEntry} onClick={() => updatePlan({ ...plan, start: plan.start + 1 })}>{zh ? "推迟 1 分钟" : "1 min later"}</button>
      </div>
    </div>
  </section>;
}

function journeyCsv(journey: Journey, network: RailNetwork, locale: Locale) {
  return "\uFEFF" + [
    csvRow(locale === "zh" ? ["乘车段", "线路", "车站", "时刻"] : ["Leg", "Line", "Station", "Time"]),
    ...journey.rides.flatMap((ride, index) => ride.stops.map(stop => csvRow([
      index + 1, network.lines.find(line => line.id === ride.line)!.name[locale],
      network.stations.find(station => station.id === stop.station)!.name[locale], transitTime(stop.minute),
    ]))),
  ].join("\r\n");
}
