import type { Locale } from "@/lib/site";

const copy = (en: string, zh: string): Record<Locale, string> => ({ en, zh });
export const wavePath = "/life/wave-observatory";
export const waveTitle = copy("Wave Observatory", "波场观察室");
export const waveDescription = copy("Give a wave somewhere to go. Place a pulse, build a barrier and follow the pattern through two probes and a replay clock.", "给波一个出发点。投下脉冲、搭起屏障，再用两枚探针和一条时间轴，追踪它如何传播、相遇与返回。");
export const waveWidth = 96, waveHeight = 60, waveHorizon = 480;
export type WaveRecipe = { preset: number; speed: number; period: number; damping: number; phase: number; gap: number; probes: [number, number]; walls: number[]; pulses: [number, number][] };
export type WaveScene = { recipe: WaveRecipe; frame: number; palette: number; gain: number; squared: boolean };
export type WaveTrace = { step: number; a: number; b: number; peak: number; rms: number };
export type WaveMedium = { solid: Uint8Array; coefficient: Float64Array; loss: Float64Array; sources: { index: number; phase: number; at: number | null; strength: number }[] };
export type WaveEngine = { recipe: WaveRecipe; medium: WaveMedium; previous: Float64Array; current: Float64Array; next: Float64Array; step: number; trace: WaveTrace[] };
export const waveStudies = [
  { id: "pulse", title: copy("A circle begins", "从一个圆开始"), brief: copy("A short pulse leaves a point in an open field. Its positive and negative bands spread together.", "短脉冲从开阔场地中的一点出发。正负相间的波带向外展开。"), question: copy("Move probe A closer to the source. Which part of its trace arrives sooner?", "把探针 A 移近波源，记录中的哪一段会更早到达？"), frame: 110 },
  { id: "reflection", title: copy("The returning front", "返回的波前"), brief: copy("A reflecting wall interrupts a pulse. The field on its near side contains both the outward and returning waves.", "一面反射屏障拦在脉冲前方。屏障近侧，同时留下了向外传播与折返的波。"), question: copy("Put a probe between the source and wall, then inspect its later arrivals.", "在波源与屏障之间放一枚探针，再看较晚出现的信号。"), frame: 170 },
  { id: "interference", title: copy("Two sources, one field", "两个波源，同一个场"), brief: copy("Two periodic sources share a period. Their phase difference changes where the field reinforces and cancels.", "两个周期波源使用相同周期。改变相位差，增强与抵消的位置也会随之改变。"), question: copy("Switch between 0° and 180°. What happens along the line halfway between the sources?", "在 0° 与 180° 之间切换，两个波源的中线附近发生了什么？"), frame: 220 },
  { id: "double-slit", title: copy("Through two openings", "穿过两道开口"), brief: copy("A row of sources meets a wall with two openings. Beyond the wall, two emerging fronts overlap.", "一排波源面向留有两道开口的屏障。穿过开口的波前继续展开，并在另一侧重叠。"), question: copy("Change the opening width while keeping the source period. Where does the pattern become different?", "保持波源周期，改变开口宽度，图案从哪里开始不同？"), frame: 260 },
  { id: "passage", title: copy("A narrow passage", "一条窄通道"), brief: copy("An opening leads into a bounded passage. Repeated reflections add new routes from the source to a probe.", "一道开口通向两侧有墙的通道。反复反射，让波源到探针之间多了几条路径。"), question: copy("Add a short barrier inside the passage and compare the two probe histories.", "在通道中添一小段屏障，比较两枚探针的完整记录。"), frame: 280 },
  { id: "lens", title: copy("A slower crossing", "经过较慢的区域"), brief: copy("The wave crosses a circular patch with 60% of the surrounding propagation speed. Its front changes shape across the patch.", "波进入一片传播速度为周围 60% 的圆形区域。穿行期间，波前的形状逐渐改变。"), question: copy("Place one probe behind the patch and the other beside it. Compare arrival and amplitude.", "把一枚探针放在圆形区域后方，另一枚放在旁侧，比较到达时间与振幅。"), frame: 230 },
];
export const initialWaveRecipe: WaveRecipe = { preset: 2, speed: 100, period: 24, damping: 1, phase: 0, gap: 4, probes: [70 + 22 * waveWidth, 70 + 38 * waveWidth], walls: [], pulses: [] };
export const initialWaveScene: WaveScene = { recipe: initialWaveRecipe, frame: 180, palette: 0, gain: 250, squared: false };
export function wavePreset(preset: number): WaveRecipe {
  return { ...initialWaveRecipe, preset, probes: preset === 1 ? [32 + 24 * waveWidth, 32 + 36 * waveWidth] : [...initialWaveRecipe.probes], walls: [], pulses: [] };
}
const integer = (n: unknown, min: number, max: number) => typeof n === "number" && Number.isInteger(n) && n >= min && n <= max;
export function waveInterior(index: number) { return integer(index, 0, waveWidth * waveHeight - 1) && index % waveWidth > 1 && index % waveWidth < waveWidth - 2 && Math.floor(index / waveWidth) > 1 && Math.floor(index / waveWidth) < waveHeight - 2; }
export function validWaveRecipe(value: unknown): value is WaveRecipe {
  if (!value || typeof value !== "object") return false;
  const r = value as WaveRecipe;
  return integer(r.preset, 0, 5) && integer(r.speed, 60, 120) && r.speed % 5 === 0 && integer(r.period, 12, 48) && r.period % 2 === 0 && integer(r.damping, 0, 12) && [0, 180].includes(r.phase) && integer(r.gap, 2, 8) && Array.isArray(r.probes) && r.probes.length === 2 && r.probes.every(waveInterior) && Array.isArray(r.walls) && r.walls.length <= 128 && new Set(r.walls).size === r.walls.length && r.walls.every(waveInterior) && Array.isArray(r.pulses) && r.pulses.length <= 8 && r.pulses.every(p => Array.isArray(p) && p.length === 2 && waveInterior(p[0]) && integer(p[1], 1, waveHorizon - 30));
}
export function encodeWave(s: WaveScene): string {
  const r = s.recipe;
  return ["1", [r.preset, r.speed, r.period, r.damping, r.phase, r.gap].join(","), [s.frame, s.palette, s.gain, +s.squared].join(","), r.probes.join(","), r.walls.length ? r.walls.join(",") : "x", r.pulses.length ? r.pulses.map(p => p.join(",")).join(";") : "x"].join(".");
}
export function decodeWave(raw: unknown): WaveScene | null {
  if (typeof raw !== "string" || raw.length > 1500) return null;
  const parts = raw.split("."); if (parts.length !== 6 || parts[0] !== "1") return null;
  const numbers = (s: string) => /^\d+(?:,\d+)*$/.test(s) ? s.split(",").map(Number) : [];
  const r = numbers(parts[1]), v = numbers(parts[2]), probes = numbers(parts[3]);
  if (r.length !== 6 || v.length !== 4) return null;
  const recipe: WaveRecipe = { preset: r[0], speed: r[1], period: r[2], damping: r[3], phase: r[4], gap: r[5], probes: probes as [number, number], walls: parts[4] === "x" ? [] : numbers(parts[4]), pulses: parts[5] === "x" ? [] : parts[5].split(";").map(p => numbers(p) as [number, number]) };
  if (parts[4] !== "x" && !recipe.walls.length) return null;
  return validWaveRecipe(recipe) && integer(v[0], 0, waveHorizon) && integer(v[1], 0, 2) && integer(v[2], 50, 400) && v[2] % 25 === 0 && [0, 1].includes(v[3]) ? { recipe, frame: v[0], palette: v[1], gain: v[2], squared: !!v[3] } : null;
}
export function waveMedium(r: WaveRecipe): WaveMedium {
  const length = waveWidth * waveHeight, solid = new Uint8Array(length), coefficient = new Float64Array(length), loss = new Float64Array(length);
  const sources: WaveMedium["sources"] = [];
  const add = (x: number, y: number, phase = 0, at: number | null = null, strength = .22) => sources.push({ index: x + y * waveWidth, phase, at, strength });
  for (let y = 0; y < waveHeight; y++) for (let x = 0; x < waveWidth; x++) {
    const i = x + y * waveWidth, distance = Math.min(x, y, waveWidth - 1 - x, waveHeight - 1 - y);
    const speed = .42 * r.speed / 100 * (r.preset === 5 && (x - 53) ** 2 + (y - 30) ** 2 <= 13 ** 2 ? .6 : 1);
    coefficient[i] = speed * speed; loss[i] = r.damping * .001 + .1 * Math.max(0, (8 - distance) / 8) ** 2;
    if (r.preset === 1 && x === 48 && y >= 5 && y <= 54) solid[i] = 1;
    const opening = (centre: number) => y >= centre - Math.floor(r.gap / 2) && y < centre + Math.ceil(r.gap / 2);
    if (r.preset === 3 && x === 42 && !opening(20) && !opening(40)) solid[i] = 1;
    if (r.preset === 4 && ((x === 42 && !opening(30)) || (x >= 42 && x <= 84 && (y === 12 || y === 48)))) solid[i] = 1;
  }
  if (r.preset === 0 || r.preset === 1) add(24, 30, 0, 1, 1);
  else if (r.preset === 2) { add(27, 20); add(27, 40, r.phase); }
  else if (r.preset === 3 || r.preset === 5) { for (let y = 9; y <= 51; y += 3) add(12, y, 0, null, .08); }
  else add(18, 30);
  for (const index of r.walls) solid[index] = 1;
  for (const [index, at] of r.pulses) sources.push({ index, at, phase: 0, strength: 1 });
  return { solid, coefficient, loss, sources };
}
export function waveSample(engine: WaveEngine): WaveTrace {
  let peak = 0, sum = 0, count = 0;
  for (let i = 0; i < engine.current.length; i++) if (!engine.medium.solid[i]) { const value = engine.current[i]; peak = Math.max(peak, Math.abs(value)); sum += value * value; count++; }
  return { step: engine.step, a: engine.current[engine.recipe.probes[0]], b: engine.current[engine.recipe.probes[1]], peak, rms: Math.sqrt(sum / count) };
}
export function createWave(recipe: WaveRecipe): WaveEngine {
  if (!validWaveRecipe(recipe)) throw new Error("Invalid wave recipe");
  const length = waveWidth * waveHeight, engine: WaveEngine = { recipe, medium: waveMedium(recipe), previous: new Float64Array(length), current: new Float64Array(length), next: new Float64Array(length), step: 0, trace: [] };
  engine.trace.push(waveSample(engine)); return engine;
}
export function stepWave(engine: WaveEngine, count = 1): WaveEngine {
  if (!integer(count, 0, waveHorizon)) throw new Error("Invalid step count");
  const { solid, coefficient: q, loss, sources } = engine.medium;
  for (let n = 0; n < count && engine.step < waveHorizon; n++) {
    const u = engine.current, old = engine.previous, next = engine.next; next.fill(0);
    for (let y = 1; y < waveHeight - 1; y++) for (let x = 1; x < waveWidth - 1; x++) {
      const i = x + y * waveWidth; if (solid[i]) continue;
      let flux = 0;
      for (const j of [i - 1, i + 1, i - waveWidth, i + waveWidth]) if (!solid[j]) flux += (q[i] + q[j]) * .5 * (u[j] - u[i]);
      // Centred first derivative for damping: (1+b/2)uNext=2u-(1-b/2)uOld+div(q grad u)+f.
      next[i] = (2 * u[i] - (1 - loss[i] / 2) * old[i] + flux) / (1 + loss[i] / 2);
    }
    const t = engine.step + 1;
    for (const source of sources) if (!solid[source.index]) {
      const age = source.at === null ? null : t - source.at, a = age === null ? 0 : (age - 8) / 3.5;
      const value = age === null ? Math.sin(2 * Math.PI * t / engine.recipe.period + source.phase * Math.PI / 180) : age >= 0 && age <= 24 ? (1 - 2 * a * a) * Math.exp(-a * a) : 0;
      next[source.index] += source.strength * value / (1 + loss[source.index] / 2);
    }
    engine.previous = u; engine.current = next; engine.next = old; engine.step = t; engine.trace.push(waveSample(engine));
  }
  return engine;
}
export function waveAt(recipe: WaveRecipe, frame: number) { if (!integer(frame, 0, waveHorizon)) throw new Error("Invalid frame"); return stepWave(createWave(recipe), frame); }
export const wavePalettes = [
  { name: copy("Tide & ember", "潮蓝与暖橙"), negative: [73, 170, 218], positive: [255, 163, 106] },
  { name: copy("Violet & lime", "紫与青柠"), negative: [165, 132, 230], positive: [199, 225, 123] },
  { name: copy("Blue & porcelain", "蓝与瓷白"), negative: [74, 141, 242], positive: [244, 229, 207] },
];
export function waveColour(value: number, scene: Pick<WaveScene, "palette" | "gain" | "squared">): [number, number, number] {
  const palette = wavePalettes[scene.palette], strength = Math.min(1, scene.squared ? value * value * scene.gain / 100 : Math.abs(value) * scene.gain / 100);
  const colour = scene.squared || value >= 0 ? palette.positive : palette.negative;
  return [12, 24, 37].map((n, i) => Math.round(n + (colour[i] - n) * strength)) as [number, number, number];
}
export type WaveSnapshot = Pick<WaveEngine, "recipe" | "medium" | "current" | "step" | "trace">;
export function waveSnapshot(engine: WaveEngine): WaveSnapshot { return { recipe: engine.recipe, medium: engine.medium, current: engine.current.slice(), step: engine.step, trace: [...engine.trace] }; }
export function waveCSV(engine: Pick<WaveEngine, "trace">) { return "step,probe_a_displacement,probe_b_displacement,peak_absolute_displacement,rms_displacement\n" + engine.trace.map(p => [p.step, p.a, p.b, p.peak, p.rms].join(",")).join("\n") + "\n"; }
export function waveSVG(engine: WaveSnapshot, scene: WaveScene) {
  const cells = Array.from(engine.current, (u, i) => `<rect x="${i % waveWidth * 10}" y="${Math.floor(i / waveWidth) * 10}" width="10" height="10" fill="${engine.medium.solid[i] ? "#91a4b0" : `rgb(${waveColour(u, scene).join(",")})`}"/>`).join("");
  const probes = scene.recipe.probes.map((i, p) => `<circle cx="${i % waveWidth * 10 + 5}" cy="${Math.floor(i / waveWidth) * 10 + 5}" r="8" fill="none" stroke="${p ? "#a7d9ef" : "#ffbd8b"}" stroke-width="2"/><text x="${i % waveWidth * 10 + 16}" y="${Math.floor(i / waveWidth) * 10 + 10}" fill="white" font-family="system-ui,sans-serif" font-size="16">${p ? "B" : "A"}</text>`).join("");
  const sources = engine.medium.sources.map(s => { const x = s.index % waveWidth * 10 + 5, y = Math.floor(s.index / waveWidth) * 10 + 5; return `<path d="M${x - 3},${y}h6M${x},${y - 3}v6" fill="none" stroke="#dce4dd" stroke-width="1.5"/>`; }).join("");
  const patch = scene.recipe.preset === 5 ? '<circle cx="535" cy="305" r="130" fill="none" stroke="#a7d9ef99" stroke-width="2" stroke-dasharray="5 6"/><text x="505" y="158" fill="#b6d4e1" font-family="system-ui,sans-serif" font-size="15">0.6 c</text>' : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="650" viewBox="0 0 960 650" role="img" aria-label="Wave Observatory field"><rect width="960" height="650" fill="#0c1825"/>${cells}${patch}${sources}${probes}<text x="24" y="632" font-family="system-ui,sans-serif" font-size="16" fill="#e0e8ed">LJL / WAVE OBSERVATORY / STEP ${engine.step} / MODEL GRID</text></svg>`;
}
