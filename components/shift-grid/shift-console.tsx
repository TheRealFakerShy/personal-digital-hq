"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { shiftCases, shiftGridPath, shiftIds, type ShiftCase, type ShiftId } from "@/lib/shift-grid";
import { blankShift, decodeShift, encodeShift, shiftCsv, shiftFinish, shiftIssue, shiftStarts, solveShift, type ShiftIssue, type ShiftPlan } from "@/lib/shift-grid-model";
import type { Locale } from "@/lib/site";
import styles from "./shift-grid.module.css";

const storageKey = "ronaldoli-shift-grid-v1";
type Records = Partial<Record<ShiftId, number>>;
type Boards = Partial<Record<ShiftId, ShiftPlan>>;
type Board = { id: ShiftId; plan: ShiftPlan };
const initial: Board = { id: "pit", plan: blankShift(shiftCases.pit) };

function readSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    const board = typeof raw?.board === "string" ? decodeShift(raw.board) : null;
    const records: Records = {};
    const boards: Boards = {};
    for (const id of shiftIds) {
      const finish = raw?.records?.[id];
      if (Number.isInteger(finish) && finish > 0 && finish <= shiftCases[id].horizon) records[id] = finish;
      const entry = raw?.boards?.[id];
      const saved = typeof entry === "string" ? decodeShift(entry) : null;
      if (saved?.id === id) boards[id] = saved.plan;
    }
    if (board && !boards[board.id]) boards[board.id] = board.plan;
    return { board, boards, records };
  } catch { return { board: null, boards: {}, records: {} }; }
}

function shiftUrl(board: Board, locale: Locale) {
  return (locale === "zh" ? "/zh" : "") + shiftGridPath + "?board=" + encodeShift(board.id, board.plan) + "#shift-console";
}

function describeIssue(issue: ShiftIssue, puzzle: ShiftCase, locale: Locale) {
  const zh = locale === "zh";
  const other = issue.other === undefined ? "" : puzzle.tasks[issue.other].title[locale];
  switch (issue.kind) {
    case "window": return zh ? "超出任务的可用时间窗。" : "This would fall outside the job’s time window.";
    case "closure": {
      const name = puzzle.closures[issue.closure!].title[locale];
      return zh ? `这段时间因「${name}」不可用。` : `This time is reserved for ${name.toLowerCase()}.`;
    }
    case "overlap": return zh ? `和「${other}」在同一工位重叠。` : `This overlaps ${other} on the same station.`;
    case "after": return zh ? `须等「${other}」做完。` : `This must wait until ${other} finishes.`;
    case "before": return zh ? `须在「${other}」开始前做完。` : `This must finish before ${other} starts.`;
  }
}

