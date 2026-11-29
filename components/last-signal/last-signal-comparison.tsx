"use client";

import { useState } from "react";
import { evaluateSignalRoute, type SignalSave } from "@/lib/last-signal-model";
import { signalEndings, signalScenes, type SignalEnding } from "@/lib/last-signal-story";
import type { Locale } from "@/lib/site";
import styles from "./last-signal.module.css";

export function LastSignalComparison({ archive, locale }: { archive: SignalSave["endings"]; locale: Locale }) {
  const [first, setFirst] = useState<SignalEnding>();
  const [second, setSecond] = useState<SignalEnding>();
  const ids = (Object.keys(signalEndings) as SignalEnding[]).filter(id => archive[id]);
  if (ids.length < 2) return null;

  const zh = locale === "zh";
  const a = first && archive[first] ? first : ids[0];
  const b = second && second !== a && archive[second] ? second : ids.find(id => id !== a)!;
  const left = evaluateSignalRoute(archive[a]!)!;
  const right = evaluateSignalRoute(archive[b]!)!;
  const split = left.steps.findIndex((step, index) => step.option !== right.steps[index].option);
  const metrics: ([string, number, number])[] = [
    [zh ? "用时（分钟）" : "Elapsed minutes", left.state.minutes, right.state.minutes],
    [zh ? "通信强度" : "Radio strength", left.state.radio, right.state.radio],
    [zh ? "旅客信任" : "Passenger trust", left.state.trust, right.state.trust],
  ];
  const editions = [
    { id: a, label: zh ? "路线 A" : "Route A", select: setFirst },
    { id: b, label: zh ? "路线 B" : "Route B", select: setSecond, exclude: a },
  ];
  return <details className={`${styles.instrument} ${styles.comparison}`}>
    <summary>{zh ? "对照两个已读结局" : "Compare two endings"}</summary>
    <div className={styles.compareSelects}>{editions.map(edition => <label key={edition.label}>
      {edition.label}
      <select value={edition.id} onChange={event => edition.select(event.target.value as SignalEnding)}>
        {ids.filter(id => id !== edition.exclude).map(id => <option key={id} value={id}>{signalEndings[id].title[locale]}</option>)}
      </select>
    </label>)}</div>
    <table>
      <thead><tr><th scope="col">{zh ? "离开值班室时" : "At the end of the shift"}</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
      <tbody>{metrics.map(([label, valueA, valueB]) => <tr key={label}><th scope="row">{label}</th><td>{valueA}</td><td>{valueB}</td></tr>)}</tbody>
    </table>
    {split >= 0 && <div className={styles.fork}>
      <h3>{zh ? `首次分岔 · 第 ${split + 1} 次选择` : `First fork · Choice ${split + 1}`}</h3>
      <p>{signalScenes[left.steps[split].scene].title[locale]}</p>
      <dl>
        <div><dt>A</dt><dd>{left.steps[split].choice.label[locale]}</dd></div>
        <div><dt>B</dt><dd>{right.steps[split].choice.label[locale]}</dd></div>
      </dl>
    </div>}
  </details>;
}
