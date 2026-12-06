"use client";

import { useRef } from "react";
import { chosenTour, tourLetter, tourPalettes, tourPathData, tourPosition, tourProject, type TourPoint, type TourScene } from "@/lib/route-weaver";
import type { Locale } from "@/lib/site";
import styles from "./tour.module.css";

export function TourPicture({ scene, reference, order, selected, locale, ready, select, begin, move }: {
  scene: TourScene; reference: TourScene | null; order: number[]; selected: number; locale: Locale; ready: boolean;
  select: (i: number) => void; begin: () => void; move: (i: number, p: TourPoint) => void;
}) {
  const svg = useRef<SVGSVGElement>(null), drag = useRef<number | null>(null), p = tourPalettes[scene.palette], zh = locale === "zh";
  function position(e: React.PointerEvent) {
    const node = svg.current!, matrix = node.getScreenCTM();
    if (!matrix) return null; const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    return tourPosition(point.x, point.y);
  }
  return <svg ref={svg} className={styles.stage} viewBox="0 0 800 560" role="group" aria-label={zh ? "巡回路线画布" : "Tour drawing stage"}
    onPointerDown={e => {
      if (!ready || e.button !== 0) return;
      const matrix = svg.current?.getScreenCTM(); if (!matrix) return;
      const nearest = scene.points.map((point, i) => { const [x, y] = tourProject(point), screen = new DOMPoint(x, y).matrixTransform(matrix); return { i, distance: Math.hypot(screen.x - e.clientX, screen.y - e.clientY) }; }).sort((a, b) => a.distance - b.distance)[0];
      // Use a 48 CSS-pixel target even when the drawing is scaled down on a phone.
      if (nearest.distance > 24) return;
      e.preventDefault(); select(nearest.i); begin(); drag.current = nearest.i; svg.current?.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e => { if (drag.current !== null) { const point = position(e); if (point) move(drag.current, point); } }}
    onPointerUp={e => { drag.current = null; if (svg.current?.hasPointerCapture(e.pointerId)) svg.current.releasePointerCapture(e.pointerId); }}
    onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
    <title>{zh ? "拖动站点，比较闭合路线" : "Drag stops and compare closed tours"}</title>
    <rect width="800" height="560" rx="20" fill={p.bg}/>
    <g stroke={p.grid} opacity=".5" strokeWidth="1">{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${60 + i * 68},50V510 M60,${50 + i * 46}H740`}/>)}</g>
    {reference && <path data-testid="tour-reference" d={tourPathData(reference.points, chosenTour(reference))} fill="none" stroke={p.muted} strokeWidth="3" strokeDasharray="8 6"/>}
    <path data-testid="tour-current" d={tourPathData(scene.points, order)} fill="none" stroke={p.line} strokeWidth="3" strokeLinejoin="round"/>
    {scene.points.map((point, i) => { const [x, y] = tourProject(point); return <g key={i}>
      <circle cx={x} cy={y} r={i === selected ? 16 : 11} fill={p.bg} stroke={i === scene.order[0] ? p.line : p.accent} strokeWidth={i === selected ? 4 : 2} role="button" tabIndex={ready ? 0 : -1} aria-label={zh ? `移动站点 ${tourLetter(i)}` : `Move stop ${tourLetter(i)}`} aria-pressed={selected === i}
        onFocus={() => select(i)}
        onKeyDown={e => { const directions: Record<string, TourPoint> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }, direction = directions[e.key]; if (!ready || !direction) return; e.preventDefault(); begin(); const delta = e.shiftKey ? 25 : 5; move(i, [Math.max(0, Math.min(1000, point[0] + delta * direction[0])), Math.max(0, Math.min(1000, point[1] + delta * direction[1]))]); }}/>
      <text x={x + 19} y={y - 18} fill={p.ink} stroke={p.bg} strokeWidth="4" paintOrder="stroke" pointerEvents="none" fontSize="22">{tourLetter(i)}</text>
    </g>; })}
  </svg>;
}
