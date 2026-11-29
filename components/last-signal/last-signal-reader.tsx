"use client";

import { useEffect, useRef, useState } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { departureMinute, lastSignalPath, pair, signalChapterTitles, signalLength, signalSaveKey, signalStart, signalTitle } from "@/lib/last-signal";
import { crossingRules, crossingStatus, decodeSignalRoute, emptySignalSave, encodeSignalRoute, evaluateSignalRoute, parseSignalSave, serializeSignalSave, signalLimit, type SignalRun } from "@/lib/last-signal-model";
import { signalEndings, signalScenes, type SignalChoice, type SignalEnding, type SignalFlag } from "@/lib/last-signal-story";
import type { Locale } from "@/lib/site";
import { LastSignalComparison } from "./last-signal-comparison";
import styles from "./last-signal.module.css";

const flagNames: Record<SignalFlag, ReturnType<typeof pair>> = {
  jetty: pair("Met the deckhand", "已联系外堤水手"),
  caller: pair("Reached the watchkeeper", "已联系老值守员"),
  crew: pair("Crew ready at the gate", "西门船员就位"),
  shelter: pair("Covered waiting area", "已安排候船棚"),
  backup: pair("Backup set", "已备备用电台"),
  names: pair("Verified passenger list", "已核对旅客名单"),
  ledger: pair("Shift record", "已留交班记录"),
  shore: pair("Shore observer", "岸侧观察员就位"),
  broadcast: pair("Public update", "已公开播报"),
};

const checkNames: Record<keyof ReturnType<typeof crossingStatus>, ReturnType<typeof pair>> = {
  window: pair("By 23:40", "不晚于 23:40"),
  radio: pair("Radio at least 3", "通信至少 3 格"),
  shore: pair("Shore observer", "岸侧观察员就位"),
  crew: pair("Crew ready at the gate", "西门船员就位"),
  names: pair("Verified passenger list", "已核对旅客名单"),
  trust: pair("Trust at least 4", "旅客信任至少 4 格"),
};

