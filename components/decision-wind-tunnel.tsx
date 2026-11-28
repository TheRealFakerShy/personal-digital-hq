"use client";

import { CaptureExperiment } from "@/components/experiment-desk/capture-experiment";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Link from "next/link";
import { balanced, decodeWindSetup, encodeWindSetup, rankedOptions, switchToward, weightsAt, windStudies, type WindSetup } from "@/lib/decision-wind-tunnel";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import styles from "./decision-wind-tunnel.module.css";

const inks = ["#90d5bb", "#efb279", "#afaaf3", "#94c3ec"];
const pixels = [[144, 213, 187], [239, 178, 121], [175, 170, 243], [148, 195, 236]];

const defaults = (study = windStudies[0]): WindSetup => ({ study: study.id, weights: balanced, scores: study.options.map(option => option.scores) });

function windMap(canvas: HTMLCanvasElement, scores: WindSetup["scores"]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  const image = ctx.createImageData(width, height);
  for (let row = 0; row < height; row++) {
    const y = (row + .5) / height;
    for (let col = 0; col < width; col++) {
      const x = (col + .5) / width;
      if (x < (1 - y) / 2 || x > (1 + y) / 2) continue;
      const weights = weightsAt(x, y);
      let highest = -1;
      let next = -1;
      let winner = 0;
      scores.forEach((option, index) => {
        const score = option[0] * weights[0] + option[1] * weights[1] + option[2] * weights[2];
        if (score > highest) {
          next = highest;
          highest = score;
          winner = index;
        } else {
          next = Math.max(next, score);
        }
      });
      const shade = .47 + Math.min(.41, (highest - next) / 2000);
      const grid = weights.some(weight => weight % 20 === 0) ? .74 : 1;
      const start = (row * width + col) * 4;
      pixels[winner].forEach((channel, index) => { image.data[start + index] = Math.round(channel * shade * grid); });
      image.data[start + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function DecisionWindTunnel({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const [setup, setSetup] = useState(defaults);
  const [pinned, setPinned] = useState<WindSetup | null>(null);
  const [sharing, setSharing] = useState("");
  const [copied, setCopied] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const activeDrag = useRef<number | null>(null);
  const study = windStudies.find(item => item.id === setup.study) ?? windStudies[0];
  const { weights, scores } = setup;
  const ranking = rankedOptions(scores, weights);
  const [leader, runnerUp] = ranking;
  const tied = ranking.filter(row => row.points === leader.points && !row.dominated);
  const leadName = tied.map(row => study.options[row.index].name[locale]).join(zh ? "、" : " / ");
  const margin = ((leader.points - runnerUp.points) / 100).toFixed(2);

  useEffect(() => {
    function restore() {
      const restored = decodeWindSetup(location.hash);
      if (restored) setSetup(restored);
    }
    window.addEventListener("hashchange", restore);
    const frame = requestAnimationFrame(restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", restore);
    };
  }, []);

  useEffect(() => { if (canvas.current) windMap(canvas.current, scores); }, [scores]);

  function update(next: WindSetup) {
    setSetup(next);
    setSharing("");
    setCopied(false);
  }

  function steer(axis: number, value: number) {
    const other = [0, 1, 2].filter(index => index !== axis);
    const rest = 100 - value;
    const base = weights[other[0]] + weights[other[1]];
    const first = Math.round(base ? rest * weights[other[0]] / base : rest / 2);
    const priorities: [number, number, number] = [0, 0, 0];
    priorities[axis] = value;
    priorities[other[0]] = first;
    priorities[other[1]] = rest - first;
    update({ ...setup, weights: priorities });
  }

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    update({ ...setup, weights: weightsAt((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height) });
  }

  function release(event: PointerEvent<HTMLCanvasElement>) {
    if (activeDrag.current === event.pointerId) activeDrag.current = null;
  }

  function edit(option: number, axis: number, value: string) {
    const bounded = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    const updated = scores.map((row, index) => index === option ? [row[0], row[1], row[2]] as [number, number, number] : row);
    const changed = updated[option] as [number, number, number];
    changed[axis] = bounded;
    update({ ...setup, scores: updated });
  }

  async function share() {
    const url = new URL(location.href);
    url.hash = encodeWindSetup(setup);
    setSharing(url.href);
    setCopied(false);
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
    } catch {
      // The selected URL field is available if clipboard access is blocked.
    }
  }

  const pinnedStudy = pinned && windStudies.find(item => item.id === pinned.study);
  const pinnedResult = pinned && rankedOptions(pinned.scores, pinned.weights)[0];
  const markerStyle = { "--marker-x": weights[0] / 2 + weights[2] + "%", "--marker-y": 100 - weights[0] + "%" } as CSSProperties;

  return <section id="wind-desk" className={styles.desk} aria-labelledby="wind-study-title">
    <div className={styles.scenario}>
      <label htmlFor="wind-case">{zh ? "实验情境" : "Scenario"}</label>
      <select id="wind-case" value={setup.study} disabled={!ready} onChange={event => update(defaults(windStudies.find(item => item.id === event.target.value)))}>
        {windStudies.map(item => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}
      </select>
      <h2 id="wind-study-title">{study.title[locale]}</h2>
      <p>{study.brief[locale]}</p>
    </div>
    <div className={styles.workbench}>
      <div className={styles.controls}>
        <h3>{zh ? "分配优先级" : "Set priorities"}</h3>
        <p className={styles.mobileLeader} aria-hidden="true"><strong>{leadName}</strong><span>{(leader.points / 100).toFixed(2)}</span></p>
        <div className={styles.board}>
          <p className={styles.topAxis}>{study.axes[0][locale]}</p>
          <div className={styles.plot} style={markerStyle}>
            <canvas ref={canvas} width={360} height={212} aria-hidden="true" data-testid="wind-map"
              onPointerDown={event => {
                if (!ready || event.button !== 0 || activeDrag.current !== null) return;
                activeDrag.current = event.pointerId;
                event.currentTarget.setPointerCapture(event.pointerId);
                point(event);
              }}
              onPointerMove={event => { if (activeDrag.current === event.pointerId) point(event); }}
              onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} />
            <i className={styles.marker} aria-hidden="true" />
          </div>
          <div className={styles.baseAxes}><span>{study.axes[1][locale]}</span><span>{study.axes[2][locale]}</span></div>
        </div>
        <div className={styles.sliders}>
          {study.axes.map((axis, index) => <label key={axis.en}><span>{axis[locale]} <output>{weights[index]}%</output></span>
            <input type="range" min={0} max={100} step={1} value={weights[index]} disabled={!ready} aria-label={axis[locale]} aria-valuetext={weights[index] + "%"} onChange={event => steer(index, Number(event.target.value))} />
          </label>)}
        </div>
        <button className={styles.plain} type="button" disabled={!ready} onClick={() => update({ ...setup, weights: balanced })}>{zh ? "均衡分配" : "Balance priorities"}</button>
      </div>
      <section className={styles.results} aria-labelledby="wind-result-title">
        <div className={styles.resultHeading}>
          <h3 id="wind-result-title">{zh ? "当前结果" : "Current result"}</h3>
          <p>{tied.length > 1 ? (zh ? "并列第一" : "Tied for first") : (zh ? "当前领先" : "Leading option")}</p>
          <strong aria-live="polite">{leadName}</strong>
          {tied.length === 1 && <small>{zh ? `比次名高 ${margin} 分` : `${margin} points ahead of the runner-up`}</small>}
        </div>
        <ol className={styles.ranking}>
          {ranking.map(row => <li key={row.index} style={{ "--option-ink": inks[row.index], "--option-share": row.points / 100 + "%" } as CSSProperties}>
            <div><span>{study.options[row.index].name[locale]}</span><b>{(row.points / 100).toFixed(2)}</b></div>
            <div className={styles.bar} aria-hidden="true" />
            {row.dominated && <small>{zh ? "有其他方案各项不低于它，且至少一项更高" : "Another option matches or exceeds every score and beats at least one"}</small>}
          </li>)}
        </ol>
      </section>
    </div>
    <div className={styles.detailGrid}>
      <section aria-labelledby="wind-tipping">
        <h3 id="wind-tipping">{zh ? "领先会在哪一点易主？" : "Where does the lead change?"}</h3>
        <p>{zh ? "沿三个方向单独增加权重，另外两项保持原比例。" : "Raise one priority at a time while keeping the other two in proportion."}</p>
        <ul className={styles.switches}>
          {study.axes.map((axis, index) => {
            const change = switchToward(scores, weights, index);
            return <li key={axis.en}><strong>{axis[locale]}</strong>
              {change ? <span>{change.weight.toFixed(1)}% · {study.options[change.index].name[locale]} {zh ? "追平" : "draws level"}</span> : <span>{zh ? "沿此方向仍然领先" : "The leader holds in this direction"}</span>}
            </li>;
          })}
        </ul>
      </section>
      <section aria-labelledby="wind-compare">
        <h3 id="wind-compare">{zh ? "锁定一个参照" : "Pin a reference"}</h3>
        <p>{zh ? "保留眼前的设定，再改权重或评分，看看赢家会不会换。" : "Keep the current setup. Then change the priorities or ratings and see whether the winner changes."}</p>
        <div className={styles.actions}>
          <button type="button" disabled={!ready} onClick={() => setPinned(setup)}>{pinned ? (zh ? "替换参照" : "Replace reference") : (zh ? "锁定当前设定" : "Pin current setup")}</button>
          {pinned && <button type="button" className={styles.plain} onClick={() => update(pinned)}>{zh ? "恢复参照" : "Restore reference"}</button>}
        </div>
        {pinned && pinnedStudy && pinnedResult && <div className={styles.reference} aria-live="polite">
          <span>{pinnedStudy.title[locale]} · {pinned.weights.join(" / ")}%</span>
          <strong>{pinnedStudy.options[pinnedResult.index].name[locale]} · {(pinnedResult.points / 100).toFixed(2)}</strong>
        </div>}
      </section>
    </div>
    <details className={styles.editor}>
      <summary>{zh ? "查看与编辑评分" : "View and edit the ratings"}</summary>
      <p>{zh ? "分值为 0–100，越高越符合标准。案例评分为示例设定。" : "Ratings run from 0 to 100. Higher means a better fit for that criterion. The supplied ratings are illustrative."}</p>
      <div className={styles.matrix}>
        {study.options.map((item, row) => <fieldset key={item.name.en}><legend>{item.name[locale]}</legend>
          {study.axes.map((axis, index) => <label key={axis.en}>{axis[locale]}<input type="number" min={0} max={100} step={1} value={scores[row][index]} disabled={!ready} onChange={event => edit(row, index, event.target.value)} /></label>)}
        </fieldset>)}
      </div>
      <button type="button" className={styles.plain} disabled={!ready} onClick={() => update({ ...setup, scores: defaults(study).scores })}>{zh ? "恢复示例评分" : "Reset ratings"}</button>
    </details>
    <div className={styles.share}>
      <button type="button" disabled={!ready} onClick={share}>{zh ? "分享这组设定" : "Share this setup"}</button>
      <CaptureExperiment locale={locale} ready={ready} setup={{ tool: "wind", code: encodeWindSetup(setup) }}/>
      {sharing && <label>{copied ? (zh ? "链接已复制" : "Link copied") : (zh ? "复制分享链接" : "Copy the share link")}<input readOnly value={sharing} onFocus={event => event.currentTarget.select()} /></label>}
    </div>
    <aside className={styles.source}><p>{study.takeaway[locale]}</p><Link href={prefix + study.source}>{study.sourceTitle[locale]}</Link></aside>
  </section>;
}
