import { sampleAt, type AnalysisLap } from "@/lib/race-analysis";
export const replayRates = [0.5, 1, 2, 4] as const;
export function replayPosition(origin: number, elapsedMs: number, rate: number, duration: number) {
  if (![origin, elapsedMs, rate, duration].every(Number.isFinite) || duration <= 0 || !replayRates.some(r => r === rate)) return 0;
  return Math.min(duration, Math.max(0, origin + Math.max(0, elapsedMs) * rate / 1000));
}
export function replayLapState(lap: AnalysisLap, cursor: number) {
  const valid = Number.isFinite(cursor) ? Math.max(0, cursor) : 0;
  const complete = valid >= lap.duration;
  const boundaries = [0, lap.sectors[0], lap.sectors[0] + lap.sectors[1], lap.duration];
  const sector = complete ? 3 : valid >= boundaries[2] ? 3 : valid >= boundaries[1] ? 2 : 1;
  return { complete, sector, progress: Math.min(1, valid / lap.duration), sample: complete ? null : sampleAt(lap, valid), boundaries };
}
