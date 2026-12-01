"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import {
  decodeGarden, emptyGarden, encodeGarden, evolveGarden, gardenCSV, gardenDifference,
  gardenHeight, gardenHorizon, gardenPalettes, gardenPath, gardenRLE, gardenRules,
  gardenSpecimens, gardenStamps, gardenSVG, gardenWidth, paintGarden, parseGardenRLE,
  ruleCode, specimenSetup, type GardenFrame, type GardenPalette, type GardenSetup,
} from "@/lib/signal-garden";
import type { Locale } from "@/lib/site";
import styles from "./garden.module.css";

type SavedGarden = { title: string; code: string };
type GardenEdit = { setup: GardenSetup; generation: number };
const storageKey = "ronaldoli-signal-garden-v1";
const cellSize = 16;
function readCollection(): SavedGarden[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(data) ? data.slice(0, 6).filter((item): item is SavedGarden => !!item && typeof item.title === "string" && item.title.length <= 48 && typeof item.code === "string" && !!decodeGarden(item.code)) : [];
  } catch { return []; }
}
function GardenCanvas({ cells, previous, palette, grid, label, cursor, onKeyDown, onPointerDown, onPointerMove, onPointerUp }: {
  cells: number[]; previous?: number[]; palette: GardenPalette; grid: boolean; label: string;
  cursor?: [number, number]; onKeyDown?: (event: KeyboardEvent<HTMLCanvasElement>) => void;
  onPointerDown?: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove?: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp?: (event: PointerEvent<HTMLCanvasElement>) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, gardenWidth * cellSize, gardenHeight * cellSize);
    for (let index = 0; index < cells.length; index++) {
      const x = (index % gardenWidth) * cellSize, y = Math.floor(index / gardenWidth) * cellSize;
      if (grid) { ctx.strokeStyle = "#ffffff12"; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, cellSize, cellSize); }
      if (!cells[index] && !previous?.[index]) continue;
      ctx.fillStyle = cells[index] === 1 ? palette.active : cells[index] === 2 ? palette.cooling : palette.trail;
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2, 12, 12, 3); ctx.fill();
    }
    if (cursor) {
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      ctx.strokeRect(cursor[0] * cellSize + 1, cursor[1] * cellSize + 1, cellSize - 2, cellSize - 2);
    }
  }, [cells, previous, palette, grid, cursor]);
  return <canvas ref={canvas} width={gardenWidth * cellSize} height={gardenHeight * cellSize}
    className={onKeyDown ? styles.editable : undefined} tabIndex={onKeyDown ? 0 : undefined}
    role={onKeyDown ? "application" : "img"} aria-label={label} aria-describedby={onKeyDown ? "garden-keyboard" : undefined}
    onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
    onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onLostPointerCapture={onPointerUp}>
    {label}
  </canvas>;
}
function PopulationChart({ frames, pinned, position, zh }: { frames: GardenFrame[]; pinned?: GardenFrame[]; position: number; zh: boolean }) {
  const max = Math.max(1, ...frames.map(frame => frame.alive), ...(pinned?.map(frame => frame.alive) ?? []));
  const points = (values: GardenFrame[]) => values.map((frame, i) => `${12 + i * 576 / gardenHorizon},${100 - frame.alive * 82 / max}`).join(" ");
  return <figure className={styles.population}><svg className={styles.chart} viewBox="0 0 600 112" preserveAspectRatio="none" role="img" aria-label={zh ? `活跃格随代数变化，峰值刻度 ${max}；实线为 B，虚线为 A。当前值在上方列出。` : `Active cells by generation, peak scale ${max}; solid is B, dashed is A. Current values appear above.`}>
    <path d="M12 14V100H588" fill="none" stroke="currentColor" opacity=".25"/>
    {pinned && <polyline className={styles.curveA} points={points(pinned)} fill="none" strokeDasharray="5 3" strokeWidth="2"/>}
    <polyline className={styles.curveB} points={points(frames)} fill="none" strokeWidth="2"/>
    <path d={`M${12 + position * 576 / gardenHorizon} 12v88`} stroke="currentColor" strokeDasharray="3 3"/>
  </svg><figcaption><span>0</span><span>{zh ? `活跃格 0–${max} · B 实线${pinned ? " / A 虚线" : ""}` : `Active cells 0–${max} · B solid${pinned ? " / A dashed" : ""}`}</span><span>256</span></figcaption></figure>;
}

