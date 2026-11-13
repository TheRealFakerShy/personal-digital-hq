"use client";

import { preserveRouteSearch } from "@/lib/route-builder";
import { useMemo, useState, useSyncExternalStore } from "react";
import { SendToDataStudio } from "@/components/data-studio-transfer";
import { saveBrowserFile } from "@/lib/browser-download";
import { oneOrMore } from "@/lib/fishing-sample";
import {
  defaultWindowExperiment, readWindowExperiment, windowBounds, windowBudget, windowComparisonCsv,
  windowDistribution, windowExperimentSearch, windowFields, windowPresets, windowReplay,
  type WindowExperiment, type WindowSetup,
} from "@/lib/fishing-window-lab";
import { siteUrl, type Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./fishing-window-lab.module.css";

const changed = "ljl-fishing-window-lab";
function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(changed, listener);
  };
}
const searchSnapshot = () => location.search;
const serverSnapshot = () => "";
const sides = ["a", "b"] as const;
const outcomes = ["caught", "waiting", "expired", "closed"] as const;
const pct = (value: number) => {
  if (value > 0 && value < .00005) return "<0.01%";
  if (value < 1 && value > .99995) return ">99.99%";
  return (value * 100).toFixed(2) + "%";
};

export function FishingWindowLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, searchSnapshot, serverSnapshot);
  const experiment = useMemo(() => readWindowExperiment(search), [search]);
  const { a, b, windows, seed } = experiment;
  const [side, setSide] = useState<"a" | "b">("a");
  const [action, setAction] = useState(1);
  const [status, setStatus] = useState("");
  const [copy, setCopy] = useState("");
  const results = useMemo(() => ({ a: windowDistribution(a), b: windowDistribution(b) }), [a, b]);
  const replays = useMemo(() => ({ a: windowReplay(a, seed), b: windowReplay(b, seed) }), [a, b, seed]);
  const maxAction = Math.max(replays.a.length, replays.b.length);
  const at = Math.min(action, maxAction);
  const labels = zh ? {
    actions: "窗口总行动数", intuition: "鱼识可用行动数", setupBite: "前置鱼咬钩", setupLand: "前置鱼咬钩后钓起",
    targetBite: "目标鱼咬钩", targetLand: "目标鱼咬钩后钓起",
  } : {
    actions: "Actions per window", intuition: "Actions under Intuition", setupBite: "Prerequisite bite", setupLand: "Prerequisite landing",
    targetBite: "Target bite", targetLand: "Target landing",
  };
  const outcomeNames = zh ? { caught: "成功钓起", waiting: "前置未完成", expired: "鱼识用尽", closed: "窗口先结束" }
    : { caught: "Landed", waiting: "Setup incomplete", expired: "Intuition expired", closed: "Window closed first" };
  const eventNames = zh ? {
    setupMiss: "前置鱼未咬钩", setupSlip: "前置鱼脱钩", setupLanded: "钓起前置鱼，触发鱼识",
    targetMiss: "目标鱼未咬钩", targetSlip: "目标鱼脱钩", caught: "钓起目标鱼",
  } : {
    setupMiss: "No prerequisite bite", setupSlip: "Prerequisite slipped", setupLanded: "Prerequisite landed. Intuition active.",
    targetMiss: "No target bite", targetSlip: "Target slipped", caught: "Target landed",
  };

  function change(patch: Partial<WindowExperiment>) {
    const next = { ...readWindowExperiment(location.search), ...patch };
    window.history.replaceState(null, "", location.pathname + preserveRouteSearch(windowExperimentSearch(next), location.search) + location.hash);
    window.dispatchEvent(new Event(changed));
    setAction(1);
    setStatus("");
    setCopy("");
  }

  function edit(field: keyof WindowSetup, value: number) {
    change({ [side]: { ...experiment[side], [field]: value } });
  }

  async function share() {
    const previous = location.search;
    const url = siteUrl + (zh ? "/zh" : "") + "/gaming/fishing-window-lab" + windowExperimentSearch(experiment) + "#window-lab-title";
    try {
      await navigator.clipboard.writeText(url);
      if (location.search !== previous) return;
      setStatus(zh ? "实验链接已复制。" : "Experiment link copied.");
      setCopy("");
    } catch {
      if (location.search !== previous) return;
      setStatus(zh ? "可复制下方链接。" : "Copy the link below.");
      setCopy(url);
    }
  }

  function download() {
    try {
      saveBrowserFile(windowComparisonCsv(experiment), "fishing-window-comparison.csv", "text/csv;charset=utf-8");
      setStatus(zh ? "CSV 已准备下载。" : "CSV ready to download.");
    } catch {
      setStatus(zh ? "下载失败，请重试。" : "Download unavailable. Try again.");
    }
  }

  return <div className={s.lab} data-testid="fishing-window-lab">
    <fieldset className={s.presets} disabled={!ready}>
      <legend>{zh ? "示例方案" : "Example comparisons"}</legend>
      {windowPresets.map(preset => <button key={preset.en} type="button" onClick={() => change({ a: preset.a, b: preset.b })}>
        {preset[locale]}
      </button>)}
    </fieldset>
    <div className={s.workspace}>
      <fieldset className={s.settings} disabled={!ready}>
        <legend>{zh ? "调整条件" : "Adjust assumptions"}</legend>
        <div className={s.actions}>
          {sides.map(key => <button type="button" key={key} aria-pressed={side === key} onClick={() => setSide(key)}>
            {zh ? `编辑方案 ${key.toUpperCase()}` : `Edit plan ${key.toUpperCase()}`}
          </button>)}
        </div>
        {windowFields.map(field => {
          const [min, max] = windowBounds[field];
          const value = experiment[side][field];
          return <label className={s.slider} key={field}>
            <span>{labels[field]}</span><output>{value}{min === 0 ? "%" : ""}</output>
            <input type="range" min={min} max={max} value={value} aria-label={labels[field]}
              onChange={event => edit(field, Number(event.target.value))} />
          </label>;
        })}
        <div className={s.actions}>
          <button type="button" onClick={() => { change({ b: { ...a } }); setSide("b"); }}>{zh ? "把 A 复制到 B" : "Copy A to B"}</button>
          <button type="button" onClick={() => change(defaultWindowExperiment)}>{zh ? "恢复默认" : "Reset"}</button>
        </div>
      </fieldset>
      <section className={s.dashboard} aria-labelledby="window-results-title">
        <h3 id="window-results-title">{zh ? "窗口结果" : "Window outcomes"}</h3>
        <label className={s.slider}>
          <span>{zh ? "计划参加的窗口数" : "Windows to attend"}</span><output>{windows}</output>
          <input type="range" min="1" max="100" value={windows} disabled={!ready} aria-label={zh ? "计划参加的窗口数" : "Windows to attend"}
            onChange={event => change({ windows: Number(event.target.value) })} />
        </label>
        <div className={s.plans}>{sides.map(key => {
          const result = results[key];
          const budget = windowBudget(result.caught, .9);
          return <div key={key} className={s.plan} data-side={key}>
            <h4>{zh ? `方案 ${key.toUpperCase()}` : `Plan ${key.toUpperCase()}`}</h4>
            <strong data-testid={`window-single-${key}`}>{pct(result.caught)}</strong>
            <span>{zh ? "单窗成功" : "One-window success"}</span>
            <div className={s.bar} aria-hidden="true">
              {outcomes.map(outcome => <i key={outcome} data-outcome={outcome} style={{ flexBasis: `${result[outcome] * 100}%` }} />)}
            </div>
            <dl className={s.outcomes}>{outcomes.map(outcome => <div key={outcome}>
              <dt><i data-outcome={outcome} />{outcomeNames[outcome]}</dt><dd>{pct(result[outcome])}</dd>
            </div>)}</dl>
            <dl className={s.totals}>
              <div><dt>{zh ? `${windows} 窗内至少成功一次` : `At least one catch in ${windows} ${windows === 1 ? "window" : "windows"}`}</dt>
                <dd data-testid={`window-cumulative-${key}`}>{pct(oneOrMore(result.caught, windows))}</dd></div>
              <div><dt>{zh ? "达到 90% 所需窗口" : "Windows to reach 90%"}</dt><dd>{budget?.toLocaleString(locale) ?? "—"}</dd></div>
            </dl>
          </div>;
        })}</div>
      </section>
    </div>
    <section className={s.replay} aria-labelledby="window-replay-title">
      <div className={s.replayHeading}>
        <h3 id="window-replay-title">{zh ? "回放一次模拟窗口" : "Replay one simulated window"}</h3>
        <div className={s.actions}>
          <span>{zh ? "种子" : "Seed"} {seed}</span>
          <button type="button" disabled={!ready} onClick={() => change({ seed: seed === 9999 ? 1 : seed + 1 })}>
            {zh ? "再模拟一次" : "Simulate again"}
          </button>
        </div>
      </div>
      <label className={s.slider}>
        <span>{zh ? "查看第几次行动" : "Inspect action"}</span><output>{at} / {maxAction}</output>
        <input type="range" min="1" max={maxAction} value={at} disabled={!ready || maxAction <= 1}
          aria-label={zh ? "查看第几次行动" : "Inspect action"} onChange={event => setAction(Number(event.target.value))} />
      </label>
      <div className={s.plans}>{sides.map(key => {
        const steps = replays[key];
        const current = steps[Math.min(at, steps.length) - 1];
        const end = current.event === "caught" ? "caught" : current.remaining > 0 ? "closed"
          : current.event.startsWith("setup") ? "waiting" : "expired";
        return <div key={key} className={s.plan} data-side={key}>
          <h4>{zh ? `方案 ${key.toUpperCase()}` : `Plan ${key.toUpperCase()}`}</h4>
          <p className={s.stepProbability}>{zh ? "到这一步的理论成功率" : "Calculated success by this action"}{" "}
            <strong>{pct(results[key].curve[Math.min(at, experiment[key].actions)])}</strong>
          </p>
          <ol className={s.trace}>{steps.slice(0, at).map(step =>
            <li key={step.action} aria-current={step.action === current.action ? "step" : undefined}>
              <span>{eventNames[step.event]}</span>
              {step.remaining > 0 && step.event !== "caught" ? <small>{zh ? `鱼识剩 ${step.remaining} 次` : `${step.remaining} Intuition actions left`}</small> : null}
            </li>)}</ol>
          {at >= steps.length ? <p>{zh ? "本次模拟结果" : "Simulated outcome"} · <strong>{outcomeNames[end]}</strong></p> : null}
        </div>;
      })}</div>
    </section>
    <div className={s.actions}>
      <button type="button" disabled={!ready} onClick={share}>{zh ? "复制实验链接" : "Copy experiment link"}</button>
      <button type="button" disabled={!ready} onClick={download}>{zh ? "导出对照 CSV" : "Export comparison CSV"}</button>
      <SendToDataStudio locale={locale} disabled={!ready} dataset={() => ({
        source: "fishing", name: zh ? "鱼皇窗口累计成功率" : "Fishing window cumulative success", csv: windowComparisonCsv(experiment),
      })} />
    </div>
    {status ? <p role="status" className={s.status}>{status}</p> : null}
    {copy ? <label className={s.slider}><span>{zh ? "实验链接" : "Experiment link"}</span>
      <input readOnly value={copy} onFocus={event => event.currentTarget.select()} />
    </label> : null}
  </div>;
}
