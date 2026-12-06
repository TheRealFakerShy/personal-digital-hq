export const routePath = "/life/route-weaver";
export const routeTitle = { en: "Tour Workshop", zh: "巡回工坊" };
export const routeDescription = {
  en: "Place the stops, choose the next move and compare a quick tour with a shorter one. Keep every step of the improvement.",
  zh: "布置站点，安排访问顺序，对照快速选择与逐步改进的巡回路线，把每一次变化留下来。",
};
export type TourPoint = [number, number];
export type TourMethod = "manual" | "nearest" | "improved" | "exact";
export type TourScene = { points: TourPoint[]; order: number[]; method: TourMethod; palette: number };
export type TourSession = { scene: TourScene; reference: TourScene | null };
export type TourStep = { order: number[]; length: number; swap: [number, number] | null; gain: number };
export const tourMethods: TourMethod[] = ["manual", "nearest", "improved", "exact"];
export const tourLabels = { en: ["Your order", "Nearest next", "2-opt improvement", "Exact minimum"], zh: ["手排顺序", "就近访问", "2-opt 改进", "精确最短路线"] };
export const tourPalettes = [
  { name: { en: "Night dispatch", zh: "夜间调度" }, bg: "#111f33", grid: "#34445c", ink: "#e8edf5", line: "#ffcb82", muted: "#8ca6c8", accent: "#98d4da" },
  { name: { en: "Paper itinerary", zh: "纸上行程" }, bg: "#f3eee2", grid: "#c6bead", ink: "#253a45", line: "#914b25", muted: "#64727c", accent: "#21666a" },
  { name: { en: "Plum notebook", zh: "梅色笔记" }, bg: "#2c2036", grid: "#584460", ink: "#f7ecf2", line: "#efb5c9", muted: "#bda3c7", accent: "#c7d7a0" },
];
export const tourLetter = (i: number) => String.fromCharCode(65 + i);
export const tourDistance = (a: TourPoint, b: TourPoint) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function tourLength(points: TourPoint[], order: number[]) {
  return order.reduce((total, from, i) => total + tourDistance(points[from], points[order[(i + 1) % order.length]]), 0);
}
export function nearestTour(points: TourPoint[], start = 0) {
  const order = [start], remaining = new Set(points.map((_, i) => i)); remaining.delete(start);
  while (remaining.size) {
    let best = -1, distance = Infinity;
    for (const i of remaining) { const d = tourDistance(points[order.at(-1)!], points[i]); if (d < distance) { distance = d; best = i; } }
    order.push(best); remaining.delete(best);
  }
  return order;
}
/** Best improving 2-edge exchange. Strict descent, with a bounded replay log. */
export function improveTour(points: TourPoint[], initial: number[]) {
  let order = [...initial];
  const steps: TourStep[] = [{ order, length: tourLength(points, order), swap: null, gain: 0 }];
  for (let iteration = 0; iteration < 256; iteration++) {
    let best = 1e-9, swap: [number, number] | null = null;
    for (let i = 1; i < order.length - 1; i++) for (let j = i + 1; j < order.length; j++) {
      const a = points[order[i - 1]], b = points[order[i]], c = points[order[j]], d = points[order[(j + 1) % order.length]];
      const gain = tourDistance(a, b) + tourDistance(c, d) - tourDistance(a, c) - tourDistance(b, d);
      if (gain > best) { best = gain; swap = [i, j]; }
    }
    if (!swap) return { steps, complete: true };
    const [i, j] = swap; order = [...order.slice(0, i), ...order.slice(i, j + 1).reverse(), ...order.slice(j + 1)];
    const length = tourLength(points, order); steps.push({ order, length, swap, gain: steps.at(-1)!.length - length });
  }
  return { steps, complete: false };
}
/** Held–Karp subset DP, fixed start, including the final return edge. */
export function exactTour(points: TourPoint[], start = 0): number[] | null {
  if (points.length > 12 || points.length < 3) return null;
  const rest = points.map((_, i) => i).filter(i => i !== start), n = rest.length, size = 1 << n;
  const costs = new Float64Array(size * n).fill(Infinity), parents = new Int16Array(size * n).fill(-1);
  for (let j = 0; j < n; j++) costs[(1 << j) * n + j] = tourDistance(points[start], points[rest[j]]);
  for (let mask = 1; mask < size; mask++) for (let j = 0; j < n; j++) if (mask & 1 << j) {
    const previous = mask ^ 1 << j; if (!previous) continue;
    for (let k = 0; k < n; k++) if (previous & 1 << k) {
      const value = costs[previous * n + k] + tourDistance(points[rest[k]], points[rest[j]]);
      if (value < costs[mask * n + j]) { costs[mask * n + j] = value; parents[mask * n + j] = k; }
    }
  }
  let last = 0, best = Infinity, mask = size - 1;
  for (let j = 0; j < n; j++) { const cost = costs[mask * n + j] + tourDistance(points[rest[j]], points[start]); if (cost < best) { best = cost; last = j; } }
  const reversed: number[] = [];
  while (mask) { reversed.push(rest[last]); const parent = parents[mask * n + last]; mask ^= 1 << last; last = parent; }
  return [start, ...reversed.reverse()];
}
export function analyseTour(scene: TourScene) {
  const nearest = nearestTour(scene.points, scene.order[0]), improved = improveTour(scene.points, nearest), exact = exactTour(scene.points, scene.order[0]);
  return { manual: scene.order, nearest, improved: improved.steps.at(-1)!.order, exact, steps: improved.steps, complete: improved.complete };
}
const cache = new Map<string, ReturnType<typeof analyseTour>>();
export function tourAnalysis(scene: TourScene) {
  const key = JSON.stringify([scene.points, scene.order]);
  let value = cache.get(key); if (!value) { value = analyseTour(scene); cache.set(key, value); if (cache.size > 8) cache.delete(cache.keys().next().value!); }
  return value;
}
export function chosenTour(scene: TourScene) { const a = tourAnalysis(scene); return a[scene.method] ?? a.improved; }
const copy = (en: string, zh: string) => ({ en, zh });
const study = (id: string, title: ReturnType<typeof copy>, brief: ReturnType<typeof copy>, question: ReturnType<typeof copy>, points: TourPoint[], order?: number[]) => ({ id, title, brief, question, points, order: order ?? points.map((_, i) => i) });
export const tourStudies = [
  study("crossed-postcard", copy("A crossed postcard", "交叉的明信片"), copy("Eight stops alternate across the page. Keep their positions and change only the visiting order.", "八站交替落在纸面两侧。保留位置，只改变访问顺序。"), copy("Which two connections would you replace first?", "你会先换掉哪两段连线？"), [[120,180],[830,770],[840,160],[150,800],[510,120],[480,850],[210,470],[790,460]]),
  study("two-neighbourhoods", copy("Two neighbourhoods", "两个站点簇"), copy("Two tight clusters make local choices easy. The trip between them still needs a way home.", "两簇紧密的站点，让眼前的选择很简单；跨过去之后，还要考虑怎样返回。"), copy("Where does the long return appear?", "那段长长的返程，会出现在什么地方？"), [[140,200],[200,350],[300,160],[260,480],[700,650],[850,500],[780,840],[650,800]]),
  study("uneven-ring", copy("An uneven ring", "不均匀的环"), copy("The outer stops suggest a loop, while two inner stops interrupt the easy outline.", "外圈站点勾出一条环线，里面的两站又打断了这个直觉。"), copy("Does the nearest next stop preserve the outline?", "每次走向最近的一站，还能保住外圈的轮廓吗？"), [[500,100],[800,200],[900,500],[750,850],[400,900],[100,650],[180,250],[450,350],[600,620],[330,600]]),
  study("parallel-rows", copy("Parallel rows", "并排的两行"), copy("Ten evenly spaced stops offer several tours with similar lengths and different shapes.", "十站排成两行，几条长度相近的路线，会画出不同形状。"), copy("When the length ties, what makes a route easier to read?", "长度相同时，你更愿意怎样读这条路线？"), [[100,280],[300,280],[500,280],[700,280],[900,280],[100,720],[300,720],[500,720],[700,720],[900,720]], [0,6,2,8,4,5,1,7,3,9]),
  study("central-detour", copy("Through the middle", "穿过中间"), copy("A central stop changes how the outer loop can be joined. Drag it and watch the preferred order change.", "中间的一站，改变了外圈怎样连接。拖动它，看看路线会在何处换一种走法。"), copy("Can moving one point change several edges?", "只挪动一站，会让几段连线一起改变吗？"), [[100,180],[460,100],[860,220],[900,700],[530,900],[130,780],[500,470]], [0,3,1,4,2,5,6]),
  study("twelve-stop-desk", copy("Twelve on the desk", "桌面上的十二站"), copy("Twelve stops are the workshop's exact-solver limit. Compare the local result with a complete subset calculation.", "十二站刚好到达工坊的精确求解上限。把局部改进结果，放到完整子集计算旁边比较。"), copy("Has a local stopping point reached the global minimum?", "局部已经改不动时，是否也到了全局最短？"), [[90,150],[350,120],[630,170],[900,100],[150,430],[420,360],[650,470],[870,400],[100,850],[370,760],[650,900],[900,800]]),
  study("sixteen-dispatch", copy("Sixteen dispatches", "十六站调度"), copy("A denser field keeps the quick methods available. The exact result is left uncomputed here.", "站点更多时，仍然可以快速试算；这里不再计算精确最短路线。"), copy("How much can a few explicit exchanges save?", "几次有记录的换边，能省下多少路程？"), [[90,100],[310,200],[560,90],[860,160],[180,350],[440,310],[720,370],[920,400],[80,620],[360,580],[600,670],[840,580],[160,900],[410,820],[690,930],[920,840]]),
  study("shared-address", copy("A shared address", "同一个坐标"), copy("Two distinct stops share a position. Their zero-length connection still counts as two visits.", "两个不同站点拥有同一个坐标。它们之间路程为零，访问记录仍然保留两站。"), copy("Can the record preserve both visits without inventing distance?", "记录能保留两次访问，又不凭空增加距离吗？"), [[200,200],[200,200],[820,200],[820,800],[200,800],[500,500]], [0,3,1,4,2,5]),
];
export function tourPreset(index: number): TourScene { const s = tourStudies[Math.max(0, Math.min(7, Math.trunc(index)))]; return { points: s.points.map(p => [...p]), order: [...s.order], method: "improved", palette: index % 3 }; }
export const initialTour = { ...tourPreset(1), palette: 0 };
export function validTour(value: unknown): value is TourScene {
  if (!value || typeof value !== "object") return false;
  const s = value as TourScene, n = s.points?.length;
  return Array.isArray(s.points) && n >= 3 && n <= 16 && s.points.every(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isInteger(v) && v >= 0 && v <= 1000)) && Array.isArray(s.order) && s.order.length === n && new Set(s.order).size === n && s.order.every(i => Number.isInteger(i) && i >= 0 && i < n) && tourMethods.includes(s.method) && (s.method !== "exact" || n <= 12) && Number.isInteger(s.palette) && s.palette >= 0 && s.palette < 3;
}
const tuple = (s: TourScene) => [s.points, s.order, tourMethods.indexOf(s.method), s.palette];
export function encodeTour(session: TourSession) { return JSON.stringify([1, tuple(session.scene), session.reference ? tuple(session.reference) : null]); }
export function decodeTour(code: unknown): TourSession | null {
  if (typeof code !== "string" || code.length > 1800) return null;
  try {
    const data = JSON.parse(code); if (!Array.isArray(data) || data.length !== 3 || data[0] !== 1) return null;
    const read = (v: unknown): TourScene | null => { if (!Array.isArray(v) || v.length !== 4 || !Number.isInteger(v[2])) return null; const s = { points: v[0], order: v[1], method: tourMethods[v[2]], palette: v[3] }; return validTour(s) ? s : null; };
    const scene = read(data[1]), reference = data[2] === null ? null : read(data[2]); return scene && (data[2] === null || reference) ? { scene, reference } : null;
  } catch { return null; }
}
export function removeTourPoint(s: TourScene, index: number): TourScene {
  if (s.points.length <= 3) return s;
  return { ...s, points: s.points.filter((_, i) => i !== index), order: s.order.filter(i => i !== index).map(i => i > index ? i - 1 : i) };
}
export const tourProject = (p: TourPoint): TourPoint => [60 + p[0] * .68, 510 - p[1] * .46];
export function tourPosition(x: number, y: number): TourPoint { return [Math.max(0, Math.min(1000, Math.round((x - 60) / .68))), Math.max(0, Math.min(1000, Math.round((510 - y) / .46)))]; }
export function tourPathData(points: TourPoint[], order: number[]) { return order.map((i, j) => `${j ? "L" : "M"}${tourProject(points[i]).join(",")}`).join(" ") + " Z"; }
export function tourCSV(session: TourSession) {
  const rows = ["variant,method,leg,from,to,from_x,from_y,to_x,to_y,length,cumulative,drawing_units"];
  for (const [variant, scene] of [["current", session.scene], ["reference", session.reference]] as const) if (scene) {
    const a = tourAnalysis(scene);
    for (const method of tourMethods) { const order = a[method]; if (!order) continue; let cumulative = 0;
      order.forEach((from, i) => { const to = order[(i + 1) % order.length], length = tourDistance(scene.points[from], scene.points[to]); cumulative += length; rows.push([variant, method, i + 1, tourLetter(from), tourLetter(to), ...scene.points[from], ...scene.points[to], length, cumulative, "unitless"].join(",")); });
    }
  }
  return rows.join("\r\n") + "\r\n";
}
export function tourReplayCSV(scene: TourScene) {
  return "step,order,closed_length,gain,reverse_from_position,reverse_to_position\r\n" + tourAnalysis(scene).steps.map((s, i) => [i, s.order.map(tourLetter).join("-"), s.length, s.gain, ...(s.swap ? s.swap.map(p => p + 1) : ["", ""])].join(",")).join("\r\n") + "\r\n";
}
export function tourSVG(session: TourSession, override?: number[]) {
  const { scene: s, reference: r } = session, p = tourPalettes[s.palette], order = override ?? chosenTour(s);
  const grid = Array.from({ length: 11 }, (_, i) => `<path d="M${60 + i * 68},50V510 M60,${50 + i * 46}H740"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" width="800" height="620" viewBox="0 0 800 620"><rect width="800" height="620" fill="${p.bg}"/><g stroke="${p.grid}" opacity=".5" stroke-width="1">${grid}</g>${r ? `<path d="${tourPathData(r.points, chosenTour(r))}" stroke="${p.muted}" stroke-dasharray="8 6" stroke-width="3" fill="none"/>` : ""}<path d="${tourPathData(s.points, order)}" stroke="${p.line}" stroke-width="3" fill="none"/>${s.points.map((v, i) => { const [x, y] = tourProject(v); return `<circle cx="${x}" cy="${y}" r="${i === s.order[0] ? 10 : 6}" fill="${p.bg}" stroke="${p.accent}" stroke-width="3"/><text x="${x + 12}" y="${y - 12}" fill="${p.ink}" stroke="${p.bg}" stroke-width="4" paint-order="stroke" font-size="19">${tourLetter(i)}</text>`; }).join("")}<g fill="${p.ink}" font-family="Segoe UI,Microsoft YaHei,sans-serif"><text x="60" y="557" font-size="23">Tour Workshop / 巡回工坊</text><text x="60" y="589" font-size="16">${s.method} · ${tourLength(s.points, order).toFixed(3)} units · ${s.points.length} stops · closed tour</text><text x="591" y="589" font-size="16">ronaldoli.com</text></g></svg>`;
}
