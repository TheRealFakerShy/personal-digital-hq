import { useState } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { minuteText } from "@/lib/cross-city-time";
import { departureBands, departureCsv, departureFlex, departureWindows, type DeparturePreference } from "@/lib/shade-planner";
import { shadeTimes, type ShadeState, type shadeRouteDays } from "@/lib/shade-studio";
import type { Locale } from "@/lib/site";
import s from "./shade-studio.module.css";

const layouts = ["a", "b"] as const;
const percent = (value: number) => Math.floor(value * 100 + 1e-7) + "%";

export function ShadeDeparturePlanner({ locale, ready, days, state, pref, onChange, onInspect }: {
  locale: Locale;
  ready: boolean;
  days: ReturnType<typeof shadeRouteDays>;
  state: ShadeState;
  pref: DeparturePreference;
  onChange: (pref: DeparturePreference) => void;
  onInspect: (route: ShadeState["route"], minute: number) => void;
}) {
  const zh = locale === "zh";
  const [downloadFailed, setDownloadFailed] = useState(false);
  return <section className={s.departures} aria-labelledby="shade-departures" data-light={pref.light}>
    <header className={s.departureHeader}>
      <h2 id="shade-departures" tabIndex={-1}>{zh ? "步行出发规划" : "Plan a departure window"}</h2>
      <p>{zh ? "设定一个最短出发时段。每隔 15 分钟检查一次覆盖比例，首尾也要达标。" : "Set how much flexibility you need to leave. The coverage target must hold at every 15-minute sample, including both ends."}</p>
    </header>
    <div className={s.departureControls}>
      <fieldset className={s.fieldset} disabled={!ready}>
        <legend>{zh ? "步道偏好" : "Walk preference"}</legend>
        <button type="button" aria-pressed={pref.light === "shade"} onClick={() => onChange({ ...pref, light: "shade" })}>{zh ? "走阴影" : "Seek shade"}</button>
        <button type="button" aria-pressed={pref.light === "sun"} onClick={() => onChange({ ...pref, light: "sun" })}>{zh ? "晒太阳" : "Seek sun"}</button>
      </fieldset>
      <label>{zh ? "搜索时段" : "Search hours"}
        <select value={pref.band} disabled={!ready} onChange={event => {
          const selected = departureBands.find(band => band.id === event.target.value);
          if (selected) onChange({ ...pref, band: selected.id });
        }}>{departureBands.map(band => <option key={band.id} value={band.id}>{band[locale]} · {minuteText(band.from)}–{minuteText(band.to)}</option>)}</select>
      </label>
      <label>{zh ? "出发时间弹性" : "Departure flexibility"}
        <select value={pref.flex} disabled={!ready} onChange={event => {
          const flex = departureFlex.find(value => String(value) === event.target.value);
          if (flex) onChange({ ...pref, flex });
        }}>{departureFlex.map(value => <option key={value} value={value}>{value}{zh ? " 分钟" : " min"}</option>)}</select>
      </label>
      <label className={s.slider}>
        <span>{zh ? "最低覆盖率" : "Minimum coverage"} <output>{pref.cover}%</output></span>
        <input type="range" min="0" max="100" step="5" disabled={!ready} value={pref.cover}
          aria-label={zh ? "最低覆盖率" : "Minimum coverage"} aria-valuetext={pref.cover + "%"}
          onChange={event => onChange({ ...pref, cover: Number(event.target.value) })} />
      </label>
    </div>
    <div className={s.departureLegend}>
      <span><i data-meets="true" />{zh ? "达标起点" : "Qualifying start"}</span>
      <span><i data-start="true" />{zh ? "低于目标" : "Below target"}</span>
    </div>
    <div className={s.departureBoard}>
      {days.map(({ route, day }) => <article key={route.id} className={s.departureRoute} data-route={route.id}>
        <h3>{route[locale]}</h3>
        <div className={s.departureSides}>{layouts.map(side => {
          const { windows, best, count } = departureWindows(day, side, pref);
          const starts = new Map(windows.map(window => [window.start, window]));
          const name = side === "a" ? (zh ? "A · 原街区" : "A · Existing") : (zh ? "B · 加建后" : "B · With addition");
          return <div className={s.departureResult} key={side} data-side={side}>
            <h4>{name}</h4>
            <p className={s.departureCount} data-testid={`departure-count-${route.id}-${side}`}>
              {zh ? `${count} 个达标起点` : `${count} qualifying ${count === 1 ? "start" : "starts"}`}
            </p>
            <div className={s.departureStrip} aria-hidden="true">
              {shadeTimes.map(minute => <i key={minute} data-start={starts.has(minute)}
                data-meets={starts.get(minute)?.meets ?? false} data-best={minute === best?.start} />)}
            </div>
            <div className={s.scale} aria-hidden="true"><span>06:00</span><span>20:00</span></div>
            {best ? <>
              <p className={s.departureTime}>{minuteText(best.start)}–{minuteText(best.end)}</p>
              <p>{zh ? `最低覆盖 ${percent(best.lowest)}` : `Minimum coverage ${percent(best.lowest)}`}{!best.meets && (zh ? " · 未达标" : " · Below target")}</p>
              <button type="button" disabled={!ready} onClick={() => onInspect(route.id, best.start)}
                aria-label={zh ? `在地图查看${route.zh} ${side.toUpperCase()} ${minuteText(best.start)}`
                  : `View ${route.en}, plan ${side.toUpperCase()}, ${minuteText(best.start)} on map`}>
                {zh ? "在地图查看" : "View on map"}
              </button>
            </> : <p>{zh ? "这个时段没有完整的日间窗口。" : "No full daylight window in these hours."}</p>}
          </div>;
        })}</div>
      </article>)}
    </div>
    <div className={s.actions}>
      <button type="button" disabled={!ready} onClick={() => {
        try {
          saveBrowserFile(departureCsv(days, state, pref), "shade-departures.csv", "text/csv;charset=utf-8");
          setDownloadFailed(false);
        } catch {
          setDownloadFailed(true);
        }
      }}>{zh ? "导出出发时段 CSV" : "Export departure windows CSV"}</button>
    </div>
    {downloadFailed && <p role="status">{zh ? "下载失败，请重试。" : "Download unavailable. Try again."}</p>}
  </section>;
}
