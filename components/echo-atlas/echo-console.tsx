"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import {
  decodeEcho, echoAdjacent, echoCSV, echoDailySeed, echoDirections, echoExpeditions,
  echoHeight, echoLogLimit, echoPath, echoReplay, echoRoute, echoRouteActions, echoScore,
  echoStep, echoSVG, echoWidth, encodeEcho, generateEchoChart, type EchoAction,
  type EchoChart, type EchoState, type EchoVoyage,
} from "@/lib/echo-atlas";
import type { Locale } from "@/lib/site";
import styles from "./echo.module.css";

type RecordEntry = { score: number; moves: number; pulses: number };
type Records = Record<string, RecordEntry>;
const storageKey = "ronaldoli-echo-atlas-v1";
const firstVoyage: EchoVoyage = { seed: echoExpeditions[0].seed, actions: "" };
function validVoyage(code: string | null): EchoVoyage | null {
  const voyage = decodeEcho(code);
  return voyage && echoReplay(generateEchoChart(voyage.seed), voyage.actions) ? voyage : null;
}
function readRecords(value: unknown): Records {
  if (!value || typeof value !== "object") return {};
  const result: Records = {};
  for (const expedition of echoExpeditions) {
    const entry = (value as Records)[expedition.seed];
    if (entry && Number.isInteger(entry.score) && entry.score >= 0 && entry.score <= 1000 && Number.isInteger(entry.moves) && entry.moves >= 0 && entry.moves <= echoLogLimit && Number.isInteger(entry.pulses) && entry.pulses >= 0 && entry.pulses <= echoLogLimit) result[expedition.seed] = { score: entry.score, moves: entry.moves, pulses: entry.pulses };
  }
  return result;
}
function SeaChart({ chart, state, visited, plotted, reference, locale, onPlot, onKeyDown }: {
  chart: EchoChart; state: EchoState; visited: number[]; plotted: number[]; reference: boolean;
  locale: Locale; onPlot: (cell: number) => void; onKeyDown: (event: KeyboardEvent<HTMLCanvasElement>) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null), zh = locale === "zh";
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d"); if (!ctx) return;
    ctx.fillStyle = "#081b29"; ctx.fillRect(0, 0, 760, 520);
    for (let i = 0; i < chart.channels.length; i++) {
      const x = i % echoWidth * 40, y = Math.floor(i / echoWidth) * 40;
      const known = state.seen[i] || state.won;
      ctx.fillStyle = !known ? "#102734" : chart.channels[i] ? "#20596d" : "#8a7960";
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2, 36, 36, known && !chart.channels[i] ? 11 : 6); ctx.fill();
      if (!known) {
        ctx.fillStyle = "#466277"; ctx.beginPath(); ctx.arc(x + 20, y + 20, 1.2, 0, Math.PI * 2); ctx.fill(); continue;
      }
      if (!chart.channels[i]) { ctx.strokeStyle = "#b29a7880"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + 20, y + 20, 10, .3, 3.8); ctx.stroke(); }
    }
    const trace = (points: number[], colour: string, dashed = false) => {
      if (points.length < 2) return;
      ctx.strokeStyle = colour; ctx.lineWidth = 3; ctx.setLineDash(dashed ? [5, 5] : []); ctx.beginPath();
      points.forEach((point, i) => { const x = point % echoWidth * 40 + 20, y = Math.floor(point / echoWidth) * 40 + 20; const previous = points[i - 1]; const continuous = i > 0 && Math.abs(point % echoWidth - previous % echoWidth) + Math.abs(Math.floor(point / echoWidth) - Math.floor(previous / echoWidth)) <= 1; if (!continuous) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.stroke(); ctx.setLineDash([]);
    };
    trace(visited, "#9be3e480");
    if (state.won && reference) trace(chart.reference, "#d0b8ff", true);
    trace(plotted, "#ffce83", true);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "bold 19px system-ui";
    for (const [point, letter] of [[chart.start, "H"], [chart.exit, "X"]] as const) {
      if (!state.seen[point] && !state.won) continue;
      const x = point % echoWidth * 40 + 20, y = Math.floor(point / echoWidth) * 40 + 20;
      ctx.strokeStyle = letter === "H" ? "#9be3e4" : "#ffce83"; ctx.lineWidth = 2; ctx.strokeRect(x - 12, y - 12, 24, 24);
      ctx.fillStyle = "#f8edda"; ctx.fillText(letter, x, y);
    }
    chart.beacons.forEach((point, i) => {
      if (!state.seen[point] && !state.won) return;
      const x = point % echoWidth * 40 + 20, y = Math.floor(point / echoWidth) * 40 + 20;
      ctx.fillStyle = state.found & (1 << i) ? "#c4f3d0" : "#ffce83";
      ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 13); ctx.lineTo(x - 12, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#112d3b"; ctx.font = "bold 15px system-ui"; ctx.fillText(String(i + 1), x, y + 1);
    });
    const x = state.position % echoWidth * 40 + 20, y = Math.floor(state.position / echoWidth) * 40 + 20;
    ctx.fillStyle = "#f5fff9"; ctx.strokeStyle = "#0b2939"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 12, y + 12); ctx.lineTo(x, y + 7); ctx.lineTo(x - 12, y + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }, [chart, state, visited, plotted, reference]);
  function click(event: MouseEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) * echoWidth / rect.width), y = Math.floor((event.clientY - rect.top) * echoHeight / rect.height);
    if (x >= 0 && x < echoWidth && y >= 0 && y < echoHeight) onPlot(y * echoWidth + x);
  }
  return <canvas ref={canvas} className={styles.chart} width="760" height="520" tabIndex={0} role="application" aria-label={zh ? "可操作海图" : "Interactive sea chart"} aria-describedby="echo-keyboard" onClick={click} onKeyDown={onKeyDown}>{zh ? "海图显示已测绘的水道、岸线、信标及当前船位。使用下方方向按钮也能航行。" : "The chart shows surveyed channels, shores, signals and your vessel. The direction buttons below also control the voyage."}</canvas>;
}

