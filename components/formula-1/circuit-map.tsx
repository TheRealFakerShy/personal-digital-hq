"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { apexPosition, type ApexGeometry } from "@/lib/apex-circuit";
import type { CircuitPoint } from "@/lib/circuit-workshop";
import s from "./circuit-workshop.module.css";

const sectorColours = ["#66d9f0", "#f3c779", "#cba9ff"];

type CircuitMapProps = {
  geometry: ApexGeometry;
  points: CircuitPoint[];
  selected: number;
  label: string;
  heat: boolean;
  editing: boolean;
  car: number | null;
  ghost: number | null;
  onSelect: (index: number) => void;
  onMove: (index: number, x: number, y: number) => void;
};

export function CircuitMap({ geometry, points, selected, label, heat, editing, car, ghost, onSelect, onMove }: CircuitMapProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const gesture = useRef<{ pointer: number; index: number } | null>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
    ctx.fillStyle = "#10191e";
    ctx.fillRect(0, 0, 1000, 640);
    ctx.strokeStyle = "#1e2e35";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 20; x < 1000; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, 640); }
    for (let y = 20; y < 640; y += 40) { ctx.moveTo(0, y); ctx.lineTo(1000, y); }
    ctx.stroke();

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const outline = new Path2D(geometry.path);
    ctx.strokeStyle = "#36434b";
    ctx.lineWidth = 48;
    ctx.stroke(outline);
    ctx.strokeStyle = "#6d7d85";
    ctx.lineWidth = 36;
    ctx.stroke(outline);
    ctx.strokeStyle = "#222c32";
    ctx.lineWidth = 32;
    ctx.stroke(outline);
    if (heat) {
      ctx.lineWidth = 6;
      for (const [i, point] of geometry.points.entries()) {
        if (!Number.isFinite(point.safe)) continue;
        const next = geometry.points[(i + 1) % geometry.points.length];
        const hue = 11 + (point.safe - 31) / 57 * 171;
        ctx.strokeStyle = `hsl(${hue} 76% 63%)`;
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
      }
    }
    for (const [i, colour] of sectorColours.entries()) {
      const mark = apexPosition(geometry, geometry.length * i / 3);
      if (!Number.isFinite(mark.x + mark.y + mark.angle)) continue;
      ctx.save();
      ctx.translate(mark.x, mark.y);
      ctx.rotate(mark.angle);
      ctx.fillStyle = colour;
      if (i === 0) {
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 2; col++) {
            ctx.fillStyle = (row + col) % 2 === 0 ? "#f3fbff" : "#172027";
            ctx.fillRect(col * 4 - 4, row * 4 - 16, 4, 4);
          }
        }
      } else {
        ctx.fillRect(-2, -22, 4, 44);
      }
      ctx.restore();
    }
    for (const fraction of [0.09, 0.42, 0.75]) {
      const point = apexPosition(geometry, geometry.length * fraction);
      if (!Number.isFinite(point.x + point.y + point.angle)) continue;
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(point.angle);
      ctx.strokeStyle = "#f1f5f5";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, -6); ctx.lineTo(1, 0); ctx.lineTo(-6, 6);
      ctx.stroke();
      ctx.restore();
    }
    if (editing) {
      const scale = Math.max(1, Math.min(2, 650 / Math.max(1, canvas.current?.clientWidth ?? 650)));
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold ${15 * scale}px system-ui`;
      points.forEach(([x, y], i) => {
        ctx.fillStyle = i === selected ? "#f3c779" : "#10191e";
        ctx.strokeStyle = i === selected ? "#f3c779" : "#d6e2e7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 12 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = i === selected ? "#151718" : "#f2f5f5";
        ctx.fillText(String(i + 1), x, y);
      });
    }
    function drawCar(distance: number, reference: boolean) {
      if (!ctx) return;
      const point = apexPosition(geometry, distance);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(point.angle);
      ctx.translate(0, reference ? 9 : -8);
      ctx.fillStyle = reference ? "#f3c779" : "#f4fcff";
      ctx.fillRect(-13, -3, 25, 6);
      ctx.fillRect(-10, -8, 6, 16);
      ctx.fillRect(8, -7, 4, 14);
      ctx.fillStyle = "#10191e";
      ctx.fillRect(-4, -2, 7, 4);
      ctx.restore();
    }
    if (ghost !== null) drawCar(ghost, true);
    if (car !== null) drawCar(car, false);
  }, [geometry, points, selected, heat, editing, car, ghost]);

  function position(event: PointerEvent<HTMLCanvasElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width * 1000, (event.clientY - box.top) / box.height * 640];
  }
  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (!editing || !event.isPrimary || event.button !== 0) return;
    const [x, y] = position(event);
    let closest = Math.max(27, 20_000 / event.currentTarget.clientWidth);
    let index = -1;
    points.forEach(([px, py], i) => {
      const distance = Math.hypot(x - px, y - py);
      if (distance >= closest) return;
      closest = distance;
      index = i;
    });
    if (index < 0) return;
    onSelect(index);
    gesture.current = { pointer: event.pointerId, index };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const drag = gesture.current;
    if (!editing || drag?.pointer !== event.pointerId) return;
    const [x, y] = position(event);
    onMove(drag.index, x, y);
  }
  function end(event: PointerEvent<HTMLCanvasElement>) {
    if (gesture.current?.pointer === event.pointerId) gesture.current = null;
  }
  return <canvas ref={canvas} width={1500} height={960} className={s.map} aria-label={label}
    role="img" data-testid="circuit-map" data-editing={editing} onPointerDown={start} onPointerMove={move}
    onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} />;
}