export function ShiftConsole({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [board, setBoard] = useState(initial);
  const [records, setRecords] = useState<Records>({});
  const [boards, setBoards] = useState<Boards>({});
  const [ready, setReady] = useState(false);
  const [taskIndex, setTaskIndex] = useState(0);
  const [start, setStart] = useState(0);
  const [past, setPast] = useState<ShiftPlan[]>([]);
  const [message, setMessage] = useState("");
  const [share, setShare] = useState("");
  const [tick, setTick] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { id, plan } = board;
  const puzzle = shiftCases[id];
  const task = puzzle.tasks[taskIndex];
  const optimum = useMemo(() => solveShift(puzzle), [puzzle]);
  const legal = useMemo(() => new Set(shiftStarts(puzzle, plan, taskIndex)), [puzzle, plan, taskIndex]);
  const placed = plan.filter(value => value !== null).length;
  const done = placed === plan.length;
  const finish = shiftFinish(puzzle, plan);
  const visibleTick = tick !== null ? Math.min(tick, finish) : null;
  const playing = isPlaying && visibleTick !== finish;
  const movementLabel = zh ? "用时" : "Duration";

  useEffect(() => {
    const job = requestAnimationFrame(() => {
      const saved = readSaved();
      const params = new URLSearchParams(location.search);
      const loaded = decodeShift(params.get("board"));
      const fallback = saved.board ?? initial;
      const fromCaseList = shiftIds.find(id => id === params.get("puzzle"));
      const next = loaded ?? (fromCaseList
        ? { id: fromCaseList, plan: saved.boards[fromCaseList] ?? blankShift(shiftCases[fromCaseList]) }
        : fallback);
      setBoard(next);
      setBoards(saved.boards);
      setRecords(saved.records);
      setStart(next.plan[0] ?? shiftCases[next.id].tasks[0].release);
      if (params.has("board") && !loaded) setMessage(zh ? "链接里的排程无效，已打开可用关卡。" : "The shared schedule was invalid. An available puzzle is open.");
      setReady(true);
    });
    return () => cancelAnimationFrame(job);
  }, [zh]);

  useEffect(() => {
    if (!playing) return;
    const job = setInterval(() => setTick(previous => Math.min(finish, (previous ?? 0) + 1)), 560);
    return () => clearInterval(job);
  }, [playing, finish]);

  function save(nextBoard: Board, nextRecords: Records) {
    const nextBoards = { ...boards, [nextBoard.id]: nextBoard.plan };
    setBoards(nextBoards);
    const entryList = shiftIds.flatMap(id => {
      const plan = nextBoards[id];
      return plan ? [[id, encodeShift(id, plan)]] : [];
    });
    try { localStorage.setItem(storageKey, JSON.stringify({ board: encodeShift(nextBoard.id, nextBoard.plan), boards: Object.fromEntries(entryList), records: nextRecords })); }
    catch {}
    const url = new URL(location.href);
    if (url.searchParams.has("board") || url.searchParams.has("puzzle")) {
      url.searchParams.delete("board");
      url.searchParams.delete("puzzle");
      history.replaceState(history.state, "", url);
    }
  }

  function chooseTask(index: number, nextPlan = plan, nextPuzzle: ShiftCase = puzzle) {
    setTaskIndex(index);
    setStart(nextPlan[index] ?? nextPuzzle.tasks[index].release);
  }

  function openCase(nextId: ShiftId) {
    const nextPuzzle = shiftCases[nextId];
    const next = { id: nextId, plan: boards[nextId] ?? blankShift(nextPuzzle) };
    setBoard(next);
    chooseTask(0, next.plan, nextPuzzle);
    setPast([]);
    setTick(null);
    setIsPlaying(false);
    setMessage("");
    setShare("");
    save(next, records);
  }

  function update(next: ShiftPlan, remember = true) {
    const nextBoard = { id, plan: next };
    let nextRecords = records;
    if (next.every(value => value !== null)) {
      const time = shiftFinish(puzzle, next);
      if (records[id] === undefined || time < records[id]!) nextRecords = { ...records, [id]: time };
    }
    if (remember) setPast(previous => [...previous.slice(-29), plan]);
    setBoard(nextBoard);
    setRecords(nextRecords);
    setIsPlaying(false);
    setTick(null);
    setShare("");
    save(nextBoard, nextRecords);
  }

  function place(at: number) {
    if (!ready) return;
    const issue = shiftIssue(puzzle, plan, taskIndex, at);
    if (issue) {
      setMessage(describeIssue(issue, puzzle, locale));
      return;
    }
    const next = [...plan];
    next[taskIndex] = at;
    update(next);
    const following = next.findIndex(value => value === null);
    if (following !== -1) chooseTask(following, next);
    else setStart(at);
    const name = task.title[locale], end = at + task.duration;
    setMessage(following === -1
      ? (zh ? "交接完成。可以回放，也可以继续缩短用时。" : "Shift complete. Replay it or try to finish sooner.")
      : (zh ? `「${name}」已排在 ${at}–${end}。` : `${name} scheduled from ${at} to ${end}.`));
  }

  function removeTask() {
    const next = [...plan];
    next[taskIndex] = null;
    update(next);
    setStart(task.release);
    setMessage("");
  }

  function undo() {
    const previous = past.at(-1);
    if (!previous) return;
    update(previous, false);
    setPast(past.slice(0, -1));
    chooseTask(taskIndex, previous);
    setMessage("");
  }

  function hint() {
    const solution = solveShift(puzzle, plan);
    if (solution) {
      const unplaced = solution.plan.map((time, index) => ({ time, index })).filter(item => plan[item.index] === null).sort((a, b) => a.time - b.time)[0];
      if (!unplaced) {
        setMessage(zh ? `这张表在第 ${finish} 格完工。整关最快为 ${optimum?.finish} 格。` : `This shift finishes at ${finish}. The board’s best finish is ${optimum?.finish}.`);
        return;
      }
      chooseTask(unplaced.index);
      setStart(unplaced.time);
      const name = puzzle.tasks[unplaced.index].title[locale];
      setMessage(zh ? `试把「${name}」排在第 ${unplaced.time} 格开始。保留现有安排，最快第 ${solution.finish} 格完工。` : `Try starting ${name} at ${unplaced.time}. Keeping your placements, the earliest finish is ${solution.finish}.`);
      return;
    }
    const unlock = plan.findIndex((value, index) => value !== null && solveShift(puzzle, plan.map((item, i) => i === index ? null : item)));
    if (unlock >= 0) {
      chooseTask(unlock);
      const name = puzzle.tasks[unlock].title[locale];
      setMessage(zh ? `保留现有安排已经无法完工。试着移除或提前「${name}」。` : `The remaining jobs do not fit as placed. Try removing or rescheduling ${name}.`);
    } else {
      setMessage(zh ? "须重排不止一项任务。用撤销回到较早的安排，或从头排一次。" : "Several jobs need a new slot. Undo to an earlier plan or start fresh.");
    }
  }

  async function shareBoard() {
    const href = new URL(shiftUrl(board, locale), location.origin).href;
    setShare(href);
    setMessage(zh ? "用下方链接打开当前排程。" : "Use the link below to open this schedule.");
    try { await navigator.clipboard.writeText(href); } catch {}
  }

  function playFrom(next: number) {
    setTick(next);
    setIsPlaying(true);
  }

  const gridStyle = { "--shift-slots": puzzle.horizon } as CSSProperties;

  return <section id="shift-console" className={styles.console} aria-labelledby="shift-console-title">
    <header className={styles.consoleHead}>
      <div><h2 id="shift-console-title">{puzzle.title[locale]}</h2><p>{puzzle.briefing[locale]}</p></div>
      <label>{zh ? "关卡" : "Puzzle"}
        <select disabled={!ready} value={id} onChange={event => openCase(event.target.value as ShiftId)}>
          {shiftIds.map(key => <option key={key} value={key}>{records[key] === undefined ? "" : "✓ "}{shiftCases[key].title[locale]}</option>)}
        </select>
      </label>
    </header>
    <div className={styles.metrics}>
      <div><span>{zh ? "已排任务" : "Scheduled jobs"}</span><strong>{placed}/{plan.length}</strong></div>
      <div><span>{zh ? "当前最晚结束" : "Latest placed finish"}</span><strong>{finish}</strong></div>
      <div><span>{zh ? "理论最早完工" : "Earliest possible finish"}</span><strong>{optimum?.finish ?? "—"}</strong></div>
      <div><span>{zh ? "本机最好成绩" : "Best on this device"}</span><strong>{records[id] ?? "—"}</strong></div>
    </div>
    <div className={styles.workbench}>
      <div className={styles.taskPicker} aria-label={zh ? "选择任务" : "Choose a job"}>
        {puzzle.tasks.map((job, index) => <button type="button" key={job.title.en} aria-pressed={taskIndex === index} disabled={!ready}
          onClick={() => { chooseTask(index); setMessage(""); }}>
          <span><strong><i>{index + 1}</i>{job.title[locale]}</strong><small>{puzzle.lanes[job.lane][locale]} · {movementLabel} {job.duration} · {job.release}–{job.due}</small></span>
          <span>{plan[index] === null ? "—" : `${plan[index]}–${plan[index]! + job.duration}`}</span>
        </button>)}
      </div>
      <div className={styles.timeline} aria-label={zh ? "三个工位的时间轴" : "Three-station timeline"}>
        <div className={styles.boardScroll} tabIndex={0} role="region" aria-label={zh ? "调度表，可横向滚动" : "Schedule grid, scroll to see all slots"}>
          <div className={styles.board} style={gridStyle}>
            <div className={styles.axis} aria-hidden="true"><span>{zh ? "时段" : "Slot"}</span>{Array.from({ length: puzzle.horizon }, (_, time) => <span key={time}>{time}</span>)}</div>
            {puzzle.lanes.map((lane, laneIndex) => <div className={styles.lane} key={lane.en}>
              <strong>{lane[locale]}</strong>
              {Array.from({ length: puzzle.horizon }, (_, time) => {
                const jobIndex = plan.findIndex((value, index) => value !== null && puzzle.tasks[index].lane === laneIndex && value <= time && time < value + puzzle.tasks[index].duration);
                const closure = puzzle.closures.find(block => block.lane === laneIndex && block.start <= time && time < block.end);
                const job = jobIndex >= 0 ? puzzle.tasks[jobIndex] : null;
                const isStart = job !== null && plan[jobIndex] === time;
                const cue = job ? job.title[locale] : closure ? closure.title[locale] : (zh ? "空档" : "Open");
                const inLane = task.lane === laneIndex;
                return <button type="button" key={time} tabIndex={-1} disabled={!ready || !inLane} aria-label={`${lane[locale]} · ${time} · ${cue}`}
                  data-blocked={!!closure} data-job={job ? jobIndex : undefined} data-legal={inLane && legal.has(time)} data-tick={visibleTick === time}
                  title={cue} onClick={() => place(time)}>
                  {closure ? "×" : isStart ? jobIndex + 1 : job ? "·" : inLane && legal.has(time) ? "+" : ""}
                </button>;
              })}
            </div>)}
          </div>
        </div>
        <p className={styles.legend}>{zh ? "＋ 可放置　× 工位占用　数字对应已排任务" : "+ available start · × station closed · number marks a placed job"}</p>
        <div className={styles.editor} aria-label={zh ? "任务操作" : "Job controls"}>
          <div><h3>{task.title[locale]}</h3><p>{task.after.length ? (zh ? "须先完成 " : "After ") + task.after.map(index => puzzle.tasks[index].title[locale]).join(zh ? "、" : ", ") : (zh ? "可在时间窗内独立开始" : "Can start independently within its window")}</p></div>
          <div className={styles.placeControls}>
            <label>{zh ? "起始时段" : "Start slot"}
              <select disabled={!ready} value={start} onChange={event => setStart(Number(event.target.value))}>
                {Array.from({ length: puzzle.horizon }, (_, time) => <option key={time} value={time}>{time}</option>)}
              </select>
            </label>
            <button type="button" disabled={!ready} onClick={() => place(start)}>{zh ? "放置任务" : "Place job"}</button>
            <button type="button" disabled={!ready || plan[taskIndex] === null} onClick={removeTask}>{zh ? "移除任务" : "Remove job"}</button>
          </div>
        </div>
        <ul className={styles.closures}>{puzzle.closures.map(block => <li key={block.title.en}>{puzzle.lanes[block.lane][locale]} {block.start}–{block.end} · {block.title[locale]}</li>)}</ul>
      </div>
    </div>
    <div className={styles.actions}>
      <button type="button" disabled={!ready} onClick={hint}>{zh ? "提示下一步" : "Hint"}</button>
      <button type="button" disabled={!ready || !past.length} onClick={undo}>{zh ? "撤销" : "Undo"}</button>
      <button type="button" disabled={!ready || !placed} onClick={() => { update(blankShift(puzzle)); chooseTask(0, blankShift(puzzle)); setMessage(""); }}>{zh ? "清空调度表" : "Clear board"}</button>
      <button type="button" disabled={!ready || !done} onClick={() => playing ? setIsPlaying(false) : playFrom(visibleTick === finish ? 0 : visibleTick ?? 0)}>
        {playing ? (zh ? "暂停回放" : "Pause replay") : (zh ? "回放排程" : "Replay schedule")}
      </button>
      {visibleTick !== null && <output>{visibleTick}/{finish}</output>}
      <button type="button" disabled={!ready} onClick={() => void shareBoard()}>{zh ? "分享排程" : "Share schedule"}</button>
      <button type="button" disabled={!ready || !placed} onClick={() => saveBrowserFile(shiftCsv(puzzle, plan, locale), `shift-grid-${id}.csv`, "text/csv;charset=utf-8")}>{zh ? "导出 CSV" : "Export CSV"}</button>
      <LanguageLink href={shiftUrl(board, zh ? "en" : "zh")} zh={zh}>{zh ? "Continue in English" : "用中文继续"}</LanguageLink>
    </div>
    <p className={styles.status} role="status">{message}</p>
    {share && <label className={styles.share}>{zh ? "排程链接" : "Schedule link"}<input value={share} readOnly onFocus={event => event.currentTarget.select()} /></label>}
    {done && <details className={styles.result} open>
      <summary>{zh ? `排程完成 · 第 ${finish} 格` : `Shift complete · finish at ${finish}`}</summary>
      <ul>{plan.map((value, index) => ({ start: value!, index })).sort((a, b) => a.start - b.start).map(({ start: when, index }) =>
        <li key={index}><span>{when}–{when + puzzle.tasks[index].duration}</span>{puzzle.tasks[index].title[locale]}</li>)}</ul>
    </details>}
    {done && optimum && <details className={styles.result}>
      <summary>{zh ? `对照一张最短排程 · 相差 ${finish - optimum.finish} 格` : `Compare a shortest schedule · ${finish - optimum.finish} slots apart`}</summary>
      <div className={styles.resultTable} role="region" tabIndex={0} aria-label={zh ? "两张排程对照" : "Two schedules compared"}>
        <table>
          <thead><tr><th scope="col">{zh ? "任务" : "Job"}</th><th scope="col">{zh ? "你的排程" : "Your shift"}</th><th scope="col">{zh ? "一种最短排程" : "One shortest shift"}</th></tr></thead>
          <tbody>{puzzle.tasks.map((job, index) => <tr key={job.title.en}>
            <th scope="row">{job.title[locale]}</th><td>{plan[index]}–{plan[index]! + job.duration}</td><td>{optimum.plan[index]}–{optimum.plan[index] + job.duration}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>}
    <p className={styles.related}><Link href={(zh ? "/zh" : "") + puzzle.related.href}>{puzzle.related.title[locale]} ↗</Link></p>
    <noscript><p>{zh ? "下方可阅读全部关卡。启用脚本即可排程和求提示。" : "Read all puzzles below. Enable JavaScript to schedule jobs and ask for hints."}</p></noscript>
  </section>;
}