function clock(elapsed: number): string {
  const minutes = (signalStart + elapsed) % (24 * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function routePath(locale: Locale, route: readonly number[]): string {
  return (locale === "zh" ? "/zh" : "") + lastSignalPath + (route.length ? `?route=${encodeSignalRoute(route)}` : "") + "#last-signal-reader";
}

function requirement(flag: SignalFlag, locale: Locale): string {
  return locale === "zh" ? `前提：${flagNames[flag].zh}` : `Requires: ${flagNames[flag].en}`;
}

function exportText(run: SignalRun, locale: Locale): string {
  const header = `${signalTitle[locale]} · ${clock(0)}`;
  const entries = run.steps.map(({ scene, state, choice }, index) =>
    `${index + 1}. ${clock(state.minutes)} · ${signalScenes[scene].title[locale]}\n${choice.label[locale]}\n${choice.result[locale]}`);
  const ending = run.ending && signalEndings[run.ending];
  if (ending) entries.push(`${ending.title[locale]}\n${ending.text[locale]}`);
  return [header, ...entries].join("\n\n") + "\n";
}

export function LastSignalReader({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [route, setRoute] = useState<number[]>([]);
  const [archive, setArchive] = useState(emptySignalSave.endings);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [share, setShare] = useState("");
  const [resume, setResume] = useState<number[] | null>(null);
  const shareRequest = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      let saved = emptySignalSave;
      try { saved = parseSignalSave(localStorage.getItem(signalSaveKey)); } catch {}
      const query = new URLSearchParams(window.location.search);
      const shared = decodeSignalRoute(query.get("route"));
      setArchive(saved.endings);
      setRoute(shared ?? saved.route);
      if (shared && saved.route.length && encodeSignalRoute(shared) !== encodeSignalRoute(saved.route)) setResume(saved.route);
      if (query.has("route") && !shared) {
        setMessage(zh ? "链接里的路线无效，已打开本机可读的进度。" : "This route link is invalid. Your available progress is open.");
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [zh]);

  const run = evaluateSignalRoute(route)!;
  const { scene, state, ending, steps } = run;
  const chapterIndex = Math.min(Math.floor(steps.length / 3), signalChapterTitles.length - 1);
  const current = scene ? signalScenes[scene] : null;
  const epilogue = ending ? signalEndings[ending] : null;
  const visibleArchive = ending && !archive[ending] ? { ...archive, [ending]: route } : archive;

  function move(nextRoute: number[]) {
    const nextRun = evaluateSignalRoute(nextRoute);
    if (!nextRun) return;
    shareRequest.current += 1;
    setRoute(nextRoute);
    setShare("");
    setResume(null);
    setMessage("");
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has("route")) {
      currentUrl.searchParams.delete("route");
      window.history.replaceState(window.history.state, "", currentUrl);
    }
    const nextArchive = { ...archive };
    try {
      const stored = parseSignalSave(localStorage.getItem(signalSaveKey));
      Object.assign(nextArchive, stored.endings);
    } catch {}
    if (nextRun.ending && !nextArchive[nextRun.ending]) nextArchive[nextRun.ending] = nextRoute;
    setArchive(nextArchive);
    try {
      localStorage.setItem(signalSaveKey, serializeSignalSave({ route: nextRoute, endings: nextArchive }));
    } catch {
      setMessage(zh ? "浏览器无法保存进度。可以分享链接或下载记录。" : "This browser cannot save progress. You can share a link or download the log.");
    }
    requestAnimationFrame(() => {
      const title = heading.current;
      if (!title) return;
      title.focus({ preventScroll: true });
      const { top, bottom } = title.getBoundingClientRect();
      if (top < 96 || bottom > window.innerHeight) title.scrollIntoView({ block: "center", behavior: "instant" });
    });
  }

  async function shareRoute() {
    const request = ++shareRequest.current;
    const url = new URL(routePath(locale, route), window.location.origin).href;
    setShare(url);
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {}
    if (request === shareRequest.current) setMessage(copied
      ? (zh ? "路线链接已复制。" : "Route link copied.")
      : (zh ? "可从下面的链接框复制路线。" : "Copy the route from the link field."));
  }

  function download() {
    try {
      saveBrowserFile(exportText(run, locale), `last-signal-${locale}.txt`, "text/plain;charset=utf-8");
      setMessage(zh ? "已生成航班日志。" : "The shift log is ready.");
    } catch {
      setMessage(zh ? "下载未完成。你也可以复制路线链接。" : "The download could not start. You can still copy the route link.");
    }
  }

  const copy = zh ? {
    reader: "读《末班信号》", chapter: "章节", scene: "第", sceneEnd: " 次选择", time: "值班室时间", radio: "通信", trust: "旅客信任",
    left: "分钟后截止", late: "分钟已过", after: "你的上一项选择", minutes: " 分钟", instant: "立即",
    log: "航班日志", noLog: "你的选择会在这里留下时间和后果。", rewind: "回到这里", undo: "撤回上一步",
    restart: "从头读", save: "分享路线", link: "路线链接", export: "下载日志", ending: "结局",
    cabinet: "结局档案", locked: "尚未读到", open: "重读这条路线", conditions: "载客过海的核对表",
    overnight: "只载船员过海也须最迟在 23:40 决定，岸侧有人观察，且通信至少 2 格。",
    achieved: "已满足", missing: "未满足", notes: "值班室记录", fallback: "页面已附开场和写作札记。启用 JavaScript 即可选择路线。",
    resume: "回到本机上次的路线",
  } : {
    reader: "Read Last Signal", chapter: "Chapter", scene: "Choice ", sceneEnd: "", time: "Booth clock", radio: "Radio", trust: "Passenger trust",
    left: "min to deadline", late: "min past deadline", after: "Your last choice", minutes: " min", instant: "Immediate",
    log: "Shift log", noLog: "Your choices will appear here, with their times and consequences.", rewind: "Return here", undo: "Undo last choice",
    restart: "Start again", save: "Share route", link: "Route link", export: "Download log", ending: "Ending",
    cabinet: "Ending archive", locked: "Undiscovered", open: "Read this route again", conditions: "Passenger crossing checklist",
    overnight: "For a crew-only crossing, reach the decision by 23:40 with a shore observer and radio strength of at least 2.",
    achieved: "Ready", missing: "Pending", notes: "Booth record", fallback: "Read the opening and the writing notes on this page. Enable JavaScript to make choices.",
    resume: "Return to my saved route",
  };

  return <section className={styles.reader} id="last-signal-reader" aria-label={copy.reader}>
    <div className={styles.chapterRail} aria-label={copy.chapter}>
      <ol>{signalChapterTitles.map((title, index) => <li key={title.en} aria-current={index === chapterIndex ? "step" : undefined} data-reached={index <= chapterIndex}>
        <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{title[locale]}
      </li>)}</ol>
    </div>
    <div className={styles.readerGrid}>
      <div className={styles.readColumn}>
        <article key={scene ?? ending} className={styles.scene} data-signal-scene={scene ?? ending}>
          <div className={styles.scenePlace}><span>{current?.place[locale] ?? copy.ending}</span><span>{current ? `${copy.scene}${steps.length + 1}/${signalLength}${copy.sceneEnd}` : clock(state.minutes)}</span></div>
          <h2 ref={heading} tabIndex={-1}>{current?.title[locale] ?? epilogue?.title[locale]}</h2>
          <p className={styles.storyText}>{current?.text[locale] ?? epilogue?.text[locale]}</p>
          {steps.length > 0 && <aside className={styles.consequence}><span>{copy.after}</span><p>{steps.at(-1)?.choice.result[locale]}</p></aside>}
          {scene === "bell" && <details className={styles.conditions} open>
            <summary>{copy.conditions}</summary>
            <ul>{Object.entries(crossingStatus(state)).map(([key, met]) => <li key={key} data-met={met}><span>{checkNames[key as keyof typeof checkNames][locale]}</span><strong>{met ? copy.achieved : copy.missing}</strong></li>)}</ul>
            <p>{copy.overnight}</p>
          </details>}
          {current && <ol className={styles.choices}>{(current.choices as readonly SignalChoice[]).map((choice, index) => {
            const locked = choice.requires && !state.flags.includes(choice.requires);
            return <li key={choice.label.en}>
              <button type="button" disabled={!ready || !!locked} onClick={() => move([...route, index])}>
                <span><strong>{choice.label[locale]}</strong>{locked && choice.requires && <small>{requirement(choice.requires, locale)}</small>}</span>
                <span className={styles.cost}>{choice.minutes ? `+${choice.minutes}${copy.minutes}` : copy.instant}</span>
              </button>
            </li>;
          })}</ol>}
        </article>
        <noscript><p className={styles.consequence}>{copy.fallback}</p></noscript>
        <div className={styles.actions}>
          <button type="button" disabled={!ready || !route.length} onClick={() => move(route.slice(0, -1))}>{copy.undo}</button>
          <button type="button" disabled={!ready || !route.length} onClick={() => move([])}>{copy.restart}</button>
          <button type="button" disabled={!ready || !route.length} onClick={shareRoute}>{copy.save}</button>
          <button type="button" disabled={!ready || !route.length} onClick={download}>{copy.export}</button>
          {resume && <button type="button" onClick={() => move(resume)}>{copy.resume}</button>}
          <LanguageLink href={routePath(zh ? "en" : "zh", route)} zh={zh}>{zh ? "Continue in English" : "简体中文继续"}</LanguageLink>
        </div>
        {share && <label className={styles.share}>{copy.link}<input readOnly value={share} onFocus={event => event.currentTarget.select()} /></label>}
        <p className={styles.notice} role="status">{message}</p>
      </div>
      <aside className={styles.sidebar}>
        <section className={styles.instrument} aria-labelledby="last-signal-status">
          <h2 id="last-signal-status">{copy.notes}</h2>
          <dl>
            <div><dt>{copy.time}</dt><dd className={styles.clock}>{clock(state.minutes)}</dd><dd className={styles.reserve}>{Math.abs(departureMinute - state.minutes)} {state.minutes > departureMinute ? copy.late : copy.left}</dd></div>
            <div><dt id="signal-radio">{copy.radio}</dt><dd><meter min={0} max={signalLimit.radio} low={crossingRules.radio - 1} value={state.radio} aria-labelledby="signal-radio" /><span>{state.radio}/{signalLimit.radio}</span></dd></div>
            <div><dt id="signal-trust">{copy.trust}</dt><dd><meter min={0} max={signalLimit.trust} low={crossingRules.trust - 1} value={state.trust} aria-labelledby="signal-trust" /><span>{state.trust}/{signalLimit.trust}</span></dd></div>
          </dl>
          {state.flags.length > 0 && <ul className={styles.flags}>{state.flags.map(flag => <li key={flag}>{flagNames[flag][locale]}</li>)}</ul>}
        </section>
        <details className={styles.instrument} open>
          <summary>{copy.log} <span>{steps.length}/{signalLength}</span></summary>
          {steps.length === 0 ? <p>{copy.noLog}</p> : <ol className={styles.log}>
            {steps.map(({ choice, state, scene }, index) => <li key={scene}>
              <time>{clock(state.minutes)}</time>
              <div><strong>{choice.label[locale]}</strong><p>{choice.result[locale]}</p>
                <button type="button" aria-label={`${copy.rewind} · ${signalScenes[scene].title[locale]}`} onClick={() => move(route.slice(0, index))}>{copy.rewind}</button>
              </div>
            </li>)}
          </ol>}
        </details>
      </aside>
    </div>
    <section id="last-signal-endings" className={styles.archive} aria-labelledby="last-signal-archive-title">
      <h2 id="last-signal-archive-title">{copy.cabinet} <span>{Object.keys(visibleArchive).length}/{Object.keys(signalEndings).length}</span></h2>
      <ol>{(Object.keys(signalEndings) as SignalEnding[]).map(id => {
        const saved = visibleArchive[id];
        return <li key={id} data-discovered={!!saved}>
          <strong>{saved ? signalEndings[id].title[locale] : copy.locked}</strong>
          {saved && <button type="button" onClick={() => move(saved)}>{copy.open}</button>}
        </li>;
      })}</ol>
      <LastSignalComparison archive={visibleArchive} locale={locale} />
    </section>
  </section>;
}
