import snapshot from "@/lib/race-analysis-snapshot.json";
export const raceAnalysis = snapshot;
export type AnalysisLap = typeof snapshot.laps[number];
export type TelemetryMetric = "speed" | "throttle" | "brake" | "gear";
export const metricColumn: Record<TelemetryMetric, number> = { speed: 1, throttle: 2, brake: 3, gear: 4 };
// Use the closest observed sample. Do not interpolate braking or gear states.
export function sampleAt(lap: AnalysisLap, seconds: number) {
  if (!lap.samples.length || !Number.isFinite(seconds) || seconds < lap.samples[0][0] || seconds > lap.samples.at(-1)![0]) return null;
  let low = 0, high = lap.samples.length - 1;
  while (low < high) { const mid = Math.floor((low + high) / 2); if (lap.samples[mid][0] < seconds) low = mid + 1; else high = mid; }
  const sample=low > 0 && seconds - lap.samples[low - 1][0] < lap.samples[low][0] - seconds ? lap.samples[low - 1] : lap.samples[low];
  return Math.abs(sample[0]-seconds)>1?null:sample;
}
export function telemetryCsv(laps: AnalysisLap[] = snapshot.laps) {
  return "driver,lap,elapsed_seconds,speed_kmh,throttle_percent,brake_on_0_100,gear\r\n" + laps.flatMap(lap => lap.samples.map(sample => [lap.code, lap.lap, ...sample].join(","))).join("\r\n") + "\r\n";
}
export const lapTime = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(3).padStart(6, "0")}`;
export const teamChinese: Record<string, string> = { "Red Bull Racing": "红牛车队", Ferrari: "法拉利", Mercedes: "梅赛德斯", McLaren: "迈凯伦", Audi: "奥迪", "Aston Martin": "阿斯顿·马丁", "Racing Bulls": "红牛二队", Alpine: "阿尔派", "Haas F1 Team": "哈斯", Williams: "威廉姆斯", Cadillac: "凯迪拉克" };
