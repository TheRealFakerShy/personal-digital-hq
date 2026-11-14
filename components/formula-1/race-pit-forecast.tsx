import { useMemo, useState } from "react";
import { pitForecast } from "@/lib/race-pit-forecast";
import { stintLaps, type Pace, type Tyre, type Weekend } from "@/lib/race-weekend-sim";
import type { Locale } from "@/lib/site";
import s from "./race-weekend.module.css";

const tyreNames = {
  en: { soft: "Soft", medium: "Medium", wet: "Wet" },
  zh: { soft: "软胎", medium: "中性胎", wet: "雨胎" },
};

export function RacePitForecast({ locale, weekend, pace, pit, ready, onPick }: {
  locale: Locale;
  weekend: Weekend;
  pace: Pace;
  pit: Tyre | null;
  ready: boolean;
  onPick: (tyre: Tyre | null) => void;
}) {
  const zh = locale === "zh";
  const [open, setOpen] = useState(false);
  const forecast = useMemo(() => open ? pitForecast(weekend, pace) : null, [open, weekend, pace]);
  const lap = weekend.calls.length * stintLaps + 1;
  const stintEnd = lap + stintLaps - 1;
  const names = tyreNames[locale];
  const formatTime = (time: number) => {
    const value = Math.abs(time) < .005 ? 0 : time;
    return (value > 0 ? "+" : "") + value.toFixed(2) + " s";
  };

  return <details className={s.projection} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{zh ? "推演下一次进站" : "Forecast the next pit call"}</summary>
    {forecast && <div className={s.projectionBody} data-testid="pit-forecast">
      <p>{zh
        ? `从第 ${lap} 圈推演 ${forecast.count} 套策略。下一段沿用所选节奏，之后按均衡节奏跑。`
        : `Simulate ${forecast.count} plans from lap ${lap}. Use your selected pace for the next stint and balanced pace thereafter.`}</p>
      <p className={s.projectionReference}>
        {zh ? "基准 · 此后全程留在赛道" : "Reference · Stay out to the finish"} <strong>P{forecast.baseline.position} · 0.00 s</strong>
      </p>
      <ul className={s.projectionOptions} aria-label={zh ? "预计完赛用时排行" : "Plans ordered by projected finish time"}>
        {forecast.alternatives.map((option, rank) => {
          const selected = option.pit === pit;
          const action = option.pit
            ? (zh ? `现在换${names[option.pit]}` : `Pit now · ${names[option.pit]}`)
            : (zh ? "本段留在赛道" : "Stay out this stint");
          const later = option.stops.filter(stop => stop.lap > lap);
          return <li key={option.pit ?? "stay"} data-selected={selected}>
            <div className={s.projectionHeader}>
              <strong>{action}</strong>
              <span>{formatTime(option.time - forecast.baseline.time)}</span>
            </div>
            {rank === 0 && <small className={s.projectionBest}>{zh ? "预计最快完赛" : "Fastest projected finish"}</small>}
            <p>{zh ? `第 ${stintEnd} 圈` : `Lap ${stintEnd}`} P{option.nextPosition} → {zh ? "完赛" : "Finish"} P{option.position}</p>
            {later.length > 0 && <p>{zh ? "后续进站" : "Later stops"} · {later.map(stop => zh
              ? `第 ${stop.lap} 圈换${names[stop.tyre]}`
              : `Lap ${stop.lap} ${names[stop.tyre]}`).join(" / ")}</p>}
            <button type="button" disabled={!ready} aria-pressed={selected} onClick={() => onPick(option.pit)}
              aria-label={`${zh ? "选为本段指令" : "Select next call"} · ${action}`}>
              {zh ? "选为本段指令" : "Select next call"}
            </button>
          </li>;
        })}
      </ul>
    </div>}
  </details>;
}
