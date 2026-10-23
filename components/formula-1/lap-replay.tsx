"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from "react";
import { replayLapState, replayPosition, replayRates } from "@/lib/lap-replay";
import { driverChinese } from "@/lib/race-weekend";
import type { AnalysisLap } from "@/lib/race-analysis";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export function useLapReplay(cursor: number, setCursor: Dispatch<SetStateAction<number>>, duration: number) {
  const [playing, setPlaying] = useState(false), [rate, setRate] = useState<number>(1), position = useRef(cursor);
  // Clear playback in the same event that publishes the preference change.
  const subscribeMotion = useCallback((notify: () => void) => { const media = matchMedia("(prefers-reduced-motion: reduce)"); const change = (event: MediaQueryListEvent) => { if (event.matches) setPlaying(false); notify(); }; media.addEventListener("change", change); return () => media.removeEventListener("change", change); }, []);
  const quiet = useSyncExternalStore(subscribeMotion, reduced, () => true);
  useEffect(() => { position.current = cursor; }, [cursor]);
  useEffect(() => { const hide = () => { if (document.hidden) setPlaying(false); }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, []);
  useEffect(() => {
    if (!playing || quiet) return;
    const start = performance.now(), origin = position.current; let frame = 0;
    const tick = (now: number) => { const next = replayPosition(origin, now - start, rate, duration); position.current = next; setCursor(next === duration ? next : Math.round(next * 10) / 10); if (next >= duration) setPlaying(false); else frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [playing, quiet, rate, duration, setCursor]);
  const seek = useCallback((next: number) => { setPlaying(false); const value = Math.min(duration, Math.max(0, next)); position.current = value; setCursor(value); }, [duration, setCursor]);
  return { playing: playing && !quiet, rate, quiet, seek, pause: () => setPlaying(false), speed: (value: number) => { if (replayRates.some(r => r === value)) setRate(value); }, play: () => { if (quiet || document.hidden) return; if (position.current >= duration) { position.current = 0; setCursor(0); } setPlaying(true); } };
}
export function LapReplay({ locale, laps, cursor, controls }: { locale: Locale; laps: AnalysisLap[]; cursor: number; controls: ReturnType<typeof useLapReplay> }) {
  const zh = locale === "zh", ready = useHydrated();
  return <section className="lap-replay" aria-label={zh ? "历史单圈遥测回放" : "Historical lap telemetry playback"} data-playing={controls.playing}>
    <header><div><p className="eyebrow">{zh ? "历史单圈 / 同步回放" : "HISTORICAL LAPS / REPLAY"}</p><h3 id="lap-replay-title" tabIndex={-1}>{zh ? "让一圈，自己跑起来。" : "Let the lap unfold."}</h3></div><output aria-label={zh ? "回放时刻" : "Replay time"}>{cursor.toFixed(1)}<small> s</small></output></header>
    <p>{zh ? "两圈按各自起点对齐。下方显示圈内时间进度，以及最接近所选时刻的真实采样。" : "Both laps start together on this clock. Follow elapsed-time progress and the closest recorded samples below."}</p>
    <div className="replay-controls"><button type="button" disabled={!ready || controls.quiet} onClick={controls.playing ? controls.pause : controls.play}>{controls.playing ? (zh ? "暂停回放" : "Pause replay") : (zh ? "播放回放" : "Play replay")}</button><button type="button" disabled={!ready} onClick={() => controls.seek(0)}>{zh ? "回到起点" : "Start"}</button><button type="button" disabled={!ready || cursor <= 0} onClick={() => controls.seek(Math.max(0, cursor - 5))} aria-label={zh ? "后退五秒" : "Back five seconds"}>−5 s</button><button type="button" disabled={!ready || cursor >= Math.max(...laps.map(l => l.duration))} onClick={() => controls.seek(cursor + 5)} aria-label={zh ? "前进五秒" : "Forward five seconds"}>+5 s</button><label>{zh ? "回放速度" : "Playback speed"}<select disabled={!ready} value={controls.rate} onChange={e => controls.speed(Number(e.target.value))}>{replayRates.map(rate => <option key={rate} value={rate}>{rate}×</option>)}</select></label></div>
    {controls.quiet ? <p className="replay-quiet">{zh ? "已开启减少动态效果。可用时间轴、分段按钮或前后五秒逐点查看。" : "Reduced motion is on. Use the timeline, sector buttons or five-second steps to inspect the lap."}</p> : null}
    <div className="replay-cockpits">{laps.map((lap, i) => { const state = replayLapState(lap, cursor), sample = state.sample; return <article className="replay-lap" key={`${i}-${lap.number}-${lap.lap}`} data-trace={i}><header><strong>{i ? "B" : "A"} / {zh ? driverChinese[lap.code] || lap.name : lap.name}</strong><span>{zh ? `第 ${lap.lap} 圈` : `Lap ${lap.lap}`} · {state.complete ? (zh ? "已完成" : "Complete") : `S${state.sector}`}</span></header><div className="replay-progress" role="meter" aria-label={zh ? `${i ? "B" : "A"} 圈内时间进度` : `${i ? "B" : "A"} elapsed lap progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(state.progress * 100)}><i style={{ width: `${state.progress * 100}%` }}/>{state.boundaries.slice(1, 3).map((b, k) => <span key={k} style={{ left: `${b / lap.duration * 100}%` }} />)}</div><dl><div><dt>{zh ? "速度" : "Speed"}</dt><dd>{sample ? sample[1] : "—"}<small> km/h</small></dd></div><div><dt>{zh ? "挡位" : "Gear"}</dt><dd>{sample ? sample[4] : "—"}</dd></div><div><dt>{zh ? "油门" : "Throttle"}</dt><dd>{sample ? `${sample[2]}%` : "—"}</dd></div><div><dt>{zh ? "制动" : "Brake"}</dt><dd>{sample ? sample[3] ? (zh ? "踩下" : "On") : (zh ? "松开" : "Off") : "—"}</dd></div></dl><p>{sample ? (zh ? `采样时刻 ${sample[0].toFixed(3)} 秒` : `Sample at ${sample[0].toFixed(3)} s`) : state.complete ? (zh ? "这圈已结束，可回到起点重看。" : "This lap has ended. Return to the start to replay.") : (zh ? "此刻没有足够接近的采样。" : "No sufficiently close sample at this instant.")}</p></article>; })}</div>
  </section>;
}
