export const cellPath = "/life/cell-studio";
export const cellTitle = { en: "Cell Studio", zh: "分区画室" };
export const cellDescription = {
  en: "Move a seed and redraw its neighbours. Shape a weighted mosaic, inspect its areas and turn the pieces into a relief.",
  zh: "移动一颗种子，重画周围的边界。调整权重、比较面积，把一幅镶嵌图案变成有厚度的切片。",
};
export type CellPoint = [number, number];
export type CellSite = [number, number, number];
export type CellScene = { sites: CellSite[]; mode: "nearest" | "power"; gap: number; depth: number; palette: number; marks: boolean; view: "flat" | "relief"; yaw: number };
export type CellSession = { scene: CellScene; reference: CellScene | null };
export type CellRegion = { id: number; polygon: CellPoint[]; area: number; centroid: CellPoint | null; tile: CellPoint[]; tileArea: number };
export const cellLetter = (i: number) => String.fromCharCode(65 + i);
export const cellPalettes = [
  { name: { en: "Jade cabinet", zh: "玉色陈列" }, bg: "#112e31", ink: "#eef3e8", muted: "#adc5be", colors: ["#a5c6b2", "#d5b66f", "#74a6a1", "#e2d8b8", "#85b9c2", "#c7cd96", "#b89475", "#c6ded1"] },
  { name: { en: "Apricot paper", zh: "杏色纸面" }, bg: "#f3eadb", ink: "#3e3b35", muted: "#77695c", colors: ["#c47d65", "#a6af8d", "#e1b974", "#9fbfc0", "#c79a98", "#b2bdb0", "#cfab80", "#96a8be"] },
  { name: { en: "Evening glass", zh: "暮色玻璃" }, bg: "#25283e", ink: "#f2edf6", muted: "#c0bfd4", colors: ["#aaa2c9", "#7eafb5", "#d6acb2", "#c6c295", "#8e9fc4", "#d3b184", "#9cb8a8", "#bf8fae"] },
];
const distance = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function polygonStats(polygon: CellPoint[]) {
  let twice = 0, x = 0, y = 0;
  for (let i = 0; i < polygon.length; i++) { const a = polygon[i], b = polygon[(i + 1) % polygon.length], cross = a[0] * b[1] - b[0] * a[1]; twice += cross; x += (a[0] + b[0]) * cross; y += (a[1] + b[1]) * cross; }
  return Math.abs(twice) > 2e-6 ? { area: Math.abs(twice) / 2, centroid: [Math.max(0, Math.min(1000, x / (3 * twice))), Math.max(0, Math.min(1000, y / (3 * twice)))] as CellPoint } : { area: 0, centroid: null };
}
function clean(polygon: CellPoint[]) {
  let p = polygon.filter((v, i) => !i || distance(v, polygon[i - 1]) > 1e-7);
  if (p.length > 1 && distance(p[0], p.at(-1)!) < 1e-7) p = p.slice(0, -1);
  let changed = true;
  while (changed && p.length >= 3) { changed = false; for (let i = 0; i < p.length; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length], cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(cross) <= 1e-8 * (distance(a, b) + distance(b, c))) { p = p.filter((_, j) => j !== i); changed = true; break; } } }
  return p.length >= 3 && polygonStats(p).area > 0 ? p : [];
}
/** Convex polygon clipped to a*x + b*y <= c. Tolerance is in world distance. */
export function clipCell(polygon: CellPoint[], a: number, b: number, c: number): CellPoint[] {
  if (!polygon.length) return [];
  const norm = Math.hypot(a, b); if (norm === 0) return c >= 0 ? polygon : [];
  a /= norm; b /= norm; c /= norm;
  const output: CellPoint[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const u = polygon[i], v = polygon[(i + 1) % polygon.length], du = a * u[0] + b * u[1] - c, dv = a * v[0] + b * v[1] - c, insideU = du <= 1e-8, insideV = dv <= 1e-8;
    if (insideU) output.push(u);
    if (insideU !== insideV) { const t = Math.max(0, Math.min(1, du / (du - dv))); output.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); }
  }
  return clean(output);
}
export function insetCell(polygon: CellPoint[], gap: number) {
  if (!gap) return polygon;
  let tile = polygon;
  for (let i = 0; i < polygon.length && tile.length; i++) { const a = polygon[i], b = polygon[(i + 1) % polygon.length], dx = b[0] - a[0], dy = b[1] - a[1]; tile = clipCell(tile, dy, -dx, dy * a[0] - dx * a[1] - gap / 2 * Math.hypot(dx, dy)); }
  return tile;
}
export function solveCells(scene: CellScene): CellRegion[] {
  return scene.sites.map(([x, y, radius], id) => {
    let polygon: CellPoint[] = [[0, 0], [1000, 0], [1000, 1000], [0, 1000]];
    for (let j = 0; j < scene.sites.length && polygon.length; j++) if (j !== id) {
      const [u, v, other] = scene.sites[j], a = 2 * (u - x), b = 2 * (v - y), c = (u - x) * (u + x) + (v - y) * (v + y) + (scene.mode === "power" ? (radius - other) * (radius + other) : 0);
      if (a === 0 && b === 0) { if (c < 0 || c === 0 && j < id) polygon = []; }
      else polygon = clipCell(polygon, a, b, c);
    }
    const stats = polygonStats(polygon), tile = insetCell(polygon, scene.gap);
    return { id, polygon, ...stats, tile, tileArea: polygonStats(tile).area };
  });
}
const cache = new Map<string, CellRegion[]>();
export function cellAnalysis(scene: CellScene) { const key = JSON.stringify([scene.sites, scene.mode, scene.gap]); let value = cache.get(key); if (!value) { value = solveCells(scene); cache.set(key, value); if (cache.size > 12) cache.delete(cache.keys().next().value!); } return value; }
export function centreCells(scene: CellScene): CellScene { const cells = cellAnalysis(scene); return { ...scene, sites: scene.sites.map((s, i) => cells[i].centroid ? [...cells[i].centroid!, s[2]] : [...s]) }; }
export function cellSequence(scene: CellScene) { const frames = [scene]; for (let i = 0; i < 8; i++) frames.push(centreCells(frames.at(-1)!)); return frames; }
export function cellMotion(scene: CellScene) { return Math.max(0, ...cellAnalysis(scene).map(c => c.centroid ? distance(scene.sites[c.id], c.centroid) : 0)); }
export const cellProject = (p: readonly number[]): CellPoint => [52 + p[0] * .696, 748 - p[1] * .696];
export function cellPosition(x: number, y: number): CellPoint { return [Math.max(0, Math.min(1000, Math.round((x - 52) / .696))), Math.max(0, Math.min(1000, Math.round((748 - y) / .696)))]; }
export const cellPolygonPath = (p: CellPoint[]) => p.length ? p.map((v, i) => `${i ? "L" : "M"}${cellProject(v).join(",")}`).join(" ") + " Z" : "";
export function reliefProject(point: [number, number, number], yaw: number): CellPoint { const r = yaw * Math.PI / 180, x = point[0] - 500, y = point[1] - 500; return [400 + (x * Math.cos(r) - y * Math.sin(r)) * .45, 450 + (x * Math.sin(r) + y * Math.cos(r)) * .225 - point[2] * Math.sqrt(3) * .225]; }
export function reliefPieces(scene: CellScene) {
  const r = scene.yaw * Math.PI / 180;
  return cellAnalysis(scene).filter(c => c.tile.length).map(c => ({ ...c, distance: c.centroid![0] * Math.sin(r) + c.centroid![1] * Math.cos(r) })).sort((a, b) => a.distance - b.distance).map(c => ({ id: c.id, top: c.tile.map(p => reliefProject([...p, scene.depth], scene.yaw)), sides: c.tile.flatMap((a, i) => { const b = c.tile[(i + 1) % c.tile.length], front = (b[1] - a[1]) * Math.sin(r) - (b[0] - a[0]) * Math.cos(r); return front > 1e-8 ? [[reliefProject([...a, 0], scene.yaw), reliefProject([...b, 0], scene.yaw), reliefProject([...b, scene.depth], scene.yaw), reliefProject([...a, scene.depth], scene.yaw)]] : []; }) }));
}
const copy = (en: string, zh: string) => ({ en, zh });
const study = (id: string, title: ReturnType<typeof copy>, brief: ReturnType<typeof copy>, question: ReturnType<typeof copy>, sites: CellSite[], mode: CellScene["mode"] = "nearest") => ({ id, title, brief, question, sites, mode });
export const cellStudies = [
  study("uneven-seeds", copy("A tilted beginning", "从错落的种子开始"), copy("Nine unevenly spaced seeds cut a square into neighbours. Move one and follow the edges it changes.", "九颗错落的种子，把正方形分成相邻区域。移动一颗，追踪哪些边界跟着改变。"), copy("How far does one small move reach?", "挪动一点，会影响到多远？"), [[130,160,0],[430,120,0],[820,180,0],[180,460,0],[530,520,0],[880,440,0],[140,850,0],[490,840,0],[830,800,0]]),
  study("ring-and-centre", copy("A ring and a centre", "外圈与中心"), copy("Eight outer seeds surround one centre. Its cell is shaped by every direction around it.", "八颗外圈种子围着中心。中间那格的形状，由周围不同方向共同决定。"), copy("What happens when the centre leaves the middle?", "中心离开中间以后，会发生什么？"), [[500,500,0],[500,100,0],[780,220,0],[900,500,0],[780,780,0],[500,900,0],[220,780,0],[100,500,0],[220,220,0]]),
  study("weighted-anchor", copy("A weighted anchor", "多一点权重"), copy("The positions stay still while the central radius parameter changes its claim on the square.", "站点位置保持不动，中心的半径参数却改变了它能分到的区域。"), copy("Can a boundary move without moving a seed?", "种子没动，边界也能移动吗？"), [[500,500,350],[150,150,0],[500,100,40],[850,150,0],[900,500,40],[850,850,0],[500,900,40],[150,850,0],[100,500,40]], "power"),
  study("hidden-neighbour", copy("A hidden neighbour", "没有分到区域的一颗"), copy("A heavily weighted seed can leave another with no area. Its record stays in the editor.", "权重较大的种子，可能让另一颗没有分到面积。画面不补造一格，编辑列表仍保留它。"), copy("Which change brings the empty cell back?", "怎样修改，能让空区重新出现？"), [[500,500,500],[530,500,0],[120,120,0],[880,120,0],[880,880,0],[120,880,0]], "power"),
  study("shared-seed", copy("Two names, one place", "同一个位置，两条记录"), copy("Two seeds coincide. Equal power goes to the earlier letter; a larger radius can change that choice.", "两颗种子位置重合。权重相同时，字母靠前者取得区域；增大另一颗的半径，可以改变归属。"), copy("Can a zero-area record still be useful?", "面积为零的记录，还能怎样继续编辑？"), [[260,260,0],[260,260,0],[780,220,0],[800,800,0],[240,820,0],[520,520,0]], "power"),
  study("edge-seeds", copy("Along the edge", "沿着边界"), copy("Seeds on the square's border receive clipped regions. Their centroids lie further inside.", "边界上的种子，得到被正方形裁切过的区域；质心则落在更靠里的地方。"), copy("What does one centring pass pull inward?", "一次居中调整，会把哪些种子往里带？"), [[0,0,0],[500,0,0],[1000,0,0],[1000,500,0],[1000,1000,0],[500,1000,0],[0,1000,0],[0,500,0]]),
  study("sixteen-patches", copy("Sixteen patches", "十六块拼片"), copy("A lightly disturbed four-by-four field shows how several centring passes reshape the same neighbourhood.", "轻轻打乱四乘四站点，比较几次居中后，同一组邻居怎样重新排布。"), copy("Do more regular shapes have to share equal areas?", "形状更规整，就一定分得一样大吗？"), [[90,110,0],[360,140,0],[620,80,0],[880,150,0],[150,360,0],[410,420,0],[610,370,0],[900,390,0],[90,650,0],[350,580,0],[660,680,0],[860,620,0],[140,900,0],[400,840,0],[620,930,0],[920,870,0]]),
  study("a-thin-piece", copy("A very thin piece", "很窄的一片"), copy("Two close neighbours leave a narrow region. A seam can remove its inset tile while the original area remains.", "紧靠的邻居留出一条窄区。增加缝隙后，切片可能消失，原区域面积仍然保留。"), copy("Which area belongs to the partition, and which to the piece?", "分区面积与实际切片面积，差在哪里？"), [[499,500,0],[500,500,0],[501,500,0],[150,850,0],[850,850,0]]),
];
export function cellPreset(index: number): CellScene { const i = Number.isFinite(index) ? Math.max(0, Math.min(7, Math.trunc(index))) : 0, s = cellStudies[i]; return { sites: s.sites.map(p => [...p]), mode: s.mode, gap: 12, depth: 28, palette: i % 3, marks: true, view: "flat", yaw: 35 }; }
export const initialCells = cellPreset(0);
export function validCells(value: unknown): value is CellScene {
  if (!value || typeof value !== "object") return false; const s = value as CellScene;
  return Array.isArray(s.sites) && s.sites.length >= 2 && s.sites.length <= 16 && s.sites.every(p => Array.isArray(p) && p.length === 3 && p.every((v, i) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= (i === 2 ? 500 : 1000))) && ["nearest", "power"].includes(s.mode) && Number.isInteger(s.gap) && s.gap >= 0 && s.gap <= 24 && Number.isInteger(s.depth) && s.depth >= 2 && s.depth <= 80 && Number.isInteger(s.palette) && s.palette >= 0 && s.palette < 3 && typeof s.marks === "boolean" && ["flat", "relief"].includes(s.view) && Number.isInteger(s.yaw) && s.yaw >= 15 && s.yaw <= 75;
}
const tuple = (s: CellScene) => [s.sites, s.mode === "power" ? 1 : 0, s.gap, s.depth, s.palette, s.marks, s.view === "relief" ? 1 : 0, s.yaw];
export function encodeCells(s: CellSession) { return JSON.stringify([1, tuple(s.scene), s.reference ? tuple(s.reference) : null]); }
export function decodeCells(code: unknown): CellSession | null {
  if (typeof code !== "string" || code.length > 6000) return null;
  try { const data = JSON.parse(code); if (!Array.isArray(data) || data.length !== 3 || data[0] !== 1) return null;
    const read = (v: unknown): CellScene | null => { if (!Array.isArray(v) || v.length !== 8 || ![0, 1].includes(v[1]) || ![0, 1].includes(v[6])) return null; const s: CellScene = { sites: v[0], mode: v[1] ? "power" : "nearest", gap: v[2], depth: v[3], palette: v[4], marks: v[5], view: v[6] ? "relief" : "flat", yaw: v[7] }; return validCells(s) ? s : null; };
    const scene = read(data[1]), reference = data[2] === null ? null : read(data[2]); return scene && (data[2] === null || reference) ? { scene, reference } : null;
  } catch { return null; }
}
