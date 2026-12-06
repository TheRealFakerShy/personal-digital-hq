import type { Locale } from "@/lib/site";

const copy = (en: string, zh: string): Record<Locale, string> => ({ en, zh });
export const rhythmPath = "/life/rhythm-loom";
export const rhythmTitle = copy("Rhythm Loom", "节奏织机");
export const rhythmDescription = copy("Three loops, each keeping its own length. Place a pulse, turn a pattern and hear where the threads meet.", "三个循环，各自保留长短。落下一记声音，转动一条节奏，再听它们在哪里相遇。");
export type RhythmTrack = { steps: number; mask: number; accents: number; level: number; muted: boolean };
export type RhythmScene = { bpm: number; swing: number; volume: number; window: number; palette: number; frame: number; tracks: [RhythmTrack, RhythmTrack, RhythmTrack] };
export type RhythmEvent = { tick: number; track: number; step: number; time: number; accent: boolean; audible: boolean; gain: number };
export const rhythmVoices = [copy("Low drum", "低鼓"), copy("Dry snap", "短响"), copy("Glass bell", "玻璃铃")];
export const rhythmPalettes = [
  { title: copy("Plum at night", "夜色绛紫"), bg: "#1c1627", ink: "#f2e6da", line: "#5a4965", colours: ["#eb87a6", "#e8bd70", "#83d4cf"] },
  { title: copy("Paper and ink", "纸上墨色"), bg: "#eee7dc", ink: "#382938", line: "#bfb0bb", colours: ["#a43e61", "#66549c", "#32747a"] },
  { title: copy("Electric orchard", "电光果园"), bg: "#14251d", ink: "#ecf1d9", line: "#536654", colours: ["#e6ad76", "#c8dc7b", "#92cce2"] },
  { title: copy("Blue hour", "蓝调时刻"), bg: "#151e34", ink: "#edf0fa", line: "#566483", colours: ["#e4a3bd", "#bab1f3", "#82d3e7"] },
];
export const rhythmWindows = [16, 32, 64, 96];
const integer = (n: unknown, min: number, max: number): n is number => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
export const rhythmBit = (step: number) => 2 ** step;
export const rhythmHas = (mask: number, step: number) => !!(mask & rhythmBit(step));
export function rhythmPulses(mask: number) { let n = 0; while (mask) { n += mask & 1; mask >>>= 1; } return n; }
export function euclideanRhythm(steps: number, hits: number) { if (!integer(steps, 3, 16) || !integer(hits, 0, steps)) throw new Error("Invalid rhythm"); let mask = 0; for (let i = 0; i < steps; i++) if ((i * hits) % steps < hits) mask |= rhythmBit(i); return mask; }
export function rotateRhythm(track: RhythmTrack, direction: number): RhythmTrack {
  const shift = ((direction % track.steps) + track.steps) % track.steps;
  const rotate = (value: number) => { let next = 0; for (let i = 0; i < track.steps; i++) if (rhythmHas(value, i)) next |= rhythmBit((i + shift) % track.steps); return next; };
  return { ...track, mask: rotate(track.mask), accents: rotate(track.accents) };
}
export function resizeRhythm(track: RhythmTrack, steps: number): RhythmTrack { const mask = euclideanRhythm(steps, Math.min(steps, rhythmPulses(track.mask))); return { ...track, steps, mask, accents: mask & 1 }; }
export function toggleRhythm(track: RhythmTrack, step: number, accent = false): RhythmTrack {
  if (!integer(step, 0, track.steps - 1)) return track;
  const bit = rhythmBit(step);
  if (accent) return { ...track, mask: track.mask | bit, accents: track.accents ^ bit };
  const mask = track.mask ^ bit; return { ...track, mask, accents: track.accents & mask };
}
function track(steps: number, hits: number, level = 75, muted = false): RhythmTrack { const mask = euclideanRhythm(steps, hits); return { steps, mask, accents: mask & 1, level, muted }; }
export const initialRhythm: RhythmScene = { bpm: 100, swing: 0, volume: 25, window: 32, palette: 0, frame: 0, tracks: [track(3, 1), track(4, 1, 65), track(12, 6, 45, true)] };
export const rhythmStudies = [
  { id: "three-four", title: copy("Three meets four", "三与四相遇"), brief: copy("Two sparse loops return to their starts every three and four eighth-note ticks. Their step-zero markers meet again after twelve ticks.", "两条疏朗的节奏，分别每三个、四个八分音符拍点回到起点。走过十二个拍点，两条环的起点再次相遇。"), question: copy("Unmute the outer thread. Does the common cycle change?", "打开第三条节奏。共同循环的长度会变吗？"), tracks: [track(3, 1), track(4, 1, 65), track(12, 6, 45, true)], bpm: 100, swing: 0 },
  { id: "even-spacing", title: copy("Three places in eight", "八格里的三次落点"), brief: copy("Three and five pulses share an eight-step loop. The generator distributes onsets around the circle before a rotation changes their starting position.", "把三次、五次声音分别放进八格循环。先让落点尽量均匀分布，再转动起始位置，就能听见不同的衔接。"), question: copy("Keep the hit count and rotate one thread by a step.", "不改声音数量，只把一条节奏转动一格。"), tracks: [track(8, 3), track(8, 5, 55), track(16, 2, 60)], bpm: 108, swing: 0 },
  { id: "long-meeting", title: copy("A later meeting", "晚一点再相遇"), brief: copy("Three, five and seven steps make a 105-tick common cycle. The listening window can end before all three step-zero markers meet again.", "三格、五格与七格的共同循环长达 105 个拍点。试听窗口结束时，三条环可能还没一起回到起点。"), question: copy("Compare the last tick of a 32-tick window with the common-cycle count.", "把 32 拍点试听的终点，与共同循环的长度对照起来。"), tracks: [track(3, 1), track(5, 2, 65), track(7, 3, 55)], bpm: 120, swing: 0 },
  { id: "turned-thread", title: copy("Turn one thread", "转动一条线"), brief: copy("Different loop lengths create a longer weave. Rotating the nine-step bell keeps its gaps while moving every onset relative to the drums.", "不同长度的循环，织出更长的交错关系。转动九格铃声，间距保持原样，落点却相对鼓声整体移了位。"), question: copy("Add an accent, then turn it together with its note.", "先加一记重音，再让它和落点一起转动。"), tracks: [track(16, 4), track(12, 3, 60), rotateRhythm(track(9, 5, 48), 2)], bpm: 112, swing: 0 },
  { id: "unequal-pair", title: copy("An unequal pair", "一长一短的两格"), brief: copy("Swing delays odd-numbered ticks inside each pair. The pair keeps its total duration while its two intervals become unequal.", "摇摆量把每对拍点中的后一格稍稍推迟。一对拍点的总时长不变，内部间隔则变成一长一短。"), question: copy("Compare zero swing and 30% with the same pattern and tempo.", "保持图案与速度不变，对比 0% 与 30% 的摇摆量。"), tracks: [track(8, 3), track(8, 2, 60), track(8, 5, 45)], bpm: 90, swing: 30 },
  { id: "room-for-silence", title: copy("Leave room for silence", "给空白留位置"), brief: copy("Sparse eleven-, thirteen- and sixteen-step threads align their step-zero markers only after 2,288 ticks. A short excerpt can still have its own shape.", "十一格、十三格与十六格的疏朗节奏，要到 2,288 个拍点后才一起回到起点。一段短试听，也可以有自己的轮廓。"), question: copy("Mute a thread and inspect the new active-loop alignment.", "静音一条节奏，看看参与发声的循环何时重新对齐。"), tracks: [track(11, 1), track(13, 2, 55), track(16, 3, 45)], bpm: 84, swing: 0 },
];
export function rhythmPreset(index: number): RhythmScene { const p = rhythmStudies[index]; if (!p) throw new Error("Unknown study"); return { ...initialRhythm, bpm: p.bpm, swing: p.swing, palette: index % 4, tracks: p.tracks.map(t => ({ ...t })) as RhythmScene["tracks"] }; }
export function validRhythm(input: unknown): input is RhythmScene {
  if (!input || typeof input !== "object") return false; const s = input as RhythmScene;
  return integer(s.bpm, 60, 160) && integer(s.swing, 0, 40) && integer(s.volume, 0, 40) && rhythmWindows.includes(s.window) && integer(s.palette, 0, 3) && integer(s.frame, 0, s.window) && Array.isArray(s.tracks) && s.tracks.length === 3 && s.tracks.every(t => t && integer(t.steps, 3, 16) && integer(t.mask, 0, 2 ** t.steps - 1) && integer(t.accents, 0, 2 ** t.steps - 1) && (t.accents & t.mask) === t.accents && integer(t.level, 0, 100) && typeof t.muted === "boolean");
}
export function encodeRhythm(s: RhythmScene) { return JSON.stringify([1, s.bpm, s.swing, s.volume, s.window, s.palette, s.frame, s.tracks.map(t => [t.steps, t.mask, t.accents, t.level, +t.muted])]); }
export function decodeRhythm(input: unknown): RhythmScene | null {
  if (typeof input !== "string" || input.length > 600) return null;
  try { const p = JSON.parse(input); if (!Array.isArray(p) || p.length !== 8 || p[0] !== 1 || !Array.isArray(p[7]) || p[7].length !== 3 || !p[7].every((t: unknown) => Array.isArray(t) && t.length === 5 && [0, 1].includes(t[4]))) return null; const s = { bpm: p[1], swing: p[2], volume: p[3], window: p[4], palette: p[5], frame: p[6], tracks: p[7].map((t: number[]) => ({ steps: t[0], mask: t[1], accents: t[2], level: t[3], muted: !!t[4] })) }; return validRhythm(s) ? s : null; } catch { return null; }
}
export function rhythmGcd(a: number, b: number): number { while (b) [a, b] = [b, a % b]; return a; }
export function rhythmCycle(s: RhythmScene, active = false) { const lengths = s.tracks.filter(t => !active || (s.volume > 0 && !t.muted && t.level > 0 && t.mask > 0)).map(t => t.steps); return lengths.reduce((a, b) => a / rhythmGcd(a, b) * b, 1); }
export const rhythmTime = (s: Pick<RhythmScene, "bpm" | "swing">, tick: number) => (tick + (tick % 2 ? s.swing / 100 : 0)) * 30 / s.bpm;
export function rhythmEvents(s: RhythmScene): RhythmEvent[] {
  const events: RhythmEvent[] = [];
  for (let tick = 0; tick < s.window; tick++) s.tracks.forEach((t, index) => { const step = tick % t.steps; if (rhythmHas(t.mask, step)) { const accent = rhythmHas(t.accents, step), gain = t.level / 100 * s.volume / 100 * (accent ? 1 : .68); events.push({ tick, track: index, step, time: rhythmTime(s, tick), accent, audible: !t.muted && gain > 0, gain: t.muted ? 0 : gain }); } });
  return events;
}
export function rhythmCSV(s: RhythmScene) { return "tick,track,step,time_seconds,accent,audible,gain,bpm,swing_percent\n" + rhythmEvents(s).map(e => [e.tick, e.track + 1, e.step + 1, e.time, +e.accent, +e.audible, e.gain, s.bpm, s.swing].join(",")).join("\n") + "\n"; }
export function rhythmPoint(step: number, steps: number, radius: number, centre = 280): [number, number] { const angle = step / steps * Math.PI * 2 - Math.PI / 2; return [centre + radius * Math.cos(angle), centre + radius * Math.sin(angle)]; }
export function rhythmSVG(s: RhythmScene) {
  const p = rhythmPalettes[s.palette], circles = s.tracks.map((t, i) => { const radius = 93 + i * 67; return `<circle cx="280" cy="280" r="${radius}" fill="none" stroke="${p.line}"/>` + Array.from({ length: t.steps }, (_, step) => { const [x, y] = rhythmPoint(step, t.steps, radius), on = rhythmHas(t.mask, step); return `<circle cx="${x}" cy="${y}" r="${on ? 11 : 4}" fill="${on ? p.colours[i] : p.line}" opacity="${t.muted ? .3 : 1}"${rhythmHas(t.accents, step) ? ` stroke="${p.ink}" stroke-width="3"` : ""}/>`; }).join(""); }).join("");
  const events = rhythmEvents(s), strip = events.map(e => `<circle cx="${40 + e.time / rhythmTime(s, s.window) * 480}" cy="${640 + e.track * 27}" r="${e.accent ? 4 : 2.5}" fill="${p.colours[e.track]}" opacity="${e.audible ? 1 : .25}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="780" viewBox="0 0 560 780"><rect width="560" height="780" rx="24" fill="${p.bg}"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="${p.ink}"><text x="32" y="42" font-size="16">LJL / RHYTHM LOOM</text>${circles}<text x="280" y="276" text-anchor="middle" font-size="36">${s.bpm}</text><text x="280" y="303" text-anchor="middle" font-size="13">BPM / ${s.swing}% SWING</text><text x="32" y="587" font-size="15">${s.tracks.map(t => t.steps).join(" / ")} STEPS · ${rhythmCycle(s)} TICKS TO ALIGN</text><text x="32" y="615" font-size="13">${s.window} EIGHTH-NOTE TICKS / ${rhythmTime(s, s.window).toFixed(2)}s WINDOW</text>${strip}<text x="32" y="752" font-size="12">CREATED WITH RONALDOLI.COM / SYNTHETIC VOICES</text></g></svg>`;
}
