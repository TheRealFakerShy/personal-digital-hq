"use client";

import { preserveRouteSearch } from "@/lib/route-builder";
import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { minuteText, validMeetDate } from "@/lib/cross-city-time";
import {
  courtFootprint, courtSize, readShadeState, shadeBlocks, shadeCities, shadeCsv, shadeRouteDays, type shadeDay,
  shadePlans, shadeRoutes, shadeStudies, shadeTimes, type ShadeState,
} from "@/lib/shade-studio";
import { siteUrl, type Locale } from "@/lib/site";
import { readDeparture, shadePlanSearch } from "@/lib/shade-planner";
import { useHydrated } from "@/lib/use-hydrated";
import { ShadeDeparturePlanner } from "./shade-departure-planner";
import s from "./shade-studio.module.css";

const changeEvent = "ljl-shade-studio";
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
const sides = ["a", "b"] as const;

function shape(points: readonly (readonly [number, number])[]) {
  return { clipPath: `polygon(${points.map(([x, y]) => `${x / courtSize[0] * 100}% ${y / courtSize[1] * 100}%`).join(", ")})` };
}

function pathLine(segment: ReturnType<typeof shadeDay>[number]["a"]["segments"][number], from = 0, to = 1): CSSProperties {
  const { start, end, meters } = segment;
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  return {
    left: `${(start[0] + dx * from) / courtSize[0] * 100}%`,
    top: `${(start[1] + dy * from) / courtSize[1] * 100}%`,
    width: `${meters * (to - from) / courtSize[0] * 100}%`,
    transform: `rotate(${Math.atan2(dy, dx)}rad)`,
  };
}

function StudyMaps({ state, frame, locale }: { state: ShadeState; frame: ReturnType<typeof shadeDay>[number]; locale: Locale }) {
  const zh = locale === "zh";
  const blocks = shadeBlocks(state);
  const plan = shadePlans.find(item => item.id === state.plan)!;
  return <div className={s.maps}>{sides.map(key => {
    const result = frame[key];
    return <figure className={s.mapCard} key={key}>
      <figcaption>
        <h3>{key === "a" ? (zh ? "A · 原街区" : "A · Existing block") : `B · ${plan[locale]}`}</h3>
        <strong data-testid={`shade-meters-${key}`}>{frame.daylight ? `${result.shaded.toFixed(1)} m` : "—"}</strong>
        <small>{frame.daylight ? (zh ? `阴影占步道 ${Math.round(result.share * 100)}%` : `${Math.round(result.share * 100)}% of the walk shaded`)
          : (zh ? "太阳在地平线下" : "Sun below horizon")}</small>
      </figcaption>
      <div className={s.map} data-night={!frame.daylight} aria-hidden="true">
        {result.polygons.map((polygon, index) => <i className={s.shadow} key={index} style={shape(polygon)} />)}
        {blocks[key].map((block, index) => <i className={s.block} key={index} data-roof={!!block.roof} data-new={key === "b" && index === blocks.a.length} style={shape(courtFootprint(block))} />)}
        {result.segments.map((segment, index) => <i className={s.walk} key={index} style={pathLine(segment)} />)}
        {result.segments.flatMap((segment, index) => segment.intervals.map(([from, to], piece) =>
          <i className={s.shadedWalk} key={`${index}-${piece}`} style={pathLine(segment, from, to)} />))}
        <b className={s.north}>{zh ? "↑ 北" : "↑ N"}</b>
      </div>
    </figure>;
  })}</div>;
}

