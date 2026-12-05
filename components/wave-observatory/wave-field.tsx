"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { waveColour, waveHeight, waveHorizon, waveInterior, waveWidth, type WaveScene, type WaveSnapshot } from "@/lib/wave-observatory";
import type { Locale } from "@/lib/site";
import styles from "./wave.module.css";

export type WaveTool = "pulse" | "barrier" | "a" | "b";
const rasters = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
export function drawWave(canvas: HTMLCanvasElement, result: WaveSnapshot, scene: WaveScene, cursor?: number, pending: number[] = []) {
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  let raster = rasters.get(canvas);
  if (!raster) { raster = document.createElement("canvas"); raster.width = waveWidth; raster.height = waveHeight; rasters.set(canvas, raster); }
  const small = raster.getContext("2d"); if (!small) return;
  const image = small.createImageData(waveWidth, waveHeight);
  ctx.fillStyle = "#0c1825"; ctx.fillRect(0, 0, 960, 600);
  for (let i = 0; i < result.current.length; i++) {
    const colour = result.medium.solid[i] ? [12, 24, 37] : waveColour(result.current[i], scene);
    image.data.set([...colour, 255], i * 4);
  }
  small.putImageData(image, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(raster, 0, 0, 960, 600);
  ctx.fillStyle = "#91a4b0";
  for (let i = 0; i < result.current.length; i++) if (result.medium.solid[i]) ctx.fillRect(i % waveWidth * 10, Math.floor(i / waveWidth) * 10, 10, 10);
  ctx.strokeStyle = "#ffffff0b"; ctx.lineWidth = 1;
  for (let x = 0; x <= 960; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 600); ctx.stroke(); }
  for (let y = 0; y <= 600; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke(); }
  if (scene.recipe.preset === 5) {
    ctx.strokeStyle = "#a7d9ef99"; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(535, 305, 130, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#b6d4e1"; ctx.font = "15px system-ui,sans-serif"; ctx.fillText("0.6 c", 505, 158);
  }
  for (const source of result.medium.sources) {
    const x = source.index % waveWidth * 10 + 5, y = Math.floor(source.index / waveWidth) * 10 + 5;
    ctx.strokeStyle = source.at === null ? "#c8e4ed" : "#edc78e"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); ctx.stroke();
  }
  scene.recipe.probes.forEach((i, p) => {
    const x = i % waveWidth * 10 + 5, y = Math.floor(i / waveWidth) * 10 + 5;
    ctx.strokeStyle = p ? "#a7d9ef" : "#ffbd8b"; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke(); ctx.font = "bold 17px system-ui,sans-serif"; ctx.fillText(p ? "B" : "A", x + 14, y + 6);
  });
  ctx.fillStyle = "#f5d09d99"; for (const i of pending) ctx.fillRect(i % waveWidth * 10, Math.floor(i / waveWidth) * 10, 10, 10);
  if (cursor !== undefined) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.strokeRect(cursor % waveWidth * 10 + 1, Math.floor(cursor / waveWidth) * 10 + 1, 8, 8); }
}
export function WaveField({ result, scene, locale, tool, canvasRef, onPoint, onStroke }: {
  result: WaveSnapshot; scene: WaveScene; locale: Locale; tool: WaveTool; canvasRef: RefObject<HTMLCanvasElement | null>;
  onPoint: (index: number) => void; onStroke: (indices: number[], erase: boolean) => void;
}) {
  const zh = locale === "zh", [cursor, setCursor] = useState(48 + 30 * waveWidth), [pending, setPending] = useState<number[]>([]);
  const stroke = useRef<{ indices: number[]; erase: boolean } | null>(null);
  useEffect(() => { if (canvasRef.current) drawWave(canvasRef.current, result, scene, cursor, pending); }, [canvasRef, result, scene, cursor, pending]);
  function position(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect(), x = Math.max(2, Math.min(waveWidth - 3, Math.floor((event.clientX - rect.left) / rect.width * waveWidth))), y = Math.max(2, Math.min(waveHeight - 3, Math.floor((event.clientY - rect.top) / rect.height * waveHeight)));
    return x + y * waveWidth;
  }
  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0) return; event.currentTarget.focus(); const i = position(event); setCursor(i);
    if (tool === "barrier") { event.currentTarget.setPointerCapture(event.pointerId); stroke.current = { indices: [i], erase: scene.recipe.walls.includes(i) }; setPending([i]); }
    else onPoint(i);
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const i = position(event); setCursor(i); const active = stroke.current;
    if (!active || active.indices.includes(i) || active.indices.length >= 128) return;
    const last = active.indices.at(-1)!, x0 = last % waveWidth, y0 = Math.floor(last / waveWidth), x1 = i % waveWidth, y1 = Math.floor(i / waveWidth), steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let step = 1; step <= steps && active.indices.length < 128; step++) {
      const cell = Math.round(x0 + (x1 - x0) * step / steps) + Math.round(y0 + (y1 - y0) * step / steps) * waveWidth;
      if (waveInterior(cell) && !active.indices.includes(cell)) active.indices.push(cell);
    }
    setPending([...active.indices]);
  }
  function commit() { const active = stroke.current; stroke.current = null; setPending([]); if (active) onStroke(active.indices, active.erase); }
  function key(event: KeyboardEvent<HTMLCanvasElement>) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -waveWidth, ArrowDown: waveWidth };
    if (event.key in steps) { event.preventDefault(); const next = cursor + steps[event.key]; if (waveInterior(next)) setCursor(next); }
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); if (tool === "barrier") onStroke([cursor], scene.recipe.walls.includes(cursor)); else onPoint(cursor); }
  }
  return <div className={styles.fieldWrap}><canvas ref={canvasRef} width="960" height="600" tabIndex={0} role="application" aria-label={zh ? "可编辑波场" : "Editable wave field"} aria-describedby="wave-keys" onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={commit} onLostPointerCapture={commit} onPointerCancel={() => { stroke.current = null; setPending([]); }}>{zh ? "波场图。使用下方时间轴和探针读数查看实验。" : "Wave field. Use the timeline and probe readings below to inspect the experiment."}</canvas><div className={styles.fieldCaption}><span>{zh ? "光标" : "Cursor"} {cursor % waveWidth}, {Math.floor(cursor / waveWidth)}</span><span>{zh ? "十字：波源 · 圆圈：探针" : "Cross: source · Circle: probe"}</span></div></div>;
}
export function ProbeChart({ result, locale }: { result: WaveSnapshot; locale: Locale }) {
  const range = Math.max(.01, ...result.trace.flatMap(p => [Math.abs(p.a), Math.abs(p.b)])) * 1.1;
  const points = (key: "a" | "b") => result.trace.map(p => `${48 + p.step / waveHorizon * 890},${88 - p[key] / range * 60}`).join(" ");
  return <figure className={styles.chart}><figcaption>{locale === "zh" ? "两枚探针的位移记录" : "Displacement at two probes"}<span><i/> A <i/> B</span></figcaption><svg viewBox="0 0 960 182" role="img" aria-label={locale === "zh" ? "探针 A 与 B 随时间变化的位移曲线" : "Probe A and B displacement over model steps"}>
    {[28, 88, 148].map(y => <line key={y} x1="48" x2="938" y1={y} y2={y} stroke="#ffffff25"/>)}
    {[0, 120, 240, 360, 480].map(n => <text key={n} x={48 + n / waveHorizon * 890} y="174" textAnchor="middle" fill="#c0d2de" fontSize="13">{n}</text>)}
    <text x="40" y="33" textAnchor="end" fill="#c0d2de" fontSize="12">{range.toFixed(2)}</text><text x="40" y="93" textAnchor="end" fill="#c0d2de" fontSize="12">0</text><text x="40" y="153" textAnchor="end" fill="#c0d2de" fontSize="12">-{range.toFixed(2)}</text>
    <polyline points={points("a")} fill="none" stroke="#ffbd8b" strokeWidth="2"/><polyline points={points("b")} fill="none" stroke="#a7d9ef" strokeWidth="2"/>
    <line x1={48 + result.step / waveHorizon * 890} x2={48 + result.step / waveHorizon * 890} y1="16" y2="152" stroke="#ffffff80" strokeDasharray="3 5"/>
  </svg></figure>;
}
