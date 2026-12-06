"use client";

import { useRef } from "react";
import { cellAnalysis, cellLetter, cellPalettes, cellPolygonPath, cellPosition, cellProject, reliefPieces, type CellPoint, type CellScene } from "@/lib/cell-studio";
import type { Locale } from "@/lib/site";
import styles from "./cell.module.css";

export function CellPicture({ scene, locale, selected = 0, editable = false, reference = false, select = () => {}, begin = () => {}, move = () => {} }: {
  scene: CellScene; locale: Locale; selected?: number; editable?: boolean; reference?: boolean;
  select?: (i: number) => void; begin?: () => void; move?: (i: number, p: CellPoint) => void;
}) {
  const svg = useRef<SVGSVGElement>(null), drag = useRef<number | null>(null), palette = cellPalettes[scene.palette], cells = cellAnalysis(scene), zh = locale === "zh", canDrag = editable && scene.view === "flat" && scene.marks;
  return <svg ref={svg} viewBox={scene.view === "relief" ? "0 180 800 510" : "0 0 800 800"} data-view={scene.view} className={styles.stage} role="group" aria-label={reference ? (zh ? "固定参照分区" : "Pinned cell drawing") : (zh ? "分区绘图画布" : "Cell drawing stage")}
    onPointerDown={event => {
      if (!canDrag || event.button !== 0) return; const matrix = svg.current?.getScreenCTM(); if (!matrix) return;
      const nearest = scene.sites.map((point, i) => { const p = new DOMPoint(...cellProject(point)).matrixTransform(matrix); return { i, distance: Math.hypot(p.x - event.clientX, p.y - event.clientY) }; }).sort((a, b) => a.distance - b.distance)[0];
      if (nearest.distance > 24) return; event.preventDefault(); select(nearest.i); begin(); drag.current = nearest.i; svg.current?.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => { if (!canDrag || drag.current === null) return; const matrix = svg.current?.getScreenCTM(); if (!matrix) return; const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()); move(drag.current, cellPosition(p.x, p.y)); }}
    onPointerUp={event => { drag.current = null; if (svg.current?.hasPointerCapture(event.pointerId)) svg.current.releasePointerCapture(event.pointerId); }}
    onLostPointerCapture={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
    <title>{zh ? "种子、分区与留缝切片" : "Seeds, regions and inset pieces"}</title><rect width="800" height="800" rx="24" fill={palette.bg}/>
    {scene.view === "relief" ? <><ellipse cx="400" cy="555" rx="310" ry="100" fill="#000" opacity=".15"/>{reliefPieces(scene).map(piece => <g key={piece.id}>{piece.sides.map((side, i) => <g key={i}><polygon points={side.map(p => p.join(",")).join(" ")} fill={palette.colors[piece.id % 8]}/><polygon points={side.map(p => p.join(",")).join(" ")} fill="#000" opacity=".32"/></g>)}<polygon data-cell={piece.id} data-testid={reference ? undefined : "cell-relief-top"} points={piece.top.map(p => p.join(",")).join(" ")} fill={palette.colors[piece.id % 8]} stroke={palette.bg} strokeWidth=".6"/></g>)}</> : <>
      <rect x="52" y="52" width="696" height="696" fill="none" stroke={palette.muted} strokeWidth="1"/>
      {cells.map(cell => cell.tile.length > 0 && <path key={cell.id} data-cell={cell.id} data-testid={reference ? undefined : "cell-region"} d={cellPolygonPath(cell.tile)} fill={palette.colors[cell.id % 8]}/>)}
      {scene.marks && cells.map(cell => { const [x, y] = cellProject(scene.sites[cell.id]), centre = cell.centroid ? cellProject(cell.centroid) : null; return <g key={cell.id}>
        {centre && <path d={`M${x},${y}L${centre[0]},${centre[1]} M${centre[0] - 5},${centre[1]}h10 M${centre[0]},${centre[1] - 5}v10`} stroke={palette.ink} strokeWidth="1.5" strokeDasharray="3 3" fill="none"/>}
        <circle cx={x} cy={y} r={cell.id === selected && !reference ? 10 : 6} fill={palette.bg} stroke={palette.ink} strokeWidth="2" role={reference ? undefined : "button"} tabIndex={canDrag ? 0 : -1} aria-label={reference ? undefined : (zh ? `移动种子 ${cellLetter(cell.id)}` : `Move seed ${cellLetter(cell.id)}`)} aria-disabled={!canDrag} aria-pressed={reference ? undefined : cell.id === selected} onFocus={() => select(cell.id)}
          onKeyDown={event => { const directions: Record<string, CellPoint> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }, direction = directions[event.key]; if (!canDrag || !direction) return; event.preventDefault(); begin(); const delta = event.shiftKey ? 25 : 5, p = scene.sites[cell.id]; move(cell.id, [Math.max(0, Math.min(1000, p[0] + direction[0] * delta)), Math.max(0, Math.min(1000, p[1] + direction[1] * delta))]); }}/>
        <text x={x + 13} y={y - 12} fontSize="20" fill={palette.ink} stroke={palette.bg} strokeWidth="3" paintOrder="stroke" pointerEvents="none">{cellLetter(cell.id)}</text>
      </g>; })}
    </>}
  </svg>;
}
