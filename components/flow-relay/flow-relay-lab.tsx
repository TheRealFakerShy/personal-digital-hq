"use client";

import { CaptureExperiment } from "@/components/experiment-desk/capture-experiment";

import { useEffect, useMemo, useState } from "react";
import {
  baseline, decodeRelay, initialSetup, relayAssist, relayBuffer, relayCsv, relayHash, relaySpacing,
  relayStudies, relaySweep, simulateRelay, type RelayFrame, type RelayPlan, type RelaySetup,
} from "@/lib/flow-relay";
import { saveBrowserFile } from "@/lib/browser-download";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
import styles from "./flow-relay.module.css";

type Study = (typeof relayStudies)[number];
type Run = ReturnType<typeof simulateRelay>;
type Copy = (en: string, zh: string) => string;

function FlowSnapshot({ frame, run, study, locale, t, pastEnd }: { frame: RelayFrame; run: Run; study: Study; locale: Locale; t: Copy; pastEnd: boolean }) {
  if (pastEnd) return <p className={styles.frameLine}>{t(`All ${run.jobs.length} jobs finished by tick ${run.summary.finish}.`, `${run.jobs.length} 项任务已于第 ${run.summary.finish} 拍全部完成。`)}</p>;
  const events = frame.events.map(event => {
    const labels = {
      admit: t("admitted", "入场"),
      start: t("started", "开始处理"),
      handoff: t("handed off", "已交接"),
      finish: t("finished", "完成"),
      blocked: t("handoff blocked", "交接受阻"),
    };
    return `#${event.id} ${labels[event.kind]}${"station" in event ? ` · ${study.stations[event.station][locale]}` : ""}`;
  });
  return <>
    <ol className={styles.stations}>
      {frame.stations.map((station, index) => {
        const state = station.state === "blocked" ? t("Blocked", "交接受阻")
          : station.state === "paused" ? t("Paused", "暂停")
          : station.active ? t("Processing", "处理中") : t("Available", "空闲");
        return <li key={index} data-state={station.state}>
          <h4>{study.stations[index][locale]}</h4>
          <strong>{state}</strong>
          <small>{station.active ? t(`#${station.active.id} · ${station.active.remaining} work left`, `#${station.active.id} · 剩余 ${station.active.remaining} 工作单位`) : t("No job at desk", "当前工位无任务")}</small>
          <small>{t("Waiting", "候队")} {station.waiting.map(id => `#${id}`).join(" · ") || "—"}</small>
        </li>;
      })}
    </ol>
    <p className={styles.frameLine}><span>{t("Waiting outside", "在场外等待")} <strong>{frame.outside.length}</strong></span><span>{t("Completed", "已完成")} <strong>{frame.completed.length}/{run.jobs.length}</strong></span></p>
    <p className={styles.events}>{events.join(t("  /  ", "；")) || t("No new events this tick.", "这一拍没有新的事件。")}</p>
  </>;
}

function Heatmap({ run, study, time, duration, locale, t }: { run: Run; study: Study; time: number; duration: number; locale: Locale; t: Copy }) {
  return <div className={styles.heatmap} aria-hidden="true">
    {study.stations.map((station, index) => <div key={index}>
      <span>{station[locale]}</span>
      <div className={styles.cells} style={{ gridTemplateColumns: `repeat(${duration}, minmax(0, 1fr))` }}>
        {Array.from({ length: duration }, (_, tick) => {
          const state = run.frames[tick + 1]?.stations[index].state;
          return <i key={tick} data-state={state ?? "done"} data-cursor={time === tick + 1 ? "" : undefined} />;
        })}
      </div>
    </div>)}
    <small>{t("0", "第 0 拍")} <span>{t(`Tick ${duration}`, `第 ${duration} 拍`)}</span></small>
  </div>;
}

