"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { complexText, fractalEscape, fractalPixel, fractalPoint, fractalRenderKey, fractalText, panFractal, zoomFractal, type Complex, type FractalPlane, type FractalScene, type FractalSpec, type FractalView } from "@/lib/fractal-voyage";
import { createFractalRenderer } from "@/lib/fractal-renderer";
import type { Locale } from "@/lib/site";
import styles from "./fractal.module.css";

export function FractalViewport({ plane, scene, locale, canvasRef, onView, onPick, onComplete }: {
  plane: FractalPlane; scene: FractalScene; locale: Locale; canvasRef: RefObject<HTMLCanvasElement | null>;
  onView: (plane: FractalPlane, view: FractalView) => void; onPick: (plane: FractalPlane, point: Complex) => void; onComplete: (plane: FractalPlane, key: string) => void;
}) {
  const zh = locale === "zh", key = fractalRenderKey(plane, scene), spec = useMemo(() => JSON.parse(key) as FractalSpec, [key]);
  const renderer = useRef<ReturnType<typeof createFractalRenderer> | null>(null), pointer = useRef<{ x: number; y: number; view: FractalView } | null>(null);
  const pendingPick = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [finished, setFinished] = useState(""), [progress, setProgress] = useState(0), [backend, setBackend] = useState("pending"), [unescaped, setUnescaped] = useState(0), [offset, setOffset] = useState<Complex>([0, 0]), [hover, setHover] = useState<Complex | null>(null);
  const busy = finished !== key, label = plane === "m" ? (zh ? "Mandelbrot 参数平面" : "Parameter plane") : (zh ? "Julia 起点平面" : "Julia plane");
  const marker = fractalPixel(scene[plane], plane === "m" ? scene.c : scene.z, 640, 480), visible = marker[0] >= 0 && marker[0] <= 640 && marker[1] >= 0 && marker[1] <= 480;
  const probe = hover ? fractalEscape(plane, hover, scene.c, scene.iterations) : null;
  useEffect(() => {
    const engine = createFractalRenderer(setProgress, frame => {
      const canvas = canvasRef.current; if (!canvas) return; const ctx = canvas.getContext("2d"); if (!ctx) return;
      canvas.width = frame.spec.width; canvas.height = frame.spec.height; ctx.putImageData(new ImageData(frame.pixels, frame.spec.width, frame.spec.height), 0, 0);
      const done = JSON.stringify(frame.spec); setFinished(done); setBackend(frame.backend); setUnescaped(frame.unescaped); setOffset([0, 0]); onComplete(plane, done);
    }); renderer.current = engine;
    return () => { engine.dispose(); renderer.current = null; };
  }, [canvasRef, onComplete, plane]);
  useEffect(() => { const id = requestAnimationFrame(() => renderer.current?.render(spec)); return () => { cancelAnimationFrame(id); renderer.current?.cancel(); }; }, [spec]);
  function cancelPick() { if (pendingPick.current !== null) { clearTimeout(pendingPick.current); pendingPick.current = null; } }
  useEffect(() => () => { if (pendingPick.current !== null) { clearTimeout(pendingPick.current); pendingPick.current = null; } }, [scene.m, scene.j, scene.c, scene.z, scene.iterations, scene.quality, scene.palette, scene.smooth]);
  function position(event: { currentTarget: HTMLCanvasElement; clientX: number; clientY: number }) { const r = event.currentTarget.getBoundingClientRect(); return fractalPoint(scene[plane], event.clientX - r.left, event.clientY - r.top, r.width, r.height); }
  function down(event: PointerEvent<HTMLCanvasElement>) { if (event.button !== 0) return; event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId); pointer.current = { x: event.clientX, y: event.clientY, view: scene[plane] }; }
  function move(event: PointerEvent<HTMLCanvasElement>) { setHover(position(event)); if (pointer.current) setOffset([event.clientX - pointer.current.x, event.clientY - pointer.current.y]); }
  function up(event: PointerEvent<HTMLCanvasElement>) {
    const start = pointer.current; pointer.current = null; if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y, r = event.currentTarget.getBoundingClientRect();
    if (Math.hypot(dx, dy) > 3) { cancelPick(); const next = panFractal(start.view, -dx / r.width * start.view.span, dy / r.width * start.view.span); if (next.x === start.view.x && next.y === start.view.y) setOffset([0, 0]); else onView(plane, next); }
    else { setOffset([0, 0]); cancelPick(); if (!busy) { const point = position(event); pendingPick.current = setTimeout(() => { pendingPick.current = null; onPick(plane, point); }, 350); } }
  }
  function keyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    const vectors: Record<string, Complex> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }, step = vectors[event.key];
    if (step) { event.preventDefault(); onView(plane, panFractal(scene[plane], step[0] * scene[plane].span / 8, step[1] * scene[plane].span / 8)); }
    else if (["+", "=", "-"].includes(event.key)) { event.preventDefault(); onView(plane, zoomFractal(scene[plane], event.key === "-" ? 2 : .5)); }
    else if (["Enter", " "].includes(event.key)) { event.preventDefault(); if (!busy) onPick(plane, [scene[plane].x, scene[plane].y]); }
  }
  return <figure className={styles.viewport} data-renderer={backend} aria-busy={busy}>
    <figcaption><b>{plane === "m" ? "M" : "J"}</b><span>{label}</span><small>{busy ? `${progress}%` : `${spec.width} × ${spec.height}`}</small></figcaption>
    <div className={styles.canvasBox}><canvas ref={canvasRef} width="480" height="360" tabIndex={0} role="application" aria-label={label} aria-describedby="fractal-keys" style={{ transform: `translate(${offset[0]}px,${offset[1]}px)` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { pointer.current = null; setOffset([0, 0]); }} onLostPointerCapture={() => { pointer.current = null; }} onPointerLeave={() => { if (!pointer.current) setHover(null); }} onDoubleClick={event => { cancelPick(); onView(plane, zoomFractal(scene[plane], event.shiftKey ? 2 : .5, position(event))); }} onKeyDown={keyboard}>{zh ? "分形图像。可使用下方坐标、取点记录与图文航点。" : "Fractal image. Coordinates, probe records and illustrated waypoints are available below."}</canvas>
      <svg viewBox="0 0 640 480" className={styles.overlay} aria-hidden="true" style={{ transform: `translate(${offset[0]}px,${offset[1]}px)` }}>{visible && <><circle cx={marker[0]} cy={marker[1]} r="9" fill="none" stroke="#ffffff" strokeWidth="3"/><path d={`M${marker[0] - 15},${marker[1]}h30M${marker[0]},${marker[1] - 15}v30`} stroke="#f3ca8e" strokeWidth="2"/></>}</svg>
      {busy && <div className={styles.loading} role="progressbar" aria-label={zh ? `${label}绘图进度` : `${label} rendering`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span>{zh ? "正在绘图" : "Rendering"} {progress}%</span></div>}
    </div>
    <div className={styles.viewActions}><button onClick={() => onView(plane, zoomFractal(scene[plane], .5))} aria-label={zh ? `${label}放大` : `Zoom in ${label}`}>+</button><button onClick={() => onView(plane, zoomFractal(scene[plane], 2))} aria-label={zh ? `${label}缩小` : `Zoom out ${label}`}>−</button><button onClick={() => onView(plane, plane === "m" ? { x: -.55, y: 0, span: 3.4 } : { x: 0, y: 0, span: 3.4 })}>{zh ? "重置视角" : "Reset view"}</button><span>{zh ? "宽度" : "Span"} {fractalText(scene[plane].span)}</span></div>
    <p className={styles.viewMeta}>{zh ? "中心" : "Centre"} {complexText([scene[plane].x, scene[plane].y])}<br/>{!busy && <>{zh ? "本次采样未观测逃逸" : "Samples without observed escape"} {(unescaped / (spec.width * spec.height) * 100).toFixed(1)}%</>}</p>
    <p className={styles.coordinate}>{hover && probe ? <>{complexText(hover)}<br/>{probe.escaped ? (zh ? `第 ${probe.count} 步越界` : `Escape at step ${probe.count}`) : (zh ? `${scene.iterations} 步内未观测逃逸` : `No escape observed in ${scene.iterations} steps`)}</> : (zh ? "移动指针查看坐标与逃逸记录。" : "Move the pointer to inspect coordinates and escape steps.")}</p>
  </figure>;
}
