import type { AnalysisLap } from "./race-analysis";
import { csvRow } from "./csv-row";

export type TelemetryWindow = { sector: 0 | 1 | 2 | 3; from: number; to: number };
export const defaultTelemetryWindow: TelemetryWindow = { sector: 0, from: 0, to: 100 };
export const telemetryMaxGap = 2;
export type TelemetrySlice = { start: number; end: number; sampleTime: number; speed: number; throttle: number; brake: number; gear: number };
export function validTelemetryWindow(value: TelemetryWindow) {
  return [0, 1, 2, 3].includes(value.sector) && Number.isInteger(value.from) && Number.isInteger(value.to) && value.from >= 0 && value.to <= 100 && value.from < value.to;
}
export function telemetryWindowRange(lap: AnalysisLap, window: TelemetryWindow) {
  if (!validTelemetryWindow(window)) throw new RangeError("Invalid interval selection");
  if (!Number.isFinite(lap.duration) || lap.duration <= 0 || lap.duration > 600 || lap.sectors.length !== 3 || !lap.sectors.every(n => Number.isFinite(n) && n > 0) || lap.sectors[0] + lap.sectors[1] >= lap.duration || Math.abs(lap.sectors.reduce((a, b) => a + b, 0) - lap.duration) >= .15) return null;
  const boundaries = [0, lap.sectors[0], lap.sectors[0] + lap.sectors[1], lap.duration];
  const from = window.sector === 0 ? 0 : boundaries[window.sector - 1], to = window.sector === 0 ? lap.duration : boundaries[window.sector];
  return { start: from + (to - from) * window.from / 100, end: from + (to - from) * window.to / 100 };
}
const validSignal = (sample: number[]) => sample.length === 5 && sample.every(Number.isFinite) && sample[1] >= 0 && sample[1] <= 400 && sample[2] >= 0 && sample[2] <= 100 && [0, 100].includes(sample[3]) && Number.isInteger(sample[4]) && sample[4] >= 0 && sample[4] <= 8;
export function analyseTelemetryWindow(lap: AnalysisLap, window: TelemetryWindow) {
  const range = telemetryWindowRange(lap, window);
  if (!range) return null;
  if (!lap.samples.every((sample, i) => Number.isFinite(sample[0]) && sample[0] >= 0 && sample[0] <= lap.duration && (!i || sample[0] > lap.samples[i - 1][0]))) return null;
  const slices: TelemetrySlice[] = [];
  // Left-hold quadrature, clipped to the requested interval. Never bridge long gaps or extend the last sample.
  for (let i = 0; i < lap.samples.length - 1; i++) {
    const sample = lap.samples[i], next = lap.samples[i + 1], start = Math.max(range.start, sample[0]), end = Math.min(range.end, next[0]);
    if (end <= start || next[0] - sample[0] > telemetryMaxGap || !validSignal(sample)) continue;
    slices.push({ start, end, sampleTime: sample[0], speed: sample[1], throttle: sample[2], brake: sample[3], gear: sample[4] });
  }
  const duration = range.end - range.start, covered = slices.reduce((sum, row) => sum + row.end - row.start, 0);
  const seconds = (condition: (row: TelemetrySlice) => boolean) => slices.reduce((sum, row) => sum + (condition(row) ? row.end - row.start : 0), 0);
  const brakes: { start: number; end: number; sampleTime: number }[] = [];
  for (const slice of slices.filter(row => row.brake === 100)) {
    const previous = brakes.at(-1);
    if (previous && Math.abs(previous.end - slice.start) < 1e-9) previous.end = slice.end;
    else brakes.push({ start: slice.start, end: slice.end, sampleTime: slice.sampleTime });
  }
  const missing: { start: number; end: number }[] = [];
  let edge = range.start;
  for (const slice of slices) { if (slice.start - edge > 1e-9) missing.push({ start: edge, end: slice.start }); edge = slice.end; }
  if (range.end - edge > 1e-9) missing.push({ start: edge, end: range.end });
  return { ...range, duration, covered, uncovered: Math.max(0, duration - covered), coverage: covered / duration, slices, missing, brakes,
    meanSpeed: covered ? slices.reduce((sum, row) => sum + row.speed * (row.end - row.start), 0) / covered : null,
    meanThrottle: covered ? slices.reduce((sum, row) => sum + row.throttle * (row.end - row.start), 0) / covered : null,
    fullThrottle: seconds(row => row.throttle >= 99), braking: seconds(row => row.brake === 100), coasting: seconds(row => row.throttle <= 1 && row.brake === 0),
  };
}
export type TelemetryWindowResult = NonNullable<ReturnType<typeof analyseTelemetryWindow>>;

export function telemetryWindowCsv(laps: AnalysisLap[], window: TelemetryWindow) {
  const header = ["record", "driver", "driver_number", "lap", "lap_start_utc", "sector_0_is_lap", "from_percent", "to_percent", "start_s", "end_s", "sample_s", "covered_s", "uncovered_s", "mean_speed_kmh", "mean_throttle_percent", "full_throttle_s", "brake_on_s", "coast_s", "speed_kmh", "throttle_percent", "brake_0_100", "gear"];
  const rows: (string | number)[][] = [header];
  const number = (n: number | null) => n === null ? "" : Number(n.toFixed(9));
  for (const lap of laps) {
    const result = analyseTelemetryWindow(lap, window); if (!result) continue;
    const identity = [lap.code, lap.number, lap.lap, lap.start, window.sector, window.from, window.to];
    rows.push(["summary", ...identity, number(result.start), number(result.end), "", number(result.covered), number(result.uncovered), number(result.meanSpeed), number(result.meanThrottle), number(result.fullThrottle), number(result.braking), number(result.coasting), "", "", "", ""]);
    for (const row of result.slices) rows.push(["left_hold", ...identity, number(row.start), number(row.end), number(row.sampleTime), "", "", "", "", "", "", "", row.speed, row.throttle, row.brake, row.gear]);
    for (const row of result.missing) rows.push(["uncovered", ...identity, number(row.start), number(row.end), "", "", "", "", "", "", "", "", "", "", "", ""]);
  }
  return "# LJL telemetry interval method v1; left hold to next observation only when gap <=2s; no extrapolation; full throttle >=99; coast throttle <=1 and brake=0; estimates, not distance alignment\r\n" + rows.map(csvRow).join("\r\n") + "\r\n";
}
