"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/site";
import type { RailNetwork, Station } from "@/lib/transit-network";
import type { Journey } from "@/lib/transit-routing";
import s from "./transit-lab.module.css";

type Point = readonly [number, number];

export function TransitMap({ network, journey, minute, locale }: { network: RailNetwork; journey: Journey | undefined; minute: number; locale: Locale }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const { width, height } = size;
    if (!canvas || !width || !height) return;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    const stations = new Map(network.stations.map(station => [station.id, station]));
    const { origin, position } = positionAt(journey, minute, stations);
    const plot = (x: number, y: number): Point => [x * width / 620, y * height / 320];
    const points = (ids: readonly string[]) => ids.map(id => {
      const station = stations.get(id)!;
      return plot(station.x, station.y);
    });

    function path(vertices: Point[], color: string, weight: number) {
      if (!context || !vertices.length) return;
      context.beginPath();
      context.moveTo(...vertices[0]);
      for (const vertex of vertices.slice(1)) context.lineTo(...vertex);
      context.lineCap = "round";
      context.lineJoin = "round";
      context.strokeStyle = color;
      context.lineWidth = weight;
      context.stroke();
    }

    for (const line of network.lines) {
      let previous: Point | undefined;
      for (const point of points(line.stops)) {
        if (previous) {
          const displacement = (Number(line.id) - 2.5) * 3;
          const angle = Math.atan2(point[1] - previous[1], point[0] - previous[0]);
          const shift = (value: Point): Point => [value[0] - Math.sin(angle) * displacement, value[1] + Math.cos(angle) * displacement];
          path([shift(previous), shift(point)], line.color + "80", 3);
        }
        previous = point;
      }
    }

    for (const ride of journey?.rides ?? []) {
      const vertices = points(ride.stops.map(stop => stop.station));
      path(vertices, "#121b29", 10);
      path(vertices, network.lines.find(line => line.id === ride.line)!.color, 5);
    }

    context.textAlign = "center";
    context.font = `600 ${width < 420 ? 10 : 13}px system-ui, sans-serif`;
    for (const station of network.stations) {
      const [x, y] = plot(station.x, station.y);
      const onRoute = origin === station || journey?.rides.some(ride => ride.stops.some(stop => stop.station === station.id));
      context.beginPath();
      context.arc(x, y, onRoute ? 5 : 3.5, 0, Math.PI * 2);
      context.fillStyle = onRoute ? "#fff1cf" : "#9cacc0";
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle = "#172232";
      context.stroke();
      const words = station.name[locale].split(" ");
      const lines = width < 420 && words.length > 1 ? [words[0], words.slice(1).join(" ")] : [station.name[locale]];
      lines.forEach((label, index) => {
        const labelY = station.y === 282 ? y + 15 + index * 11 : y - 12 - (lines.length - index - 1) * 11;
        context.lineWidth = 3;
        context.strokeStyle = "#121b29";
        context.strokeText(label, x, labelY);
        context.fillStyle = "#f3f7fe";
        context.fillText(label, x, labelY);
      });
    }
    if (position) {
      const [x, y] = plot(...position);
      context.beginPath();
      context.arc(x, y, 8, 0, Math.PI * 2);
      context.fillStyle = "#fff2b4";
      context.fill();
      context.strokeStyle = "#121b29";
      context.lineWidth = 3;
      context.stroke();
    }
  }, [network, journey, minute, locale, size]);

  return <canvas ref={ref} className={s.map} aria-hidden="true" />;
}

function positionAt(journey: Journey | undefined, minute: number, stations: Map<string, Station>): { origin?: Station; position?: Point } {
  const rides = journey?.rides ?? [];
  if (!rides.length) return {};
  const origin = stations.get(rides[0].stops[0].station)!;
  let position: Point = [origin.x, origin.y];
  for (const ride of rides) {
    if (minute < ride.board) break;
    for (let index = 1; index < ride.stops.length; index++) {
      const before = ride.stops[index - 1];
      const after = ride.stops[index];
      const a = stations.get(before.station)!;
      const b = stations.get(after.station)!;
      const progress = Math.min(1, (minute - before.minute) / (after.minute - before.minute));
      position = [a.x + (b.x - a.x) * progress, a.y + (b.y - a.y) * progress];
      if (minute <= after.minute) return { origin, position };
    }
  }
  return { origin, position };
}
