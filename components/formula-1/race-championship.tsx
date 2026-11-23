"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { qualifyingScenarios, qualifyingSearch } from "@/lib/qualifying-desk";
import { championships, championshipCsv, championshipDraft, championshipPath, championshipResults, championshipRulesPath, championshipSearch, championshipStorage, pointsByPlace, preserveChampionship, readChampionship, readChampionshipDraft, startChampionship } from "@/lib/race-championship";
import { weekendPath, weekendRaces, weekendSearch } from "@/lib/race-weekend-sim";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { LanguageLink } from "@/components/language-preference";
import s from "./race-championship.module.css";

const changed = "ljl-championship";
function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(changed, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(changed, callback);
    window.removeEventListener("storage", callback);
  };
}
const searchNow = () => location.search;
const empty = () => "";
const savedNow = () => {
  try { return localStorage.getItem(championshipStorage) ?? ""; }
  catch { return ""; }
};

const cupNotes = {
  world: { en: "Five rounds, from the dry opener to an early restart. Every track is on the calendar.", zh: "从干地揭幕战跑到早段重启，五个赛况全部入历。" },
  rain: { en: "Two chances to get the switch to wets right, then a high-wear finale.", zh: "两场降雨考验换胎时机，最后一站考验高磨损下的取舍。" },
  restart: { en: "Two safety-car rounds, then a dry sprint to settle the points.", zh: "先跑两场带安全车的比赛，再用干地冲刺决出积分名次。" },
};

