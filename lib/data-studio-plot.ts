import { dataFormat, type ChartKind, type DataChart } from "./data-studio";

export const plotColours = ["#6ae1e7", "#ffbf78"];
export type PlotLabels = { title: string; x: string; series: string[]; count: string; empty: string; locale: "en" | "zh" };

export function plotArea(width: number, height: number) {
  return { left: width < 460 ? 56 : 77, right: width - 20, top: 63, bottom: height - 59 };
}

function extent(min: number, max: number) {
  if (min !== max) return [min, max] as const;
  const pad = Math.max(.5, Math.abs(min) * .05);
  return [min - pad, max + pad] as const;
}

function numericTicks(min: number, max: number, target: number) {
  const interval = (max - min) / target;
  const unit = 10 ** Math.floor(Math.log10(interval));
  if (!unit) return [min, max];
  const factor = [1, 2, 2.5, 5, 10].find(value => value >= interval / unit) ?? 10;
  const step = unit * factor;
  const first = Math.ceil(min / step);
  const last = Math.floor(max / step);
  const values = Array.from({ length: Math.min(8, Math.max(0, last - first + 1)) }, (_, index) => (first + index) * step);
  return values.length >= 2 ? values : [min, max];
}

export function paintDataChart(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  chart: DataChart,
  kind: ChartKind,
  labels: PlotLabels,
  selected: number | null,
) {
  const { left, right, top, bottom } = plotArea(width, height);
  const number = (value: number) => dataFormat(value, labels.locale);
  const histogram = kind === "histogram";
  ctx.fillStyle = "#0e1a24";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#eff7fa";
  ctx.font = "600 16px system-ui";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(labels.title, 18, 24, width - 36);
  if (!chart.stats.some(stat => stat.count)) {
    ctx.fillStyle = "#b7cbd6";
    ctx.font = "13px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(labels.empty, width / 2, height / 2, width - 36);
    return;
  }
  const xStart = histogram ? chart.bins[0].from : chart.points[0].x;
  const xEnd = histogram ? chart.bins.at(-1)!.to : chart.points.at(-1)!.x;
  const [xMin, xMax] = extent(xStart, xEnd);
  const [yMin, yMax] = histogram
    ? [0, Math.max(...chart.bins.flatMap(bin => bin.counts))]
    : extent(Math.min(...chart.stats.map(stat => stat.min ?? Infinity)), Math.max(...chart.stats.map(stat => stat.max ?? -Infinity)));
  const x = (value: number) => left + (value - xMin) / (xMax - xMin) * (right - left);
  const y = (value: number) => bottom - (value - yMin) / (yMax - yMin) * (bottom - top);
  const xTicks = numericTicks(xMin, xMax, width < 460 ? 3 : 5);
  const divisions = Math.min(4, yMax);
  const yTicks = histogram
    ? Array.from({ length: divisions + 1 }, (_, index) => Math.round(yMax * index / divisions))
    : numericTicks(yMin, yMax, 4);
  ctx.font = "11px system-ui";
  ctx.lineWidth = 1;
  for (const value of yTicks) {
    ctx.strokeStyle = "#2c4252";
    ctx.beginPath();
    ctx.moveTo(left, y(value));
    ctx.lineTo(right, y(value));
    ctx.stroke();
    ctx.fillStyle = "#b7cbd6";
    ctx.textAlign = "right";
    ctx.fillText(number(value), left - 7, y(value), left - 12);
  }
  for (const value of xTicks) {
    ctx.strokeStyle = "#263947";
    ctx.beginPath();
    ctx.moveTo(x(value), top);
    ctx.lineTo(x(value), bottom);
    ctx.stroke();
    ctx.fillStyle = "#b7cbd6";
    ctx.textAlign = x(value) - left < 22 ? "left" : right - x(value) < 22 ? "right" : "center";
    ctx.fillText(number(value), x(value), bottom + 15, (right - left) / xTicks.length);
  }
  ctx.fillStyle = "#c9dbe4";
  ctx.textAlign = "center";
  ctx.fillText(labels.x, (left + right) / 2, height - 16, right - left);
  if (histogram) {
    ctx.textAlign = "left";
    ctx.fillText(labels.count, left, top - 11, right - left);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(left - 4, top - 4, right - left + 8, bottom - top + 8);
  ctx.clip();
  chart.series.forEach((_, series) => {
    ctx.strokeStyle = plotColours[series];
    ctx.fillStyle = plotColours[series];
    if (histogram) {
      for (const [index, bin] of chart.bins.entries()) {
        const start = bin.from === bin.to ? left + (right - left) * .1 : x(bin.from);
        const end = bin.from === bin.to ? right - (right - left) * .1 : x(bin.to);
        const band = (end - start) / chart.series.length;
        const bar = Math.max(1, band - 2);
        const x0 = start + series * band + 1;
        const y0 = y(bin.counts[series]);
        ctx.globalAlpha = selected === null || selected === index ? .9 : .55;
        ctx.fillRect(x0, y0, bar, bottom - y0);
      }
      ctx.globalAlpha = 1;
    } else if (kind === "line") {
      let connected = false;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const point of chart.points) {
        const value = point.values[series];
        if (value === null) { connected = false; continue; }
        if (connected) ctx.lineTo(x(point.x), y(value));
        else {
          ctx.moveTo(x(point.x), y(value));
          ctx.lineTo(x(point.x) + .1, y(value));
        }
        connected = true;
      }
      ctx.lineCap = "round";
      ctx.stroke();
    } else {
      ctx.globalAlpha = .78;
      for (const point of chart.points) {
        const value = point.values[series];
        if (value === null) continue;
        ctx.beginPath();
        ctx.arc(x(point.x), y(value), 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  });
  const point = selected === null || histogram ? null : chart.points[selected];
  if (point) {
    ctx.strokeStyle = "#e2f0f6";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x(point.x), top);
    ctx.lineTo(x(point.x), bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    point.values.forEach((value, series) => {
      if (value === null) return;
      ctx.fillStyle = plotColours[series];
      ctx.beginPath();
      ctx.arc(x(point.x), y(value), 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
  ctx.textAlign = "left";
  labels.series.forEach((name, index) => {
    const band = (width - 38) / labels.series.length;
    const start = 18 + band * index;
    ctx.fillStyle = plotColours[index];
    ctx.fillRect(start, 43, 10, 3);
    ctx.fillText(name, start + 15, 45, band - 23);
  });
}

export function dataChartPng(chart: DataChart, kind: ChartKind, labels: PlotLabels): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 900;
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(Error("Canvas unavailable"));
  context.scale(2, 2);
  paintDataChart(context, 800, 450, chart, kind, labels, null);
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(Error("PNG unavailable")), "image/png");
  });
}
