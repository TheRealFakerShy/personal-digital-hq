export type StartMode = "start" | "decision";
export type StartSignal = "go" | "hold";
export type StartOutcome = "hit" | "held" | "false-start" | "wrong-signal" | "missed";
export type StartResult = { signal: StartSignal; outcome: StartOutcome; milliseconds: number | null };
export type StartRound =
  | { phase: "idle" }
  | { phase: "staging"; signal: StartSignal; startedAt: number; cueAfter: number; lastTick: number; lit: number }
  | { phase: "go" | "hold"; signal: StartSignal; cueAt: number; lastTick: number }
  | { phase: "finished"; result: StartResult }
  | { phase: "cancelled"; reason: "interrupted" | "clock" };
export const startRoundCount = 5, lightStep = 300, responseLimit = 2500, holdLimit = 1400, frameGapLimit = 1000;
const clock = (value: number) => Number.isFinite(value) && value >= 0;
export const activeStartRound = (round: StartRound) => round.phase === "staging" || round.phase === "go" || round.phase === "hold";
function randomUnit(random: () => number) { const value = random(); if (!Number.isFinite(value) || value < 0 || value >= 1) throw Error("Invalid random value"); return value; }
export function startSignals(mode: StartMode, random: () => number = Math.random): StartSignal[] {
  if (mode !== "start" && mode !== "decision") throw Error("Invalid mode");
  const signals: StartSignal[] = mode === "start" ? ["go", "go", "go", "go", "go"] : ["go", "go", "go", "hold", "hold"];
  for (let i = signals.length - 1; i > 0; i--) { const other = Math.floor(randomUnit(random) * (i + 1)); [signals[i], signals[other]] = [signals[other], signals[i]]; }
  return signals;
}
export const startWait = (random: () => number = Math.random) => 1800 + Math.floor(randomUnit(random) * 3001);
export function beginStartRound(now: number, wait: number, signal: StartSignal): StartRound {
  if (!clock(now) || !Number.isInteger(wait) || wait < 1800 || wait > 4800 || signal !== "go" && signal !== "hold") throw Error("Invalid round");
  return { phase: "staging", signal, startedAt: now, cueAfter: lightStep * 5 + wait, lastTick: now, lit: 0 };
}
const finish = (signal: StartSignal, outcome: StartOutcome, milliseconds: number | null = null): StartRound => ({ phase: "finished", result: { signal, outcome, milliseconds } });
export function cancelStartRound(round: StartRound): StartRound { return activeStartRound(round) ? { phase: "cancelled", reason: "interrupted" } : round; }
// A signal starts at an observed rendering callback, never at a scheduled deadline
// that might have passed while the browser was unable to render.
export function tickStartRound(round: StartRound, now: number): StartRound {
  if (round.phase !== "staging" && round.phase !== "go" && round.phase !== "hold") return round;
  if (!clock(now) || now < round.lastTick || now - round.lastTick > frameGapLimit) return { phase: "cancelled", reason: "clock" };
  if (round.phase === "staging") {
    if (now - round.startedAt >= round.cueAfter) return { phase: round.signal, signal: round.signal, cueAt: now, lastTick: now };
    return { ...round, lastTick: now, lit: Math.min(5, Math.floor((now - round.startedAt) / lightStep)) };
  }
  const elapsed = now - round.cueAt;
  if (round.phase === "go" && elapsed >= responseLimit) return finish(round.signal, "missed");
  if (round.phase === "hold" && elapsed >= holdLimit) return finish(round.signal, "held");
  return { ...round, lastTick: now };
}
export function pressStartRound(round: StartRound, now: number): StartRound {
  if (round.phase !== "staging" && round.phase !== "go" && round.phase !== "hold") return round;
  if (!clock(now) || now < round.lastTick || now - round.lastTick > frameGapLimit) return { phase: "cancelled", reason: "clock" };
  if (round.phase === "staging") return finish(round.signal, "false-start");
  const elapsed = now - round.cueAt;
  if (round.phase === "hold") return finish(round.signal, elapsed >= holdLimit ? "held" : "wrong-signal");
  return elapsed >= responseLimit ? finish(round.signal, "missed") : finish(round.signal, "hit", elapsed);
}
export function startStats(results: readonly StartResult[]) {
  const times = results.flatMap(result => result.outcome === "hit" && result.milliseconds !== null ? [result.milliseconds] : []).sort((a, b) => a - b), middle = Math.floor(times.length / 2);
  return { total: results.length, correct: results.filter(result => result.outcome === "hit" || result.outcome === "held").length, falseStarts: results.filter(result => result.outcome === "false-start").length, hits: times.length, median: !times.length ? null : times.length % 2 ? times[middle] : (times[middle - 1] + times[middle]) / 2, fastest: times[0] ?? null, slowest: times.at(-1) ?? null };
}
export const startOutcomes = {
  hit: { zh: "有效起步", en: "Valid response" }, held: { zh: "正确等待", en: "Correct hold" }, "false-start": { zh: "抢跑", en: "False start" }, "wrong-signal": { zh: "误判信号", en: "Wrong signal" }, missed: { zh: "未及时响应", en: "No response in time" },
} as const;
export function startBrief(mode: StartMode, results: readonly StartResult[], locale: "en" | "zh") {
  const zh = locale === "zh", stats = startStats(results), ms = (value: number | null) => value === null ? "—" : `${Math.round(value)} ms`;
  return [(zh ? "起步时刻 / 本页练习记录" : "Start Sequence / This page's practice record"), zh ? `玩法：${mode === "start" ? "常规起步" : "信号判断"}` : `Mode: ${mode === "start" ? "Start sequence" : "Signal decision"}`, zh ? `已完成 ${stats.total}/5 回合；正确 ${stats.correct}；抢跑 ${stats.falseStarts}；有效起步中位数 ${ms(stats.median)}` : `${stats.total}/5 rounds; ${stats.correct} correct; ${stats.falseStarts} false starts; valid-response median ${ms(stats.median)}`, ...results.map((result, i) => `${i + 1}. ${startOutcomes[result.outcome][locale]} · ${ms(result.milliseconds)}`), zh ? "时间是本页提示切换与输入事件之间的近似间隔，受设备和浏览器影响。" : "Times approximate the interval between this page's signal change and input event, with device and browser effects.", "https://www.ronaldoli.com" + (zh ? "/zh" : "") + "/life/start-sequence"].join("\n");
}
