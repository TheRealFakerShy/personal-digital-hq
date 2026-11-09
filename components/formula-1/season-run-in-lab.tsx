"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/site";
import { siteUrl } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { saveBrowserFile } from "@/lib/browser-download";
import { cloneRunIn, defaultRunIn, readRunInHash, runInCsv, runInHash, runInMatrix, runInNotes, runInPresets, runInResult, sessionCap, type RunInState, type SessionKind } from "@/lib/season-run-in";
import s from "./season-run-in.module.css";

export function SeasonRunInLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useHydrated();
  const [state, setState] = useState<RunInState>(() => cloneRunIn(defaultRunIn));
  const [pinned, setPinned] = useState<RunInState | null>(null), [selected, setSelected] = useState(0);
  const [draft, setDraft] = useState(["340", "320"]), [error, setError] = useState("");
  const [message, setMessage] = useState(""), [fallback, setFallback] = useState("");
  const copyToken = useRef(0);
  function clear() { copyToken.current++; setMessage(""); setFallback(""); }
  function load(next: RunInState) { clear(); setState(cloneRunIn(next)); setDraft(next.points.map(String)); setSelected(0); setError(""); }
  useEffect(() => {
    let frame = 0;
    function invalidateCopy() { copyToken.current++; }
    function restore() {
      if (!location.hash.startsWith("#runin=")) return;
      const next = readRunInHash(location.hash);
      frame = requestAnimationFrame(() => {
        copyToken.current++; setFallback("");
        if (!next) { setMessage(zh ? "分享参数无法读取，已保留当前方案。" : "Shared settings could not be read. Current scenario retained."); return; }
        setState(next); setDraft(next.points.map(String)); setSelected(0); setError(""); setMessage(zh ? "已载入分享方案。" : "Shared scenario loaded.");
      });
    }
    restore(); window.addEventListener("hashchange", restore); window.addEventListener("popstate", restore);
    return () => { cancelAnimationFrame(frame); invalidateCopy(); window.removeEventListener("hashchange", restore); window.removeEventListener("popstate", restore); };
  }, [zh]);
  const result = runInResult(state), reference = pinned ? runInResult(pinned) : null;
  const activeIndex = Math.min(selected, state.sessions.length - 1), matrix = runInMatrix(state, activeIndex);
  const positions = [...Array.from({ length: 10 }, (_, i) => i + 1), 0];
  const gaps = [result.startingGap, ...result.rows.map(row => row.gap)];
  const extent = Math.max(10, ...gaps.map(Math.abs));
  const x = (i: number) => 50 + i / state.sessions.length * 620;
  const y = (v: number) => 130 - v / extent * 90;
  const sign = (n: number) => n > 0 ? `+${n}` : String(n);
  const leader = (r: ReturnType<typeof runInResult>) => r.leader === "tie" ? zh ? "同分，待判定" : "Tied; countback needed" : `${r.leader.toUpperCase()} ${zh ? "积分领先" : "ahead on points"}`;
  function changeSession(index: number, field: "a" | "b", value: number) {
    clear(); setState(old => { const next = cloneRunIn(old), row = next.sessions[index]; row[field] = value;
      if (value !== 0 && row.a === row.b) row[field === "a" ? "b" : "a"] = 0;
      return next; });
  }
  function download(csv: boolean) {
    clear(); const content = csv ? runInCsv(state) : runInNotes(state, zh, pinned);
    try { saveBrowserFile(content, csv ? "season-run-in.csv" : "season-run-in.md", csv ? "text/csv;charset=utf-8" : "text/markdown;charset=utf-8"); setMessage(zh ? "已准备下载。" : "Download prepared."); }
    catch { setFallback(content); setMessage(zh ? "下载未完成，请复制下方内容保存。" : "Download unavailable. Copy the record below."); }
  }
  async function share() {
    const token = ++copyToken.current, url = `${siteUrl}${zh ? "/zh" : ""}/formula-1/season-run-in${runInHash(state)}`;
    setFallback("");
    try { await navigator.clipboard.writeText(url); if (token === copyToken.current) setMessage(zh ? "方案链接已复制。" : "Scenario link copied."); }
    catch { if (token === copyToken.current) { setFallback(url); setMessage(zh ? "请复制下方方案链接。" : "Copy the scenario link below."); } }
  }
  return <div className={s.lab} data-testid="run-in-lab">
    <div className={s.presetRow} role="group" aria-label={zh ? "载入示例" : "Load an example"}>{runInPresets.map((preset, i) => <button type="button" key={i} disabled={!ready} onClick={() => load(preset)}>{(zh ? ["三站追分", "末站同分", "提前锁定", "刚好能追平"] : ["Three-race chase", "Final-race tie", "Already out of reach", "Exactly within reach"])[i]}</button>)}</div>
    <p className={s.note}>{zh ? "A、B 是可编辑积分的两位示例车手。每场名次代表你的假设；0 分可同时选择，相同的有效名次会把另一位改为 0 分。" : "A and B are example contenders with editable starting points. Positions are your assumptions. Both may score zero; assigning an occupied position resets the other driver to zero."}</p>
    <form className={s.pointsForm} noValidate onSubmit={event => { event.preventDefault(); clear();
      if (!draft.every(v => /^\d{1,4}$/.test(v) && Number(v) <= 1000)) { setError(zh ? "请填写 0–1000 的整数；当前结果保持不变。" : "Enter whole numbers from 0–1000. Previous results retained."); return; }
      setState(old => ({ ...old, points: [Number(draft[0]), Number(draft[1])] })); setError("");
    }}>{["A", "B"].map((driver, i) => <label key={driver}>{driver} {zh ? "起始积分" : "starting points"}<input type="number" min={0} max={1000} step={1} value={draft[i]} disabled={!ready} aria-invalid={!!error} aria-describedby="run-in-error" onChange={event => { clear(); setError(""); setDraft(old => old.map((v, j) => j === i ? event.target.value : v)); }}/></label>)}<button type="submit" disabled={!ready}>{zh ? "应用积分" : "Apply points"}</button></form>
    <p id="run-in-error" role="status" className={s.note}>{error || (draft.some((v, i) => v !== String(state.points[i])) ? zh ? "积分输入尚未应用。以下结果使用已应用的积分。" : "Point edits are unapplied. Results use the applied points." : "")}</p>
    <div className={s.scoreboard} aria-live="polite"><div><span>{zh ? "当前方案结果" : "PROJECTED RESULT"}</span><h3>{leader(result)}</h3><p><b>A {result.totalA}</b><span> / </span><b>B {result.totalB}</b></p></div><div><span>A − B</span><strong>{sign(result.gap)}</strong><p>{zh ? "正数 A 领先；负数 B 领先。" : "Positive favours A; negative favours B."}</p></div><div><span>{zh ? "剩余最高可得 / 每人" : "MAX AVAILABLE / EACH"}</span><strong>{result.cap}</strong><p>{result.initiallyLocked ? `${result.initiallyLocked.toUpperCase()} ${zh ? "在起点已确保积分领先。" : "is already beyond reach on points."}` : zh ? "同分仍可能涉及历史名次比较。" : "A points tie may still require countback."}</p></div></div>
    <h3 id="run-in-sessions-title" tabIndex={-1} data-reading-section="">{zh ? "逐场写下你的预测" : "Write the run-in, one session at a time"}</h3>
    <ol className={s.sessionList}>{state.sessions.map((row, i) => <li key={i}><span className={s.sessionNumber}>{String(i + 1).padStart(2, "0")}</span><label>{zh ? "比赛类型" : "Session type"} {i + 1}<select value={row.kind} disabled={!ready} onChange={event => { clear(); const kind = event.target.value as SessionKind; setState(old => ({ ...old, sessions: old.sessions.map((r, j) => j === i ? { ...r, kind } : r) })); }}><option value="race">{zh ? "正赛 / 25 分" : "Race / 25 pts"}</option><option value="sprint">{zh ? "冲刺 / 8 分" : "Sprint / 8 pts"}</option></select></label>{(["a", "b"] as const).map(driver => <label key={driver}>{driver.toUpperCase()} {zh ? "名次" : "position"} {i + 1}<select value={row[driver]} disabled={!ready} onChange={event => changeSession(i, driver, Number(event.target.value))}><option value={0}>{zh ? "0 分" : "Zero points"}</option>{Array.from({ length: 22 }, (_, p) => <option key={p} value={p + 1}>P{p + 1}</option>)}</select></label>)}<p className={s.sessionGain}>A +{result.rows[i].gainA}<br/>B +{result.rows[i].gainB}</p><button type="button" disabled={!ready || state.sessions.length === 1} aria-label={`${zh ? "删除第" : "Remove session"} ${i + 1}${zh ? "场" : ""}`} onClick={() => { clear(); setState(old => ({ ...old, sessions: old.sessions.filter((_, j) => j !== i) })); setSelected(0); }}>{zh ? "删除" : "Remove"}</button></li>)}</ol>
    <div className={s.actions}>{(["race", "sprint"] as const).map(kind => <button type="button" key={kind} disabled={!ready || state.sessions.length >= 8} onClick={() => { clear(); setState(old => ({ ...old, sessions: [...old.sessions, { kind, a: 2, b: 1 }] })); }}>{zh ? "添加" : "Add"} {kind === "race" ? zh ? "正赛" : "race" : zh ? "冲刺赛" : "sprint"}</button>)}<span>{state.sessions.length} / 8</span></div>
    <div className={s.trajectory}><h3>{zh ? "分差怎样走到终点？" : "How does the gap reach the flag?"}</h3><div className={s.chartScroll} role="region" tabIndex={0} aria-label={zh ? "分差轨迹，可横向滚动" : "Points trajectory, horizontally scrollable"}><svg viewBox="0 0 720 270" role="img" aria-labelledby="run-in-chart-title run-in-chart-desc"><title id="run-in-chart-title">{zh ? "A 减 B 的逐场累计分差" : "Cumulative points gap: A minus B"}</title><desc id="run-in-chart-desc">{zh ? "每场后的精确积分和剩余上限见下表。上半区 A 领先，下半区 B 领先。" : "Exact scores and remaining caps follow in the table. A leads above zero; B leads below."}</desc><line x1="50" x2="670" y1="130" y2="130"/><text x="8" y="43">+{extent}</text><text x="15" y="134">0</text><text x="8" y="224">−{extent}</text><polyline points={gaps.map((v, i) => `${x(i)},${y(v)}`).join(" ")}/>{gaps.map((v, i) => <g key={i}><circle cx={x(i)} cy={y(v)} r="5"/><text x={x(i)} y={y(v) - 13} textAnchor="middle">{sign(v)}</text><text x={x(i)} y="255" textAnchor="middle">{i === 0 ? zh ? "起点" : "Start" : i}</text></g>)}</svg></div><p className={s.note}>{zh ? "窄屏可横向滚动图表；下表保留每场的精确数字。" : "On narrow screens, scroll the chart horizontally. Exact session figures follow in the table."}</p></div>
    <div className={s.tableWrap} role="region" tabIndex={0} aria-label={zh ? "逐场积分，可横向滚动" : "Session scores, horizontally scrollable"}><table><caption>{zh ? `起点 A ${state.points[0]} / B ${state.points[1]}；按上方顺序计算。` : `Start A ${state.points[0]} / B ${state.points[1]}; calculated in the order above.`}</caption><thead><tr>{(zh ? ["场次", "A 累计", "B 累计", "A − B", "其后每人上限", "积分领先能否再变"] : ["Session", "A total", "B total", "A − B", "Max left each", "Can the points lead change?"]).map(v => <th scope="col" key={v}>{v}</th>)}</tr></thead><tbody>{result.rows.map(row => <tr key={row.index}><th scope="row">{row.index + 1} / {row.kind === "race" ? zh ? "正赛" : "Race" : zh ? "冲刺" : "Sprint"}</th><td>{row.totalA}</td><td>{row.totalB}</td><td>{sign(row.gap)}</td><td>{row.remaining}</td><td>{row.locked ? `${row.locked.toUpperCase()} ${zh ? "已确保领先" : "beyond reach"}` : row.remaining === 0 ? zh ? "同分，待判定" : "Tied; countback needed" : zh ? "仍有变化空间" : "Still open"}</td></tr>)}</tbody></table></div>
    <section className={s.matrixSection} aria-labelledby="run-in-matrix-title"><p className="eyebrow">WHAT IF / {zh ? "只改一场" : "CHANGE ONE SESSION"}</p><h3 id="run-in-matrix-title" tabIndex={-1} data-reading-section="">{zh ? "这一场，需要什么结果？" : "What does this session need to deliver?"}</h3><label>{zh ? "选择要推演的场次" : "Session to vary"}<select value={activeIndex} disabled={!ready} onChange={event => { clear(); setSelected(Number(event.target.value)); }}>{state.sessions.map((r, i) => <option key={i} value={i}>{i + 1} / {r.kind === "race" ? zh ? "正赛" : "Race" : zh ? "冲刺" : "Sprint"}</option>)}</select></label><p>{zh ? "其余场次保持当前预测。行是 A，列是 B；数字是最终 A − B 分差。点击一个格子，把它带回方案。P11–P22 与 0 分在积分计算中相同；同名次格不可选。" : "All other sessions keep your current assumptions. Rows are A, columns B; cells show the final A − B gap. Select a cell to apply it. P11–P22 share the zero-point outcome; equal classified positions are unavailable."}</p><div className={s.tableWrap} role="region" tabIndex={0} aria-label={zh ? "单场结果矩阵，可横向滚动" : "Single-session result matrix, horizontally scrollable"}><table className={s.matrix}><caption>{zh ? `第 ${activeIndex + 1} 场 / 上限 ${sessionCap(state.sessions[activeIndex].kind)} 分` : `Session ${activeIndex + 1} / maximum ${sessionCap(state.sessions[activeIndex].kind)} points`}</caption><thead><tr><th scope="col">A ↓ / B →</th>{positions.map(p => <th scope="col" key={p}>{p ? `P${p}` : "0"}</th>)}</tr></thead><tbody>{matrix.map((row, ai) => <tr key={ai}><th scope="row">{positions[ai] ? `P${positions[ai]}` : "0"}</th>{row.map((gap, bi) => <td key={bi}>{gap === null ? <span aria-label={zh ? "相同名次不可用" : "Duplicate position unavailable"}>—</span> : <button type="button" disabled={!ready} data-lead={gap === 0 ? "tie" : gap > 0 ? "a" : "b"} aria-label={`A ${positions[ai] || (zh ? "0 分" : "zero")}, B ${positions[bi] || (zh ? "0 分" : "zero")}; ${zh ? "最终分差" : "final gap"} ${sign(gap)}`} onClick={() => { clear(); setState(old => ({ ...old, sessions: old.sessions.map((r, j) => j === activeIndex ? { ...r, a: positions[ai], b: positions[bi] } : r) })); }}>{sign(gap)}</button>}</td>)}</tr>)}</tbody></table></div><p className={s.note}>{zh ? "这些格子枚举的是结果组合，没有为任何组合赋予概率。" : "These cells enumerate outcomes. No probability is assigned to any cell."}</p></section>
    <section className={s.comparison} aria-labelledby="run-in-compare-title"><h3 id="run-in-compare-title">{zh ? "保留一条基线，再改另一条路。" : "Keep a reference. Try another route."}</h3><div className={s.actions}><button type="button" disabled={!ready} onClick={() => { clear(); setPinned(cloneRunIn(state)); }}>{zh ? "固定当前方案" : "Pin current scenario"}</button>{pinned ? <button type="button" onClick={() => { clear(); setPinned(null); }}>{zh ? "移除固定方案" : "Clear reference"}</button> : null}</div>{pinned && reference ? <div><p>{zh ? "固定方案" : "Pinned reference"}: A {reference.totalA} / B {reference.totalB} · {leader(reference)}</p><p>{zh ? "当前方案相对固定方案的分差变化" : "Change in final gap versus reference"}: <b>{sign(result.gap - reference.gap)}</b></p><details><summary>{zh ? "查看固定方案的所有假设" : "Inspect every pinned assumption"}</summary><pre>{runInNotes(pinned, zh)}</pre></details></div> : <p>{zh ? "固定方案暂存在当前页面；下载记录会同时包含它的全部参数。" : "The reference lasts on this page. The Markdown record includes all of its inputs."}</p>}</section>
    <div className={s.actions}><button type="button" disabled={!ready} onClick={() => void share()}>{zh ? "分享当前方案" : "Share current scenario"}</button><button type="button" disabled={!ready} onClick={() => download(false)}>{zh ? "下载推演记录" : "Download notes"}</button><button type="button" disabled={!ready} onClick={() => download(true)}>{zh ? "下载逐场 CSV" : "Download session CSV"}</button><Link href={`${zh ? "" : "/zh"}/formula-1/season-run-in${runInHash(state)}`}>{zh ? "English · 保留当前方案" : "中文 · keep current settings"} ↗</Link></div>
    <p role="status" className={s.note}>{message}</p>{fallback ? <label>{zh ? "可复制的内容" : "Content to copy"}<textarea readOnly value={fallback} rows={7} onFocus={event => event.currentTarget.select()}/></label> : null}
    <noscript><p>{zh ? "以下展示默认方案及其完整积分表。启用 JavaScript 后可编辑、比较和导出。" : "The default scenario and full scores remain readable here. Enable JavaScript to edit, compare and export."}</p></noscript>
  </div>;
}