export function ShadeStudio({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, browserSearch, staticSearch);
  const state = useMemo(() => readShadeState(search), [search]);
  const { city, date, minute, route, plan, height } = state;
  const departure = useMemo(() => readDeparture(search), [search]);
  const days = useMemo(() => shadeRouteDays({ city, date, plan, height }), [city, date, plan, height]);
  const day = days.find(item => item.route.id === route)!.day;
  const frame = day[shadeTimes.indexOf(minute)];
  const best = day.filter(row => row.daylight).reduce<(typeof day)[number] | null>((top, row) =>
    !top || row.b.shaded - row.a.shaded > top.b.shaded - top.a.shaded ? row : top, null);
  const gain = frame.b.shaded - frame.a.shaded;
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");

  function update(patch: Partial<ShadeState>, pref = readDeparture(location.search)) {
    const next = { ...readShadeState(location.search), ...patch };
    window.history.replaceState(null, "", location.pathname + preserveRouteSearch(shadePlanSearch(next, pref), location.search) + location.hash);
    window.dispatchEvent(new Event(changeEvent));
    setStatus("");
    setFallback("");
  }

  async function share() {
    const searchAtClick = location.search;
    const url = `${siteUrl}${zh ? "/zh" : ""}/life/shade-studio${shadePlanSearch(state, departure)}#shade-controls`;
    try {
      await navigator.clipboard.writeText(url);
      if (location.search === searchAtClick) {
        setStatus(zh ? "方案链接已复制。" : "Study link copied.");
        setFallback("");
      }
    } catch {
      if (location.search === searchAtClick) setFallback(url);
    }
  }

  return <div className={s.studio} data-testid="shade-studio">
    <section aria-labelledby="shade-controls" className={s.controls}>
      <h2 id="shade-controls" tabIndex={-1}>{zh ? "设置街区" : "Set up the block"}</h2>
      <fieldset disabled={!ready} className={s.fieldset}>
        <legend>{zh ? "实验方案" : "Study preset"}</legend>
        {shadeStudies.map(study => <button type="button" key={study.id} onClick={() => update(study.state)}>{study[locale]}</button>)}
      </fieldset>
      <div className={s.fields}>
        <label>{zh ? "城市" : "City"}
          <select value={city} disabled={!ready} onChange={e => update({ city: e.target.value as ShadeState["city"] })}>
            {shadeCities.map(item => <option key={item.id} value={item.id}>{item[locale]}</option>)}
          </select>
        </label>
        <label>{zh ? "日期" : "Date"}
          <input type="date" min="2020-01-01" max="2040-12-31" value={date} disabled={!ready} onChange={e => {
            if (validMeetDate(e.target.value)) update({ date: e.target.value });
          }} />
        </label>
        <label>{zh ? "步行路线" : "Walking route"}
          <select value={route} disabled={!ready} onChange={e => update({ route: e.target.value as ShadeState["route"] })}>
            {shadeRoutes.map(item => <option key={item.id} value={item.id}>{item[locale]}</option>)}
          </select>
        </label>
        <label>{zh ? "加建设施" : "New structure"}
          <select value={plan} disabled={!ready} onChange={e => {
            const selected = shadePlans.find(item => item.id === e.target.value);
            if (selected) update({ plan: selected.id, height: selected.height });
          }}>
            {shadePlans.map(item => <option key={item.id} value={item.id}>{item[locale]}</option>)}
          </select>
        </label>
      </div>
      <label className={s.slider}><span>{zh ? "设施高度" : "Structure height"} <output>{height} m</output></span>
        <input type="range" min="3" max="32" value={height} aria-label={zh ? "设施高度" : "Structure height"} aria-valuetext={`${height} m`}
          disabled={!ready} onChange={e => update({ height: Number(e.target.value) })} />
      </label>
    </section>
    <section className={s.results} aria-labelledby="shade-maps">
      <div className={s.resultHead}>
        <h2 id="shade-maps" tabIndex={-1}>{zh ? "两张日影图" : "Compare the shadows"}</h2>
        <p>{zh ? "步道" : "Walk"} {frame.a.length.toFixed(1)} m · {zh ? "太阳高度" : "Sun altitude"} {frame.altitude.toFixed(1)}°</p>
      </div>
      <label className={s.slider}><span>{zh ? "当地时间" : "Local time"} <output>{minuteText(minute)}</output></span>
        <input type="range" min="360" max="1200" step="15" value={minute} disabled={!ready}
          aria-label={zh ? "当地时间" : "Local time"} aria-valuetext={minuteText(minute)}
          onChange={e => update({ minute: Number(e.target.value) })} />
      </label>
      <StudyMaps state={state} frame={frame} locale={locale} />
      <div className={s.key}>
        <span><i data-key="shadow" />{zh ? "建筑投影" : "Cast shadow"}</span>
        <span><i data-key="sun" />{zh ? "日照步段" : "Sunlit walk"}</span>
        <span><i data-key="shade" />{zh ? "阴影步段" : "Shaded walk"}</span>
      </div>
      {frame.daylight && <p className={s.gain} data-testid="shade-gain">
        {zh ? "B 新增的阴影步段" : "Additional shade in B"} <strong>+{Math.max(0, gain).toFixed(1)} m</strong>
      </p>}
    </section>
    <section className={s.timeline} aria-labelledby="shade-timeline">
      <h2 id="shade-timeline">{zh ? "从早到晚，阴影如何移动" : "How shade moves through the day"}</h2>
      <div className={s.tracks} aria-hidden="true">
        {sides.map(key => <div key={key} className={s.track}>
          <strong>{key.toUpperCase()}</strong>
          <div className={s.bars}>{day.map(row => <i key={row.minute} data-night={!row.daylight} data-current={row.minute === minute}
            style={{ "--cover": `${row[key].share * 100}%` } as CSSProperties} />)}</div>
        </div>)}
        <div className={s.scale}><span>06:00</span><span>13:00</span><span>20:00</span></div>
      </div>
      {best && best.b.shaded - best.a.shaded > .01 && <button type="button" disabled={!ready} onClick={() => update({ minute: best.minute })}>
        {zh ? "跳到新增阴影最多的时刻" : "Jump to greatest shade gain"} · {minuteText(best.minute)}
      </button>}
      <div className={s.actions}>
        <button type="button" disabled={!ready} onClick={share}>{zh ? "复制方案链接" : "Copy study link"}</button>
        <button type="button" disabled={!ready} onClick={() => {
          try {
            saveBrowserFile(shadeCsv(state, day), "shade-studio-day.csv", "text/csv;charset=utf-8");
            setStatus(zh ? "CSV 已准备下载。" : "CSV ready to download.");
          } catch {
            setStatus(zh ? "下载失败，请重试。" : "Download unavailable. Try again.");
          }
        }}>{zh ? "导出全天 CSV" : "Export the day as CSV"}</button>
      </div>
      {status && <p role="status">{status}</p>}
      {fallback && <label>{zh ? "方案链接" : "Study link"}<input readOnly value={fallback} onFocus={e => e.currentTarget.select()} /></label>}
    </section>
    <ShadeDeparturePlanner locale={locale} ready={ready} days={days} state={state} pref={departure}
      onChange={pref => update({}, pref)}
      onInspect={(walk, time) => {
        update({ route: walk, minute: time });
        document.getElementById("shade-maps")?.focus();
      }} />
  </div>;
}
