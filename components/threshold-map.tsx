"use client";

import Link from "next/link";
import { useState } from "react";
import { marginState, signedMargin, thresholdModels } from "@/lib/threshold-map";
import type { Locale } from "@/lib/site";
import styles from "./threshold-map.module.css";

const middle = 2;

export function ThresholdMap({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [index, setIndex] = useState(0);
  const [xi, setXi] = useState(middle);
  const [yi, setYi] = useState(middle);
  const model = thresholdModels[index];
  const x = model.x.values[xi];
  const y = model.y.values[yi];
  const margin = model.margin(x, y);
  const unit = model.unit[locale];
  const state = marginState(margin);
  const labels = zh
    ? { positive: "有余量", boundary: "刚好卡线", negative: "未达门槛" }
    : { positive: "Room to spare", boundary: "Right on the line", negative: "Below the threshold" };

  const csv = [
    [model.x.label[locale] + " (" + unit + ")", model.y.label[locale] + " (" + unit + ")", (zh ? "余量" : "Margin") + " (" + unit + ")"],
    ...model.y.values.flatMap(row => model.x.values.map(column => [column, row, model.margin(column, row)])),
  ].map(row => row.join(",")).join("\r\n");

  return (
    <section id="threshold-map" className={styles.map} aria-labelledby="threshold-map-title">
      <header>
        <p className="eyebrow">{zh ? "交互地图 / 四组假设" : "THRESHOLD MAP / FOUR MODELS"}</p>
        <h2 id="threshold-map-title">{zh ? "决定在哪里翻转？" : "Where does the decision flip?"}</h2>
        <p>{zh ? "调整两个条件，在图上找你所在的格子。带正号表示有余量，零表示刚好达到门槛，负号表示还差多少。四组数字都用于演示。" : "Adjust two inputs and find the selected cell. A positive margin leaves room, zero meets the limit exactly, and a negative margin shows the shortfall. All four models are illustrative."}</p>
      </header>
      <div className={styles.switcher} role="group" aria-label={zh ? "选择计算模型" : "Choose a model"}>
        {thresholdModels.map((item, i) => (
          <button type="button" key={item.id} aria-pressed={i === index} onClick={() => {
            if (i === index) return;
            setIndex(i);
            setXi(middle);
            setYi(middle);
          }}>{item.label[locale]}</button>
        ))}
      </div>
      <h3>{model.question[locale]}</h3>
      <div className={styles.desk}>
        <div className={styles.controls}>
          <label>
            <span>{model.x.label[locale]}</span>
            <strong>{x} {unit}</strong>
            <input type="range" min={0} max={model.x.values.length - 1} step={1} value={xi}
              aria-valuetext={x + " " + unit} onChange={event => setXi(event.currentTarget.valueAsNumber)} />
          </label>
          <label>
            <span>{model.y.label[locale]}</span>
            <strong>{y} {unit}</strong>
            <input type="range" min={0} max={model.y.values.length - 1} step={1} value={yi}
              aria-valuetext={y + " " + unit} onChange={event => setYi(event.currentTarget.valueAsNumber)} />
          </label>
          <div className={styles.result} data-state={state} role="status" aria-atomic="true">
            <span>{labels[state]}</span>
            <strong>{signedMargin(margin)} <small>{unit}</small></strong>
          </div>
          <p className={styles.formula}>{model.formula[locale]}</p>
        </div>
        <div className={styles.chart}>
          <table>
            <caption>{model.x.label[locale]} ↔ · {model.y.label[locale]} ↕ · {unit}</caption>
            <thead><tr><th scope="col">{zh ? "纵／横" : "Y / X"}</th>{model.x.values.map(value => <th scope="col" key={value}>{value}</th>)}</tr></thead>
            <tbody>
              {[...model.y.values].reverse().map(row => (
                <tr key={row}>
                  <th scope="row">{row}</th>
                  {model.x.values.map(column => {
                    const value = model.margin(column, row);
                    const selected = x === column && y === row;
                    return <td key={column} data-state={marginState(value)} data-selected={selected}
                      aria-current={selected ? "true" : undefined}>{signedMargin(value)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className={styles.note}>{model.limits[locale]}</p>
      <div className={styles.actions}>
        <Link href={(zh ? "/zh" : "") + model.path}>{zh ? "回到相关案例" : "Open the related case"} ↗</Link>
        <a download={"threshold-map-" + model.id + "-" + locale + ".csv"}
          href={"data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csv)}>{zh ? "下载 25 种组合" : "Download all 25 combinations"} ↓</a>
      </div>
      <noscript><p>{zh ? "当前展示绿道算例的完整矩阵。启用 JavaScript 可切换模型和条件。" : "The full Greenway matrix is shown. Enable JavaScript to switch models and conditions."}</p></noscript>
    </section>
  );
}