export function RaceChampionship({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, searchNow, empty);
  const saved = useSyncExternalStore(subscribe, savedNow, empty);
  const params = new URLSearchParams(search);
  const selected = params.has("cup") ? search : saved;
  const season = useMemo(() => readChampionship(selected), [selected]);
  const draft = useSyncExternalStore(subscribe, readChampionshipDraft, empty);
  const [showShare, setShowShare] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const status = useMemo(() => season && championshipResults(season), [season]);
  const next = qualifyingScenarios.find(item => item.id === season?.calendar.rounds[season.runs.length]);
  const resume = season && championshipDraft(season, draft);
  const complete = !!season && season.runs.length === season.calendar.rounds.length;
  const leaders = status?.standings.filter(row => row.rank === 1).map(row => "#" + row.car).join(" / ");

  return <article className={s.page}>
    <header className={s.hero}><div className={s.wrap}>
      <Link href={prefix + "/formula-1"}>← {zh ? "一级方程式" : "Formula 1"}</Link>
      <h1>{zh ? "19 号冠军赛" : "Car 19 Championship"}</h1>
      <p>{zh ? "原创单人冠军赛。从排位放车到正赛换胎，带着积分跑完一整个赛历。" : "An original solo championship. Call the qualifying release, pit and pace decisions, then carry the points to the next round."}</p>
      <a href="#cups">{zh ? "选择杯赛" : "Choose a cup"} ↓</a>
    </div></header>
    <div className={s.wrap} id="season-board">
      {params.has("cup") && !season && <p role="status">{zh ? "赛季链接无法读取。可以从下方开启一项杯赛。" : "This season link could not be read. Choose a cup below."}</p>}
      {season && status && <section className={s.board} aria-labelledby="season-title">
        <header>
          <h2 id="season-title">{season.calendar[locale]}</h2>
          <p>{zh ? "已完赛" : "Finished rounds"} <strong>{season.runs.length} / {season.calendar.rounds.length}</strong></p>
          {complete && <p className={s.champion}>{zh ? "冠军" : "Champion"} · <strong>{leaders}</strong></p>}
          {next && <a className={s.primary} href={prefix + "/formula-1/qualifying-desk" + preserveChampionship(qualifyingSearch(next, next.opening), championshipSearch(season)) + "#qualifying-controls"}>
            {zh ? `第 ${season.runs.length + 1} 站：进入排位` : `Round ${season.runs.length + 1}: enter qualifying`} ↗
          </a>}
          {resume && <a className={s.primary} href={prefix + weekendPath + preserveChampionship(weekendSearch(resume), championshipSearch(season)) + "#weekend-console"}>
            {zh ? "继续当前正赛" : "Resume current race"} ↗
          </a>}
        </header>
        <div className={s.stats}>
          <section aria-labelledby="championship-standings">
            <h3 id="championship-standings">{zh ? "车手积分榜" : "Driver standings"}</h3>
            <table className={s.table}>
              <thead><tr>
                <th scope="col">{zh ? "位次" : "Pos."}</th><th scope="col">{zh ? "赛车" : "Car"}</th><th scope="col">{zh ? "积分" : "Pts."}</th><th scope="col">{zh ? "胜场" : "Wins"}</th>
              </tr></thead>
              <tbody>{status.standings.map(row => <tr key={row.car} data-player={row.car === "19"}>
                <td>{season.runs.length ? row.rank : "—"}</td><th scope="row">#{row.car}</th><td>{row.points}</td><td>{row.counts[0]}</td>
              </tr>)}</tbody>
            </table>
            <p>{zh ? "前四名依次得 10、6、4、2 分。同分时依次比胜场、亚军和季军数。" : "The top four score 10, 6, 4 and 2. Ties break on wins, then second and third places."}</p>
          </section>
          <section aria-labelledby="championship-calendar">
            <h3 id="championship-calendar">{zh ? "赛历与成绩" : "Calendar and results"}</h3>
            <ol className={s.calendar}>{season.calendar.rounds.map((id, index) => {
              const run = season.runs[index];
              const track = qualifyingScenarios.find(item => item.id === id)!;
              const condition = weekendRaces.find(item => item.id === id)!;
              const result = status.results[index];
              return <li key={id}>
                <strong>{track.title[locale]}</strong><span>{condition[locale]}</span>
                {run && <Link href={prefix + weekendPath + weekendSearch(run) + "#weekend-console"}>
                  P{result.position} · +{pointsByPlace[result.position - 1]} {zh ? "分 · 回放" : "pts · Replay"} ↗
                </Link>}
              </li>;
            })}</ol>
          </section>
        </div>
        {status.results.length > 0 && <section className={s.history} aria-labelledby="championship-history">
          <h3 id="championship-history">{zh ? "逐站积分走势" : "Points by round"}</h3>
          <div className={s.historyGrid}>{status.standings.map(row => {
            let total = 0;
            return <div key={row.car} data-player={row.car === "19"}>
              <strong>#{row.car}</strong>
              <ol>{row.finishes.map((place, index) => {
                total += pointsByPlace[place - 1];
                return <li key={index}>
                  <span>{zh ? `第 ${index + 1} 站` : `R${index + 1}`} · P{place}</span>
                  <meter min={0} max={season.calendar.rounds.length * pointsByPlace[0]} value={total}
                    aria-label={zh ? `累计 ${total} 分` : `${total} points total`} />
                  <b>{total}</b>
                </li>;
              })}</ol>
            </div>;
          })}</div>
        </section>}
        <div className={s.actions}>
          <button type="button" onClick={() => setShowShare(!showShare)}>{zh ? "赛季链接" : "Season link"}</button>
          <LanguageLink href={(zh ? "" : "/zh") + championshipPath + championshipSearch(season) + "#season-board"} zh={zh} />
          <button type="button" disabled={!season.runs.length} onClick={() => {
            try {
              saveBrowserFile(championshipCsv(season), `car-19-${season.calendar.id}.csv`, "text/csv;charset=utf-8");
              setExportFailed(false);
            } catch { setExportFailed(true); }
          }}>{zh ? "下载成绩 CSV" : "Download results CSV"}</button>
          <a href={championshipRulesPath}>{zh ? "赛历 JSON" : "Calendar JSON"} ↗</a>
        </div>
        {exportFailed && <p role="status">{zh ? "下载失败，请重试。" : "Download failed. Try again."}</p>}
        {showShare && <label>{zh ? "复制赛季链接" : "Copy season link"}<input readOnly value={location.origin + prefix + championshipPath + championshipSearch(season)} onFocus={event => event.currentTarget.select()} /></label>}
      </section>}
      <section id="cups" className={s.cups} aria-labelledby="cups-title">
        <h2 id="cups-title">{zh ? "选择杯赛" : "Choose a cup"}</h2>
        <div>{championships.map(calendar => <article key={calendar.id}>
          <h3>{calendar[locale]}</h3>
          <p>{cupNotes[calendar.id][locale]}</p>
          <a href={prefix + championshipPath + championshipSearch({ calendar, runs: [] }) + "#season-board"} onClick={event => {
            if (!ready || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            const begin = { calendar, runs: [] };
            startChampionship(begin);
            history.pushState(null, "", championshipSearch(begin) + "#season-board");
            setShowShare(false);
            setExportFailed(false);
            window.dispatchEvent(new Event(changed));
            requestAnimationFrame(() => document.getElementById("season-board")?.scrollIntoView());
          }}>{zh ? "开启新赛季" : "Start a new season"} ↗</a>
        </article>)}</div>
        {ready && readChampionship(saved) && saved !== selected && <a href={prefix + championshipPath + saved + "#season-board"}>{zh ? "读取浏览器存档" : "Load saved season"} ↗</a>}
        <p>{zh ? "浏览器保留最近开启的赛季和当前正赛。开启新赛季会替换这份本地存档。" : "This browser saves the latest season and its current race. Starting a new season replaces that save."}</p>
      </section>
    </div>
  </article>;
}
