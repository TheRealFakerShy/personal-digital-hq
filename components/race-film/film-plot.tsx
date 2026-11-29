"use client";

import type { PointerEvent } from "react";
import { filmTime, filmMetrics, type FilmMetric, type filmPair } from "@/lib/race-film";
import type { Locale } from "@/lib/site";
import styles from "./race-film.module.css";

type Props = { metric: FilmMetric; series: ReturnType<typeof filmPair>; lap: number; names: [string, string]; pitLaps: number[]; locale: Locale; onSeek: (lap: number) => void };
const W = 720, H = 234, left = 79, right = W - 18, top = 18, bottom = H - 31;

export function FilmPlot({ metric, series, lap, names, pitLaps, locale, onSeek }: Props) {
  const zh = locale === "zh";
  const samples = metric === "gap" ? [series.map(row => row.gap)] : [
    series.map(row => row.a?.[metric] ?? null),
    series.map(row => row.b?.[metric] ?? null),
  ];
  const values = samples.flat().filter(value => value !== null);
  const low = values.length ? Math.min(...values, ...(metric === "gap" ? [0] : [])) : 0;
  const high = values.length ? Math.max(...values, ...(metric === "gap" ? [0] : [])) : 1;
  const lowest = metric === "rank" ? Math.max(1, Math.floor(low)) : low;
  const highest = Math.max(lowest + 1, high);
  const x = (index: number) => left + index / Math.max(1, series.length - 1) * (right - left);
  const y = (value: number) => {
    const progress = (value - lowest) / (highest - lowest);
    return metric === "rank" ? top + progress * (bottom - top) : bottom - progress * (bottom - top);
  };
  const horizontal = Array.from(new Set(Array.from({ length: 5 }, (_, index) => {
    const value = lowest + (highest - lowest) * index / 4;
    return metric === "rank" ? Math.round(value) : value;
  })));
  const vertical = Array.from(new Set(Array.from({ length: 6 }, (_, index) => Math.round(index * (series.length - 1) / 5))));

  function pointerSeek(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType === "touch" && event.type === "pointermove") return;
    if (event.type === "pointermove" && event.buttons !== 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const plotX = (event.clientX - rect.left) * W / rect.width;
    onSeek(Math.max(1, Math.min(series.length, Math.round((plotX - left) / (right - left) * (series.length - 1)) + 1)));
  }

  return <figure className={styles.figure}>
    <figcaption><strong>{filmMetrics[metric][locale]}</strong><span>{metric === "gap" ? (zh ? "B − A（秒）" : "B − A (s)") : `A · ${names[0]} / B · ${names[1]}`}</span></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={zh ? `${filmMetrics[metric].zh}，按圈绘制` : `${filmMetrics[metric].en}, plotted by lap`}
      onPointerDown={pointerSeek} onPointerMove={pointerSeek}>
      {values.length === 0 && <text x={(left + right) / 2} y={(top + bottom) / 2} textAnchor="middle" className={styles.noTiming}>{zh ? "本指标无共同完整计时" : "No shared timing for this metric"}</text>}
      {values.length > 0 && horizontal.map(value => <g key={value} className={styles.axis}>
        <path d={`M${left} ${y(value)}H${right}`} /><text x={left - 8} y={y(value) + 5} textAnchor="end">
          {metric === "rank" ? `P${value}` : metric === "gap" ? (value / 1000).toFixed(1) : filmTime(Math.round(value)).slice(0, -2)}
        </text>
      </g>)}
      {vertical.map(index => <text key={index} className={styles.tick} x={x(index)} y={H - 9} textAnchor="middle">{index + 1}</text>)}
      {metric === "gap" && <path className={styles.zero} d={`M${left} ${y(0)}H${right}`} />}
      {pitLaps.map(value => <path key={value} className={styles.pitMark} d={`M${x(value - 1)} ${top}V${bottom}`} />)}
      {samples.map((sample, slot) => <g key={slot} className={styles.trace} data-slot={slot}>
        <path d={sample.map((value, index) => value === null ? "" : `${index === 0 || sample[index - 1] === null ? "M" : "L"}${x(index).toFixed(2)} ${y(value).toFixed(2)}`).join(" ")} />
        {sample[lap - 1] !== null && <circle cx={x(lap - 1)} cy={y(sample[lap - 1]!)} r="4.8" />}
      </g>)}
      <path className={styles.cursor} d={`M${x(lap - 1)} ${top}V${bottom}`} />
    </svg>
    <div className={styles.plotLegend}>{zh ? "虚线标出所选车手的进站圈" : "Dotted lines mark the selected drivers’ pit laps"}</div>
  </figure>;
}
