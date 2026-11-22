"use client";

import { useEffect, useRef } from "react";
import { trackHalfWidth, type Incident } from "@/lib/stewards-room";

export function StewardsTrack({ incident, cursor }: { incident: Incident; cursor: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const target = element;
    const ctx = context;
    function draw() {
      const { width, height } = target.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (target.width !== pixelWidth) target.width = pixelWidth;
      if (target.height !== pixelHeight) target.height = pixelHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bend = incident.layout === "bend";
      const scale = Math.min(height / 23, width / 47);
      const point = (distance: number, offset: number) => ({
        x: width * (.02 + distance / 108),
        y: height * (.43 + (bend ? .16 * ((distance - 50) / 52) ** 2 : 0)) + scale * offset,
      });
      function edge(offset: number, start = 0, end = 104) {
        const first = point(start, offset);
        ctx.moveTo(first.x, first.y);
        for (let d = start + 1; d <= end; d++) {
          const next = point(d, offset);
          ctx.lineTo(next.x, next.y);
        }
      }
      ctx.fillStyle = "#132823";
      ctx.fillRect(0, 0, width, height);
      ctx.beginPath();
      edge(trackHalfWidth, 0);
      for (let d = 104; d >= 0; d--) {
        const next = point(d, -trackHalfWidth);
        ctx.lineTo(next.x, next.y);
      }
      ctx.closePath();
      ctx.fillStyle = "#303a43";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#d6e2e8";
      for (const side of [-trackHalfWidth, trackHalfWidth]) {
        ctx.beginPath();
        edge(side);
        ctx.stroke();
      }
      ctx.strokeStyle = "#5d7180";
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      edge(0);
      ctx.stroke();
      ctx.setLineDash([]);
      const from = Math.floor(cursor);
      const end = Math.min(from + 1, incident.frames.length - 1);
      const ratio = cursor - from;
      const cars = ["#ffc277", "#92d8ff"];
      for (const [index, color] of cars.entries()) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = .6;
        ctx.beginPath();
        const start = point(...incident.frames[0][index]);
        ctx.moveTo(start.x, start.y);
        for (let frame = 1; frame <= from; frame++) {
          const prior = point(...incident.frames[frame][index]);
          ctx.lineTo(prior.x, prior.y);
        }
        const [fromDistance, fromOffset] = incident.frames[from][index];
        const [toDistance, toOffset] = incident.frames[end][index];
        const distance = fromDistance + (toDistance - fromDistance) * ratio;
        const offset = fromOffset + (toOffset - fromOffset) * ratio;
        const present = point(distance, offset);
        ctx.lineTo(present.x, present.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        const size = Math.max(17, width / 23);
        ctx.fillStyle = color;
        ctx.strokeStyle = "#101c22";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(present.x - size / 2, present.y - size / 4, size, size / 2, size / 6);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = index === 0 ? "bottom" : "top";
        ctx.font = "700 12px system-ui";
        ctx.fillText(index === 0 ? "19" : "07", present.x, present.y + (index === 0 ? -size / 3 : size / 3));
      }
    }
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(target);
    return () => observer.disconnect();
  }, [incident, cursor]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