export function FlowRelayLab({ locale }: { locale: Locale }) {
  const t: Copy = (en, zh) => locale === "zh" ? zh : en;
  const hydrated = useHydrated();
  const [setup, setSetup] = useState<RelaySetup>(initialSetup);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [jobIndex, setJobIndex] = useState(0);

  const study = relayStudies.find(item => item.id === setup.study) ?? relayStudies[0];
  const comparison = useMemo(() => ({
    baseline: simulateRelay(study, baseline, setup.disruption),
    plan: simulateRelay(study, setup.plan, setup.disruption),
  }), [study, setup]);
  const { assist } = setup.plan;
  const { disruption } = setup;
  const sweep = useMemo(() => relaySweep(study, assist, disruption), [study, assist, disruption]);
  const duration = Math.max(comparison.baseline.summary.finish, comparison.plan.summary.finish);
  const current = Math.min(time, duration);

  useEffect(() => {
    function restore() {
      const linked = decodeRelay(location.hash);
      if (!linked) return;
      setSetup(linked);
      setTime(0);
      setPlaying(false);
      setJobIndex(0);
      setShareUrl("");
      setNotice("");
    }
    const handle = window.requestAnimationFrame(restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.cancelAnimationFrame(handle);
      window.removeEventListener("hashchange", restore);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const handle = window.setTimeout(() => {
      const next = Math.min(current + 1, duration);
      setTime(next);
      if (next >= duration) setPlaying(false);
    }, 440);
    return () => window.clearTimeout(handle);
  }, [current, duration, playing]);

  function update(next: RelaySetup) {
    setSetup(next);
    setPlaying(false);
    setShareUrl("");
    setNotice("");
  }

  function jump(next: number) {
    setPlaying(false);
    setTime(Math.max(0, Math.min(duration, next)));
  }

  async function share() {
    const url = new URL(location.href);
    url.hash = relayHash(setup);
    setShareUrl(url.href);
    setNotice("");
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice(t("Link copied.", "链接已复制。"));
    } catch {
      setNotice(t("Select the link below to copy it.", "可选中下方链接并复制。"));
    }
  }

  function download() {
    setNotice("");
    try {
      saveBrowserFile(relayCsv(comparison), `flow-relay-${study.id}.csv`, "text/csv;charset=utf-8");
    } catch {
      setNotice(t("The CSV could not be downloaded. Try again.", "CSV 下载未完成，请重试。"));
    }
  }

  const pause = study.disruptions;
  const reference = comparison.baseline.summary;
  const trial = comparison.plan.summary;
  const metrics = [
    { label: t("On time", "按时完成"), a: reference.onTime, b: trial.onTime },
    { label: t("Last finish · tick", "最后完成时刻"), a: reference.finish, b: trial.finish },
    { label: t("Peak in the system", "场内任务峰值"), a: reference.peak, b: trial.peak },
    { label: t("Outside wait · total ticks", "场外等待总拍数"), a: reference.outsideWait, b: trial.outsideWait },
  ];
  const leftJob = comparison.baseline.jobs[jobIndex];
  const rightJob = comparison.plan.jobs[jobIndex];
  const firstJam = comparison.plan.frames.find(frame => frame.events.some(event => event.kind === "blocked"));
  const stageName = pause.detail[locale];
  const tickText = (value: number) => t(`Tick ${value}`, `第 ${value} 拍`);

  return <section className={styles.lab} id="relay-desk" aria-labelledby="relay-scenario-title">
    <div className={styles.brief}>
      <div>
        <label htmlFor="relay-study">{t("Scenario", "实验情境")}</label>
        <select id="relay-study" value={study.id} disabled={!hydrated} onChange={event => {
          const next = relayStudies.find(item => item.id === event.target.value);
          if (!next) return;
          update({ ...initialSetup, study: next.id });
          setTime(0);
          setJobIndex(0);
        }}>
          {relayStudies.map(item => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}
        </select>
        <h2 id="relay-scenario-title">{study.title[locale]}</h2>
        <p>{study.brief[locale]}</p>
      </div>
      <aside><strong>{t("Try this", "动手试试")}</strong><p>{study.question[locale]}</p></aside>
    </div>
    <fieldset className={styles.controls} disabled={!hydrated}>
      <legend>{t("Your plan", "你的方案")}</legend>
      <label>{t("Waiting slots per station", "每站候队容量")}
        <select value={setup.plan.buffer} onChange={event => update({ ...setup, plan: { ...setup.plan, buffer: Number(event.target.value) as RelayPlan["buffer"] } })}>
          {relayBuffer.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label>{t("Minimum release gap", "最短放行间隔")}
        <select value={setup.plan.spacing} onChange={event => update({ ...setup, plan: { ...setup.plan, spacing: Number(event.target.value) as RelayPlan["spacing"] } })}>
          {relaySpacing.map(value => <option key={value} value={value}>{value === 0 ? t("No gap", "不设间隔") : t(`${value} tick${value === 1 ? "" : "s"}`, `${value} 拍`)}</option>)}
        </select>
      </label>
      <label>{t("Give one station extra help", "给一个工位加派人手")}
        <select value={setup.plan.assist} onChange={event => update({ ...setup, plan: { ...setup.plan, assist: Number(event.target.value) as RelayPlan["assist"] } })}>
          {relayAssist.map(value => <option key={value} value={value}>{value === -1 ? t("No extra help", "不加人手") : study.stations[value][locale]}</option>)}
        </select>
      </label>
      <label className={styles.check}><input type="checkbox" checked={setup.disruption} onChange={event => update({ ...setup, disruption: event.target.checked })}/><span>{t("Apply disruption to both runs", "两套方案都启用中断")}</span></label>
    </fieldset>
    <div className={styles.metrics} aria-label={t("Full run comparison", "全程结果对照")}>
      {metrics.map(({ label, a, b }) => <div key={label}>
        <span>{label}</span>
        <strong>{a} <span aria-hidden="true">/</span> {b}</strong>
        <small>{t("Baseline / Your plan", "基线 / 你的方案")}</small>
      </div>)}
    </div>
    <div className={styles.transport}>
      <div className={styles.actions}>
        <button type="button" disabled={!hydrated} onClick={() => {
          if (current >= duration) setTime(0);
          setPlaying(!playing);
        }}>{playing ? t("Pause", "暂停") : t("Play", "播放")}</button>
        <button type="button" disabled={!hydrated || current === 0} onClick={() => jump(current - 1)}>{t("Back one", "后退一拍")}</button>
        <button type="button" disabled={!hydrated || current === duration} onClick={() => jump(current + 1)}>{t("Step one", "前进一拍")}</button>
        {setup.disruption && <button type="button" disabled={!hydrated} onClick={() => jump(pause.from + 1)}>{t("Go to disruption", "跳到中断")}</button>}
        {firstJam && <button type="button" disabled={!hydrated} onClick={() => jump(firstJam.time)}>{t("First blocked handoff", "首次交接受阻")}</button>}
      </div>
      <div className={styles.scrubber}>
        <div><label htmlFor="relay-position">{t("Replay position", "回放进度")}</label><span>{tickText(current)} / {duration}</span></div>
        <input id="relay-position" type="range" min={0} max={duration} value={current} aria-valuetext={tickText(current)} disabled={!hydrated} onChange={event => jump(Number(event.target.value))}/>
      </div>
      {setup.disruption && <p className={styles.outage}>{stageName} · {study.stations[pause.stage][locale]} · {t(`ticks ${pause.from + 1}–${pause.to}`, `第 ${pause.from + 1}–${pause.to} 拍`)}</p>}
    </div>
    <div className={styles.comparison}>
      {(["baseline", "plan"] as const).map(key => {
        const run = comparison[key];
        const frame = run.frames[Math.min(current, run.summary.finish)];
        return <section key={key} aria-labelledby={`relay-run-${key}`} className={styles.run}>
          <h3 id={`relay-run-${key}`}>{key === "baseline" ? t("Baseline", "基线") : t("Your plan", "你的方案")}</h3>
          <Heatmap run={run} study={study} time={current} duration={duration} locale={locale} t={t}/>
          <FlowSnapshot frame={frame} run={run} study={study} locale={locale} t={t} pastEnd={current > run.summary.finish}/>
        </section>;
      })}
    </div>
    <div className={styles.legend} aria-label={t("Timeline colours", "时间带图例")}>
      {([["working", t("Working", "处理")], ["blocked", t("Blocked", "堵塞")], ["paused", t("Paused", "中断")], ["idle", t("Idle", "空闲")]] as const).map(([state, label]) => <span key={state}><i data-state={state} aria-hidden="true"/>{label}</span>)}
    </div>
    <details className={styles.sweep}>
      <summary>{t("Compare 12 buffer and release combinations", "比较 12 种容量与放行组合")}</summary>
      <p>{t("Keep the selected staffing and disruption. Each cell shows how many jobs finished on time and when the last job finished. Pick a cell to replay that plan.", "保留当前人手和中断设置。每格显示按时完成数和最后完成时刻。选中一格，便可回放对应方案。")}</p>
      <table>
        <thead><tr><th scope="col">{t("Slots / gap", "候队位 / 放行间隔")}</th>{relaySpacing.map(gap => <th scope="col" key={gap}>{t(`${gap} ticks`, `${gap} 拍`)}</th>)}</tr></thead>
        <tbody>{sweep.map((row, index) => <tr key={relayBuffer[index]}>
          <th scope="row">{t(`${relayBuffer[index]} slots`, `${relayBuffer[index]} 位`)}</th>
          {row.map(({ plan, summary }) => <td key={plan.spacing}><button type="button" disabled={!hydrated}
            aria-pressed={plan.buffer === setup.plan.buffer && plan.spacing === setup.plan.spacing}
            aria-label={t(`${plan.buffer} slots, ${plan.spacing} tick release gap, ${summary.onTime} on time, finished at tick ${summary.finish}`, `${plan.buffer} 个候队位，间隔 ${plan.spacing} 拍，按时完成 ${summary.onTime} 项，第 ${summary.finish} 拍结束`)}
            onClick={() => update({ ...setup, plan })}>
            <strong>{summary.onTime}/{study.jobs.length}</strong><small>{tickText(summary.finish)}</small>
          </button></td>)}
        </tr>)}</tbody>
      </table>
    </details>
    <div className={styles.inspect}>
      <section aria-labelledby="relay-blocked-title">
        <h3 id="relay-blocked-title">{t("Where handoffs stalled", "交接堵在哪一站")}</h3>
        <table>
          <thead><tr><th scope="col">{t("Blocked ticks", "堵塞拍数")}</th><th scope="col">{t("Baseline", "基线")}</th><th scope="col">{t("Your plan", "你的方案")}</th></tr></thead>
          <tbody>{study.stations.map((station, index) => <tr key={index}><th scope="row">{station[locale]}</th><td>{reference.blocked[index]}</td><td>{trial.blocked[index]}</td></tr>)}</tbody>
        </table>
      </section>
      <section aria-labelledby="relay-job-title">
        <h3 id="relay-job-title">{t("Inspect a job", "查一项任务")}</h3>
        <label className={styles.jobPicker}>{t("Job", "任务")} <select value={jobIndex} disabled={!hydrated} onChange={event => setJobIndex(Number(event.target.value))}>
          {study.jobs.map((job, index) => <option key={job.id} value={index}>#{job.id}</option>)}
        </select></label>
        <p>{t("Target by", "目标完成时刻")} {tickText(leftJob.due)}</p>
        <dl className={styles.jobResults}>
          <div><dt>{t("Baseline", "基线")}</dt><dd>{tickText(leftJob.finished ?? duration)}</dd></div>
          <div><dt>{t("Your plan", "你的方案")}</dt><dd>{tickText(rightJob.finished ?? duration)}</dd></div>
        </dl>
      </section>
    </div>
    <div className={styles.export}>
      <button type="button" disabled={!hydrated} onClick={() => void share()}>{t("Share this setup", "分享实验设置")}</button>
      <button type="button" disabled={!hydrated} onClick={download}>{t("Download job records (CSV)", "下载逐项记录（CSV）")}</button>
      <CaptureExperiment locale={locale} ready={hydrated} setup={{ tool: "relay", code: relayHash(setup) }}/>
      <p role="status" hidden={!notice}>{notice}</p>
      {shareUrl && <label>{t("Setup link", "设置链接")}<input value={shareUrl} readOnly onFocus={event => event.target.select()}/></label>}
    </div>
  </section>;
}
