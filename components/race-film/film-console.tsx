"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { LanguageLink } from "@/components/language-preference";
import { defaultFilmView, filmApi, filmCases, filmCsv, filmHref, filmIds, filmMetrics, filmPair, filmRaces, filmSource, filmTime, parseFilmView, type FilmMetric, type FilmRaceId, type FilmView } from "@/lib/race-film";
import { filmPath, filmTitle } from "@/lib/race-film-entry";
import { siteUrl, type Locale } from "@/lib/site";
import { FilmPlot } from "./film-plot";
import styles from "./race-film.module.css";

const speeds = [1, 2, 4] as const;
const initial = defaultFilmView();

export function FilmConsole({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const zh = locale === "zh";
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(2);
  const [output, setOutput] = useState<{ label: string; text: string } | null>(null);
  const race = filmRaces[view.id];
  const study = filmCases[view.id];
  const driverA = race.drivers.find(driver => driver.number === view.a)!;
  const driverB = race.drivers.find(driver => driver.number === view.b)!;
  const series = useMemo(() => filmPair(race, view.a, view.b), [race, view.a, view.b]);
  const selected = series[view.lap - 1];
  const lapCount = race.laps.length;
  const pits = race.pits.filter(pit => pit[0] === view.a || pit[0] === view.b);
  const onLap = race.pits.filter(pit => pit[1] === view.lap);
  const byNumber = new Map(race.drivers.map(driver => [driver.number, driver]));
  const isLast = view.lap === lapCount;
  const prefix = zh ? "/zh" : "";

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(location.search);
      const parsed = parseFilmView(params.get("film"));
      if (parsed) setView(parsed);
      if (params.has("film") && !parsed) setOutput({
        label: zh ? "已打开默认回放" : "Default view restored",
        text: "",
      });
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [zh]);

  useEffect(() => {
    if (!playing || isLast) return;
    const timer = window.setInterval(() => setView(previous => ({ ...previous, lap: Math.min(lapCount, previous.lap + 1) })), 1000 / speed);
    return () => window.clearInterval(timer);
  }, [playing, isLast, lapCount, speed]);

  useEffect(() => {
    function pauseInBackground() {
      if (document.hidden) setPlaying(false);
    }
    document.addEventListener("visibilitychange", pauseInBackground);
    return () => document.removeEventListener("visibilitychange", pauseInBackground);
  }, []);

  function change(next: FilmView) {
    setPlaying(false);
    setOutput(null);
    setView(next);
  }

  function seek(lap: number) {
    if (!ready) return;
    change({ ...view, lap });
  }

  async function copyView(embed = false) {
    const href = siteUrl + filmHref(view, locale, embed ? "embed" : "full");
    const text = embed
      ? `<iframe src="${href}" title="${filmTitle[locale]}" width="800" height="760" loading="lazy" style="width:100%;max-width:800px;border:0" referrerpolicy="no-referrer"></iframe>`
      : href;
    setOutput({ label: embed ? (zh ? "嵌入代码" : "Embed code") : (zh ? "当前回放链接" : "Current replay link"), text });
    try { await navigator.clipboard.writeText(text); } catch {}
  }

  function play() {
    if (playing && !isLast) { setPlaying(false); return; }
    if (isLast) setView(previous => ({ ...previous, lap: 1 }));
    setOutput(null);
    setPlaying(true);
  }

  function chooseDriver(slot: "a" | "b", number: number) {
    const other = slot === "a" ? "b" : "a";
    change({ ...view, [slot]: number, [other]: number === view[other] ? view[slot] : view[other] });
  }

  return <section className={`${styles.console} ${compact ? styles.compact : ""}`} id="film-console" aria-labelledby="film-console-title">
    <header className={styles.consoleHead}>
      <div><p>{race.year} / {race.circuit}</p><h2 id="film-console-title">{study.label[locale]}</h2></div>
      <label>{zh ? "选择比赛" : "Race"}
        <select disabled={!ready} value={view.id} onChange={event => change(defaultFilmView(event.target.value as FilmRaceId))}>
          {filmIds.map(id => <option value={id} key={id}>{filmCases[id].label[locale]}</option>)}
        </select>
      </label>
    </header>
    <div className={styles.controls}>
      <div className={styles.drivers}>{(["a", "b"] as const).map(slot => <label key={slot}>
        <span>{zh ? "车手" : "Driver"} {slot.toUpperCase()}</span>
        <select disabled={!ready} value={view[slot]} onChange={event => chooseDriver(slot, Number(event.target.value))}>
          {race.drivers.map(driver => <option key={driver.number} value={driver.number}>{driver.code} · {driver.name.split(" ").at(-1)}</option>)}
        </select>
      </label>)}</div>
      <div role="group" className={styles.metricTabs} aria-label={zh ? "图表指标" : "Chart metric"}>
        {(Object.keys(filmMetrics) as FilmMetric[]).map(metric => <button key={metric} type="button" disabled={!ready} aria-pressed={view.metric === metric}
          onClick={() => change({ ...view, metric })}>{filmMetrics[metric][locale]}</button>)}
      </div>
    </div>
    <FilmPlot metric={view.metric} series={series} lap={view.lap} names={[driverA.code, driverB.code]}
      pitLaps={[...new Set(pits.map(pit => pit[1]))]} locale={locale} onSeek={seek} />
    <div className={styles.transport}>
      <div className={styles.buttons}>
        <button type="button" disabled={!ready || view.lap === 1} aria-label={zh ? "上一圈" : "Previous lap"} onClick={() => seek(view.lap - 1)}>←</button>
        <button type="button" disabled={!ready} onClick={play}>{playing && !isLast ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}</button>
        <button type="button" disabled={!ready || isLast} aria-label={zh ? "下一圈" : "Next lap"} onClick={() => seek(view.lap + 1)}>→</button>
        <label>{zh ? "速率" : "Speed"} <select disabled={!ready} value={speed} onChange={event => setSpeed(Number(event.target.value))}>
          {speeds.map(rate => <option key={rate} value={rate}>{rate} {zh ? "圈/秒" : "laps/s"}</option>)}
        </select></label>
      </div>
      <label className={styles.scrubber}>
        <span>{zh ? "圈次" : "Lap"} <output>{view.lap} / {lapCount}</output></span>
        <input aria-label={zh ? "选择圈次" : "Choose lap"} type="range" min={1} max={lapCount} value={view.lap} disabled={!ready} onChange={event => seek(Number(event.target.value))} />
      </label>
    </div>
    <dl className={styles.readout}>
      {[{ slot: "a", driver: driverA, row: selected.a }, { slot: "b", driver: driverB, row: selected.b }].map(({ slot, driver, row }) =>
        <div key={slot} data-slot={slot}><dt title={driver.name}>{slot.toUpperCase()} · {driver.code}</dt>
          <dd>{filmTime(row?.pace)} <small>{row ? `P${row.rank}` : (zh ? "无计时" : "No timing")}</small></dd></div>
      )}
      <div><dt>{zh ? "累计时间差 B − A" : "Elapsed gap B − A"}</dt><dd>{filmTime(selected.gap, true)} {selected.gap !== null && <small>s</small>}</dd></div>
    </dl>
    {compact ? <footer className={styles.compactFoot}>
      <span>Jolpica-F1 · <a href={filmSource.licenseUrl} target="_blank" rel="noreferrer">{filmSource.license}</a></span>
      <a href={filmHref(view, locale)} target="_blank" rel="noreferrer">{zh ? "打开完整回放" : "Open full replay"} ↗</a>
    </footer> : <>
      <div className={styles.detailGrid}>
        <section className={styles.detail}>
          <h3>{zh ? "关键圈次" : "Key laps"}</h3>
          <p>{study.overview[locale]}</p>
          <ul className={styles.chapters}>{study.chapters.map(chapter => <li key={chapter.lap}>
            <button type="button" disabled={!ready} onClick={() => seek(chapter.lap)} aria-pressed={chapter.lap === view.lap}>
              <strong>L{chapter.lap} · {chapter.title[locale]}</strong><span>{chapter.copy[locale]}</span>
            </button>
          </li>)}</ul>
          <Link href={prefix + study.feature}>{zh ? "继续看相关 F1 分析" : "Read the related F1 analysis"} ↗</Link>
        </section>
        <section className={styles.detail}>
          <h3>{zh ? "进站记录" : "Pit stops"}</h3>
          <p>{zh ? "数据保留来源记录的进站编号和持续时间。" : "Stop number and recorded duration from the timing source."}</p>
          <div className={styles.pitList}>
            {pits.map(([number, lap, stop, duration]) => <button type="button" key={`${number}-${stop}`} disabled={!ready} onClick={() => seek(lap)}>
              <strong>{byNumber.get(number)?.code} · L{lap}</strong><span>#{stop} · {duration === null ? "—" : (duration / 1000).toFixed(3) + " s"}</span>
            </button>)}
          </div>
          <p>{zh ? `第 ${view.lap} 圈全场进站` : `Lap ${view.lap} field stops`} · {onLap.length ? onLap.map(pit => byNumber.get(pit[0])?.code).join(", ") : "—"}</p>
        </section>
      </div>
      <details className={styles.detail} id="film-order">
        <summary>{zh ? "展开本圈全场计时" : "See the full lap order"} · L{view.lap}</summary>
        <div className={styles.tableWrap} role="region" tabIndex={0} aria-label={zh ? "全场过线顺序" : "Lap order table"}>
          <table><thead><tr><th scope="col">P</th><th scope="col">{zh ? "车手" : "Driver"}</th><th scope="col">{zh ? "圈速" : "Lap"}</th><th scope="col">{zh ? "较 A 单圈差" : "Pace vs A"}</th></tr></thead>
            <tbody>{race.laps[view.lap - 1].map(([number, rank, pace]) => <tr key={number}>
              <td>{rank}</td><th scope="row">{byNumber.get(number)?.code}</th><td>{filmTime(pace)}</td><td>{filmTime(selected.a ? pace - selected.a.pace : null, true)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </details>
      <div className={styles.actions} id="film-publish">
        <button type="button" disabled={!ready} onClick={() => void copyView()}>{zh ? "分享回放" : "Share replay"}</button>
        <button type="button" disabled={!ready} onClick={() => void copyView(true)}>{zh ? "复制嵌入代码" : "Copy embed code"}</button>
        <button type="button" disabled={!ready} onClick={() => saveBrowserFile(filmCsv(race, view), `${race.id}-${driverA.code}-${driverB.code}.csv`, "text/csv;charset=utf-8")}>{zh ? "导出对照 CSV" : "Export comparison CSV"}</button>
        <a href={filmApi(view.id)} download>{zh ? "下载本场 JSON" : "Download race JSON"}</a>
        <Link href={filmHref(view, locale, "embed")}>{zh ? "打开小播放器" : "Open compact player"}</Link>
        <LanguageLink zh={zh} href={filmHref(view, zh ? "en" : "zh")}>{zh ? "Continue in English" : "用中文继续"}</LanguageLink>
      </div>
      {output && <label className={styles.copyOutput}>{output.label}
        {output.text && <textarea readOnly value={output.text} rows={3} onFocus={event => event.currentTarget.select()} />}
      </label>}
    </>}
    <noscript><p>{zh ? "可阅读默认图和计时表，或下载本场 JSON。启用脚本可切换车手和圈次。" : "Read the default chart and timing table or download the race JSON. Enable JavaScript to change drivers and laps."}</p></noscript>
  </section>;
}

export function FilmEmbed({ locale }: { locale: Locale }) {
  return <main className={styles.embed}>
    <h1><Link href={(locale === "zh" ? "/zh" : "") + filmPath}>{filmTitle[locale]}</Link></h1>
    <FilmConsole compact locale={locale} />
  </main>;
}
