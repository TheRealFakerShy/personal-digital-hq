"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LanguageLink } from "@/components/language-preference";
import { frameSeconds, incidentFromSearch, incidents, stewardsApi, stewardsPath, trackHalfWidth, verdicts, type Incident, type Verdict } from "@/lib/stewards-room";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { StewardsTrack } from "./stewards-track";
import s from "./stewards-room.module.css";

const updated = "ljl-stewards-case";
const readSearch = () => location.search;
const staticSearch = () => "";
function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(updated, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(updated, callback);
  };
}

const caseSearch = (id: string) => "?case=" + id;

export function StewardsRoom({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, readSearch, staticSearch);
  const incident = incidentFromSearch(search);
  const suffix = caseSearch(incident.id) + "#case-review";
  return <article className={s.page}>
    <header className={s.hero}><div className={s.wrap}>
      <nav className={s.actions} aria-label={zh ? "页面导航" : "Page navigation"}>
        <Link href={prefix + "/formula-1"}>← {zh ? "一级方程式" : "Formula 1"}</Link>
        <LanguageLink href={(zh ? "" : "/zh") + stewardsPath + suffix} zh={zh} />
      </nav>
      <h1>{zh ? "赛会调查室" : "Stewards’ Room"}</h1>
      <p>{zh ? "六个原创训练情境。看两辆赛车的位置变化，核对证据，再给出你的判定。" : "Six fictional training incidents. Follow both cars, examine the evidence and make your call."}</p>
    </div></header>
    <div className={s.wrap}>
      <nav className={s.cases} aria-label={zh ? "案件目录" : "Case files"}>
        {incidents.map(item => <a key={item.id} href={prefix + stewardsPath + caseSearch(item.id) + "#case-review"}
          aria-current={item.id === incident.id ? "true" : undefined} onClick={event => {
            if (!ready || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            if (item.id !== incident.id) history.pushState(null, "", caseSearch(item.id));
            dispatchEvent(new Event(updated));
          }}>{item.title[locale]}</a>)}
      </nav>
      <CaseReview key={incident.id} incident={incident} ready={ready} locale={locale} />
      <div className={s.actions}>
        <a href={stewardsApi}>{zh ? "案件与证据 JSON" : "Cases and evidence JSON"} ↗</a>
        <Link href={prefix + "/formula-1/live-strategy"}>{zh ? "进入 19 号临场指挥" : "Play Car 19 Live Strategy"} ↗</Link>
      </div>
    </div>
  </article>;
}

function CaseReview({ incident, ready, locale }: { incident: Incident; ready: boolean; locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [halfSpeed, setHalfSpeed] = useState(false);
  const [selected, setSelected] = useState<Verdict | null>(null);
  const [share, setShare] = useState(false);
  const last = incident.frames.length - 1;
  const active = playing && cursor < last;
  useEffect(() => {
    if (!active) return;
    const increment = .04 / frameSeconds / (halfSpeed ? 2 : 1);
    const timer = window.setInterval(() => setCursor(current => Math.min(last, current + increment)), 40);
    return () => clearInterval(timer);
  }, [active, halfSpeed, last]);
  const frame = Math.floor(cursor);
  const [car19, car07] = incident.frames[frame];
  const gap = car19[0] - car07[0];
  const reconstructed = incident.id === "camera-gap" && frame >= 2 && frame <= 3;

  function seek(next: number) {
    setPlaying(false);
    setCursor(next);
  }

  return <section className={s.desk} id="case-review" aria-labelledby="case-title">
    <header className={s.heading}><h2 id="case-title">{incident.title[locale]}</h2><p>{incident.brief[locale]}</p></header>
    <div className={s.panels}>
      <section className={s.replay} aria-labelledby="replay-title">
        <h3 id="replay-title">{zh ? "轨迹回放" : "Trajectory replay"}</h3>
        <div className={s.track} data-reconstructed={reconstructed}><StewardsTrack incident={incident} cursor={cursor} /></div>
        {reconstructed && <p className={s.status}>{zh ? "推算帧 · 原画面缺失" : "Reconstructed frame · original image unavailable"}</p>}
        <label className={s.timeline}>{zh ? "回放时间" : "Replay time"} <output>{(cursor * frameSeconds).toFixed(2)} s</output>
          <input aria-label={zh ? "逐帧查看" : "Scrub frames"} type="range" min={0} max={last} step={1} value={frame} disabled={!ready}
            onChange={event => seek(Number(event.target.value))} />
        </label>
        <div className={s.actions}>
          <button type="button" disabled={!ready} onClick={() => {
            if (cursor >= last) setCursor(0);
            setPlaying(!active);
          }}>{active ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}</button>
          <button type="button" disabled={!ready} aria-pressed={halfSpeed} onClick={() => setHalfSpeed(!halfSpeed)}>0.5×</button>
          <button type="button" disabled={!ready || frame === 0} onClick={() => seek(frame - 1)}>{zh ? "上一帧" : "Previous frame"}</button>
          <button type="button" disabled={!ready || frame === last} onClick={() => seek(frame + 1)}>{zh ? "下一帧" : "Next frame"}</button>
        </div>
        <table className={s.table}>
          <caption>{zh ? "当前关键帧车心位置" : "Car centres at this keyframe"}</caption>
          <thead><tr><th scope="col">{zh ? "赛车" : "Car"}</th><th scope="col">{zh ? "沿赛道" : "Along track"}</th><th scope="col">{zh ? "偏离中线" : "Centre offset"}</th></tr></thead>
          <tbody>{[car19, car07].map(([distance, offset], index) => <tr key={index}>
            <th scope="row" data-car={index === 0 ? "19" : "07"}>#{index === 0 ? "19" : "07"}</th>
            <td>{distance.toFixed(1)} m</td>
            <td>{offset > 0 ? "+" : ""}{offset.toFixed(1)} m{Math.abs(offset) > trackHalfWidth && (zh ? " · 线外" : " · Outside")}</td>
          </tr>)}</tbody>
        </table>
        <p className={s.status} data-testid="stewards-gap">
          {gap === 0 ? (zh ? "两个车心并齐" : "Car centres level") : `#${gap > 0 ? "19" : "07"} ${zh ? "领先" : "ahead by"} ${Math.abs(gap).toFixed(1)} m`}
        </p>
      </section>
      <section className={s.evidence} aria-labelledby="evidence-title">
        <h3 id="evidence-title">{zh ? "证据时间轴" : "Evidence timeline"}</h3>
        <ul>{incident.evidence.map(item => <li key={item.frame}>
          <button type="button" disabled={!ready} aria-pressed={frame === item.frame} onClick={() => seek(item.frame)}>
            <span>{(item.frame * frameSeconds).toFixed(2)} s</span> <strong>{item.title[locale]}</strong>
          </button>
          <p>{item.observation[locale]}</p>
        </li>)}</ul>
        <fieldset disabled={!ready || selected !== null}>
          <legend>{zh ? "你的判定" : "Your decision"}</legend>
          {Object.entries(verdicts).map(([id, title]) => <button key={id} type="button" aria-pressed={selected === id}
            onClick={() => { setPlaying(false); setSelected(id as Verdict); }}>{title[locale]}</button>)}
        </fieldset>
        {selected && <div className={s.finding} role="status">
          <h4>{zh ? "训练参考判定" : "Training decision"} · {verdicts[incident.verdict][locale]}</h4>
          <p><strong>{selected === incident.verdict ? (zh ? "你的判定一致。" : "Your decision matches.") : (zh ? "你选择了" : "Your call was") + " · " + verdicts[selected][locale]}</strong></p>
          <p>{incident.finding[locale]}</p><p>{incident.hinge[locale]}</p>
        </div>}
      </section>
    </div>
    <footer className={s.footer}>
      <button type="button" disabled={!ready} onClick={() => setShare(!share)} aria-expanded={share}>{zh ? "分享这个案件" : "Share this case"}</button>
      {share && <label>{zh ? "复制案件链接" : "Copy case link"}
        <input readOnly value={location.origin + prefix + stewardsPath + caseSearch(incident.id) + "#case-review"} onFocus={event => event.currentTarget.select()} />
      </label>}
    </footer>
  </section>;
}