export function EchoConsole({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [voyage, setVoyage] = useState<EchoVoyage>(firstVoyage);
  const [ready, setReady] = useState(false), [viewStep, setViewStep] = useState(0);
  const [message, setMessage] = useState(""), [records, setRecords] = useState<Records>({});
  const [seedInput, setSeedInput] = useState(""), [importText, setImportText] = useState("");
  const [dailySeed, setDailySeed] = useState("");
  const [planned, setPlanned] = useState<number[]>([]), [autopilot, setAutopilot] = useState<EchoAction[]>([]);
  const [replaying, setReplaying] = useState(false), [reference, setReference] = useState(false);
  const [shared, setShared] = useState(""), [persisted, setPersisted] = useState(false);
  const [focused, setFocused] = useState(false);
  const consoleElement = useRef<HTMLElement>(null);
  const chart = useMemo(() => generateEchoChart(voyage.seed), [voyage.seed]);
  const frames = useMemo(() => echoReplay(chart, voyage.actions)!, [chart, voyage.actions]);
  const step = Math.min(viewStep, frames.length - 1), state = frames[step], tail = frames.at(-1)!;
  const atEnd = step === frames.length - 1, playing = replaying && !atEnd;
  const visited = useMemo(() => frames.slice(0, step + 1).map(frame => frame.position), [frames, step]);
  const code = encodeEcho(voyage), prefix = zh ? "/zh" : "";
  const suffix = `?voyage=${code}&step=${step}#echo-console`;
  const expedition = echoExpeditions.find(item => item.seed === voyage.seed);
  const recovered = state.found.toString(2).split("1").length - 1;

  useEffect(() => {
    const update = () => setFocused(document.fullscreenElement === consoleElement.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(location.search);
      let saved: EchoVoyage | null = null;
      try {
        const data = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (data?.version === 1) { saved = validVoyage(data.voyage); setRecords(readRecords(data.records)); }
      } catch { /* A readable first expedition remains available. */ }
      const linked = validVoyage(params.get("voyage"));
      const start = params.get("start");
      const selected = start !== null && /^[0-5]$/.test(start) ? { seed: echoExpeditions[Number(start)].seed, actions: "" } : null;
      const next = linked ?? selected ?? saved ?? firstVoyage;
      setVoyage(next);
      const wanted = params.get("step");
      setViewStep(linked && wanted && /^\d{1,4}$/.test(wanted) ? Math.min(Number(wanted), next.actions.length) : next.actions.length);
      if (params.has("voyage") && !linked) setMessage(zh ? "这份航程无法读取，已打开可用的航行记录。" : "That voyage could not be read. An available expedition is open.");
      setDailySeed(echoDailySeed()); setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [zh]);
  useEffect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    url.searchParams.set("voyage", code); url.searchParams.set("step", String(step)); url.searchParams.delete("start");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  }, [ready, code, step]);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      try { localStorage.setItem(storageKey, JSON.stringify({ version: 1, voyage: code, records })); setPersisted(true); }
      catch { setPersisted(false); setMessage(zh ? "浏览器未能保存。请复制航程链接或导出记录。" : "The browser could not save. Copy the voyage link or export the log."); }
    }, 180);
    return () => clearTimeout(timer);
  }, [code, records, ready, zh]);
  function install(next: EchoVoyage, position = next.actions.length) {
    setVoyage(next); setViewStep(position); setAutopilot([]); setPlanned([]); setReplaying(false); setReference(false); setShared(""); setPersisted(false);
  }
  const perform = useCallback((action: EchoAction, automatic = false) => {
    if (!ready || !atEnd || tail.won) return;
    if (!automatic) setAutopilot([]);
    if (voyage.actions.length >= echoLogLimit) { setMessage(zh ? "航程记录已满。请导出这一程，再开启新航行。" : "The log is full. Export this voyage and start a new one."); return; }
    const result = echoStep(chart, tail, action);
    if (!result.accepted) {
      const reason = { won: zh ? "本次航行已完成。" : "This voyage is complete.", reef: zh ? "那一侧是岸线，请沿水道航行。" : "That side is shore. Follow a channel.", fuel: zh ? "补给不足。可以请求救援，回到出发码头。" : "Supplies are low. Rescue can return you to the home dock.", sonar: zh ? "声呐次数已用完。救援返港可以补充。" : "No sonar charges remain. A rescue return replenishes them.", ok: "" };
      setMessage(reason[result.reason]); setAutopilot([]); return;
    }
    setVoyage({ ...voyage, actions: voyage.actions + action }); setViewStep(voyage.actions.length + 1); setPlanned([]); setReplaying(false); setShared(""); setPersisted(false);
    const count = result.state.found.toString(2).split("1").length - 1;
    if (result.state.won) {
      setAutopilot([]);
      const score = echoScore(chart, result.state);
      if (echoExpeditions.some(item => item.seed === chart.seed)) setRecords(previous => !previous[chart.seed] || previous[chart.seed].score < score ? { ...previous, [chart.seed]: { score, moves: result.state.moves, pulses: result.state.pulses } } : previous);
      setMessage(zh ? `三枚信标已带回，航行完成。得分 ${score}。` : `All three signals returned. Voyage complete. Score ${score}.`);
    } else if (action === "P") setMessage(zh ? `声呐完成，新增测绘 ${result.state.seen.filter(Boolean).length - tail.seen.filter(Boolean).length} 格。` : `Sonar complete: ${result.state.seen.filter(Boolean).length - tail.seen.filter(Boolean).length} newly charted cells.`);
    else if (action === "R") setMessage(zh ? "救援已送你返回出发码头。测绘与信标保留，本次救援计入得分。" : "Rescue returned you to the home dock. Charted cells and signals are kept; the rescue counts toward the score.");
    else if (count > tail.found.toString(2).split("1").length - 1) setMessage(zh ? `已找回第 ${count} 枚信标。` : `Recovered signal ${count} of 3.`);
    else setMessage(zh ? `已到第 ${Math.floor(result.state.position / echoWidth) + 1} 行、第 ${result.state.position % echoWidth + 1} 列。` : `At row ${Math.floor(result.state.position / echoWidth) + 1}, column ${result.state.position % echoWidth + 1}.`);
  }, [ready, atEnd, tail, voyage, chart, zh]);
  useEffect(() => {
    if (!autopilot.length || !atEnd) return;
    const timer = setInterval(() => { if (document.hidden) return; perform(autopilot[0], true); setAutopilot(items => items.slice(1)); }, 180);
    return () => clearInterval(timer);
  }, [autopilot, atEnd, perform]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => { if (!document.hidden) setViewStep(value => Math.min(frames.length - 1, value + 1)); }, 240);
    return () => clearInterval(timer);
  }, [playing, frames.length]);
  function plot(cell: number) {
    if (!ready || !atEnd || state.won) return;
    if (!state.seen[cell]) { setMessage(zh ? "这片水域还未测绘。先靠近或使用声呐。" : "That sector is uncharted. Approach it or use sonar first."); return; }
    const route = echoRoute(chart, state.position, cell, state.seen);
    if (!route || route.length < 2) { setPlanned([]); setMessage(zh ? "请选择已测绘且相连的另一格水道。" : "Choose another connected, surveyed channel cell."); return; }
    setPlanned(route); setAutopilot([]); setMessage(zh ? `航线已规划，共 ${route.length - 1} 步。` : `Route plotted: ${route.length - 1} moves.`);
  }
  function keyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    const bindings: Record<string, EchoAction> = { ArrowUp: "N", w: "N", ArrowRight: "E", d: "E", ArrowDown: "S", s: "S", ArrowLeft: "W", a: "W", p: "P" };
    const action = bindings[event.key]; if (!action) return; event.preventDefault(); perform(action);
  }
  function startSeed(seed: string) {
    install({ seed, actions: "" }); setMessage(zh ? "新航行已开启。先观察相邻水道，或用一次声呐。" : "A new voyage is ready. Inspect adjacent channels or use sonar.");
  }
  async function png() {
    const url = URL.createObjectURL(new Blob([echoSVG(chart, state, visited)], { type: "image/svg+xml" }));
    try {
      const image = new Image(); image.src = url; await image.decode();
      const canvas = document.createElement("canvas"); canvas.width = 1376; canvas.height = 1240;
      const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas unavailable"); ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png")); if (!blob) throw new Error("PNG unavailable");
      saveBrowserFile(blob, `echo-atlas-${chart.seed}.png`, "image/png");
    } catch { setMessage(zh ? "PNG 导出失败，请下载 SVG 海图。" : "PNG export failed. Download the SVG chart instead."); }
    finally { URL.revokeObjectURL(url); }
  }
  function share() {
    const url = location.origin + prefix + echoPath + suffix; setShared(url);
    void navigator.clipboard?.writeText(url).then(() => setMessage(zh ? "航程链接已复制，包含当前回放位置。" : "Voyage link copied, including the replay position.")).catch(() => setMessage(zh ? "请从下方手动复制链接。" : "Copy the link below."));
  }
  async function focusBridge() {
    try {
      if (document.fullscreenElement === consoleElement.current) await document.exitFullscreen();
      else if (consoleElement.current?.requestFullscreen) await consoleElement.current.requestFullscreen();
      else setMessage(zh ? "此浏览器未开放全屏。可以横屏航行，或继续使用页面驾驶台。" : "Fullscreen is unavailable in this browser. Try landscape orientation or continue in the page.");
    } catch { setMessage(zh ? "未能进入全屏，可以继续在页面里航行。" : "Fullscreen could not open. Continue sailing in the page."); }
  }

  return <section ref={consoleElement} className={styles.console} id="echo-console" aria-labelledby="echo-console-title">
    <div className={styles.consoleHeading}><div><p className={styles.kicker}>{zh ? "测绘 / 找回 / 返航" : "SURVEY / RECOVER / RETURN"}</p><h2 id="echo-console-title">{expedition?.title[locale] ?? (zh ? "自选海图" : "An open chart")}</h2></div><span className={styles.seedTag}>{chart.seed}</span></div>
    <div className={styles.pilotBar}><span>{focused ? (zh ? "驾驶台 · 找回 3 枚信标，再到 X" : "Bridge · Recover 3 signals, then reach X") : (zh ? "让海图和操作始终留在同一屏。" : "Keep the chart and controls together.")}</span><button disabled={!ready} onClick={() => void focusBridge()}>{focused ? (zh ? "退出全屏驾驶台" : "Leave fullscreen bridge") : (zh ? "全屏驾驶台" : "Fullscreen bridge")}</button></div>
    <fieldset className={styles.chartControls} disabled={!ready}><legend className={styles.srOnly}>{zh ? "选择航行" : "Choose a voyage"}</legend>
      <label>{zh ? "六次航行" : "Six expeditions"}<select aria-label={zh ? "六次航行" : "Six expeditions"} value={expedition?.seed ?? "custom"} onChange={event => startSeed(event.target.value)}><option value="custom" disabled>{zh ? "每日 / 自选海图" : "Daily / custom chart"}</option>{echoExpeditions.map(item => <option value={item.seed} key={item.id}>{item.title[locale]}</option>)}</select></label>
      <button onClick={() => startSeed(dailySeed)} disabled={!dailySeed}>{zh ? "开启每日海图" : "Open daily chart"}</button>
      <button onClick={() => startSeed(chart.seed)}>{zh ? "重航这张海图" : "Restart this chart"}</button>
    </fieldset>
    <p className={styles.daily}>{zh ? "每日海图按 UTC 日期统一生成：" : "The shared daily chart uses the UTC date: "}{dailySeed ? dailySeed.slice(4) : "—"}</p>
    <div className={styles.gameLayout}>
      <div className={styles.seaPanel}>
        <div className={styles.chartTop}><span>{zh ? `船位 ${state.position % echoWidth + 1} / ${Math.floor(state.position / echoWidth) + 1}` : `Position ${state.position % echoWidth + 1} / ${Math.floor(state.position / echoWidth) + 1}`}</span><span>{zh ? "H 出发码头 · X 终点" : "H Home dock · X Finish"}</span></div>
        <div className={styles.chartFrame}><SeaChart chart={chart} state={state} visited={visited} plotted={planned} reference={reference} locale={locale} onPlot={plot} onKeyDown={keyboard}/>{step > 0 && voyage.actions[step - 1] === "P" && <svg key={step} className={styles.scanOverlay} viewBox="0 0 760 520" aria-hidden="true"><path className={styles.scanPulse} d={`M${state.position % echoWidth * 40 + 20} ${Math.floor(state.position / echoWidth) * 40 + 20 - 160}l160 160-160 160-160-160Z`} fill="none" stroke="#f5d9a8" strokeWidth="3"/></svg>}</div>
        <p id="echo-keyboard" className={styles.keyboard}>{zh ? "聚焦海图后，用方向键或 WASD 航行，P 扫描。点选已测绘水道可规划航线。" : "Focus the chart: arrows or WASD to sail, P to scan. Select a surveyed channel to plot a route."}</p>
        <div className={styles.legend}><span><i className={styles.unknown}/>{zh ? "未测绘" : "Uncharted"}</span><span><i className={styles.water}/>{zh ? "水道" : "Channel"}</span><span><i className={styles.shore}/>{zh ? "岸线" : "Shore"}</span><span><i className={styles.signal}/>{zh ? "信标" : "Signal"}</span></div>
      </div>
      <aside className={styles.bridge} aria-label={zh ? "驾驶台" : "The bridge"}>
        <div className={styles.metrics}><div><span>{zh ? "信标" : "Signals"}</span><strong data-testid="echo-found">{recovered} / 3</strong></div><div><span>{zh ? "补给" : "Supplies"}</span><strong data-testid="echo-fuel">{state.fuel}</strong></div><div><span>{zh ? "声呐余量" : "Sonar charges"}</span><strong>{state.charges}</strong></div><div><span>{zh ? "已测绘" : "Charted"}</span><strong>{Math.round(state.seen.filter(Boolean).length / chart.channels.length * 100)}%</strong></div></div>
        <fieldset className={styles.navigation} disabled={!ready || !atEnd || tail.won || !!autopilot.length}><legend>{zh ? "沿水道航行" : "Sail the channels"}</legend><div className={styles.dpad}>{echoDirections.map((direction, i) => {
          const next = echoAdjacent(state.position, i), blocked = next === null || !chart.channels[next];
          return <button className={styles["direction" + i]} key={direction.token} disabled={blocked || state.fuel === 0} onClick={() => perform(direction.token)} aria-label={direction.label[locale]}>{direction.label[locale]}</button>;
        })}<span aria-hidden="true">✦</span></div><button className={styles.primary} onClick={() => perform("P")} disabled={!state.charges || state.fuel < 2}>{zh ? "声呐扫描 · 2 补给" : "Sonar scan · 2 supplies"}</button><button onClick={() => perform("R")}>{zh ? "请求救援返港" : "Rescue return"}</button></fieldset>
        <div className={styles.actions}><button disabled={!planned.length || !atEnd || tail.won || !!autopilot.length || planned.length - 1 > state.fuel} onClick={() => setAutopilot(echoRouteActions(planned))}>{zh ? "沿规划航线前进" : "Sail plotted route"}</button>{!!autopilot.length && <button onClick={() => setAutopilot([])}>{zh ? "停止自动航行" : "Stop sailing"}</button>}<button disabled={!voyage.actions.length || !!autopilot.length} onClick={() => install({ ...voyage, actions: voyage.actions.slice(0, -1) })}>{zh ? "撤销一步" : "Undo last action"}</button></div>
        <p className={styles.hint}>{zh ? "声呐揭示曼哈顿距离 4 格以内的区域。救援补满补给与声呐，保留测绘和信标，每次计 100 分代价。" : "Sonar reveals cells within four orthogonal steps. Rescue restores supplies and sonar, keeps your chart and signals, and costs 100 score points."}</p>
        <ol className={styles.beacons}>{chart.beacons.map((point, i) => <li key={point} data-recovered={!!(state.found & (1 << i))}><span>{i + 1}</span>{state.found & (1 << i) ? (zh ? "已找回" : "Recovered") : state.seen[point] || state.won ? (zh ? `已发现：${point % echoWidth + 1} / ${Math.floor(point / echoWidth) + 1}` : `Located: ${point % echoWidth + 1} / ${Math.floor(point / echoWidth) + 1}`) : (zh ? "等待测绘" : "Not yet charted")}</li>)}</ol>
      </aside>
    </div>
    {state.won && <section className={styles.debrief} aria-labelledby="echo-debrief-title"><p className={styles.kicker}>{zh ? "航行完成" : "VOYAGE COMPLETE"}</p><h3 id="echo-debrief-title">{zh ? "三个信号，都带回来了。" : "Three signals, safely home."}</h3><div className={styles.resultNumbers}><p><strong>{echoScore(chart, state)}</strong>{zh ? "本次得分" : "Voyage score"}</p><p><strong>{state.moves}</strong>{zh ? "实际航行步数" : "Moves sailed"}</p><p><strong>{chart.reference.length - 1}</strong>{zh ? "全图已知时的最短连续航程" : "Shortest continuous tour with full knowledge"}</p></div><label className={styles.check}><input type="checkbox" checked={reference} onChange={event => setReference(event.target.checked)}/>{zh ? "显示全图最短航线（紫色虚线）" : "Show full-chart shortest tour (purple dashed line)"}</label><p>{zh ? "参照航线预先知道全部水道，不计测绘所需的额外探索。得分从 1000 起，每个额外航行步扣 4 分，每次声呐扣 12 分，每次救援扣 100 分，最低为 0。" : "The reference knows every channel in advance and excludes extra exploration. Scores start at 1000: each extra move costs 4, each sonar pulse 12, and each rescue 100, with a floor of zero."}</p></section>}
    <section className={styles.replay} aria-labelledby="echo-replay-title"><h3 id="echo-replay-title">{zh ? "航程回放" : "Voyage replay"}</h3><label>{zh ? "当前记录位置" : "Log position"}<output data-testid="echo-step">{step} / {voyage.actions.length}</output><input type="range" aria-label={zh ? "航程时间轴" : "Voyage timeline"} min="0" max={voyage.actions.length} value={step} disabled={!ready || !voyage.actions.length || !!autopilot.length} onChange={event => { setViewStep(Number(event.target.value)); setReplaying(false); setPlanned([]); }}/></label><div className={styles.actions}><button disabled={!voyage.actions.length || !!autopilot.length} onClick={() => { if (atEnd) setViewStep(0); setPlanned([]); setReplaying(!playing); }}>{playing ? (zh ? "暂停回放" : "Pause replay") : (zh ? "播放航程" : "Play voyage")}</button><button disabled={atEnd} onClick={() => { setViewStep(voyage.actions.length); setReplaying(false); }}>{zh ? "回到最新船位" : "Return to latest position"}</button><button disabled={atEnd} onClick={() => { install({ ...voyage, actions: voyage.actions.slice(0, step) }); setMessage(zh ? "后续记录已收起，可以从这里重新选择航线。" : "Later actions have been removed. Continue with a new route from here."); }}>{zh ? "从此处继续航行" : "Continue from this point"}</button></div><p>{zh ? "回放按当时的测绘范围显示。恢复到旧记录继续航行，会移除后续操作。" : "Replay shows only what was surveyed at each step. Continuing from an earlier point removes its later actions."}</p></section>
    <div className={styles.keepGrid}><section><h3>{zh ? "带走航程" : "Take the voyage with you"}</h3><div className={styles.actions}><button disabled={!ready} onClick={share}>{zh ? "分享航程" : "Share voyage"}</button><button disabled={!ready} onClick={() => saveBrowserFile(JSON.stringify({ version: 1, voyage: code, step }, null, 2), "echo-atlas-voyage.json", "application/json")}>{zh ? "导出航程 JSON" : "Export voyage JSON"}</button><button disabled={!ready} onClick={() => saveBrowserFile(echoCSV(frames, voyage.actions), "echo-atlas-log.csv", "text/csv")}>{zh ? "导出逐步 CSV" : "Export step-by-step CSV"}</button><button disabled={!ready} onClick={() => saveBrowserFile(echoSVG(chart, state, visited), `echo-atlas-${chart.seed}.svg`, "image/svg+xml")}>{zh ? "下载海图 SVG" : "Download chart SVG"}</button><button disabled={!ready} onClick={() => void png()}>{zh ? "下载海图 PNG" : "Download chart PNG"}</button></div>{shared && <label>{zh ? "航程链接" : "Voyage link"}<input aria-label={zh ? "航程链接" : "Voyage link"} readOnly value={shared} onFocus={event => event.target.select()}/></label>}<p>{persisted ? (zh ? "航程与六次远航的最佳成绩已保存在此浏览器。跨设备继续，请使用链接或 JSON。" : "This browser has saved the voyage and expedition best scores. Use a link or JSON to continue on another device.") : (zh ? "可使用链接或 JSON 把航程带到另一台设备。" : "A link or JSON can take the voyage to another device.")}</p><LanguageLink zh={zh} href={(zh ? "" : "/zh") + echoPath + suffix}>{zh ? "带着航程切换到 English" : "Continue this voyage in 中文"}</LanguageLink></section>
    <section><h3>{zh ? "六次远航的最佳记录" : "Expedition bests"}</h3><ul className={styles.records}>{echoExpeditions.map(item => <li key={item.id}><button disabled={!ready} onClick={() => startSeed(item.seed)}>{item.title[locale]}</button><span>{records[item.seed] ? `${records[item.seed].score} / 1000` : (zh ? "待探索" : "Uncharted")}</span></li>)}</ul></section></div>
    <details className={styles.details}><summary>{zh ? "生成自己的海图，或恢复航程" : "Generate a chart or restore a voyage"}</summary><div className={styles.customGrid}><section><label>{zh ? "海图种子" : "Chart seed"}<input aria-label={zh ? "海图种子" : "Chart seed"} maxLength={32} value={seedInput} onChange={event => setSeedInput(event.target.value)} placeholder="my-harbour-19"/></label><p>{zh ? "1–32 位小写字母、数字或连字符。相同种子生成同一张海图。" : "1–32 lowercase letters, digits or hyphens. The same seed generates the same chart."}</p><button disabled={!ready} onClick={() => { const seed = seedInput.trim(); if (!/^[a-z0-9-]{1,32}$/.test(seed)) { setMessage(zh ? "请检查种子的字符与长度。" : "Check the seed characters and length."); return; } startSeed(seed); }}>{zh ? "生成并启航" : "Generate and sail"}</button></section><section><label>{zh ? "航程代码或 JSON" : "Voyage code or JSON"}<textarea aria-label={zh ? "航程代码或 JSON" : "Voyage code or JSON"} maxLength={5000} rows={4} value={importText} onChange={event => setImportText(event.target.value)}/></label><button disabled={!ready} onClick={() => {
      let raw = importText.trim(), position: number | undefined;
      try { if (raw.startsWith("{")) { const data = JSON.parse(raw); if (data.version !== 1 || typeof data.voyage !== "string") throw new Error("version"); raw = data.voyage; if (Number.isInteger(data.step) && data.step >= 0) position = data.step; } const restored = validVoyage(raw); if (!restored) throw new Error("voyage"); install(restored, Math.min(position ?? restored.actions.length, restored.actions.length)); setMessage(zh ? "航程已恢复。" : "Voyage restored."); } catch { setMessage(zh ? "无法恢复这份航程，请检查代码和操作记录。" : "This voyage could not be restored. Check its code and action log."); }
    }}>{zh ? "恢复航程" : "Restore voyage"}</button></section></div></details>
    <p role="status" className={styles.status}>{message || (zh ? "找回三枚信标，再抵达 X 码头。未测绘区域可以靠近查看，也可以用声呐揭示。" : "Recover three signals, then reach dock X. Approach unseen sectors or survey them with sonar.")}</p>
    <noscript><p>{zh ? "启用 JavaScript 后即可航行。下方保留六次远航的场景与完整规则。" : "Enable JavaScript to sail. The expedition briefs and full rules below remain readable."}</p></noscript>
  </section>;
}
