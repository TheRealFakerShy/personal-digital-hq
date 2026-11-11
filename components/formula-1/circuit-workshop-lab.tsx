"use client";
import { SendToDataStudio } from "@/components/data-studio-transfer";
import { circuitReferenceCsv } from "@/lib/data-studio-transfer";


import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { APEX_STEP, apexPosition, apexTime, noApexInput, type ApexInput } from "@/lib/apex-circuit";
import { saveBrowserFile } from "@/lib/browser-download";
import { siteUrl, type Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import {
  circuitBestKey, circuitBounds, circuitHash, circuitJson, circuitPoint, circuitPreset,
  circuitPresets, circuitReference, circuitSignature, circuitStorageKey, circuitTimeLimit,
  circuitTraceAt, inspectCircuit, readCircuit, readCircuitBests, readCircuitHash, startCircuitLap,
  stepCircuitLap, type CircuitBest, type CircuitDesign, type CircuitLap, type CircuitReference,
} from "@/lib/circuit-workshop";
import { CircuitMap } from "./circuit-map";
import s from "./circuit-workshop.module.css";

type Phase = "editing" | "driving" | "paused" | "finished";
type Control = keyof ApexInput;
const keys: Record<string, Control> = { ArrowUp: "gas", KeyW: "gas", ArrowDown: "brake", KeyS: "brake", Space: "boost" };
const deltaText = (delta: number) => `${delta < 0 ? "−" : "+"}${Math.abs(delta).toFixed(2)} s`;

export function CircuitWorkshopLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const [design, setDesign] = useState(() => circuitPreset(0, locale));
  const [selected, setSelected] = useState(0);
  const [heat, setHeat] = useState(true);
  const [phase, setPhase] = useState<Phase>("editing");
  const [lap, setLap] = useState<CircuitLap | null>(null);
  const [reference, setReference] = useState<CircuitReference | null>(null);
  const [preview, setPreview] = useState(0);
  const [bests, setBests] = useState<CircuitBest[]>([]);
  const [message, setMessage] = useState("");
  const [copy, setCopy] = useState("");
  const controls = useRef(noApexInput());
  const currentLap = useRef<CircuitLap | null>(null);
  const generation = useRef(0);
  const focusTarget = useRef<HTMLDivElement>(null);
  const { geometry, issue } = useMemo(() => inspectCircuit(design.points), [design.points]);
  const signature = circuitSignature(design.points);
  const best = bests.find(record => record.signature === signature);
  const editing = phase === "editing";
  const name = design.name.trim() || (zh ? "未命名赛道" : "Untitled circuit");
  const finish = lap?.car.finish ?? null;
  const elapsed = lap ? finish ?? Math.max(0, lap.time) : 0;
  const atDistance = lap && reference ? circuitTraceAt(reference.trace, "distance", lap.car.distance) : null;
  const referenceFrame = reference && !issue ? circuitTraceAt(reference.trace, "time", editing ? preview : elapsed) : null;
  const ghost = referenceFrame?.distance ?? null;
  const issueText = issue ? (zh ? {
    spacing: "拉开相邻的控制点。",
    edge: "把贴近画布边缘的弯道向内移。",
    overlap: "拉开交叉或贴得过近的赛道。",
    length: "调整路线，单圈长度须在 800 至 4200 米之间。",
  } : {
    spacing: "Move adjacent points farther apart.",
    edge: "Move corners away from the edge of the map.",
    overlap: "Separate overlapping or crossing sections.",
    length: "Adjust the layout to between 800 and 4200 metres.",
  })[issue] : "";

  function clearMessage() {
    generation.current++;
    setMessage("");
    setCopy("");
  }

  function loadDesign(next: CircuitDesign) {
    clearMessage();
    controls.current = noApexInput();
    currentLap.current = null;
    setPhase("editing");
    setLap(null);
    setReference(null);
    setPreview(0);
    setDesign(next);
    setSelected(0);
  }

  useEffect(() => {
    let frame = 0;
    function restore(initial = false) {
      const shared = location.hash.startsWith("#circuit=");
      if (!initial && !shared) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let next = shared ? readCircuitHash(location.hash) : null;
        if (initial) {
          try {
            setBests(readCircuitBests(localStorage.getItem(circuitBestKey)));
            if (!shared) next = readCircuit(localStorage.getItem(circuitStorageKey));
          } catch { /* Storage can be unavailable in private sessions. */ }
        }
        if (next) {
          generation.current++;
          controls.current = noApexInput();
          currentLap.current = null;
          setDesign(next);
          setLap(null);
          setReference(null);
          setPreview(0);
          setSelected(0);
          setPhase("editing");
          setCopy("");
          setMessage(zh ? "赛道已载入。" : "Circuit loaded.");
        } else if (shared) {
          setMessage(zh ? "无法读取此赛道链接。" : "Unable to read this circuit link.");
        }
      });
    }
    const hashChanged = () => restore();
    function invalidate() { generation.current++; }
    restore(true);
    window.addEventListener("hashchange", hashChanged);
    return () => {
      cancelAnimationFrame(frame);
      invalidate();
      window.removeEventListener("hashchange", hashChanged);
    };
  }, [zh]);

  useEffect(() => {
    if (phase !== "driving") return;
    let frame = 0;
    let prior = performance.now();
    let accumulator = 0;
    function pause() {
      controls.current = noApexInput();
      cancelAnimationFrame(frame);
      setPhase("paused");
    }
    function hide() { if (document.hidden) pause(); }
    function tick(now: number) {
      accumulator += Math.min(.1, (now - prior) / 1000);
      prior = now;
      let next = currentLap.current;
      if (!next) return;
      while (accumulator >= APEX_STEP && next.car.finish === null && next.time < circuitTimeLimit) {
        next = stepCircuitLap(next, controls.current, geometry);
        accumulator -= APEX_STEP;
      }
      currentLap.current = next;
      setLap(next);
      if (next.car.finish !== null || next.time >= circuitTimeLimit) {
        controls.current = noApexInput();
        setPhase("finished");
        if (next.car.finish !== null && (!best || next.car.finish < best.time)) {
          const record = { signature, time: next.car.finish, splits: next.splits };
          const records = [record, ...bests.filter(item => item.signature !== signature)].slice(0, 12);
          setBests(records);
          try {
            localStorage.setItem(circuitBestKey, JSON.stringify(records));
            setMessage(zh ? "刷新本地最佳圈速。" : "New personal best.");
          } catch {
            setMessage(zh ? "刷新最佳圈速。关闭页面后将清除。" : "New personal best for this session.");
          }
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [phase, geometry, signature, best, bests, zh]);

  function changePoints(points: CircuitDesign["points"], index = selected) {
    clearMessage();
    setDesign(current => ({ ...current, points }));
    setSelected(index);
    setReference(null);
    setPreview(0);
  }

  function movePoint(index: number, x: number, y: number) {
    const point = circuitPoint(x, y);
    if (design.points[index][0] === point[0] && design.points[index][1] === point[1]) return;
    changePoints(design.points.map((current, i) => i === index ? point : current), index);
  }

  function insertPoint() {
    const [x, y] = design.points[selected];
    const [nextX, nextY] = design.points[(selected + 1) % design.points.length];
    const points = [...design.points];
    points.splice(selected + 1, 0, circuitPoint((x + nextX) / 2, (y + nextY) / 2));
    changePoints(points, selected + 1);
  }

  function startLap() {
    if (issue) return;
    clearMessage();
    if (!reference) setReference(circuitReference(geometry));
    const initial = startCircuitLap();
    controls.current = noApexInput();
    currentLap.current = initial;
    setLap(initial);
    setPhase("driving");
    focusTarget.current?.focus();
  }

  function changePhase(next: Phase) {
    controls.current = noApexInput();
    setPhase(next);
    if (next === "editing") {
      currentLap.current = null;
      setLap(null);
      setPreview(0);
    }
    if (next === "driving") focusTarget.current?.focus();
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>, pressed: boolean) {
    if (phase !== "driving") return;
    const control = keys[event.code];
    if (!control || (event.code === "Space" && event.target instanceof HTMLButtonElement)) return;
    event.preventDefault();
    controls.current[control] = pressed;
  }

  function pedal(event: PointerEvent<HTMLButtonElement>, control: Control, pressed: boolean) {
    if (phase !== "driving") return;
    if (pressed) event.currentTarget.setPointerCapture(event.pointerId);
    controls.current[control] = pressed;
  }

  function save() {
    clearMessage();
    try {
      localStorage.setItem(circuitStorageKey, circuitJson(design));
      setMessage(zh ? "已保存到此浏览器。" : "Saved in this browser.");
    } catch {
      setCopy(circuitJson(design));
      setMessage(zh ? "保存失败。可复制工程内容。" : "Save unavailable. Copy the project below.");
    }
  }

  async function share() {
    clearMessage();
    const version = generation.current;
    const url = `${siteUrl}${zh ? "/zh" : ""}/formula-1/circuit-workshop${circuitHash(design)}`;
    try {
      await navigator.clipboard.writeText(url);
      if (version === generation.current) setMessage(zh ? "赛道链接已复制。" : "Circuit link copied.");
    } catch {
      if (version !== generation.current) return;
      setCopy(url);
      setMessage(zh ? "复制下方赛道链接。" : "Copy the circuit link below.");
    }
  }

  async function importFile(file?: File) {
    if (!file) return;
    clearMessage();
    const version = generation.current;
    try {
      const next = file.size <= 5000 ? readCircuit(await file.text()) : null;
      if (version !== generation.current) return;
      if (!next) throw Error("invalid-circuit");
      loadDesign(next);
      setMessage(zh ? "工程已载入。" : "Project loaded.");
    } catch {
      if (version === generation.current) setMessage(zh ? "无法读取此赛道工程。" : "Unable to read this circuit project.");
    }
  }

  function download() {
    clearMessage();
    const json = circuitJson(design);
    try {
      saveBrowserFile(json, "ljl-circuit.json", "application/json;charset=utf-8");
    } catch {
      setCopy(json);
      setMessage(zh ? "下载失败。可复制工程内容。" : "Download unavailable. Copy the project below.");
    }
  }

  const currentPoint = design.points[selected];
  const speed = lap ? Math.round(lap.car.speed * 3.6) : 0;
  const suggested = lap ? Math.round(apexPosition(geometry, lap.car.distance + Math.max(20, lap.car.speed * 1.1)).safe * 3.6) : 0;
  return <div className={s.lab} data-testid="circuit-workshop">
    {editing ? <fieldset className={s.presets} disabled={!ready}>
      <legend>{zh ? "选择起点" : "Starting layouts"}</legend>
      {circuitPresets.map((preset, index) =>
        <button key={preset.en} type="button" onClick={() => loadDesign(circuitPreset(index, locale))}>{preset[locale]}</button>
      )}
    </fieldset> : null}
    <div className={s.workspace} ref={focusTarget} tabIndex={editing ? -1 : 0} aria-label={zh ? "赛道与驾驶控制" : "Circuit and driving controls"}
        onKeyDown={event => keyboard(event, true)} onKeyUp={event => keyboard(event, false)}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) controls.current = noApexInput(); }}>
      <div className={s.stage}>
        <div className={s.stageHeader}>
          <strong>{name}</strong>
          <span>{Math.round(geometry.length).toLocaleString(locale)} m</span>
          <label><input type="checkbox" checked={heat} disabled={!ready} onChange={event => setHeat(event.target.checked)} />{zh ? "速度色带" : "Speed overlay"}</label>
        </div>
        <CircuitMap geometry={geometry} points={design.points} selected={selected} label={zh ? "赛道地图" : "Circuit map"}
          heat={heat} editing={ready && editing} car={lap?.car.distance ?? null} ghost={ghost} onSelect={setSelected} onMove={movePoint} />
        <div className={s.mapKey}>
          {heat ? <span><i className={s.heatKey} />{zh ? "慢弯 → 快弯" : "Slow → fast"}</span> : null}
          {reference ? <span><i className={s.ghostKey} />{zh ? "参考车" : "Reference car"}</span> : null}
          {lap ? <span><i className={s.carKey} />{zh ? "你的赛车" : "Your car"}</span> : null}
        </div>
      </div>
      {lap ? <div className={s.drive}>
          <dl className={s.telemetry}>
            <div><dt>{zh ? "用时" : "Elapsed"}</dt><dd data-testid="circuit-time">{lap.time < 0 ? Math.ceil(-lap.time) : apexTime(elapsed)}</dd></div>
            <div><dt>{zh ? "当前速度" : "Speed"}</dt><dd>{speed} <small>km/h</small></dd></div>
            <div><dt>{zh ? "前方参考速度" : "Speed ahead"}</dt><dd>{suggested} <small>km/h</small></dd></div>
            <div><dt>{zh ? "能量" : "Energy"}</dt><dd>{Math.round(lap.car.energy)}%</dd></div>
            <div><dt>{zh ? "对参考圈" : "To reference"}</dt><dd>{atDistance ? deltaText(elapsed - atDistance.time) : "—"}</dd></div>
            <div><dt>{zh ? "超速恢复" : "Recoveries"}</dt><dd>{lap.car.incidents}</dd></div>
          </dl>
          {phase === "driving" || phase === "paused" ? <div className={s.pedals}>
            {([["brake", "Brake", "刹车"], ["gas", "Throttle", "油门"], ["boost", "Boost", "加速"]] as const).map(([key, en, cn]) =>
              <button key={key} type="button" disabled={phase !== "driving"}
                onPointerDown={event => pedal(event, key, true)} onPointerUp={event => pedal(event, key, false)}
                onPointerCancel={event => pedal(event, key, false)} onLostPointerCapture={event => pedal(event, key, false)}>{zh ? cn : en}</button>
            )}
          </div> : null}
          <p className={s.keyHint}>{zh ? "↑ / W 油门 · ↓ / S 刹车 · 空格 加速" : "↑ / W throttle · ↓ / S brake · Space boost"}</p>
          <div className={s.actions}>
            {phase === "driving" ? <button type="button" onClick={() => changePhase("paused")}>{zh ? "暂停" : "Pause"}</button> : null}
            {phase === "paused" ? <button type="button" onClick={() => changePhase("driving")}>{zh ? "继续" : "Resume"}</button> : null}
            {phase === "finished" ? <button type="button" onClick={startLap}>{zh ? "再跑一圈" : "Drive again"}</button> : null}
            <button type="button" onClick={() => changePhase("editing")}>{zh ? "返回编辑" : "Back to editor"}</button>
          </div>
          {phase === "finished" ? <p role="status">{finish === null ? (zh ? "本圈已到时限。" : "Time limit reached.") : (zh ? "完成计时圈。" : "Timed lap complete.")}</p> : null}
        </div> : <div className={s.side}>
        <fieldset disabled={!ready}>
          <legend>{zh ? "编辑赛道" : "Edit circuit"}</legend>
          <label className={s.field}>{zh ? "赛道名" : "Circuit name"}
            <input value={design.name} maxLength={36} onChange={event => {
              clearMessage();
              setDesign(current => ({ ...current, name: event.target.value }));
            }} />
          </label>
          <label className={s.field}>{zh ? "控制点" : "Control point"}
            <select value={selected} onChange={event => setSelected(Number(event.target.value))}>
              {design.points.map((_, index) => <option key={index} value={index}>{index + 1}{index === 0 ? (zh ? " · 发车线" : " · Start line") : ""}</option>)}
            </select>
          </label>
          {(["x", "y"] as const).map((axis, index) =>
            <label className={s.slider} key={axis}>
              <span>{axis.toUpperCase()}</span><output>{currentPoint[index]}</output>
              <input type="range" aria-label={zh ? `控制点 ${axis.toUpperCase()}` : `Point ${axis.toUpperCase()}`}
                min={circuitBounds[axis][0]} max={circuitBounds[axis][1]} value={currentPoint[index]}
                onChange={event => {
                  const value = Number(event.target.value);
                  movePoint(selected, index === 0 ? value : currentPoint[0], index === 1 ? value : currentPoint[1]);
                }} />
            </label>
          )}
          <div className={s.editButtons}>
            <button type="button" disabled={design.points.length >= 14} onClick={insertPoint}>{zh ? "插入点" : "Insert point"}</button>
            <button type="button" disabled={design.points.length <= 6} onClick={() =>
              changePoints(design.points.filter((_, index) => index !== selected), Math.max(0, selected - 1))}>{zh ? "删除点" : "Delete point"}</button>
            <button type="button" disabled={selected === 0} onClick={() =>
              changePoints([...design.points.slice(selected), ...design.points.slice(0, selected)], 0)}>{zh ? "设为发车线" : "Set start line"}</button>
            <button type="button" onClick={() =>
              changePoints([design.points[0], ...design.points.slice(1).reverse()], 0)}>{zh ? "反转方向" : "Reverse direction"}</button>
          </div>
        </fieldset>
        <div className={s.launch}>
          {issueText ? <p role="status">{issueText}</p> : null}
          <button type="button" className={s.primary} disabled={!ready || !!issue} onClick={startLap}>{zh ? "开始计时圈" : "Start timed lap"}</button>
          <button type="button" disabled={!ready || !!issue} onClick={() => { setReference(circuitReference(geometry)); setPreview(0); }}>
            {zh ? "生成参考圈" : "Generate reference lap"}
          </button>
          {reference ? <label className={s.slider}>
            <span>{zh ? "回看参考圈" : "Scrub reference lap"}</span><output>{apexTime(preview)} · {Math.round((referenceFrame?.speed ?? 0) * 3.6)} km/h</output>
            <input type="range" min="0" max={reference.lap.car.finish ?? reference.lap.time} step="any" value={preview}
              aria-label={zh ? "回看参考圈" : "Scrub reference lap"} onChange={event => setPreview(Number(event.target.value))} />
          </label> : null}
          {reference ? <SendToDataStudio locale={locale} dataset={() => ({ source: "circuit", name, csv: circuitReferenceCsv(reference) })} /> : null}
        </div>
      </div>}
    </div>
    <div className={s.results} aria-label={zh ? "分段成绩" : "Sector timing"}>
      {([0, 1, 2] as const).map(index => {
        const split = lap?.splits[index];
        const refSplit = reference?.lap.splits[index];
        const previous = lap?.splits[index - 1] ?? 0;
        const referencePrevious = reference?.lap.splits[index - 1] ?? 0;
        return <div key={index} data-sector={index}>
          <h3>{zh ? `第 ${index + 1} 段` : `Sector ${index + 1}`}</h3>
          <strong>{split === undefined ? "—" : apexTime(split - previous)}</strong>
          <span>{refSplit === undefined ? "—" : `${zh ? "参考" : "Ref."} ${apexTime(refSplit - referencePrevious)}`}</span>
          {split !== undefined && refSplit !== undefined ? <span>{deltaText(split - previous - (refSplit - referencePrevious))}</span> : null}
        </div>;
      })}
      <div><h3>{zh ? "本地最佳圈" : "Personal best"}</h3><strong data-testid="circuit-best">{apexTime(best?.time ?? null)}</strong>
        <span>{zh ? "参考圈" : "Reference lap"} {apexTime(reference?.lap.car.finish ?? null)}</span></div>
    </div>
    {editing ? <fieldset className={s.files} disabled={!ready}>
      <legend>{zh ? "赛道工程" : "Circuit project"}</legend>
      <button type="button" onClick={save}>{zh ? "保存赛道" : "Save circuit"}</button>
      <button type="button" onClick={share}>{zh ? "分享赛道" : "Share circuit"}</button>
      <button type="button" onClick={download}>{zh ? "导出 JSON" : "Export JSON"}</button>
      <label className={s.file}>{zh ? "导入 JSON" : "Import JSON"}
        <input type="file" accept=".json,application/json" onChange={event => {
          void importFile(event.currentTarget.files?.[0]);
          event.currentTarget.value = "";
        }} />
      </label>
    </fieldset> : null}
    <p className={s.message} role="status">{message}</p>
    {copy ? <label className={s.field}>{zh ? "可复制内容" : "Content to copy"}<textarea readOnly rows={3} value={copy} /></label> : null}
  </div>;
}
