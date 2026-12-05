import type { Locale } from "@/lib/site";

const copy = (en: string, zh: string): Record<Locale, string> => ({ en, zh });
export const photonPath = "/gaming/photon-relay";
export const photonTitle = copy("Photon Relay", "光子接力");
export const photonDescription = copy("Turn a mirror. Divide a beam. Bring every target to light in an original puzzle room with daily challenges, a layout editor and a replay to share.", "转动反射镜，分开一束光，让所有目标同时亮起。解开原创关卡、挑战每日布局，也可以设计自己的光路，带着回放分享给朋友。");
export const photonSize = 8, photonTurnLimit = 200;
export type PhotonPiece = { at: number; split: boolean };
export type PhotonBoard = { pieces: PhotonPiece[]; walls: number[]; sources: { at: number; dir: number }[]; targets: number[]; initial: number };
export type PhotonSession = { board: PhotonBoard; turns: string; frame: number; helped: boolean };
export type PhotonTrace = { segments: { a: [number, number]; b: [number, number] }[]; lit: number[]; complete: boolean; loop: boolean; visited: number };
const cell = (x: number, y: number) => x + y * photonSize;
const piece = (x: number, y: number, split = false): PhotonPiece => ({ at: cell(x, y), split });
const source = (x: number, y: number, dir = 1) => ({ at: cell(x, y), dir });
const board = (pieces: PhotonPiece[], targets: number[], initial: number, sources = [source(0, 4)], walls: number[] = []): PhotonBoard => ({ pieces, targets, initial, sources, walls });
export const photonChapters = [
  { id: "first-turn", title: copy("The first turn", "第一次转向"), brief: copy("One mirror stands between a source and a target. Read the incoming direction before rotating it.", "光源与目标之间，只有一面反射镜。先看光从哪边进入，再决定怎样转向。"), question: copy("Which edge does the beam reach after one turn?", "转动一次以后，光会从哪条边离开？"), board: board([piece(3, 5)], [cell(3, 1)], 1, [source(0, 5)]) },
  { id: "two-corners", title: copy("Two corners", "两次拐弯"), brief: copy("The route turns twice. A correct first turn can still leave the final target dark.", "光路要经过两次转折。第一面镜子摆对了，终点也未必已经亮起。"), question: copy("Can you trace both changes of direction before touching a mirror?", "不动镜子，你能先把两次转向在脑中走一遍吗？"), board: board([piece(3, 5), piece(3, 2)], [cell(7, 2)], 3, [source(0, 5)]) },
  { id: "long-way", title: copy("The long way round", "绕一段远路"), brief: copy("Four mirrors carry one beam around the room. Every corner matters to the same route.", "四面镜子带着同一束光绕过房间。每一次拐弯，都属于同一条路径。"), question: copy("Does a shorter-looking route necessarily need fewer rotations?", "看起来更短的路径，一定需要更少转动吗？"), board: board([piece(2, 4), piece(2, 1), piece(5, 1), piece(5, 6)], [cell(7, 6)], 3, undefined, [cell(3, 3), cell(4, 3), cell(3, 5)]) },
  { id: "fork", title: copy("One becomes two", "一束变成两束"), brief: copy("A splitter passes one branch straight through and reflects another. Both targets must stay lit together.", "分束片保留直行分支，同时反射出另一条分支。两个目标要在同一布局中一起亮起。"), question: copy("Which branch changes when the splitter turns?", "转动分束片时，哪一条分支会改变？"), board: board([piece(3, 4, true), piece(5, 2)], [cell(7, 4), cell(3, 0)], 1) },
  { id: "two-sources", title: copy("Two entrances", "两个入口"), brief: copy("Two sources feed separate corners. A source absorbs any beam that returns to its cell.", "两处光源分别照向不同转角。返回光源格的光会被吸收。"), question: copy("Can both targets be satisfied by the same arrangement?", "同一套镜面朝向，能否同时照亮两个目标？"), board: board([piece(3, 2), piece(5, 4)], [cell(3, 0), cell(1, 4)], 1, [source(0, 2), source(5, 7, 0)], [cell(2, 6), cell(6, 2)]) },
  { id: "returning-loop", title: copy("A loop opens", "让回路打开"), brief: copy("One branch circles the room while another already reaches a target. Open a route to the remaining receiver.", "一条分支绕成回路，另一条已经抵达目标。还需要为剩下的接收点打开一条路径。"), question: copy("Is revisiting a cell always a loop, or must direction also repeat?", "再次经过同一格就算回路吗，还是也要看进入的方向？"), board: board([piece(2, 4, true), piece(2, 1), piece(6, 1), piece(6, 6), piece(2, 6)], [cell(7, 4), cell(0, 1)], 20) },
  { id: "three-arrivals", title: copy("Three arrivals", "三处到达"), brief: copy("Two splitters distribute one beam to three receivers. Repairing one branch can leave another intact.", "两处分束片把一束光送往三个接收点。修复其中一条分支时，也要保住已经接通的路径。"), question: copy("Which mirror affects only one of the three targets?", "哪一面镜子，只影响三个目标中的一个？"), board: board([piece(2, 4, true), piece(2, 1), piece(5, 4, true), piece(5, 6)], [cell(7, 4), cell(7, 6), cell(7, 1)], 3, undefined, [cell(3, 3), cell(4, 5)]) },
  { id: "final-braid", title: copy("The final braid", "最后一束交织"), brief: copy("A third splitter adds a fourth receiver. Keep the whole arrangement in view while adjusting a local part.", "第三处分束片带来第四个接收点。调整局部时，也要同时看住整套光路。"), question: copy("How many winning arrangements remain when an unused mirror is added?", "增加一面没有被光照到的镜子，可能让可行布局的数量怎样变化？"), board: board([piece(2, 4, true), piece(2, 1), piece(5, 4, true), piece(5, 6), piece(4, 1, true), piece(1, 6)], [cell(7, 4), cell(7, 6), cell(7, 1), cell(4, 0)], 19, undefined, [cell(3, 3), cell(4, 5), cell(6, 3)]) },
];
const integer = (n: unknown, a: number, b: number) => typeof n === "number" && Number.isInteger(n) && n >= a && n <= b;
export function validPhotonBoard(input: unknown): input is PhotonBoard {
  if (!input || typeof input !== "object") return false; const b = input as PhotonBoard;
  if (!Array.isArray(b.pieces) || b.pieces.length > 10 || !b.pieces.every(p => p && integer(p.at, 0, 63) && typeof p.split === "boolean") || !Array.isArray(b.sources) || b.sources.length > 2 || !b.sources.every(s => s && integer(s.at, 0, 63) && integer(s.dir, 0, 3)) || !Array.isArray(b.targets) || b.targets.length > 4 || !b.targets.every(i => integer(i, 0, 63)) || !Array.isArray(b.walls) || b.walls.length > 20 || !b.walls.every(i => integer(i, 0, 63)) || !integer(b.initial, 0, (1 << b.pieces.length) - 1)) return false;
  const positions = [...b.pieces.map(p => p.at), ...b.sources.map(s => s.at), ...b.targets, ...b.walls]; return new Set(positions).size === positions.length;
}
export function tracePhoton(b: PhotonBoard, mask = b.initial): PhotonTrace {
  if (!validPhotonBoard(b) || !integer(mask, 0, (1 << b.pieces.length) - 1)) throw new Error("Invalid photon board");
  const pieces = new Map(b.pieces.map((p, i) => [p.at, { ...p, bit: (mask >> i) & 1 }])), walls = new Set(b.walls), targets = new Set(b.targets), sources = new Set(b.sources.map(s => s.at));
  const segments: PhotonTrace["segments"] = [], segmentKeys = new Set<string>(), graph = new Map<number, number[]>(), queue: number[] = [], seen = new Set<number>(), lit = new Set<number>();
  const offsets = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function emit(at: number, dir: number, parent?: number) {
    const x = at % 8, y = Math.floor(at / 8), [dx, dy] = offsets[dir], nx = x + dx, ny = y + dy, inside = nx >= 0 && nx < 8 && ny >= 0 && ny < 8;
    const a: [number, number] = [x + .5, y + .5], end: [number, number] = inside ? [nx + .5, ny + .5] : [Math.max(0, Math.min(8, x + .5 + dx * .5)), Math.max(0, Math.min(8, y + .5 + dy * .5))];
    const key = [a.join(","), end.join(",")].sort().join(";"); if (!segmentKeys.has(key)) { segmentKeys.add(key); segments.push({ a, b: end }); }
    if (inside) { const id = cell(nx, ny) * 4 + dir; if (parent !== undefined) graph.get(parent)!.push(id); queue.push(id); }
  }
  b.sources.forEach(s => emit(s.at, s.dir));
  for (let index = 0; index < queue.length; index++) {
    const id = queue[index]; if (seen.has(id)) continue; seen.add(id); graph.set(id, []);
    const at = Math.floor(id / 4), dir = id % 4;
    if (walls.has(at) || sources.has(at)) continue;
    if (targets.has(at)) { lit.add(at); continue; }
    const p = pieces.get(at);
    if (!p) emit(at, dir, id);
    else { if (p.split) emit(at, dir, id); emit(at, dir ^ (p.bit ? 3 : 1), id); }
  }
  const colour = new Map<number, number>(); let loop = false;
  function visit(id: number) {
    if (colour.get(id) === 1) { loop = true; return; } if (colour.get(id) === 2) return;
    colour.set(id, 1); for (const next of graph.get(id) ?? []) visit(next); colour.set(id, 2);
  }
  for (const id of graph.keys()) visit(id);
  return { segments, lit: b.targets.filter(i => lit.has(i)), complete: !!b.sources.length && !!b.targets.length && lit.size === b.targets.length, loop, visited: seen.size };
}
export function photonDistance(a: number, b: number) { let value = a ^ b, count = 0; while (value) { value &= value - 1; count++; } return count; }
export function photonSolutions(b: PhotonBoard): number[] { if (!validPhotonBoard(b)) throw new Error("Invalid board"); if (!b.sources.length || !b.targets.length) return []; return Array.from({ length: 1 << b.pieces.length }, (_, mask) => mask).filter(mask => tracePhoton(b, mask).complete); }
export function nearestPhoton(wins: number[], mask: number) {
  if (!wins.length) return null;
  let best = wins[0]; for (const candidate of wins) if (photonDistance(mask, candidate) < photonDistance(mask, best)) best = candidate;
  return { mask: best, distance: photonDistance(mask, best), turns: Array.from({ length: 10 }, (_, i) => i).filter(i => !!((mask ^ best) & 1 << i)) };
}
export const photonStart = (b: PhotonBoard): PhotonSession => ({ board: b, turns: "", frame: 0, helped: false });
export function photonMask(s: PhotonSession, frame = s.frame) { let mask = s.board.initial; for (const turn of s.turns.slice(0, frame)) mask ^= 1 << Number(turn); return mask; }
export function turnPhoton(s: PhotonSession, index: number): PhotonSession {
  if (!integer(index, 0, s.board.pieces.length - 1) || s.frame >= photonTurnLimit) throw new Error("Invalid photon turn");
  return { ...s, turns: s.turns.slice(0, s.frame) + index, frame: s.frame + 1 };
}
export const packPhotonBoard = (b: PhotonBoard) => [b.pieces.map(p => [p.at, +p.split]), b.walls, b.sources.map(s => [s.at, s.dir]), b.targets, b.initial];
export const photonBoardKey = (b: PhotonBoard) => JSON.stringify(packPhotonBoard(b));
export function encodePhoton(s: PhotonSession) { return JSON.stringify([1, ...packPhotonBoard(s.board), s.turns, s.frame, +s.helped]); }
export function decodePhoton(raw: unknown): PhotonSession | null {
  if (typeof raw !== "string" || raw.length > 1800) return null;
  try {
    const v = JSON.parse(raw); if (!Array.isArray(v) || v.length !== 9 || v[0] !== 1 || !Array.isArray(v[1]) || !Array.isArray(v[3]) || !v[1].every((p: unknown) => Array.isArray(p) && p.length === 2 && [0, 1].includes(p[1])) || !v[3].every((p: unknown) => Array.isArray(p) && p.length === 2)) return null;
    const b: PhotonBoard = { pieces: v[1].map((p: number[]) => ({ at: p[0], split: !!p[1] })), walls: v[2], sources: v[3].map((p: number[]) => ({ at: p[0], dir: p[1] })), targets: v[4], initial: v[5] };
    return validPhotonBoard(b) && typeof v[6] === "string" && /^[0-9]{0,200}$/.test(v[6]) && [...v[6]].every(c => Number(c) < b.pieces.length) && integer(v[7], 0, v[6].length) && [0, 1].includes(v[8]) ? { board: b, turns: v[6], frame: v[7], helped: !!v[8] } : null;
  } catch { return null; }
}
export type PhotonTool = "mirror" | "splitter" | "wall" | "target" | "source" | "erase";
export function paintPhoton(b: PhotonBoard, at: number, tool: PhotonTool, dir = 1): PhotonBoard | null {
  if (!validPhotonBoard(b) || !integer(at, 0, 63) || !integer(dir, 0, 3) || !["mirror", "splitter", "wall", "target", "source", "erase"].includes(tool)) return null;
  const index = b.pieces.findIndex(p => p.at === at), pieces = b.pieces.filter(p => p.at !== at), initial = index < 0 ? b.initial : (b.initial & (1 << index) - 1) | ((b.initial >> index + 1) << index);
  const next = { pieces, initial, walls: b.walls.filter(i => i !== at), targets: b.targets.filter(i => i !== at), sources: b.sources.filter(s => s.at !== at) };
  if (tool === "mirror" || tool === "splitter") next.pieces.push({ at, split: tool === "splitter" });
  if (tool === "wall") next.walls.push(at); if (tool === "target") next.targets.push(at); if (tool === "source") next.sources.push({ at, dir });
  return validPhotonBoard(next) ? next : null;
}
function seedNumber(seed: string) { let hash = 2166136261; for (const c of seed) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619); return hash >>> 0; }
export function seededPhoton(seed: string): PhotonBoard {
  if (!/^[a-z0-9-]{1,24}$/.test(seed)) throw new Error("Invalid seed");
  let value = seedNumber(seed) || 1; const random = (n: number) => { value ^= value << 13; value ^= value >>> 17; value ^= value << 5; return (value >>> 0) % n; };
  const turns = random(4), flipped = !!random(2), swap = (turns % 2) ^ +flipped;
  const transform = (at: number) => { let x = at % 8, y = Math.floor(at / 8); if (flipped) x = 7 - x; for (let i = 0; i < turns; i++) [x, y] = [7 - y, x]; return cell(x, y); };
  const transformDir = (dir: number) => ((flipped ? (4 - dir) % 4 : dir) + turns) % 4;
  const target = 12 ^ (swap ? 63 : 0), template = board([piece(2, 4), piece(2, 1), piece(5, 1), piece(5, 6), piece(6, 6), piece(6, 3)], [cell(7, 3)], target);
  const b: PhotonBoard = { ...template, pieces: template.pieces.map(p => ({ ...p, at: transform(p.at) })), targets: template.targets.map(transform), sources: template.sources.map(s => ({ at: transform(s.at), dir: transformDir(s.dir) })) };
  const reserved = new Set([...b.pieces.map(p => p.at), ...b.targets, ...b.sources.map(s => s.at)]);
  for (const mask of [target, target ^ 1]) for (const segment of tracePhoton(b, mask).segments) for (const p of [segment.a, segment.b]) { const x = Math.floor(p[0]), y = Math.floor(p[1]); if (x >= 0 && x < 8 && y >= 0 && y < 8) reserved.add(cell(x, y)); }
  const free = Array.from({ length: 64 }, (_, i) => i).filter(i => !reserved.has(i));
  for (let i = free.length - 1; i > 0; i--) { const j = random(i + 1); [free[i], free[j]] = [free[j], free[i]]; }
  for (let i = 0; i < Math.min(2, free.length); i++) { b.pieces.push({ at: free[i], split: i === 1 }); if (random(2)) b.initial |= 1 << (b.pieces.length - 1); }
  b.walls = free.slice(2, 10);
  const flipCount = 3 + random(4), order = [1, 2, 3, 4, 5]; for (let i = order.length - 1; i > 0; i--) { const j = random(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  b.initial ^= 1; for (const i of order.slice(0, flipCount - 1)) b.initial ^= 1 << i;
  return b;
}
export function photonDaily(date = new Date()) { return "day-" + date.toISOString().slice(0, 10); }
export function photonCSV(s: PhotonSession) {
  const rows = Array.from({ length: s.turns.length + 1 }, (_, frame) => { const mask = photonMask(s, frame), trace = tracePhoton(s.board, mask); return [frame, frame ? Number(s.turns[frame - 1]) + 1 : "", mask, trace.lit.length, s.board.targets.length, +trace.loop, +trace.complete, +s.helped].join(","); });
  return "turn,rotated_piece,orientation_mask,lit_targets,total_targets,loop,complete,assisted\n" + rows.join("\n") + "\n";
}
export function photonSVG(b: PhotonBoard, mask = b.initial) {
  const trace = tracePhoton(b, mask), center = (at: number) => [at % 8 * 80 + 40, Math.floor(at / 8) * 80 + 120];
  const grid = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 80},80V720M0,${i * 80 + 80}H640"/>`).join("");
  const walls = b.walls.map(at => { const [x, y] = center(at); return `<rect x="${x - 26}" y="${y - 26}" width="52" height="52" rx="9" fill="#526078"/>`; }).join("");
  const beams = trace.segments.map(s => `<path d="M${s.a[0] * 80},${s.a[1] * 80 + 80}L${s.b[0] * 80},${s.b[1] * 80 + 80}"/>`).join("");
  const pieces = b.pieces.map((p, i) => { const [x, y] = center(p.at), bit = mask >> i & 1; return `<g transform="translate(${x} ${y})"><circle r="29" fill="#17233b" stroke="${p.split ? "#c3a6ef" : "#93d9e0"}"/><path d="M-18,${bit ? -18 : 18}L18,${bit ? 18 : -18}" stroke="${p.split ? "#c3a6ef" : "#93d9e0"}" stroke-width="${p.split ? 4 : 7}"${p.split ? ' stroke-dasharray="5 4"' : ""}/><text x="-28" y="-30" fill="#b9cbe1" font-size="13">${i + 1}</text></g>`; }).join("");
  const targets = b.targets.map((at, i) => { const [x, y] = center(at), lit = trace.lit.includes(at); return `<circle cx="${x}" cy="${y}" r="23" fill="${lit ? "#9aefbc" : "#18243c"}" stroke="#9aefbc" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" fill="${lit ? "#12352b" : "#9aefbc"}" font-size="21">${String.fromCharCode(65 + i)}</text>`; }).join("");
  const sources = b.sources.map(s => { const [x, y] = center(s.at); return `<g transform="translate(${x} ${y}) rotate(${s.dir * 90})"><circle r="25" fill="#f5c27f"/><path d="M0,-15L-10,6H10Z" fill="#382915"/></g>`; }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="800" viewBox="0 0 640 800" role="img" aria-label="Photon Relay puzzle"><rect width="640" height="800" rx="20" fill="#0d1427"/><g fill="#dde9f5" font-family="Segoe UI,Microsoft YaHei,sans-serif"><text x="28" y="48" font-size="22" font-weight="600">LJL / PHOTON RELAY</text><text x="28" y="766" font-size="17">${trace.lit.length} / ${b.targets.length} TARGETS · ${trace.loop ? "LOOP" : "OPEN PATHS"}</text></g><g fill="none" stroke="#8ba3c91c" stroke-width="1">${grid}</g>${walls}<g fill="none" stroke="#f5c27f" stroke-opacity=".18" stroke-width="16" stroke-linecap="round">${beams}</g><g fill="none" stroke="#ffe3af" stroke-width="4" stroke-linecap="round">${beams}</g>${pieces}${targets}${sources}</svg>`;
}
