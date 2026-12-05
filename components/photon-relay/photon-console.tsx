"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { decodePhoton, encodePhoton, nearestPhoton, paintPhoton, photonBoardKey, photonChapters, photonCSV, photonDaily, photonMask, photonPath, photonSolutions, photonStart, photonSVG, photonTurnLimit, seededPhoton, tracePhoton, turnPhoton, type PhotonBoard, type PhotonSession, type PhotonTool } from "@/lib/photon-relay";
import type { Locale } from "@/lib/site";
import { PhotonBoardView } from "./photon-board";
import styles from "./photon.module.css";

type SavedPuzzle = { name: string; code: string };
type PhotonRecord = { key: string; clean: number | null; guided: number | null };
const initial = photonStart(photonChapters[0].board), storageKey = "ronaldoli-photon-relay-v1";
function readShelf(input: unknown): SavedPuzzle[] { return Array.isArray(input) ? input.slice(0, 6).filter((v): v is SavedPuzzle => !!v && typeof v.name === "string" && v.name.length <= 40 && !!decodePhoton(v.code)) : []; }
function readRecords(input: unknown): PhotonRecord[] { const valid = (n: unknown) => n === null || (typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= photonTurnLimit); return Array.isArray(input) ? input.slice(0, 64).filter((v): v is PhotonRecord => !!v && typeof v.key === "string" && v.key.length <= 1800 && valid(v.clean) && valid(v.guided)) : []; }
export function PhotonConsole({ locale }: { locale: Locale }) {
  const zh = locale === "zh", [session, setSession] = useState<PhotonSession>(initial), [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false), [tool, setTool] = useState<PhotonTool>("mirror"), [direction, setDirection] = useState(1);
  const [playing, setPlaying] = useState(false), [fullscreen, setFullscreen] = useState(false), [hint, setHint] = useState<number | null>(null);
  const [past, setPast] = useState<PhotonSession[]>([]), [future, setFuture] = useState<PhotonSession[]>([]);
  const [shelf, setShelf] = useState<SavedPuzzle[]>([]), [records, setRecords] = useState<PhotonRecord[]>([]);
  const [name, setName] = useState(""), [input, setInput] = useState(""), [seed, setSeed] = useState("light-in-transit"), [day, setDay] = useState("");
  const [shared, setShared] = useState(""), [message, setMessage] = useState("");
  const bridge = useRef<HTMLDivElement>(null), persistence = useRef({ code: encodePhoton(initial), shelf: [] as SavedPuzzle[], records: [] as PhotonRecord[] });
  const { board } = session, mask = photonMask(session), code = encodePhoton(session), key = photonBoardKey(board);
  const trace = useMemo(() => tracePhoton(board, mask), [board, mask]), solutions = useMemo(() => photonSolutions(board), [board]);
  const reference = useMemo(() => nearestPhoton(solutions, board.initial), [solutions, board.initial]);
  const chapter = photonChapters.findIndex(item => photonBoardKey(item.board) === key), dailyBoard = useMemo(() => day ? seededPhoton(day) : null, [day]);
  const title = chapter >= 0 ? photonChapters[chapter].title[locale] : dailyBoard && photonBoardKey(dailyBoard) === key ? (zh ? "每日光路" : "Daily relay") : (zh ? "自建 / 分享的布局" : "A custom / shared layout");
  const currentRecord = records.find(record => record.key === key), suffix = `?relay=${encodeURIComponent(code)}#photon-console`;
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      let saved: PhotonSession | null = null;
      try { const data = JSON.parse(localStorage.getItem(storageKey) ?? "null"); if (data?.version === 1) { saved = decodePhoton(data.current); setShelf(readShelf(data.shelf)); setRecords(readRecords(data.records)); } } catch { }
      const params = new URLSearchParams(location.search), linked = decodePhoton(params.get("relay")), level = params.get("level"), seed = params.get("seed");
      const selected = level && /^[0-7]$/.test(level) ? photonStart(photonChapters[Number(level)].board) : seed && /^[a-z0-9-]{1,24}$/.test(seed) ? photonStart(seededPhoton(seed)) : null;
      const next = linked ?? selected ?? saved ?? initial; setSession(next); setEditing(!next.board.sources.length || !next.board.targets.length); setDay(photonDaily()); setReady(true);
      if (params.has("relay") && !linked) setMessage(zh ? "这条光路无法读取，已打开可用布局。" : "This relay link could not be read. An available layout is open.");
    }); return () => cancelAnimationFrame(id);
  }, [zh]);
  useEffect(() => { persistence.current = { code, shelf, records }; }, [code, shelf, records]);
  useEffect(() => {
    if (!ready) return; let previous = "";
    const save = () => {
      const latest = persistence.current, payload = JSON.stringify({ version: 1, current: latest.code, shelf: latest.shelf, records: latest.records }); if (payload === previous) return;
      try { localStorage.setItem(storageKey, payload); } catch { setMessage(zh ? "浏览器未能保存，请复制链接或导出设置。" : "The browser could not save. Copy a link or export settings."); }
      const url = new URL(location.href); url.searchParams.set("relay", latest.code); url.searchParams.delete("level"); url.searchParams.delete("seed"); history.replaceState(history.state, "", url.pathname + url.search + url.hash); previous = payload;
    };
    const hidden = () => { if (document.hidden) save(); }, timer = setInterval(save, 250);
    window.addEventListener("pagehide", save); document.addEventListener("visibilitychange", hidden);
    return () => { clearInterval(timer); window.removeEventListener("pagehide", save); document.removeEventListener("visibilitychange", hidden); };
  }, [ready, zh]);
  useEffect(() => {
    if (!ready || !trace.complete) return;
    queueMicrotask(() => setRecords(previous => {
      const existing = previous.find(record => record.key === key), field = session.helped ? "guided" : "clean";
      if (existing?.[field] !== null && existing?.[field] !== undefined && existing[field]! <= session.frame) return previous;
      const next = { key, clean: existing?.clean ?? null, guided: existing?.guided ?? null, [field]: session.frame };
      return [next, ...previous.filter(record => record.key !== key)].slice(0, 64);
    }));
  }, [ready, trace.complete, key, session.frame, session.helped]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motionChoice === "reduced") { setPlaying(false); return; }
      setSession(value => ({ ...value, frame: Math.min(value.turns.length, value.frame + 1) }));
    }, 600); return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => { if (playing && session.frame === session.turns.length) { const id = requestAnimationFrame(() => setPlaying(false)); return () => cancelAnimationFrame(id); } }, [playing, session.frame, session.turns.length]);
  useEffect(() => { const changed = () => setFullscreen(document.fullscreenElement === bridge.current); document.addEventListener("fullscreenchange", changed); return () => document.removeEventListener("fullscreenchange", changed); }, []);
  function stop() { setPlaying(false); setHint(null); setShared(""); setMessage(""); }
  function restore(next: PhotonSession) { stop(); setSession(next); setPast([]); setFuture([]); setEditing(!next.board.sources.length || !next.board.targets.length); }
  function load(b: PhotonBoard) { restore(photonStart(b)); }
  function seek(frame: number) { stop(); setSession({ ...session, frame }); }
  function rotate(index: number, guided = false) {
    if (!ready) return;
    if (session.frame >= photonTurnLimit) { setMessage(zh ? "已记录 200 次转动。请回到较早时刻分支，或重新开局。" : "This log has 200 turns. Branch from an earlier frame or restart."); return; }
    stop(); setSession({ ...turnPhoton(session, index), helped: session.helped || guided });
  }
  function layout(next: PhotonBoard) { stop(); setPast(values => [...values, session].slice(-24)); setFuture([]); setSession(photonStart(next)); }
  function clickCell(at: number) {
    if (editing) {
      const next = paintPhoton({ ...board, initial: mask }, at, tool, direction);
      if (!next) { setMessage(zh ? "布局上限：10 个光学元件、2 个光源、4 个目标、20 个阻挡格。请先移除一项。" : "Layout limits: 10 optical pieces, two sources, four targets and 20 blockers. Remove an item first."); return; }
      layout(next);
    } else {
      const index = board.pieces.findIndex(p => p.at === at);
      if (index >= 0) rotate(index); else setMessage(zh ? "点按反射镜或分束片来转动；编辑布局可以添加元件。" : "Click a mirror or splitter to rotate it. Edit the layout to add pieces.");
    }
  }
  function undoLayout(redo = false) {
    const stack = redo ? future : past, next = stack.at(-1); if (!next) return; stop();
    if (redo) { setFuture(stack.slice(0, -1)); setPast(values => [...values, session].slice(-24)); }
    else { setPast(stack.slice(0, -1)); setFuture(values => [...values, session].slice(-24)); }
    setSession(next);
  }
  function showHint() {
    const next = nearestPhoton(solutions, mask);
    if (!next || !next.turns.length) return;
    setPlaying(false); setHint(next.turns[0]); setSession({ ...session, helped: true });
    const at = board.pieces[next.turns[0]].at;
    setMessage(zh ? `可用的最短后续需要 ${next.distance} 次转动。先看元件 ${next.turns[0] + 1}：第 ${Math.floor(at / 8) + 1} 行、第 ${at % 8 + 1} 列。本次记录标为使用提示。` : `A shortest continuation needs ${next.distance} ${next.distance === 1 ? "turn" : "turns"}. Begin with piece ${next.turns[0] + 1}, row ${Math.floor(at / 8) + 1}, column ${at % 8 + 1}. This run is marked guided.`);
  }
  function replay() {
    if (!playing && (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motionChoice === "reduced")) { setMessage(zh ? "减少动态已开启，请用时间轴或前后一步查看回放。" : "Reduced motion is enabled. Use the timeline or single-step controls."); return; }
    if (!playing && session.frame === session.turns.length) setSession({ ...session, frame: 0 }); setPlaying(!playing);
  }
  async function expand() {
    try { if (document.fullscreenElement === bridge.current) await document.exitFullscreen(); else if (bridge.current?.requestFullscreen) await bridge.current.requestFullscreen(); else throw new Error("Fullscreen unavailable"); }
    catch { setMessage(zh ? "当前浏览器无法进入全屏，请继续使用页面棋盘。" : "Fullscreen is unavailable in this browser. Continue on the page board."); }
  }
  async function png() {
    const url = URL.createObjectURL(new Blob([photonSVG(board, mask)], { type: "image/svg+xml" }));
    try { const image = new Image(); image.src = url; await image.decode(); const canvas = document.createElement("canvas"); canvas.width = 1280; canvas.height = 1600; const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas unavailable"); ctx.drawImage(image, 0, 0, 1280, 1600); const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png")); if (!blob) throw new Error("PNG unavailable"); saveBrowserFile(blob, "photon-relay.png", "image/png"); }
    catch { setMessage(zh ? "PNG 未能导出，请使用 SVG 或设置 JSON。" : "PNG export failed. Use SVG or settings JSON."); } finally { URL.revokeObjectURL(url); }
  }
  function share(replay: boolean) {
    const value = encodePhoton(replay ? session : photonStart(board)), url = location.origin + (zh ? "/zh" : "") + photonPath + `?relay=${encodeURIComponent(value)}#photon-console`; setShared(url);
    void navigator.clipboard?.writeText(url).then(() => setMessage(zh ? (replay ? "回放链接已复制。" : "挑战链接已复制，从原始开局开始。") : (replay ? "Replay link copied." : "Challenge link copied from the original opening."))).catch(() => setMessage(zh ? "请复制下方链接。" : "Copy the link below."));
  }
  const incomplete = !board.sources.length || !board.targets.length, solvedCount = photonChapters.filter(item => records.some(r => r.key === photonBoardKey(item.board) && r.clean !== null)).length;
  return <section id="photon-console" className={styles.console} aria-labelledby="photon-console-title">
    <header className={styles.consoleHeader}><div><p className={styles.kicker}>{zh ? "一束光，接着往前" : "PASS THE LIGHT FORWARD"}</p><h2 id="photon-console-title">{title}</h2></div><span>{zh ? "独立通关" : "UNASSISTED"} {solvedCount} / 8</span></header>
    <fieldset className={styles.chooser} disabled={!ready}><legend className={styles.srOnly}>{zh ? "选择挑战" : "Choose a challenge"}</legend><label>{zh ? "八道关卡" : "Eight puzzles"}<select aria-label={zh ? "八道关卡" : "Eight puzzles"} value={chapter >= 0 ? chapter : "custom"} onChange={event => load(photonChapters[Number(event.target.value)].board)}><option value="custom" disabled>{zh ? "自建 / 分享的布局" : "Custom / shared layout"}</option>{photonChapters.map((item, i) => <option value={i} key={item.id}>{i + 1}. {item.title[locale]}</option>)}</select></label><button onClick={() => { const today = photonDaily(); setDay(today); load(seededPhoton(today)); }}>{zh ? "每日挑战（UTC）" : "Daily challenge (UTC)"}</button><button onClick={() => load(board)}>{zh ? "重新开局" : "Restart opening"}</button><button aria-pressed={editing} onClick={() => { stop(); setEditing(!editing); }}>{editing ? (zh ? "返回解谜" : "Return to puzzle") : (zh ? "编辑布局" : "Edit layout")}</button></fieldset>
    <div className={styles.bridge} ref={bridge}>
      <div className={styles.bridgeHeader}><span className={trace.complete ? styles.complete : styles.targetCount} data-testid="photon-targets">{trace.lit.length} / {board.targets.length} {zh ? "目标亮起" : "targets lit"}</span><span data-testid="photon-step">{session.frame} {zh ? "次转动" : session.frame === 1 ? "turn" : "turns"}</span><button disabled={!ready || editing} onClick={() => void expand()}>{fullscreen ? (zh ? "退出全屏" : "Exit fullscreen") : (zh ? "展开棋盘" : "Expand board")}</button></div>
      <PhotonBoardView board={board} mask={mask} trace={trace} locale={locale} hint={hint} playing={playing} ready={ready} onCell={clickCell}/>
      <div className={styles.bridgeFooter}><span>{trace.complete ? (zh ? "所有目标同时亮起。" : "Every target is lit together.") : trace.loop ? (zh ? "有光束进入回路。" : "A beam enters a loop.") : (zh ? "点按元件，寻找下一段光路。" : "Turn a piece and follow the next path.")}</span><div className={styles.actions}><button disabled={!ready || editing || !solutions.length || trace.complete} onClick={showHint}>{zh ? "提示下一步" : "Hint next turn"}</button>{hint !== null && <button onClick={() => rotate(hint, true)}>{zh ? `按提示转动 ${hint + 1}` : `Apply hint ${hint + 1}`}</button>}<button disabled={!session.frame} onClick={() => seek(session.frame - 1)}>{zh ? "撤销转动" : "Undo turn"}</button></div></div>
    </div>
    <p id="photon-keyboard" className={styles.help}>{zh ? "点按反射镜或分束片旋转。键盘：方向键移动，Enter / 空格执行；Home / End 移到行首或行末。分束片保留直行光，同时反射一条分支。" : "Click a mirror or splitter to rotate. Keyboard: arrows move, Enter / Space act, Home / End move to the row edges. A splitter keeps the straight beam and reflects a second branch."}</p>
    <div className={styles.metrics}><div><span>{zh ? "开局最少转动" : "Opening minimum"}</span><strong>{reference ? reference.distance : "—"}</strong></div><div><span>{zh ? "可行朝向组合" : "Winning arrangements"}</span><strong>{solutions.length}</strong></div><div><span>{zh ? "个人独立最好" : "Unassisted best"}</span><strong>{currentRecord?.clean ?? "—"}</strong></div><div><span>{zh ? "本次记录" : "This run"}</span><strong className={styles.recordType}>{session.helped ? (zh ? "使用提示" : "Guided") : (zh ? "独立尝试" : "Unassisted")}</strong></div></div>
    {trace.complete && <div className={styles.victory}><div><h3>{zh ? "光路接通了。" : "The relay is complete."}</h3><p>{zh ? `这段回放用了 ${session.frame} 次转动；开局参考最少 ${reference?.distance ?? 0} 次。你仍可回看、分支或分享。` : `This replay uses ${session.frame} ${session.frame === 1 ? "turn" : "turns"}; the opening reference is ${reference?.distance ?? 0}. Revisit it, branch or share the result.`}</p></div>{chapter >= 0 && <button onClick={() => load(photonChapters[(chapter + 1) % 8].board)}>{zh ? "进入下一关" : "Next puzzle"}</button>}</div>}
    <section className={styles.replay} aria-labelledby="photon-replay-title"><h3 id="photon-replay-title">{zh ? "你的转动记录" : "Your turn history"}</h3><div className={styles.actions}><button disabled={!session.turns.length || editing} aria-pressed={playing} onClick={replay}>{playing ? (zh ? "暂停回放" : "Pause replay") : (zh ? "播放回放" : "Replay turns")}</button><button disabled={!session.frame} onClick={() => seek(session.frame - 1)}>{zh ? "后退一步" : "Previous frame"}</button><button disabled={session.frame === session.turns.length} onClick={() => seek(session.frame + 1)}>{zh ? "前进一步" : "Next frame"}</button><button disabled={!session.frame} onClick={() => seek(0)}>{zh ? "回到开局" : "Opening frame"}</button></div><label>{zh ? "回放时间轴" : "Replay timeline"}<output>{session.frame} / {session.turns.length}</output><input aria-label={zh ? "回放时间轴" : "Replay timeline"} type="range" min="0" max={Math.max(1, session.turns.length)} value={session.frame} disabled={!session.turns.length} onChange={event => seek(Math.min(session.turns.length, Number(event.target.value)))}/></label><p>{zh ? "回到较早时刻再转动，会从那里开始新分支。CSV 保留整段转动记录；画面导出对应当前选中的时刻。" : "Turn a piece at an earlier frame to start a new branch. CSV keeps the whole turn log; image exports use the selected frame."}</p></section>
    {editing && <section className={styles.editor} aria-labelledby="photon-editor-title"><h3 id="photon-editor-title">{zh ? "自己的光路，自己搭。" : "Build a relay of your own."}</h3><p>{zh ? "选择工具，再点棋盘。元件会替换该格内容；首次编辑把当前朝向作为新开局，清空转动记录。每次布局编辑可撤销。" : "Choose a tool, then click a cell. It replaces that cell's contents. Layout edits use the current orientations as a new opening and clear the turn log. Each layout edit is undoable."}</p><div className={styles.editorControls}><label>{zh ? "布局工具" : "Layout tool"}<select aria-label={zh ? "布局工具" : "Layout tool"} value={tool} onChange={event => setTool(event.target.value as PhotonTool)}>{(["mirror", "splitter", "wall", "target", "source", "erase"] as PhotonTool[]).map((value, i) => <option value={value} key={value}>{(zh ? ["反射镜", "分束片", "阻挡格", "目标", "光源", "移除"] : ["Mirror", "Splitter", "Blocker", "Target", "Source", "Erase"])[i]}</option>)}</select></label><label>{zh ? "光源方向" : "Source direction"}<select aria-label={zh ? "光源方向" : "Source direction"} disabled={tool !== "source"} value={direction} onChange={event => setDirection(Number(event.target.value))}>{(zh ? ["向上", "向右", "向下", "向左"] : ["Up", "Right", "Down", "Left"]).map((label, i) => <option value={i} key={i}>{label}</option>)}</select></label></div><div className={styles.actions}><button disabled={!past.length} onClick={() => undoLayout()}>{zh ? "撤销布局编辑" : "Undo layout edit"}</button><button disabled={!future.length} onClick={() => undoLayout(true)}>{zh ? "重做布局编辑" : "Redo layout edit"}</button><button onClick={() => layout({ pieces: [], walls: [], sources: [], targets: [], initial: 0 })}>{zh ? "从空棋盘开始" : "Start with an empty board"}</button></div><p className={styles.editorStatus}>{incomplete ? (zh ? "请至少添加一个光源和一个目标。" : "Add at least one source and one target.") : !solutions.length ? (zh ? "当前布局没有可达解。继续编辑，或导出草稿。" : "This layout has no winning arrangement. Keep editing or export the draft.") : (zh ? `已验证：${solutions.length} 种朝向组合可以同时点亮所有目标。` : `Verified: ${solutions.length} arrangements light every target together.`)}</p></section>}
    <div className={styles.keepGrid}><section><h3>{zh ? "把挑战交给朋友" : "Pass the challenge on"}</h3><p>{zh ? "挑战链接从原始开局开始；回放链接带上全部转动和当前时刻。好友可独立尝试，也可从你的记录中另开分支。" : "A challenge starts at the original opening. A replay carries all turns and the selected frame. Friends can attempt it independently or branch from your record."}</p><div className={styles.actions}><button disabled={!ready || !solutions.length} onClick={() => share(false)}>{zh ? "分享挑战" : "Share challenge"}</button><button disabled={!ready} onClick={() => share(true)}>{zh ? "分享回放" : "Share replay"}</button><button disabled={!ready} onClick={() => void png()}>{zh ? "下载棋盘 PNG" : "Download board PNG"}</button><button disabled={!ready} onClick={() => saveBrowserFile(photonSVG(board, mask), "photon-relay.svg", "image/svg+xml")}>{zh ? "下载棋盘 SVG" : "Download board SVG"}</button><button disabled={!ready} onClick={() => saveBrowserFile(photonCSV(session), "photon-turns.csv", "text/csv")}>{zh ? "导出转动 CSV" : "Export turns CSV"}</button><button disabled={!ready} onClick={() => saveBrowserFile(JSON.stringify({ version: 1, relay: code }, null, 2), "photon-settings.json", "application/json")}>{zh ? "导出设置 JSON" : "Export settings JSON"}</button></div>{shared && <label>{zh ? "光路链接" : "Relay link"}<input aria-label={zh ? "光路链接" : "Relay link"} readOnly value={shared} onFocus={event => event.target.select()}/></label>}<LanguageLink zh={zh} href={(zh ? "" : "/zh") + photonPath + suffix}>{zh ? "带着光路切换到 English" : "Continue this relay in 中文"}</LanguageLink></section>
    <section><h3>{zh ? "我的光路收藏" : "My relay shelf"}</h3><p>{zh ? "进度与最好成绩保存在此浏览器。最多收藏六个版本，使用链接或 JSON 带到另一台设备。" : "Progress and bests stay in this browser. Keep six named versions; a link or JSON can move a relay to another device."}</p><label>{zh ? "收藏名称" : "Saved name"}<input aria-label={zh ? "收藏名称" : "Saved name"} maxLength={40} value={name} onChange={event => setName(event.target.value)}/></label><button disabled={!ready || shelf.length >= 6} onClick={() => { setShelf([...shelf, { name: name.trim() || title, code }]); setName(""); }}>{zh ? "收藏当前光路" : "Save relay"}</button><ul className={styles.saved}>{shelf.map((item, i) => <li key={i}><button onClick={() => { const value = decodePhoton(item.code); if (value) restore(value); }}>{item.name}</button><button aria-label={zh ? `移除 ${item.name}` : `Remove ${item.name}`} onClick={() => setShelf(shelf.filter((_, index) => index !== i))}>{zh ? "移除" : "Remove"}</button></li>)}</ul>{shelf.length === 6 && <p>{zh ? "收藏已满，请先移除一个版本。" : "The shelf is full. Remove a version before saving another."}</p>}</section></div>
    <details className={styles.details}><summary>{zh ? "生成种子挑战，或恢复一段光路" : "Generate a seeded challenge or restore a relay"}</summary><label>{zh ? "挑战种子" : "Challenge seed"}<input aria-label={zh ? "挑战种子" : "Challenge seed"} maxLength={24} value={seed} onChange={event => setSeed(event.target.value)}/></label><button disabled={!ready} onClick={() => { if (!/^[a-z0-9-]{1,24}$/.test(seed)) { setMessage(zh ? "请使用 1–24 位小写字母、数字或连字符。" : "Use 1–24 lowercase letters, digits or hyphens."); return; } load(seededPhoton(seed)); }}>{zh ? "生成挑战" : "Generate challenge"}</button><label>{zh ? "光路代码或设置 JSON" : "Relay code or settings JSON"}<textarea aria-label={zh ? "光路代码或设置 JSON" : "Relay code or settings JSON"} maxLength={4000} rows={4} value={input} onChange={event => setInput(event.target.value)}/></label><button disabled={!ready} onClick={() => { try { let value = input.trim(); if (value.startsWith("{")) { const data = JSON.parse(value); if (data.version !== 1 || typeof data.relay !== "string") throw new Error("version"); value = data.relay; } const next = decodePhoton(value); if (!next) throw new Error("code"); restore(next); setMessage(zh ? "光路已恢复。" : "Relay restored."); } catch { setMessage(zh ? "未能读取，请检查代码与版本。当前光路已保留。" : "The relay could not be read. Check its code and version; the current relay is preserved."); } }}>{zh ? "恢复光路" : "Restore relay"}</button></details>
    <p role="status" aria-label={zh ? "光路消息" : "Relay messages"} className={styles.status}>{message}</p>
  </section>;
}