export function GardenConsole({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [setup, setSetup] = useState<GardenSetup>(() => specimenSetup());
  const [pinned, setPinned] = useState<GardenSetup | null>(null);
  const [generation, setGeneration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [speed, setSpeed] = useState(8);
  const [specimen, setSpecimen] = useState("0");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [grid, setGrid] = useState(true);
  const [trails, setTrails] = useState(false);
  const [brush, setBrush] = useState("dot");
  const [cursor, setCursor] = useState<[number, number]>([24, 16]);
  const [draft, setDraft] = useState<number[] | null>(null);
  const [message, setMessage] = useState("");
  const [shared, setShared] = useState("");
  const [collection, setCollection] = useState<SavedGarden[]>([]);
  const [name, setName] = useState("");
  const [rle, setRle] = useState("");
  const [past, setPast] = useState<GardenEdit[]>([]);
  const [future, setFuture] = useState<GardenEdit[]>([]);
  const drawing = useRef<number[] | null>(null);
  const lastPoint = useRef<[number, number] | null>(null);
  const studio = useRef<HTMLDivElement>(null);
  const frames = useMemo(() => evolveGarden(setup), [setup]);
  const aFrames = useMemo(() => pinned ? evolveGarden(pinned) : undefined, [pinned]);
  const firstDifference = useMemo(() => aFrames ? frames.findIndex((frame, i) => gardenDifference(frame.cells, aFrames[i].cells) > 0) : -1, [frames, aFrames]);
  const frame = frames[generation], aFrame = aFrames?.[generation];
  const cells = draft ?? frame.cells, palette = gardenPalettes[paletteIndex];
  const code = encodeGarden(setup);
  const currentCode = encodeGarden({ ...setup, cells });
  const suffix = `?garden=${code}&t=${generation}&ink=${paletteIndex}${pinned ? `&a=${encodeGarden(pinned)}` : ""}#garden-console`;
  const selectedRule = gardenRules.find(rule => ruleCode(rule) === ruleCode(setup.rule))?.id ?? "custom";
  const running = playing && generation < gardenHorizon;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const params = new URLSearchParams(location.search);
      const seed = decodeGarden(params.get("garden"));
      const start = params.get("start");
      if (seed) { setSetup(seed); setSpecimen("custom"); }
      else if (start !== null && /^[0-5]$/.test(start)) { setSetup(specimenSetup(Number(start))); setSpecimen(start); }
      if (params.has("garden") && !seed) setMessage(zh ? "分享图案无法读取，已打开默认花园。" : "The shared pattern could not be read. The default garden is open.");
      const a = decodeGarden(params.get("a"));
      if (a) setPinned(a);
      const t = params.get("t"), ink = params.get("ink");
      if (seed && t && /^\d{1,3}$/.test(t) && Number(t) <= gardenHorizon) setGeneration(Number(t));
      if (ink && /^[0-2]$/.test(ink)) setPaletteIndex(Number(ink));
      setCollection(readCollection()); setReady(true);
    });
    return () => cancelAnimationFrame(id);
  }, [zh]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setGeneration(value => Math.min(gardenHorizon, value + 1));
    }, 1000 / speed);
    return () => clearInterval(timer);
  }, [running, speed]);
  function change(next: GardenSetup) {
    setPast(values => [...values, { setup, generation }].slice(-24)); setFuture([]);
    setPlaying(false); setSetup(next); setGeneration(0); setDraft(null); drawing.current = null;
    setShared(""); setSpecimen("custom");
  }
  function loadSpecimen(value: string) {
    change(specimenSetup(Number(value))); setSpecimen(value); setMessage("");
  }
  function branch() {
    change({ ...setup, cells: [...cells] });
    setMessage(zh ? "当前画面已成为新的第 0 代。A 保留原来的起点。" : "This frame is now generation 0. A keeps its original starting point.");
  }
  function undo(redo = false) {
    const stack = redo ? future : past, entry = stack.at(-1);
    if (!entry) return;
    if (redo) { setFuture(stack.slice(0, -1)); setPast(values => [...values, { setup, generation }].slice(-24)); }
    else { setPast(stack.slice(0, -1)); setFuture(values => [...values, { setup, generation }].slice(-24)); }
    setSetup(entry.setup); setGeneration(entry.generation); setPlaying(false); setSpecimen("custom"); setShared("");
    setMessage(redo ? (zh ? "已重做。" : "Edit redone.") : (zh ? "已撤销上一次编辑。" : "Previous edit undone."));
  }
  function applyAt(base: number[], point: [number, number]) {
    return paintGarden(base, point[0], point[1], gardenStamps.find(stamp => stamp.id === brush)?.rows ?? ["1"], brush === "erase");
  }
  function pointerPoint(event: PointerEvent<HTMLCanvasElement>): [number, number] {
    const rect = event.currentTarget.getBoundingClientRect();
    return [Math.max(0, Math.min(gardenWidth - 1, Math.floor((event.clientX - rect.left) * gardenWidth / rect.width))), Math.max(0, Math.min(gardenHeight - 1, Math.floor((event.clientY - rect.top) * gardenHeight / rect.height)))];
  }
  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!ready || event.button !== 0) return;
    event.preventDefault(); event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId);
    setPlaying(false); const point = pointerPoint(event); setCursor(point);
    drawing.current = applyAt(cells, point); lastPoint.current = point; setDraft(drawing.current);
  }
  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const point = pointerPoint(event), previous = lastPoint.current ?? point;
    const steps = Math.max(Math.abs(point[0] - previous[0]), Math.abs(point[1] - previous[1]), 1);
    let next = drawing.current;
    for (let i = 1; i <= steps; i++) next = applyAt(next, [Math.round(previous[0] + (point[0] - previous[0]) * i / steps), Math.round(previous[1] + (point[1] - previous[1]) * i / steps)]);
    drawing.current = next; lastPoint.current = point; setCursor(point); setDraft(next);
  }
  function pointerUp() {
    if (!drawing.current) return;
    const next = drawing.current; drawing.current = null; lastPoint.current = null;
    change({ ...setup, cells: next });
    setMessage(zh ? "绘制完成，从第 0 代开始。" : "Drawing planted. Start from generation 0.");
  }
  function keyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!ready) return;
    const delta: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (delta[event.key]) {
      event.preventDefault(); const [dx, dy] = delta[event.key];
      setCursor(([x, y]) => [(x + dx + gardenWidth) % gardenWidth, (y + dy + gardenHeight) % gardenHeight]);
    } else if (event.key === " " || event.key === "Enter" || event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      const next = event.key === "Delete" || event.key === "Backspace" ? paintGarden(cells, cursor[0], cursor[1], ["1"], true) : applyAt(cells, cursor);
      change({ ...setup, cells: next });
    }
  }
  function saveCollection(next: SavedGarden[]) {
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setCollection(next); return true; }
    catch { setMessage(zh ? "浏览器未能保存，请导出图案或复制分享链接。" : "The browser could not save. Export the pattern or copy its share link."); return false; }
  }
  function share() {
    const url = location.origin + (zh ? "/zh" : "") + gardenPath + suffix;
    setShared(url);
    void navigator.clipboard?.writeText(url).then(() => setMessage(zh ? "链接已复制，包含起点、规则、A 和当前代数。" : "Link copied with the seed, rules, A and current generation.")).catch(() => setMessage(zh ? "可从下方手动复制链接。" : "Copy the link below."));
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (studio.current?.requestFullscreen) await studio.current.requestFullscreen();
      else setMessage(zh ? "此浏览器不支持全屏，可使用浏览器缩放。" : "Fullscreen is unavailable here. You can use browser zoom.");
    } catch { setMessage(zh ? "未能进入全屏，请继续在页面中使用。" : "Fullscreen could not open. Continue in the page."); }
  }
  async function exportPNG() {
    const url = URL.createObjectURL(new Blob([gardenSVG(cells, setup.rule, generation, palette)], { type: "image/svg+xml" }));
    try {
      const image = new Image(); image.src = url; await image.decode();
      const output = document.createElement("canvas"); output.width = 1696; output.height = 1360;
      const context = output.getContext("2d"); if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, 0, 0, output.width, output.height);
      const blob = await new Promise<Blob | null>(resolve => output.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Image unavailable");
      saveBrowserFile(blob, `signal-garden-${generation}.png`, "image/png");
    } catch { setMessage(zh ? "PNG 未能导出，请下载 SVG 作品。" : "PNG export failed. Download the SVG artwork instead."); }
    finally { URL.revokeObjectURL(url); }
  }

  return <section id="garden-console" className={styles.console} aria-labelledby="garden-console-title">
    <div className={styles.consoleHeading}><div><p className={styles.kicker}>{zh ? "播种 / 生长 / 留下这一刻" : "PLANT / EVOLVE / KEEP"}</p><h2 id="garden-console-title">{zh ? "你的这片花园" : "Your patch of the garden"}</h2></div><span className={styles.ruleBadge}>{ruleCode(setup.rule)}</span></div>
    <fieldset className={styles.controls} disabled={!ready}>
      <legend className={styles.srOnly}>{zh ? "花园设置" : "Garden settings"}</legend>
      <label>{zh ? "起始图案" : "Starting pattern"}<select aria-label={zh ? "起始图案" : "Starting pattern"} value={specimen} onChange={event => loadSpecimen(event.target.value)}><option value="custom" disabled>{zh ? "我的图案" : "My pattern"}</option>{gardenSpecimens.map((item, i) => <option key={item.id} value={i}>{item.title[locale]}</option>)}</select></label>
      <label>{zh ? "演化规则" : "Evolution rule"}<select aria-label={zh ? "演化规则" : "Evolution rule"} value={selectedRule} onChange={event => {
        const rule = gardenRules.find(item => item.id === event.target.value)!;
        change({ ...setup, rule: { birth: rule.birth, survive: rule.survive, states: rule.states }, cells: setup.cells.map(value => value === 2 && rule.states === 2 ? 0 : value) });
      }}><option value="custom" disabled>{zh ? "自定规则" : "Custom rule"}</option>{gardenRules.map(rule => <option key={rule.id} value={rule.id}>{rule.title[locale]}</option>)}</select></label>
      <label>{zh ? "画笔" : "Brush"}<select aria-label={zh ? "画笔" : "Brush"} value={brush} onChange={event => setBrush(event.target.value)}>{gardenStamps.map(stamp => <option key={stamp.id} value={stamp.id}>{stamp.title[locale]}</option>)}<option value="erase">{zh ? "橡皮（单格）" : "Erase one cell"}</option></select></label>
      <label>{zh ? "配色" : "Palette"}<select aria-label={zh ? "配色" : "Palette"} value={paletteIndex} onChange={event => setPaletteIndex(Number(event.target.value))}>{gardenPalettes.map((item, i) => <option value={i} key={item.id}>{item.title[locale]}</option>)}</select></label>
      <label className={styles.check}><input type="checkbox" checked={setup.wrap} onChange={event => change({ ...setup, wrap: event.target.checked })}/>{zh ? "边缘首尾相连" : "Connect opposite edges"}</label>
      <label className={styles.check}><input type="checkbox" checked={grid} onChange={event => setGrid(event.target.checked)}/>{zh ? "显示网格" : "Show grid"}</label>
      <label className={styles.check}><input type="checkbox" checked={trails} onChange={event => setTrails(event.target.checked)}/>{zh ? "显示上一代残影" : "Show previous-frame trails"}</label>
    </fieldset>
    <div className={styles.studio} ref={studio}>
      <div className={pinned ? styles.canvases : styles.singleCanvas}>
        {aFrame && pinned && <figure><figcaption><b>A</b><span>{zh ? "固定的起点" : "Pinned seed"} · {ruleCode(pinned.rule)}</span><small>{aFrame.alive} {zh ? "活跃" : "active"}</small></figcaption><GardenCanvas cells={aFrame.cells} previous={trails && generation > 0 ? aFrames?.[generation - 1].cells : undefined} palette={palette} grid={grid} label={zh ? `A，第 ${generation} 代，${aFrame.alive} 个活跃格` : `A, generation ${generation}, ${aFrame.alive} active cells`}/></figure>}
        <figure><figcaption><b>B</b><span>{zh ? "正在探索" : "Your experiment"} · {ruleCode(setup.rule)}</span><small>{frame.alive} {zh ? "活跃" : "active"}</small></figcaption><GardenCanvas cells={cells} previous={trails && generation > 0 ? frames[generation - 1].cells : undefined} palette={palette} grid={grid} cursor={cursor} label={zh ? "B，可绘制的花园" : "B, editable garden"} onKeyDown={keyboard} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}/></figure>
      </div>
      <div className={styles.transport}>
        <button disabled={!ready} className={styles.primary} onClick={() => { if (generation === gardenHorizon) setGeneration(0); setPlaying(!running); }}>{running ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}</button>
        <button disabled={!ready || generation === 0} onClick={() => { setPlaying(false); setGeneration(value => value - 1); }}>{zh ? "上一代" : "Previous"}</button>
        <button disabled={!ready || generation === gardenHorizon} onClick={() => { setPlaying(false); setGeneration(value => value + 1); }}>{zh ? "下一代" : "Next"}</button>
        <button disabled={!ready} onClick={() => { setPlaying(false); setGeneration(0); }}>{zh ? "回到起点" : "Rewind"}</button>
        <label>{zh ? "速度" : "Speed"}<select disabled={!ready} value={speed} onChange={event => setSpeed(Number(event.target.value))}>{[2, 8, 16, 30].map(value => <option value={value} key={value}>{value} {zh ? "代/秒" : "gen/s"}</option>)}</select></label>
        <button disabled={!ready} onClick={() => void fullscreen()}>{zh ? "全屏" : "Fullscreen"}</button>
      </div>
      <label className={styles.scrubber}>{zh ? "当前代数" : "Generation"}<output data-testid="garden-generation">{generation} / {gardenHorizon}</output><input aria-label={zh ? "演化时间轴" : "Evolution timeline"} type="range" min="0" max={gardenHorizon} value={generation} disabled={!ready} onChange={event => { setPlaying(false); setGeneration(Number(event.target.value)); }}/></label>
      {generation === gardenHorizon && <p>{zh ? "已到第 256 代。回看时间轴，或把这一帧作为新起点继续生长。" : "Generation 256. Revisit the timeline, or branch from this frame to grow further."}</p>}
    </div>
    <p id="garden-keyboard" className={styles.help}>{zh ? "拖动画布播种。键盘：方向键移动，空格或回车种下画笔，Delete 擦除。修改当前画面会从第 0 代重新生长。" : "Drag to plant. Keyboard: arrows move, Space or Enter plants the brush, Delete erases. Editing the displayed frame starts a new generation 0."}</p>
    <p className={styles.cursor} aria-live="polite">{zh ? `光标：第 ${cursor[1] + 1} 行，第 ${cursor[0] + 1} 列；${cells[cursor[1] * gardenWidth + cursor[0]] === 1 ? "活跃" : cells[cursor[1] * gardenWidth + cursor[0]] === 2 ? "冷却" : "空白"}` : `Cursor: row ${cursor[1] + 1}, column ${cursor[0] + 1}; ${cells[cursor[1] * gardenWidth + cursor[0]] === 1 ? "active" : cells[cursor[1] * gardenWidth + cursor[0]] === 2 ? "cooling" : "empty"}`}</p>
    <div className={styles.metrics}>
      <div><span>{zh ? "B 活跃格" : "B active cells"}</span><strong data-testid="garden-population">{frame.alive}</strong></div>
      <div><span>{zh ? "B 冷却格" : "B cooling cells"}</span><strong>{frame.cooling}</strong></div>
      <div><span>{zh ? "B 与上一代不同" : "B changed since last frame"}</span><strong>{frame.changed}</strong></div>
      {aFrame && <div><span>{zh ? "A / B 不同的格子" : "Different cells, A / B"}</span><strong data-testid="garden-difference">{gardenDifference(frame.cells, aFrame.cells)}</strong></div>}
    </div>
    <PopulationChart frames={frames} pinned={aFrames} position={generation} zh={zh}/>
    <fieldset className={styles.actions} disabled={!ready}>
      <legend className={styles.srOnly}>{zh ? "图案操作" : "Pattern actions"}</legend>
      <button onClick={() => { setPinned({ ...setup, cells: [...setup.cells], rule: { ...setup.rule } }); setMessage(zh ? "起点已固定为 A。改变 B 的规则或图案，比较同一代的结果。" : "Seed pinned as A. Change B’s rules or drawing and compare the same generation."); }}>{zh ? "固定起点为 A" : "Pin seed as A"}</button>
      {pinned && <><button onClick={() => change({ ...pinned, cells: [...pinned.cells], rule: { ...pinned.rule } })}>{zh ? "将 A 恢复到 B" : "Restore A to B"}</button><button onClick={() => setPinned(null)}>{zh ? "收起 A" : "Close A"}</button></>}
      <button onClick={branch}>{zh ? "从这一帧继续生长" : "Branch from this frame"}</button>
      <button disabled={!past.length} onClick={() => undo()}>{zh ? "撤销编辑" : "Undo edit"}</button>
      <button disabled={!future.length} onClick={() => undo(true)}>{zh ? "重做编辑" : "Redo edit"}</button>
      <button onClick={() => change({ ...setup, cells: emptyGarden() })}>{zh ? "清空 B" : "Clear B"}</button>
    </fieldset>
    {pinned && <div className={styles.divergence}>{firstDifference < 0 ? <p>{zh ? "A 与 B 在这 256 代中逐格相同。" : "A and B match cell for cell throughout these 256 generations."}</p> : <><p>{zh ? `第 ${firstDifference} 代首次出现不同。` : `The first difference appears at generation ${firstDifference}.`}</p><button onClick={() => { setGeneration(firstDifference); setPlaying(false); }}>{zh ? "跳到首次分歧" : "Jump to first difference"}</button></>}</div>}
    <details className={styles.details}><summary>{zh ? "亲手改变新生与存活规则" : "Design the birth and survival rules"}</summary><p>{zh ? "每格观察周围八格。勾选一个数字，表示有这么多活跃邻居时允许新生或存活。冷却格不计入邻居。" : "Each cell watches its eight neighbours. Select the counts that allow birth or survival. Cooling cells do not count as active neighbours."}</p><div className={styles.ruleEditor}>{(["birth", "survive"] as const).map(kind => <fieldset key={kind} disabled={!ready}><legend>{kind === "birth" ? (zh ? "新生 B" : "Birth B") : (zh ? "存活 S" : "Survival S")}</legend>{Array.from({ length: 9 }, (_, n) => <label key={n}><input type="checkbox" checked={setup.rule[kind].includes(String(n))} onChange={event => {
        const digits = new Set(setup.rule[kind]); if (event.target.checked) digits.add(String(n)); else digits.delete(String(n));
        change({ ...setup, rule: { ...setup.rule, [kind]: [...digits].sort().join("") } });
      }}/>{n}</label>)}</fieldset>)}</div><p>{zh ? "三态规则中，未能存活的活跃格先冷却一代；冷却后回到空白。规则变更会应用于 B 的原始起点。" : "With three states, an active cell that does not survive cools for one generation before becoming empty. Rule changes apply to B’s original seed."}</p></details>
    <div className={styles.saveGrid}>
      <section><h3>{zh ? "留下这一帧" : "Keep this frame"}</h3><p>{zh ? "图像保留活跃与冷却格；残影和光标只用于预览。RLE 可重新导入，CSV 记录完整 256 代。" : "Images keep active and cooling cells; trails and the cursor are preview aids. Reimport an RLE pattern, or keep all 256 generations as CSV."}</p><div className={styles.actions}>
        <button disabled={!ready} onClick={() => saveBrowserFile(gardenSVG(cells, setup.rule, generation, palette), `signal-garden-${generation}.svg`, "image/svg+xml")}>{zh ? "下载作品 SVG" : "Download artwork SVG"}</button>
        <button disabled={!ready} onClick={() => void exportPNG()}>{zh ? "下载作品 PNG" : "Download artwork PNG"}</button>
        <button disabled={!ready} onClick={() => saveBrowserFile(gardenRLE(cells, setup.rule), "signal-garden.rle", "text/plain")}>{zh ? "下载当前图案 RLE" : "Download current RLE"}</button>
        <button disabled={!ready} onClick={() => saveBrowserFile(gardenCSV(frames, aFrames), "signal-garden.csv", "text/csv")}>{zh ? "下载演化 CSV" : "Download evolution CSV"}</button>
        <button disabled={!ready} onClick={share}>{zh ? "分享整个实验" : "Share experiment"}</button>
      </div>{shared && <label>{zh ? "实验链接" : "Experiment link"}<input readOnly value={shared} onFocus={event => event.target.select()}/></label>}
      <LanguageLink zh={zh} href={(zh ? "" : "/zh") + gardenPath + suffix}>{zh ? "带着这个实验切换到 English" : "Continue this experiment in 中文"}</LanguageLink></section>
      <section><h3>{zh ? "我的种子收藏" : "My seed collection"}</h3><p>{zh ? "最多六份，保存在当前浏览器。收藏当前画面后，它将作为新的起点。" : "Keep up to six seeds in this browser. Saving the displayed frame makes it a new starting point."}</p><label>{zh ? "图案名称" : "Pattern name"}<input maxLength={48} value={name} onChange={event => setName(event.target.value)} placeholder={zh ? "给这片花园起个名字" : "Name this patch"}/></label><button disabled={!ready || collection.length >= 6} onClick={() => {
        if (saveCollection([...collection, { title: name.trim() || (zh ? `花园 ${collection.length + 1}` : `Garden ${collection.length + 1}`), code: currentCode }])) { setName(""); setMessage(zh ? "当前图案已收藏。" : "Current pattern saved."); }
      }}>{zh ? "收藏当前图案" : "Save current pattern"}</button>
      {collection.length === 6 && <p>{zh ? "收藏已满。先导出或移除一份，再保存新图案。" : "Collection full. Export or remove a seed before saving another."}</p>}
      <ul className={styles.saved}>{collection.map((item, i) => <li key={i}><button onClick={() => { const restored = decodeGarden(item.code); if (restored) { change(restored); setMessage(zh ? `已打开「${item.title}」。` : `Opened “${item.title}”.`); } }}>{item.title}</button><button aria-label={zh ? `移除 ${item.title}` : `Remove ${item.title}`} onClick={() => saveCollection(collection.filter((_, index) => index !== i))}>{zh ? "移除" : "Remove"}</button></li>)}</ul></section>
    </div>
    <details className={styles.details}><summary>{zh ? "导入 RLE 图案" : "Import an RLE pattern"}</summary><p>{zh ? "支持 48×32 以内的双态 B/S 规则与三态 Generations 规则。较小图案会居中放置；边界沿用当前设置。" : "Accepts two-state B/S and three-state Generations patterns up to 48×32. Smaller patterns are centred; the current edge setting is kept."}</p><label>{zh ? "RLE 文本" : "RLE text"}<textarea aria-label={zh ? "RLE 文本" : "RLE text"} rows={5} maxLength={12000} value={rle} onChange={event => setRle(event.target.value)} placeholder={"x = 3, y = 3, rule = B3/S23\nbo$2bo$3o!"}/></label><button disabled={!ready} onClick={() => {
      const imported = parseGardenRLE(rle);
      if (!imported) { setMessage(zh ? "无法导入：请核对尺寸、规则和以 ! 结束的 RLE 内容。" : "Import failed. Check the dimensions, rule and RLE ending in !."); return; }
      change({ ...setup, ...imported }); setMessage(zh ? "图案已导入，从第 0 代开始。" : "Pattern imported at generation 0.");
    }}>{zh ? "导入并打开" : "Import pattern"}</button></details>
    <p role="status" className={styles.status}>{message}</p>
    <noscript><p>{zh ? "启用 JavaScript 后可绘制与播放。下方六组图案和规则说明可直接阅读。" : "Enable JavaScript to draw and play. The six patterns and rule descriptions below remain readable."}</p></noscript>
  </section>;
}
