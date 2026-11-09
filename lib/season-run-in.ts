/** An authored, full-points, two-driver scenario. No live standings or tie-break data. */
export type SessionKind = "race" | "sprint";
export type RunInSession = { kind: SessionKind; a: number; b: number };
export type RunInState = { points: [number, number]; sessions: RunInSession[] };
export const racePoints = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] as const;
export const sprintPoints = [8, 7, 6, 5, 4, 3, 2, 1] as const;
// 0 means no points; positive values are distinct classified positions.
export function sessionPoints(kind: SessionKind, position: number) {
  return position === 0 ? 0 : (kind === "race" ? racePoints : sprintPoints)[position - 1] ?? 0;
}
export function sessionCap(kind: SessionKind) { return kind === "race" ? 25 : 8; }
export const runInPresets: RunInState[] = [
  { points: [340, 320], sessions: [{ kind: "race", a: 2, b: 1 }, { kind: "sprint", a: 3, b: 1 }, { kind: "race", a: 2, b: 1 }, { kind: "race", a: 3, b: 1 }] },
  { points: [100, 93], sessions: [{ kind: "race", a: 2, b: 1 }] },
  { points: [126, 100], sessions: [{ kind: "race", a: 0, b: 1 }] },
  { points: [140, 115], sessions: [{ kind: "race", a: 0, b: 1 }] },
];
export const defaultRunIn = runInPresets[0];
export function cloneRunIn(state: RunInState): RunInState {
  return { points: [...state.points], sessions: state.sessions.map(row => ({ ...row })) };
}
export function validRunIn(value: unknown): value is RunInState {
  if (!value || typeof value !== "object") return false;
  const s = value as RunInState;
  return Array.isArray(s.points) && s.points.length === 2 && s.points.every(p => Number.isInteger(p) && p >= 0 && p <= 1000)
    && Array.isArray(s.sessions) && s.sessions.length >= 1 && s.sessions.length <= 8
    && s.sessions.every(r => r && (r.kind === "race" || r.kind === "sprint") && [r.a, r.b].every(p => Number.isInteger(p) && p >= 0 && p <= 22) && (r.a === 0 || r.a !== r.b));
}
export function runInResult(state: RunInState) {
  let a = state.points[0], b = state.points[1];
  const cap = state.sessions.reduce((sum, r) => sum + sessionCap(r.kind), 0);
  let remaining = cap;
  const rows = state.sessions.map((r, index) => {
    const gainA = sessionPoints(r.kind, r.a), gainB = sessionPoints(r.kind, r.b);
    a += gainA; b += gainB; remaining -= sessionCap(r.kind);
    return { ...r, index, gainA, gainB, totalA: a, totalB: b, gap: a - b, remaining, locked: a - b > remaining ? "a" : b - a > remaining ? "b" : null };
  });
  const gap = a - b;
  return { rows, cap, totalA: a, totalB: b, gap, leader: gap > 0 ? "a" : gap < 0 ? "b" : "tie", startingGap: state.points[0] - state.points[1], neededSwingB: state.points[0] - state.points[1] + 1, initiallyLocked: state.points[0] - state.points[1] > cap ? "a" : state.points[1] - state.points[0] > cap ? "b" : null };
}
/** Hold every other session fixed. Buckets 1–10 and 0 cover every points value. */
export function runInMatrix(state: RunInState, index: number) {
  const positions = [...Array.from({ length: 10 }, (_, i) => i + 1), 0];
  return positions.map(a => positions.map(b => {
    if (a !== 0 && a === b) return null;
    const next = cloneRunIn(state); next.sessions[index] = { ...next.sessions[index], a, b };
    return runInResult(next).gap;
  }));
}
export function runInHash(state: RunInState) {
  return "#runin=" + encodeURIComponent(JSON.stringify({ v: 1, p: state.points, r: state.sessions.map(r => [r.kind === "race" ? "r" : "s", r.a, r.b]) }));
}
export function readRunInHash(hash: string): RunInState | null {
  if (!hash.startsWith("#runin=") || hash.length > 2400) return null;
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(7)));
    if (data.v !== 1 || !Array.isArray(data.r) || !data.r.every((r: unknown) => Array.isArray(r) && r.length === 3 && (r[0] === "r" || r[0] === "s"))) return null;
    const s = { points: data.p, sessions: data.r.map((r: [string, number, number]) => ({ kind: r[0] === "r" ? "race" : "sprint", a: r[1], b: r[2] })) };
    return validRunIn(s) ? s : null;
  } catch { return null; }
}
export function runInCsv(state: RunInState) {
  return ["session,type,A_position,B_position,A_points,B_points,A_total,B_total,A_minus_B,remaining_max_per_driver", ...runInResult(state).rows.map(r => [r.index + 1, r.kind, r.a || "zero", r.b || "zero", r.gainA, r.gainB, r.totalA, r.totalB, r.gap, r.remaining].join(","))].join("\r\n");
}
export function runInNotes(state: RunInState, zh: boolean, pinned: RunInState | null = null) {
  const title = zh ? "赛季争冠推演台" : "Season Run-in";
  const describe = (s: RunInState) => {
    const r = runInResult(s);
    return [
      `${zh ? "起始积分" : "Starting points"}: A ${s.points[0]} / B ${s.points[1]}`,
      ...r.rows.map(row => `${row.index + 1}. ${row.kind === "race" ? zh ? "正赛" : "Race" : zh ? "冲刺赛" : "Sprint"}: A ${row.a ? "P" + row.a : "0 pts"} (+${row.gainA}) / B ${row.b ? "P" + row.b : "0 pts"} (+${row.gainB}); A ${row.totalA} / B ${row.totalB}; Δ ${row.gap}`),
      `${zh ? "最终积分" : "Final points"}: A ${r.totalA} / B ${r.totalB}; A − B = ${r.gap}`,
    ].join("\n");
  };
  return `# ${title}\n\n${describe(state)}${pinned ? `\n\n## ${zh ? "固定方案" : "Pinned reference"}\n\n${describe(pinned)}` : ""}\n\n${zh ? "示例采用正赛 25–18–15–12–10–8–6–4–2–1、冲刺赛 8–7–6–5–4–3–2–1 的全额积分。仅比较 A/B；同分保留待决。无实时积分、胜率、缩短赛程、罚分或历史名次裁决。0 表示该场得分为 0。" : "Full-points example: race 25–18–15–12–10–8–6–4–2–1; sprint 8–7–6–5–4–3–2–1. A/B comparison only. Ties remain unresolved. No live standings, probabilities, shortened-distance scales, penalties or historical countback. 0 denotes a zero-point outcome."}\n`;
}
