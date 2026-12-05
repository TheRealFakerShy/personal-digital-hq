import type { Locale } from "@/lib/site";

const copy = (en: string, zh: string): Record<Locale, string> => ({ en, zh });
export const fractalPath = "/life/fractal-voyage";
export const fractalTitle = copy("Fractal Voyage", "分形远航");
export const fractalDescription = copy("Choose a point in one plane and discover another. Explore Mandelbrot parameters, turn them into Julia portraits and keep the orbit that connects the two.", "在一幅平面中选一个点，让另一幅图随之展开。放大 Mandelbrot 参数图，观察对应的 Julia 形态，再把连接两者的迭代轨道留下来。");
export type Complex = [number, number];
export type FractalView = { x: number; y: number; span: number };
export type FractalScene = { m: FractalView; j: FractalView; c: Complex; z: Complex; iterations: number; quality: number; palette: number; smooth: boolean; frame: number };
export type FractalPlane = "m" | "j";
export type FractalSpec = { plane: FractalPlane; view: FractalView; c: Complex; iterations: number; palette: number; smooth: boolean; width: number; height: number };
export type FractalEscape = { escaped: boolean; count: number; smooth: number };
export type FractalOrbitPoint = { n: number; re: number; im: number; modulus: number; escaped: boolean };
export const fractalSpanLimits = [0.000002, 6] as const;
export const fractalQualities = [[256, 192], [480, 360], [800, 600]] as const;
export const fractalBudgets = [64, 128, 256, 512, 768];
export const initialFractal: FractalScene = { m: { x: -.55, y: 0, span: 3.4 }, j: { x: 0, y: 0, span: 3.4 }, c: [-.8, .156], z: [0, 0], iterations: 256, quality: 1, palette: 0, smooth: true, frame: 0 };
export const fractalWaypoints = [
  { id: "whole-coast", title: copy("The whole coast", "先看整片海岸"), brief: copy("Start with the broad parameter map and a filamented Julia portrait. One point chooses the rule for the other plane.", "先看较完整的参数图，再看一幅带细丝的 Julia 图像。左边的一个点，决定右边使用哪一条规则。"), question: copy("Keep the right view still and choose a different parameter on the left.", "保持右图视角，换一个左侧参数，观察形态如何改变。"), m: [-.55, 0, 3.4], c: [-.8, .156], j: [0, 0, 3.4] },
  { id: "seahorse", title: copy("Into the seahorse valley", "驶入海马谷"), brief: copy("A smaller parameter window brings folded, curling boundaries into view. Increase the iteration limit to inspect late escapes.", "更小的参数窗口，把折叠与卷曲的边界带到眼前。提高迭代上限，继续观察较晚才发生的逃逸。"), question: copy("Which dark pixels change when the iteration budget increases?", "提高计算上限后，哪些原本较暗的采样点会改变？"), m: [-.7435, .1314, .025], c: [-.7435, .1314], j: [0, 0, 3.4] },
  { id: "elephant", title: copy("At the eastern opening", "东侧的开口"), brief: copy("Near the main body's eastern cusp, thin bands separate rapidly changing escape histories.", "主体东侧的尖端附近，一条条窄带分隔着变化很快的逃逸记录。"), question: copy("Zoom towards a band while keeping the selected parameter unchanged.", "保持已选参数，朝一条窄带放大，分清视角与规则的变化。"), m: [.272, 0, .12], c: [.285, .013], j: [0, 0, 3.4] },
  { id: "two-cycle", title: copy("Around minus one", "围绕负一"), brief: copy("At c = −1 the orbit starting at zero alternates between zero and minus one. The Julia view keeps the same rule for every starting point.", "取 c = −1 时，从零出发的轨道在零与负一之间交替。右侧则让不同起点共同使用这条规则。"), question: copy("Play the orbit and compare its two positions with the filled portrait.", "播放轨道，把来回出现的两个位置与整幅图像对照起来。"), m: [-1, 0, .7], c: [-1, 0], j: [0, 0, 3.4] },
  { id: "satellite", title: copy("A smaller harbour", "一处较小的港湾"), brief: copy("A satellite region sits far to the left of the main body. Its nearby bands reward a slower change of scale.", "主体左侧远处，还有一片卫星区域。沿附近色带逐步放大，可以慢慢看清局部结构。"), question: copy("Does changing the palette alter a sampled point's escape step?", "换一种配色，同一个采样点的逃逸步数会改变吗？"), m: [-1.755, 0, .18], c: [-1.755, 0], j: [0, 0, 3.8] },
  { id: "upper-branch", title: copy("The upper branches", "上方的枝杈"), brief: copy("Move towards a high branch in the parameter map. A Julia probe can begin away from the critical starting point zero.", "沿参数图向上，来到一段枝杈附近。右图的探针，还可以从零以外的起点出发。"), question: copy("Choose two nearby Julia starting points and compare their orbit records.", "选择两个相近的 Julia 起点，比较它们各自的轨道。"), m: [-.1011, .9563, .18], c: [-.1011, .9563], j: [0, 0, 3.8] },
  { id: "rabbit", title: copy("A three-part portrait", "一幅三叶形态"), brief: copy("The parameter −0.123 + 0.745i produces a familiar rabbit-like Julia form. Its outline and interior answer different questions.", "参数 −0.123 + 0.745i 对应一幅常被称作兔子形态的 Julia 图像。它的内部与边界，回应的是不同问题。"), question: copy("Inspect a starting point inside a lobe, then another just outside it.", "在叶片内部取一个起点，再试试紧挨外侧的另一个点。"), m: [-.123, .745, .24], c: [-.123, .745], j: [0, 0, 3.4] },
  { id: "fine-border", title: copy("Along a fine border", "沿着一条细边界"), brief: copy("A small imaginary component changes the right-hand portrait. Keep both views and the exact settings with a single link.", "一个较小的虚部，也会改变右侧形态。用同一条链接，把两幅视角与精确参数一并留下。"), question: copy("Compare a smooth colour map with discrete escape bands without changing the model.", "不改计算条件，对照平滑配色与分层色带。"), m: [.285, .013, .12], c: [.285, .013], j: [0, 0, 3.4] },
];
export function fractalPreset(index: number): FractalScene {
  const p = fractalWaypoints[index]; if (!p) throw new Error("Unknown waypoint");
  return { ...initialFractal, m: { x: p.m[0], y: p.m[1], span: p.m[2] }, j: { x: p.j[0], y: p.j[1], span: p.j[2] }, c: [p.c[0], p.c[1]], z: [0, 0], palette: index % 4 };
}
export const fractalPalettes = [
  { title: copy("Night tide", "夜潮"), stops: [[14, 26, 56], [53, 103, 149], [98, 205, 197], [246, 204, 132], [146, 93, 164], [14, 26, 56]] },
  { title: copy("Ember coast", "余烬海岸"), stops: [[30, 19, 38], [125, 47, 82], [231, 112, 104], [255, 210, 133], [96, 72, 139], [30, 19, 38]] },
  { title: copy("Glacier", "冰川"), stops: [[9, 25, 44], [43, 91, 160], [97, 188, 224], [218, 240, 222], [101, 111, 179], [9, 25, 44]] },
  { title: copy("Paper & ink", "纸与墨"), stops: [[35, 42, 49], [90, 105, 114], [188, 185, 163], [242, 231, 204], [142, 115, 102], [35, 42, 49]] },
];
const bounded = (n: unknown, min: number, max: number) => typeof n === "number" && Number.isFinite(n) && n >= min && n <= max;
const integer = (n: unknown, min: number, max: number) => bounded(n, min, max) && Number.isInteger(n);
export function validFractalView(v: unknown): v is FractalView { if (!v || typeof v !== "object") return false; const p = v as FractalView; return bounded(p.x, -3, 3) && bounded(p.y, -3, 3) && bounded(p.span, ...fractalSpanLimits); }
export function fractalRadius(c: Complex) { return Math.max(2, Math.hypot(...c) + 1); }
export function fractalOrbit(s: Pick<FractalScene, "c" | "z">, limit = 32): FractalOrbitPoint[] {
  let [re, im] = s.z; const radius = fractalRadius(s.c), values: FractalOrbitPoint[] = [];
  for (let n = 0; n <= Math.max(0, Math.min(32, Math.floor(limit))); n++) {
    const modulus = Math.hypot(re, im), escaped = modulus > radius; values.push({ n, re, im, modulus, escaped }); if (escaped) break;
    [re, im] = [re * re - im * im + s.c[0], 2 * re * im + s.c[1]];
  } return values;
}
export function validFractalScene(input: unknown): input is FractalScene {
  if (!input || typeof input !== "object") return false; const s = input as FractalScene;
  return validFractalView(s.m) && validFractalView(s.j) && Array.isArray(s.c) && s.c.length === 2 && s.c.every(n => bounded(n, -2, 2)) && Array.isArray(s.z) && s.z.length === 2 && s.z.every(n => bounded(n, -3, 3)) && fractalBudgets.includes(s.iterations) && integer(s.quality, 0, 2) && integer(s.palette, 0, 3) && typeof s.smooth === "boolean" && integer(s.frame, 0, 32) && s.frame < fractalOrbit(s).length;
}
export function encodeFractal(s: FractalScene) { return JSON.stringify([1, [s.m.x, s.m.y, s.m.span], [s.j.x, s.j.y, s.j.span], s.c, s.z, s.iterations, s.quality, s.palette, +s.smooth, s.frame]); }
export function decodeFractal(raw: unknown): FractalScene | null {
  if (typeof raw !== "string" || raw.length > 700) return null;
  try {
    const v = JSON.parse(raw); if (!Array.isArray(v) || v.length !== 10 || v[0] !== 1 || ![v[1], v[2]].every(p => Array.isArray(p) && p.length === 3) || ![0, 1].includes(v[8])) return null;
    const scene = { m: { x: v[1][0], y: v[1][1], span: v[1][2] }, j: { x: v[2][0], y: v[2][1], span: v[2][2] }, c: v[3], z: v[4], iterations: v[5], quality: v[6], palette: v[7], smooth: !!v[8], frame: v[9] };
    return validFractalScene(scene) ? scene : null;
  } catch { return null; }
}
export function fractalPoint(view: FractalView, px: number, py: number, width: number, height: number): Complex { return [view.x + (px - width / 2) / width * view.span, view.y + (height / 2 - py) / width * view.span]; }
export function fractalPixel(view: FractalView, point: Complex, width: number, height: number): Complex { return [width / 2 + (point[0] - view.x) / view.span * width, height / 2 - (point[1] - view.y) / view.span * width]; }
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export function zoomFractal(view: FractalView, factor: number, anchor: Complex = [view.x, view.y]): FractalView {
  const span = clamp(view.span * factor, ...fractalSpanLimits), scale = span / view.span;
  return { x: clamp(anchor[0] + (view.x - anchor[0]) * scale, -3, 3), y: clamp(anchor[1] + (view.y - anchor[1]) * scale, -3, 3), span };
}
export function panFractal(view: FractalView, dx: number, dy: number): FractalView { return { ...view, x: clamp(view.x + dx, -3, 3), y: clamp(view.y + dy, -3, 3) }; }
export function fractalEscape(plane: FractalPlane, point: Complex, c: Complex, limit: number, shortcut = true): FractalEscape {
  const parameter = plane === "m" ? point : c; let re = plane === "m" ? 0 : point[0], im = plane === "m" ? 0 : point[1];
  if (shortcut && plane === "m") {
    const x = point[0], y = point[1], q = (x - .25) ** 2 + y * y;
    if (q * (q + x - .25) < .25 * y * y || (x + 1) ** 2 + y * y < .0625) return { escaped: false, count: limit, smooth: limit };
  }
  if (shortcut && plane === "j" && c[0] === 0 && c[1] === 0 && re * re + im * im <= 1) return { escaped: false, count: limit, smooth: limit };
  const radius = plane === "m" ? 2 : fractalRadius(c), squared = radius * radius;
  for (let count = 0; count <= limit; count++) {
    const magnitude2 = re * re + im * im;
    if (magnitude2 > squared) return { escaped: true, count, smooth: Math.max(0, count + 1 - Math.log2(Math.log(Math.sqrt(magnitude2)))) };
    if (count === limit) break;
    [re, im] = [re * re - im * im + parameter[0], 2 * re * im + parameter[1]];
  } return { escaped: false, count: limit, smooth: limit };
}
export function fractalColour(escape: FractalEscape, palette: number, smooth: boolean): [number, number, number] {
  if (!escape.escaped) return [5, 9, 18];
  const stops = fractalPalettes[palette].stops, t = (((smooth ? escape.smooth : escape.count) * .035 + .08) % 1) * (stops.length - 1), index = Math.floor(t), f = t - index;
  return stops[index].map((n, i) => Math.round(n + (stops[index + 1][i] - n) * f)) as [number, number, number];
}
export function fractalSpec(plane: FractalPlane, scene: FractalScene): FractalSpec { const [width, height] = fractalQualities[scene.quality]; return { plane, view: scene[plane], c: plane === "m" ? [0, 0] : scene.c, iterations: scene.iterations, palette: scene.palette, smooth: scene.smooth, width, height }; }
export const fractalRenderKey = (plane: FractalPlane, scene: FractalScene) => JSON.stringify(fractalSpec(plane, scene));
export function validFractalSpec(input: unknown): input is FractalSpec {
  if (!input || typeof input !== "object") return false; const s = input as FractalSpec;
  return ["m", "j"].includes(s.plane) && validFractalView(s.view) && Array.isArray(s.c) && s.c.length === 2 && s.c.every(n => bounded(n, -2, 2)) && fractalBudgets.includes(s.iterations) && integer(s.palette, 0, 3) && typeof s.smooth === "boolean" && integer(s.width, 16, 800) && integer(s.height, 12, 600) && s.width * 3 === s.height * 4;
}
export function fractalRows(s: FractalSpec, pixels: Uint8ClampedArray, start: number, rows: number): number {
  let unescaped = 0;
  for (let py = start; py < Math.min(s.height, start + rows); py++) for (let px = 0; px < s.width; px++) {
    const point = fractalPoint(s.view, px + .5, py + .5, s.width, s.height), escape = fractalEscape(s.plane, point, s.c, s.iterations), colour = fractalColour(escape, s.palette, s.smooth), offset = (py * s.width + px) * 4;
    pixels[offset] = colour[0]; pixels[offset + 1] = colour[1]; pixels[offset + 2] = colour[2]; pixels[offset + 3] = 255; if (!escape.escaped) unescaped++;
  } return unescaped;
}
export function renderFractal(s: FractalSpec) { if (!validFractalSpec(s)) throw new Error("Invalid fractal request"); const pixels = new Uint8ClampedArray(s.width * s.height * 4), unescaped = fractalRows(s, pixels, 0, s.height); return { pixels, unescaped }; }
export function fractalSamplesCSV(scene: FractalScene) {
  const rows = ["plane,pixel_column,pixel_row,real,imaginary,escaped,escape_step,smooth_escape_index,iteration_limit"];
  for (const plane of ["m", "j"] as const) for (let y = 0; y < 24; y++) for (let x = 0; x < 32; x++) {
    const point = fractalPoint(scene[plane], x + .5, y + .5, 32, 24), value = fractalEscape(plane, point, scene.c, scene.iterations);
    rows.push([plane, x, y, ...point, +value.escaped, value.count, value.smooth, scene.iterations].join(","));
  } return rows.join("\n") + "\n";
}
export function fractalOrbitCSV(scene: FractalScene) { return "step,real,imaginary,modulus,escaped,bailout_radius\n" + fractalOrbit(scene).map(p => [p.n, p.re, p.im, p.modulus, +p.escaped, fractalRadius(scene.c)].join(",")).join("\n") + "\n"; }
export const fractalText = (n: number) => Number(n.toPrecision(12)).toString();
export const complexText = (p: Complex) => `${fractalText(p[0])} ${p[1] < 0 ? "−" : "+"} ${fractalText(Math.abs(p[1]))}i`;
export function fractalOrbitSVG(scene: FractalScene) {
  const orbit = fractalOrbit(scene), extent = Math.max(2.2, ...orbit.flatMap(p => [Math.abs(p.re), Math.abs(p.im)])) * 1.1;
  const point = (p: FractalOrbitPoint) => [320 + p.re / extent * 270, 360 - p.im / extent * 270], selected = point(orbit[Math.min(scene.frame, orbit.length - 1)]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="720" viewBox="0 0 640 720" role="img" aria-label="Complex orbit"><rect width="640" height="720" rx="18" fill="#091421"/><path d="M50,360H590M320,90V630" stroke="#9bb5c655"/><polyline points="${orbit.map(p => point(p).join(",")).join(" ")}" fill="none" stroke="#86d8cd" stroke-width="2"/>${orbit.map(p => { const [x, y] = point(p); return `<circle cx="${x}" cy="${y}" r="3" fill="#b3d4ea"/>`; }).join("")}<circle cx="${selected[0]}" cy="${selected[1]}" r="7" fill="#f3ca8e"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="#d9e7ec"><text x="28" y="42" font-size="21">LJL / FRACTAL VOYAGE / ORBIT</text><text x="28" y="675" font-size="16">c = ${complexText(scene.c)}</text><text x="28" y="703" font-size="15">z0 = ${complexText(scene.z)} / n = ${scene.frame}</text></g></svg>`;
}
