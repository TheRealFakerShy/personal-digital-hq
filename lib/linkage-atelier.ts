import type { Locale } from "@/lib/site";

const copy = (en: string, zh: string): Record<Locale, string> => ({ en, zh });
export const linkagePath = "/life/linkage-atelier";
export const linkageTitle = copy("Linkage Atelier", "连杆画坊");
export const linkageDescription = copy("Four bars keep their lengths. A point finds its own line. Turn a linkage, reshape its geometry and keep the path it draws.", "四根连杆保持长短，一个描点走出自己的线。转动机构、调整几何，再把它画出的轨迹留下。");
export type LinkageScene = { g: number; a: number; b: number; c: number; u: number; v: number; angle: number; branch: 1 | -1; speed: number; palette: number; trace: boolean; construction: boolean };
export type LinkageSession = { scene: LinkageScene; reference: LinkageScene | null };
export type LinkagePoint = [number, number];
export type LinkagePose = { status: "closed" | "separate" | "coincident"; A: LinkagePoint; D: LinkagePoint; B: LinkagePoint | null; P: LinkagePoint | null; gap: number; residual: number | null; transmission: number | null; tangent: boolean };
export type LinkageBand = [number, number];
export type LinkageSample = { angle: number; pose: LinkagePose };
export const linkagePalettes = [
  { title: copy("Copper and ink", "铜色与墨色"), bg: "#17282c", ink: "#e6eee4", line: "#617a79", input: "#efb98b", coupler: "#b1d8ba", output: "#88bdcb", trace: "#f3d59c", reference: "#c8a8de" },
  { title: copy("Workshop paper", "工坊纸色"), bg: "#eee9dc", ink: "#263f43", line: "#93a9a4", input: "#9b522b", coupler: "#3c7354", output: "#2f6580", trace: "#9a5a2d", reference: "#79548e" },
  { title: copy("Midnight brass", "午夜黄铜"), bg: "#25231c", ink: "#f0e8cd", line: "#8e8669", input: "#e8b48c", coupler: "#cbd68d", output: "#91bccc", trace: "#f2ce6e", reference: "#c4ade3" },
  { title: copy("Blue porcelain", "青瓷蓝调"), bg: "#18283b", ink: "#e8edf0", line: "#627b94", input: "#e8ab9c", coupler: "#96d7d4", output: "#c0b6e4", trace: "#9cdadd", reference: "#e6c18c" },
];
export const initialLinkage: LinkageScene = { g: 100, a: 35, b: 95, c: 70, u: 60, v: 35, angle: 45, branch: 1, speed: 45, palette: 0, trace: true, construction: false };
export const linkageStudies = [
  { id: "steady-turn", title: copy("A steady turn", "一圈平稳的转动"), brief: copy("A short input bar turns through a full circle while the opposite bar rocks. A point attached to the floating bar leaves a longer, curved path.", "较短的输入杆可以转过整圈，另一侧的连杆随之摆动。附在中间杆上的描点，留下更舒展的曲线。"), question: copy("Pin this version, then change only the input length.", "先固定这一版，再只改输入杆的长度。"), values: [100, 35, 95, 70, 60, 35, 45, 1] },
  { id: "longer-reach", title: copy("A longer reach", "把线伸得远一点"), brief: copy("A different set of lengths changes the moving triangle. The same pen coordinates are now carried through another shape.", "换一组杆长，运动中的三角形也跟着改变。相同的描点位置，会被带过另一种轮廓。"), question: copy("Compare both paths on the same scale.", "让两条轨迹使用同一把尺，再比较它们的轮廓。"), values: [100, 45, 100, 80, 100, 60, 45, 1] },
  { id: "separate-arcs", title: copy("Two separate arcs", "分开的两段弧"), brief: copy("This geometry closes only in two separated input-angle ranges. Passing through the gap would require the bars to lose their length constraints.", "这组几何只能在两段分开的输入角区间内闭合。想直接穿过中间的空档，就会破坏杆长约束。"), question: copy("Move the angle into the gap, then return to a reachable range.", "先把输入角移进空档，再回到可达区间。"), values: [100, 80, 100, 25, 70, 25, 65, 1] },
  { id: "other-side", title: copy("The other side", "换到另一侧"), brief: copy("Two circle intersections can close the same bar lengths. Selecting the other side changes the assembly and its pen trace.", "同样的杆长，可能有两个圆交点都能完成闭合。选另一侧，机构的装配位置和描点轨迹也会改变。"), question: copy("Pin one side before switching to the other.", "先固定一侧，再切换到另一侧。"), values: [100, 35, 95, 70, 60, 35, 45, -1] },
  { id: "moving-pen", title: copy("Move the pen", "只移动描点"), brief: copy("The bars keep the same lengths. Sliding the pen along and across the floating bar changes the drawing without changing the underlying linkage.", "四根杆的长度保持不变。沿中间杆移动描点，或向一侧偏移，就能改变图案。"), question: copy("Keep the lengths fixed and try a negative offset.", "固定杆长，试一次反方向的描点偏移。"), values: [100, 35, 95, 70, 30, -60, 45, 1] },
  { id: "narrow-passage", title: copy("A narrow passage", "一段窄窄的行程"), brief: copy("A short output bar limits the input to smaller arcs. Near each boundary, the circle intersections merge and the transmission angle approaches zero.", "较短的输出杆，把输入角限制在较小的区间。接近边界时，两个交点逐渐合并，传动角也趋近于零。"), question: copy("Slow the motion and inspect an endpoint.", "放慢播放速度，停在靠近端点的位置看看。"), values: [100, 70, 90, 20, 100, 10, 60, 1] },
  { id: "visible-gap", title: copy("A gap you can see", "看得见的空隙"), brief: copy("Here the two moving circles cannot meet at any input angle. The construction circles show the missing reach directly.", "这一次，不论输入杆转到哪里，两个动圆都碰不到。辅助圆会把够不到的那段距离直接画出来。"), question: copy("Lengthen a bar until a reachable range appears.", "加长一根杆，直到可达区间重新出现。"), values: [160, 20, 40, 30, 60, 25, 45, 1] },
  { id: "coincident-circles", title: copy("An undecided joint", "还不能确定的关节"), brief: copy("At zero degrees the two construction circles coincide. The lengths admit many positions, so they do not determine one joint location.", "在零度位置，两个辅助圆完全重合。杆长允许许多位置，却不能单独确定动关节落在哪里。"), question: copy("Move a little away from zero and inspect the chosen side.", "离开零度一点，再观察所选一侧的动关节。"), values: [100, 100, 70, 70, 60, 25, 0, 1] },
];
export function linkagePreset(index: number): LinkageScene { const p = linkageStudies[index]; if (!p) throw new Error("Unknown linkage study"); const [g, a, b, c, u, v, angle, branch] = p.values; return { ...initialLinkage, g, a, b, c, u, v, angle, branch: branch as 1 | -1, palette: index % 4, construction: index >= 6 }; }
const bounded = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
export function validLinkage(s: unknown): s is LinkageScene { if (!s || typeof s !== "object") return false; const p = s as LinkageScene; return Number.isInteger(p.g) && bounded(p.g, 20, 200) && [p.a, p.b, p.c].every(v => Number.isInteger(v) && bounded(v, 10, 200)) && Number.isInteger(p.u) && bounded(p.u, 0, 150) && Number.isInteger(p.v) && bounded(p.v, -100, 100) && bounded(p.angle, 0, 360) && p.angle < 360 && [1, -1].includes(p.branch) && Number.isInteger(p.speed) && bounded(p.speed, 10, 90) && Number.isInteger(p.palette) && bounded(p.palette, 0, 3) && typeof p.trace === "boolean" && typeof p.construction === "boolean"; }
const tuple = (s: LinkageScene) => [s.g, s.a, s.b, s.c, s.u, s.v, s.angle, s.branch, s.speed, s.palette, +s.trace, +s.construction];
export function encodeLinkage(s: LinkageSession) { return JSON.stringify([1, tuple(s.scene), s.reference ? tuple(s.reference) : null]); }
export function decodeLinkage(raw: unknown): LinkageSession | null {
  if (typeof raw !== "string" || raw.length > 600) return null;
  try { const p = JSON.parse(raw); if (!Array.isArray(p) || p.length !== 3 || p[0] !== 1) return null; const read = (v: unknown) => { if (!Array.isArray(v) || v.length !== 12 || ![0, 1].includes(v[10]) || ![0, 1].includes(v[11])) return null; const s = { g: v[0], a: v[1], b: v[2], c: v[3], u: v[4], v: v[5], angle: v[6], branch: v[7], speed: v[8], palette: v[9], trace: !!v[10], construction: !!v[11] }; return validLinkage(s) ? s : null; }; const scene = read(p[1]), reference = p[2] === null ? null : read(p[2]); return scene && (p[2] === null || reference) ? { scene, reference } : null; } catch { return null; }
}
const deg = 180 / Math.PI, clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const normalLinkageAngle = (v: number) => ((v % 360) + 360) % 360;
export function solveLinkage(s: LinkageScene, angle = s.angle): LinkagePose {
  const radians = angle / deg, A: LinkagePoint = [s.a * Math.cos(radians), s.a * Math.sin(radians)], D: LinkagePoint = [s.g, 0], dx = D[0] - A[0], dy = -A[1], distance = Math.hypot(dx, dy), gap = Math.max(0, distance - s.b - s.c, Math.abs(s.b - s.c) - distance);
  const empty = { A, D, B: null, P: null, gap, residual: null, transmission: null, tangent: false };
  if (distance < 1e-9) return { ...empty, status: Math.abs(s.b - s.c) < 1e-9 ? "coincident" : "separate" };
  if (gap > 1e-8) return { ...empty, status: "separate" };
  const x = (s.b * s.b - s.c * s.c + distance * distance) / (2 * distance), height = Math.sqrt(Math.max(0, s.b * s.b - x * x)), ex = dx / distance, ey = dy / distance;
  const B: LinkagePoint = [A[0] + x * ex - s.branch * height * ey, A[1] + x * ey + s.branch * height * ex], vx = B[0] - A[0], vy = B[1] - A[1], P: LinkagePoint = [A[0] + s.u / 100 * vx - s.v / 100 * vy, A[1] + s.u / 100 * vy + s.v / 100 * vx];
  const residual = Math.max(Math.abs(Math.hypot(...A) - s.a), Math.abs(Math.hypot(vx, vy) - s.b), Math.abs(Math.hypot(B[0] - s.g, B[1]) - s.c));
  const cosine = ((A[0] - B[0]) * (s.g - B[0]) + (A[1] - B[1]) * -B[1]) / (s.b * s.c), transmission = Math.acos(clamp(Math.abs(cosine), 0, 1)) * deg;
  return { status: "closed", A, D, B, P, gap: 0, residual, transmission, tangent: height < 1e-5 };
}
export function linkageDomain(s: LinkageScene): { bands: LinkageBand[]; full: boolean; coincident: boolean } {
  const min = Math.abs(s.b - s.c), max = s.b + s.c, lowCos = Math.max(-1, (s.g * s.g + s.a * s.a - max * max) / (2 * s.g * s.a)), highCos = Math.min(1, (s.g * s.g + s.a * s.a - min * min) / (2 * s.g * s.a)), coincident = s.g === s.a && s.b === s.c;
  if (lowCos > highCos + 1e-12) return { bands: [], full: false, coincident };
  const lo = Math.acos(clamp(highCos, -1, 1)) * deg, hi = Math.acos(clamp(lowCos, -1, 1)) * deg; let bands: LinkageBand[];
  if (lo < 1e-7 && hi > 180 - 1e-7) bands = [[0, 360]];
  else if (lo < 1e-7) bands = [[-hi, hi]];
  else if (hi > 180 - 1e-7) bands = [[lo, 360 - lo]];
  else bands = [[lo, hi], [360 - hi, 360 - lo]];
  if (coincident) bands = bands.flatMap(([a, b]) => a < 0 && b > 0 ? [[a, 0], [0, b]] as LinkageBand[] : [[a, b]] as LinkageBand[]);
  return { bands, full: !coincident && lo < 1e-7 && hi > 180 - 1e-7, coincident };
}
export function linkageDrive(s: LinkageScene, angle = s.angle) {
  const domain = linkageDomain(s); if (domain.full) return { band: [0, 360] as LinkageBand, angle, full: true };
  const bands = domain.bands.filter(([lo, hi]) => hi - lo > .3).map(([lo, hi]) => [lo + .1, hi - .1] as LinkageBand);
  for (const band of bands) for (const value of [angle, angle - 360, angle + 360]) if (value >= band[0] - .11 && value <= band[1] + .11) return { band, angle: clamp(value, ...band), full: false };
  return bands.length ? { band: bands[0], angle: (bands[0][0] + bands[0][1]) / 2, full: false } : null;
}
export function advanceLinkage(s: LinkageScene, angle: number, direction: 1 | -1, seconds: number) {
  const drive = linkageDrive(s, angle); if (!drive) return { angle, direction };
  if (drive.full) return { angle: normalLinkageAngle(angle + s.speed * seconds), direction: 1 as const };
  const [lo, hi] = drive.band, length = hi - lo, phase = direction === 1 ? drive.angle - lo : 2 * length - (drive.angle - lo), next = ((phase + s.speed * seconds) % (2 * length) + 2 * length) % (2 * length);
  return { angle: normalLinkageAngle(next <= length ? lo + next : hi - (next - length)), direction: (next < length ? 1 : -1) as 1 | -1 };
}
export function sampleLinkage(s: LinkageScene): LinkageSample[] {
  const angles = new Set(Array.from({ length: 721 }, (_, i) => i / 2));
  for (const [a, b] of linkageDomain(s).bands) for (const angle of [a, (a + b) / 2, b]) angles.add(normalLinkageAngle(angle));
  return [...angles].sort((a, b) => a - b).map(angle => ({ angle, pose: solveLinkage(s, angle) }));
}
export function linkageSegments(samples: LinkageSample[]): LinkagePoint[][] { const segments: LinkagePoint[][] = []; let current: LinkagePoint[] = []; for (const sample of samples) { if (sample.pose.P) current.push(sample.pose.P); else if (current.length) { segments.push(current); current = []; } } if (current.length) segments.push(current); return segments; }
export type LinkageView = { x: number; y: number; width: number; height: number; scale: number; left: number; top: number };
export function linkageView(scenes: LinkageScene[]): LinkageView {
  const xs: number[] = [], ys: number[] = [];
  for (const s of scenes) { const reach = s.construction ? s.a + s.b : s.a; xs.push(-reach, reach, s.g - s.c, s.g + s.c); ys.push(-reach, reach, -s.c, s.c); for (const { pose } of sampleLinkage(s)) if (pose.P) { xs.push(pose.P[0]); ys.push(pose.P[1]); } }
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys), width = maxX - minX, height = maxY - minY, scale = Math.min(650 / width, 460 / height);
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2, width, height, scale, left: 400, top: 300 };
}
export const linkageProject = (p: LinkagePoint, view: LinkageView): LinkagePoint => [view.left + (p[0] - view.x) * view.scale, view.top - (p[1] - view.y) * view.scale];
export function linkageAngleAt(p: LinkagePoint, view: LinkageView) { return normalLinkageAngle(Math.atan2(view.y + (view.top - p[1]) / view.scale, view.x + (p[0] - view.left) / view.scale) * deg); }
export function linkageSamplePath(samples: LinkageSample[], view: LinkageView) { return linkageSegments(samples).map(segment => segment.map((p, i) => `${i ? "L" : "M"}${linkageProject(p, view).map(n => n.toFixed(3)).join(",")}`).join(" ")).join(" "); }
export function linkageTracePath(s: LinkageScene, view: LinkageView, samples = sampleLinkage(s)) { return linkageSamplePath(samples, view); }
export function linkageCSV(session: LinkageSession) { const rows = ["variant,angle_degrees,status,A_x,A_y,B_x,B_y,P_x,P_y,transmission_degrees,max_length_error,drawing_units"]; for (const [name, scene] of [["current", session.scene], ["reference", session.reference]] as const) if (scene) for (const { angle, pose } of sampleLinkage(scene)) rows.push([name, angle, pose.status, ...pose.A, ...(pose.B ?? ["", ""]), ...(pose.P ?? ["", ""]), pose.transmission ?? "", pose.residual ?? "", "unitless"].join(",")); return rows.join("\n") + "\n"; }
export function linkageSVG(session: LinkageSession, animated = false) {
  const s = session.scene, p = linkagePalettes[s.palette], view = linkageView([s, ...(session.reference ? [session.reference] : [])]), position = (point: LinkagePoint) => linkageProject(point, view), pose = solveLinkage(s), drive = linkageDrive(s);
  const line = (a: LinkagePoint, b: LinkagePoint, colour: string, width = 7) => { const [x1, y1] = position(a), [x2, y2] = position(b); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`; };
  const trace = (scene: LinkageScene, colour: string, dash = "") => `<path d="${linkageTracePath(scene, view)}" fill="none" stroke="${colour}" stroke-width="2.5"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const body = (at: LinkagePose) => { let svg = line([0, 0], at.D, p.line, 4); if (s.construction) { const [ax, ay] = position(at.A), [dx, dy] = position(at.D); svg += `<circle cx="${ax}" cy="${ay}" r="${s.b * view.scale}" fill="none" stroke="${p.line}" stroke-dasharray="5 5"/><circle cx="${dx}" cy="${dy}" r="${s.c * view.scale}" fill="none" stroke="${p.line}" stroke-dasharray="5 5"/>`; } svg += line([0, 0], at.A, p.input); if (at.B && at.P) { svg += line(at.A, at.B, p.coupler) + line(at.D, at.B, p.output) + line(at.A, at.P, p.trace, 1.5) + line(at.B, at.P, p.trace, 1.5); } for (const [label, point] of [["O", [0, 0]], ["D", at.D], ["A", at.A], ...(at.B ? [["B", at.B], ["P", at.P]] : [])] as [string, LinkagePoint][]) { const [x, y] = position(point); svg += `<circle cx="${x}" cy="${y}" r="${label === "P" ? 6 : 5}" fill="${label === "P" ? p.trace : p.bg}" stroke="${p.ink}" stroke-width="2"/><text x="${x + 9}" y="${y - 9}" fill="${p.ink}" font-size="13">${label}</text>`; } return svg; };
  let motion = "";
  if (animated && drive && pose.status === "closed") { const duration = (drive.full ? 360 : (drive.band[1] - drive.band[0]) * 2) / s.speed, frames = Array.from({ length: 97 }, (_, i) => solveLinkage(s, advanceLinkage(s, s.angle, 1, duration * i / 96).angle)); motion = `<g class="motion">${frames.map((frame, i) => `<g visibility="hidden">${body(frame)}<set attributeName="visibility" to="visible" begin="${(i / 96 * duration).toFixed(5)}s" dur="${i === 96 ? "indefinite" : (duration / 96).toFixed(5) + "s"}" repeatCount="1"/></g>`).join("")}</g>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="720" viewBox="0 0 800 720"><style>.motion{display:block}.still{display:${motion ? "none" : "block"}}@media(prefers-reduced-motion:reduce){.motion{display:none}.still{display:block}}</style><rect width="800" height="720" rx="24" fill="${p.bg}"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif"><text x="32" y="42" font-size="18" fill="${p.ink}">LJL / LINKAGE ATELIER</text>${session.reference ? trace(session.reference, p.reference, "6 5") : ""}${s.trace ? trace(s, p.trace) : ""}<g class="still">${body(pose)}</g>${motion}<text x="32" y="638" font-size="17" fill="${p.ink}">g ${s.g} / a ${s.a} / b ${s.b} / c ${s.c} · ${s.angle.toFixed(1)}° · SIDE ${s.branch}</text><text x="32" y="671" font-size="14" fill="${p.ink}">${pose.status.toUpperCase()} / UNITLESS POSITION GEOMETRY</text><text x="32" y="700" font-size="12" fill="${p.ink}">RONALDOLI.COM${motion ? " / ONE MOTION PASS; REDUCED MOTION SHOWS THE STILL" : ""}</text></g></svg>`;
}
