"use client";

import { useEffect, useRef, useState } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { createWave, decodeWave, encodeWave, initialWaveScene, stepWave, waveCSV, waveHeight, waveHorizon, wavePalettes, wavePath, wavePreset, waveSnapshot, waveStudies, waveSVG, waveWidth, type WaveEngine, type WaveRecipe, type WaveScene, type WaveSnapshot } from "@/lib/wave-observatory";
import type { Locale } from "@/lib/site";
import { drawWave, ProbeChart, WaveField, type WaveTool } from "./wave-field";
import styles from "./wave.module.css";

const storageKey = "ronaldoli-wave-observatory-v1";
type SavedWave = { name: string; code: string };
function readSaved(input: unknown): SavedWave[] { return Array.isArray(input) ? input.slice(0, 6).filter((item): item is SavedWave => !!item && typeof item.name === "string" && item.name.length <= 40 && !!decodeWave(item.code)) : []; }
export function WaveConsole({ locale }: { locale: Locale }) {
  const zh = locale === "zh", [scene, setScene] = useState<WaveScene>(initialWaveScene), [ready, setReady] = useState(false);
  const [result, setResult] = useState<WaveSnapshot>(() => waveSnapshot(createWave(initialWaveScene.recipe)));
  const [playing, setPlaying] = useState(false), [pace, setPace] = useState(4), [tool, setTool] = useState<WaveTool>("pulse");
  const [past, setPast] = useState<WaveScene[]>([]), [future, setFuture] = useState<WaveScene[]>([]);
  const [saved, setSaved] = useState<SavedWave[]>([]), [name, setName] = useState(""), [input, setInput] = useState(""), [shared, setShared] = useState(""), [message, setMessage] = useState("");
  const engine = useRef<WaveEngine | null>(null), field = useRef<HTMLCanvasElement | null>(null);
  const persistence = useRef<{ code: string; collection: SavedWave[] }>({ code: encodeWave(initialWaveScene), collection: [] });
  const code = encodeWave(scene), suffix = `?wave=${encodeURIComponent(code)}#wave-console`, current = result.recipe === scene.recipe && result.step === scene.frame;
  const numbers = (n: number) => n.toLocaleString(zh ? "zh-CN" : "en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      let restored: WaveScene | null = null;
      try { const data = JSON.parse(localStorage.getItem(storageKey) ?? "null"); if (data?.version === 1) { restored = decodeWave(data.current); setSaved(readSaved(data.collection)); } } catch { }
      const params = new URLSearchParams(location.search), linked = decodeWave(params.get("wave")), preset = params.get("study");
      const selected = preset && /^[0-5]$/.test(preset) ? { ...initialWaveScene, recipe: wavePreset(Number(preset)), frame: waveStudies[Number(preset)].frame } : null;
      setScene(linked ?? selected ?? restored ?? initialWaveScene); setReady(true);
      if (params.has("wave") && !linked) setMessage(zh ? "这条实验链接无法读取，已打开可用场景。" : "This experiment link could not be read. An available scene is open.");
    }); return () => cancelAnimationFrame(id);
  }, [zh]);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      let active = engine.current;
      if (!active || active.recipe !== scene.recipe || active.step > scene.frame) active = createWave(scene.recipe);
      stepWave(active, scene.frame - active.step); engine.current = active; setResult(waveSnapshot(active));
    }); return () => cancelAnimationFrame(id);
  }, [scene.recipe, scene.frame]);
  useEffect(() => { persistence.current = { code, collection: saved }; }, [code, saved]);
  useEffect(() => {
    if (!ready) return;
    let previous = "";
    const flush = () => {
      const value = persistence.current, payload = JSON.stringify({ version: 1, current: value.code, collection: value.collection });
      if (payload === previous) return;
      try { localStorage.setItem(storageKey, payload); }
      catch { setMessage(zh ? "浏览器未能保存，请导出设置或复制实验链接。" : "The browser could not save. Export settings or copy the experiment link."); }
      const url = new URL(location.href); url.searchParams.set("wave", value.code); url.searchParams.delete("study"); history.replaceState(history.state, "", url.pathname + url.search + url.hash); previous = payload;
    };
    const hidden = () => { if (document.hidden) flush(); };
    const timer = setInterval(flush, 250); window.addEventListener("pagehide", flush); document.addEventListener("visibilitychange", hidden);
    return () => { clearInterval(timer); window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", hidden); };
  }, [ready, zh]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motionChoice === "reduced") { setPlaying(false); return; }
      setScene(value => ({ ...value, frame: Math.min(waveHorizon, value.frame + pace) }));
    }, 50); return () => clearInterval(timer);
  }, [playing, pace]);
  useEffect(() => { if (scene.frame === waveHorizon) { const id = requestAnimationFrame(() => setPlaying(false)); return () => cancelAnimationFrame(id); } }, [scene.frame]);
  function stop() { setPlaying(false); setShared(""); }
  function edit(recipe: WaveRecipe, frame = 0) { stop(); setPast(values => [...values, scene].slice(-24)); setFuture([]); setScene({ ...scene, recipe, frame }); }
  function restore(next: WaveScene) { stop(); setScene(next); setPast([]); setFuture([]); }
  function seek(frame: number) { stop(); setScene({ ...scene, frame }); }
  function undo(redo = false) {
    const stack = redo ? future : past, next = stack.at(-1); if (!next) return; stop();
    if (redo) { setFuture(stack.slice(0, -1)); setPast(values => [...values, scene].slice(-24)); }
    else { setPast(stack.slice(0, -1)); setFuture(values => [...values, scene].slice(-24)); }
    setScene(next);
  }
  function point(index: number) {
    if (!ready || !current) return;
    if (result.medium.solid[index]) { setMessage(zh ? "这里有屏障，请在开阔格点放置波源或探针。" : "A barrier occupies this cell. Place the pulse or probe in an open cell."); return; }
    if (tool === "pulse") {
      if (scene.recipe.pulses.length >= 8 || scene.frame >= waveHorizon - 30) { setMessage(zh ? "最多添加八次脉冲；请在第 450 步之前放置，或重新开始。" : "Keep up to eight added pulses, placed before step 450. Rewind or restart to try another."); return; }
      edit({ ...scene.recipe, pulses: [...scene.recipe.pulses, [index, scene.frame + 1]] }, scene.frame);
      setMessage(zh ? "脉冲已放置。前进一步或播放，观察它展开。" : "Pulse placed. Step or play to watch it spread.");
    } else if (tool === "a" || tool === "b") {
      const probes: [number, number] = [...scene.recipe.probes]; probes[tool === "a" ? 0 : 1] = index;
      edit({ ...scene.recipe, probes }, scene.frame); setMessage(zh ? "探针已移动，完整记录已按新位置重算。" : "Probe moved. Its complete history is recomputed at the new position.");
    }
  }
  function stroke(indices: number[], erase: boolean) {
    if (!ready) return;
    const walls = erase ? scene.recipe.walls.filter(i => !indices.includes(i)) : [...new Set([...scene.recipe.walls, ...indices])];
    if (walls.length > 128) { setMessage(zh ? "自绘屏障最多 128 格，请先擦除一部分。" : "Extra barriers are limited to 128 cells. Erase part of a stroke first."); return; }
    edit({ ...scene.recipe, walls }); setMessage(zh ? "屏障已更新，实验回到第 0 步。" : "Barrier updated. The experiment is back at step 0.");
  }
  async function png() {
    try {
      const canvas = document.createElement("canvas"); canvas.width = 960; canvas.height = 600; drawWave(canvas, result, scene);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png")); if (!blob) throw new Error("PNG unavailable"); saveBrowserFile(blob, "wave-observatory.png", "image/png");
    } catch { setMessage(zh ? "PNG 未能导出，请使用 SVG 或场数据。" : "PNG export failed. Use SVG or the field data."); }
  }
  function share() {
    const url = location.origin + (zh ? "/zh" : "") + wavePath + suffix; setShared(url);
    void navigator.clipboard?.writeText(url).then(() => setMessage(zh ? "实验链接已复制，包含屏障、脉冲、探针和当前时刻。" : "Experiment link copied with barriers, pulses, probes and the current step.")).catch(() => setMessage(zh ? "请复制下方链接。" : "Copy the link below."));
  }
  const sample = result.trace.at(-1)!;
  return <section id="wave-console" className={styles.console} aria-labelledby="wave-console-title">
    <header className={styles.consoleHeader}><div><p className={styles.kicker}>{zh ? "先放下一个波源" : "BEGIN WITH A SOURCE"}</p><h2 id="wave-console-title">{zh ? "你的波场实验台" : "Your wave workbench"}</h2></div><span data-testid="wave-position">{zh ? "步" : "STEP"} {scene.frame} / {waveHorizon}</span></header>
    <fieldset className={styles.controls} disabled={!ready}><legend className={styles.srOnly}>{zh ? "实验设置" : "Experiment settings"}</legend>
      <label>{zh ? "场景" : "Study"}<select aria-label={zh ? "场景" : "Study"} value={scene.recipe.preset} onChange={event => { const preset = Number(event.target.value); edit(wavePreset(preset), waveStudies[preset].frame); }}>{waveStudies.map((study, i) => <option key={study.id} value={i}>{study.title[locale]}</option>)}</select></label>
      <label>{zh ? "相位差" : "Phase difference"}<select aria-label={zh ? "相位差" : "Phase difference"} disabled={scene.recipe.preset !== 2} value={scene.recipe.phase} onChange={event => edit({ ...scene.recipe, phase: Number(event.target.value) }, scene.frame)}><option value="0">0°</option><option value="180">180°</option></select></label>
      <label>{zh ? "传播速度" : "Propagation speed"}<output>{scene.recipe.speed}%</output><input aria-label={zh ? "传播速度" : "Propagation speed"} type="range" min="60" max="120" step="5" value={scene.recipe.speed} onChange={event => edit({ ...scene.recipe, speed: Number(event.target.value) })}/></label>
      <label>{zh ? "波源周期" : "Source period"}<output>{scene.recipe.period}</output><input aria-label={zh ? "波源周期" : "Source period"} type="range" disabled={[0, 1].includes(scene.recipe.preset)} min="12" max="48" step="2" value={scene.recipe.period} onChange={event => edit({ ...scene.recipe, period: Number(event.target.value) })}/></label>
      <label>{zh ? "阻尼" : "Damping"}<output>{scene.recipe.damping}</output><input aria-label={zh ? "阻尼" : "Damping"} type="range" min="0" max="12" value={scene.recipe.damping} onChange={event => edit({ ...scene.recipe, damping: Number(event.target.value) })}/></label>
      <label>{zh ? "开口宽度" : "Opening width"}<output>{scene.recipe.gap}</output><input aria-label={zh ? "开口宽度" : "Opening width"} type="range" min="2" max="8" disabled={![3, 4].includes(scene.recipe.preset)} value={scene.recipe.gap} onChange={event => edit({ ...scene.recipe, gap: Number(event.target.value) })}/></label>
    </fieldset>
    <div className={styles.toolRow}><label>{zh ? "画布工具" : "Field tool"}<select aria-label={zh ? "画布工具" : "Field tool"} value={tool} onChange={event => { setTool(event.target.value as WaveTool); stop(); }}>{(["pulse", "barrier", "a", "b"] as WaveTool[]).map((value, i) => <option key={value} value={value}>{(zh ? ["投下脉冲", "绘制 / 擦除屏障", "放置探针 A", "放置探针 B"] : ["Place a pulse", "Draw / erase barriers", "Place probe A", "Place probe B"])[i]}</option>)}</select></label><p>{zh ? "拖动画屏障；从自绘屏障上起笔可擦除。" : "Drag to draw a barrier. Start on an extra barrier to erase."}</p></div>
    <WaveField result={result} scene={scene} locale={locale} tool={tool} canvasRef={field} onPoint={point} onStroke={stroke}/>
    <p id="wave-keys" className={styles.help}>{zh ? "点按放置。键盘：聚焦波场后，用方向键移动光标，Enter 执行当前工具。屏障变更会重启实验；移动探针会重算记录。" : "Click to place. Keyboard: focus the field, move the cursor with arrows, then Enter to use the selected tool. Barrier edits restart the experiment; moving a probe recomputes its history."}</p>
    <div className={styles.transport}><button disabled={!ready || scene.frame === waveHorizon} aria-pressed={playing} onClick={() => { if (!playing && (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motionChoice === "reduced")) { setMessage(zh ? "减少动态已开启，请用单步或时间轴观察。" : "Reduced motion is enabled. Use Step or the timeline to inspect the field."); return; } setPlaying(!playing); }}>{playing ? (zh ? "暂停" : "Pause") : (zh ? "播放波场" : "Play field")}</button><button disabled={!ready || scene.frame === waveHorizon} onClick={() => seek(Math.min(waveHorizon, scene.frame + 1))}>{zh ? "前进一步" : "Step forward"}</button><button disabled={!ready || !scene.frame} onClick={() => seek(Math.max(0, scene.frame - 1))}>{zh ? "后退一步" : "Step back"}</button><button disabled={!ready} onClick={() => seek(0)}>{zh ? "回到起点" : "Rewind"}</button><label>{zh ? "播放速度" : "Playback pace"}<select aria-label={zh ? "播放速度" : "Playback pace"} value={pace} onChange={event => setPace(Number(event.target.value))}><option value="2">½×</option><option value="4">1×</option><option value="8">2×</option></select></label></div>
    <label className={styles.timeline}>{zh ? "实验时间轴" : "Experiment timeline"}<output>{scene.frame}</output><input aria-label={zh ? "实验时间轴" : "Experiment timeline"} type="range" min="0" max={waveHorizon} value={scene.frame} disabled={!ready} onChange={event => seek(Number(event.target.value))}/></label>
    <fieldset className={styles.displayControls} disabled={!ready}><legend className={styles.srOnly}>{zh ? "显示设置" : "Display settings"}</legend><label>{zh ? "配色" : "Palette"}<select aria-label={zh ? "配色" : "Palette"} value={scene.palette} onChange={event => { stop(); setScene({ ...scene, palette: Number(event.target.value) }); }}>{wavePalettes.map((p, i) => <option key={i} value={i}>{p.name[locale]}</option>)}</select></label><label>{zh ? "显示量" : "Display quantity"}<select aria-label={zh ? "显示量" : "Display quantity"} value={+scene.squared} onChange={event => { stop(); setScene({ ...scene, squared: event.target.value === "1" }); }}><option value="0">{zh ? "有符号位移" : "Signed displacement"}</option><option value="1">{zh ? "位移平方" : "Squared displacement"}</option></select></label><label>{zh ? "显示增益" : "Display gain"}<output>{scene.gain}%</output><input aria-label={zh ? "显示增益" : "Display gain"} type="range" min="50" max="400" step="25" value={scene.gain} onChange={event => { stop(); setScene({ ...scene, gain: Number(event.target.value) }); }}/></label></fieldset>
    <p className={styles.help}>{zh ? "配色与增益只改变显示。有符号位移用两种颜色区分正负；位移平方突出幅度，不表示完整波能量。" : "Palette and gain change only the display. Signed displacement separates positive and negative values; squared displacement highlights magnitude and is not total wave energy."}</p>
    <ProbeChart result={result} locale={locale}/>
    <div className={styles.metrics}>{([sample.a, sample.b, sample.peak, sample.rms]).map((n, i) => <div key={i}><span>{(zh ? ["探针 A", "探针 B", "最大绝对位移", "全场均方根位移"] : ["Probe A", "Probe B", "Peak absolute displacement", "Field RMS displacement"])[i]}</span><strong data-testid={i === 3 ? "wave-rms" : undefined}>{numbers(n)}</strong></div>)}</div>
    <p className={styles.units}>{zh ? `${waveWidth} × ${waveHeight} 模型格点；时间以模拟步计，位移采用任意单位。外缘阻尼减弱回波；屏障反射，灰蓝圆区降低传播速度。` : `${waveWidth} × ${waveHeight} model cells; time is in simulation steps and displacement in arbitrary units. Edge damping reduces returning waves; barriers reflect and the blue-grey patch slows propagation.`}</p>
    <div className={styles.actions}><button disabled={!past.length} onClick={() => undo()}>{zh ? "撤销实验编辑" : "Undo experiment edit"}</button><button disabled={!future.length} onClick={() => undo(true)}>{zh ? "重做实验编辑" : "Redo experiment edit"}</button><button disabled={!ready || !scene.recipe.walls.length} onClick={() => edit({ ...scene.recipe, walls: [] })}>{zh ? "清除自绘屏障" : "Clear extra barriers"}</button><button disabled={!ready || !scene.recipe.pulses.length} onClick={() => edit({ ...scene.recipe, pulses: [] })}>{zh ? "清除额外脉冲" : "Clear added pulses"}</button></div>
    <div className={styles.keepGrid}><section><h3>{zh ? "带走这次实验" : "Keep this experiment"}</h3><p>{zh ? "PNG 保留平滑预览，SVG 保留逐格颜色。CSV 保存从第 0 步到当前时刻的探针与全场读数。场数据 JSON 包含每格位移、介质和完整记录。" : "PNG keeps the smooth preview; SVG keeps the individual cell colours. CSV keeps probe and field readings from step 0 to now. Field JSON includes each cell, the medium and the complete trace."}</p><div className={styles.actions}><button disabled={!ready || !current} onClick={() => void png()}>{zh ? "下载波场 PNG" : "Download field PNG"}</button><button disabled={!ready || !current} onClick={() => saveBrowserFile(waveSVG(result, scene), "wave-observatory.svg", "image/svg+xml")}>{zh ? "下载波场 SVG" : "Download field SVG"}</button><button disabled={!ready || !current} onClick={() => saveBrowserFile(waveCSV(result), "wave-probes.csv", "text/csv")}>{zh ? "导出探针 CSV" : "Export probe CSV"}</button><button disabled={!ready || !current} onClick={() => saveBrowserFile(JSON.stringify({ version: 1, units: "model cells / steps / arbitrary displacement", scene: code, width: waveWidth, height: waveHeight, field: [...result.current], barriers: [...result.medium.solid], speedSquared: [...result.medium.coefficient], trace: result.trace }), "wave-field.json", "application/json")}>{zh ? "导出场数据 JSON" : "Export field JSON"}</button><button disabled={!ready} onClick={() => saveBrowserFile(JSON.stringify({ version: 1, wave: code }, null, 2), "wave-settings.json", "application/json")}>{zh ? "导出设置 JSON" : "Export settings JSON"}</button><button disabled={!ready} onClick={share}>{zh ? "分享实验" : "Share experiment"}</button></div>{shared && <label>{zh ? "实验链接" : "Experiment link"}<input aria-label={zh ? "实验链接" : "Experiment link"} readOnly value={shared} onFocus={event => event.target.select()}/></label>}<LanguageLink zh={zh} href={(zh ? "" : "/zh") + wavePath + suffix}>{zh ? "带着实验切换到 English" : "Continue this experiment in 中文"}</LanguageLink></section>
    <section><h3>{zh ? "我的实验收藏" : "My experiment shelf"}</h3><p>{zh ? "当前实验自动保存在此浏览器。最多收藏六个命名版本；用链接或设置 JSON 带到另一台设备。" : "The current experiment is saved in this browser. Keep six named versions; use a link or settings JSON on another device."}</p><label>{zh ? "实验名称" : "Experiment name"}<input aria-label={zh ? "实验名称" : "Experiment name"} maxLength={40} value={name} onChange={event => setName(event.target.value)}/></label><button disabled={!ready || saved.length >= 6} onClick={() => { setSaved([...saved, { name: name.trim() || waveStudies[scene.recipe.preset].title[locale], code }]); setName(""); }}>{zh ? "收藏当前实验" : "Save experiment"}</button><ul className={styles.saved}>{saved.map((item, i) => <li key={i}><button onClick={() => { const next = decodeWave(item.code); if (next) restore(next); }}>{item.name}</button><button aria-label={zh ? `移除 ${item.name}` : `Remove ${item.name}`} onClick={() => setSaved(saved.filter((_, index) => index !== i))}>{zh ? "移除" : "Remove"}</button></li>)}</ul>{saved.length === 6 && <p>{zh ? "收藏已满，请先移除一个版本。" : "The shelf is full. Remove a version before saving another."}</p>}</section></div>
    <details className={styles.import}><summary>{zh ? "恢复实验代码或设置 JSON" : "Restore an experiment code or settings JSON"}</summary><label>{zh ? "实验代码或设置 JSON" : "Experiment code or settings JSON"}<textarea aria-label={zh ? "实验代码或设置 JSON" : "Experiment code or settings JSON"} rows={4} maxLength={4000} value={input} onChange={event => setInput(event.target.value)}/></label><button disabled={!ready} onClick={() => { try { let code = input.trim(); if (code.startsWith("{")) { const data = JSON.parse(code); if (data.version !== 1 || typeof data.wave !== "string") throw new Error("version"); code = data.wave; } const next = decodeWave(code); if (!next) throw new Error("code"); restore(next); setMessage(zh ? "实验已恢复。" : "Experiment restored."); } catch { setMessage(zh ? "未能恢复，请检查代码和版本。当前实验已保留。" : "The experiment could not be restored. Check the code and version; the current experiment is preserved."); } }}>{zh ? "恢复实验" : "Restore experiment"}</button></details>
    <p role="status" className={styles.status}>{message || (!current ? (zh ? "正在重算波场…" : "Recomputing the field…") : "")}</p>
  </section>;
}
