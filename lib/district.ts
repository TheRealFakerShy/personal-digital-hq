import type { Locale } from "@/lib/site";

type Copy = Record<Locale, string>;
const t = (en: string, zh: string): Copy => ({ en, zh });
export const columns = 7;
export const rows = 6;

export const tiles = {
  x: { label: t("Building", "建筑"), cost: 0, steps: 0 },
  e: { label: t("Unbuilt land", "待用地"), cost: 0, steps: 0 },
  p: { label: t("Raised path", "抬高步道"), cost: 2, steps: 2 },
  f: { label: t("Low crossing", "低洼通道"), cost: 0, steps: 2 },
  s: { label: t("Tree shade", "树荫步道"), cost: 3, steps: 2 },
  r: { label: t("Covered walk", "有盖连廊"), cost: 4, steps: 2 },
  g: { label: t("Rain garden", "下凹绿地"), cost: 2, steps: 0 },
  t: { label: t("Steps", "台阶"), cost: 0, steps: 1 },
  a: { label: t("Start", "起点"), cost: 0, steps: 2 },
  b: { label: t("Destination B", "目的地 B"), cost: 0, steps: 2 },
  c: { label: t("Destination C", "目的地 C"), cost: 0, steps: 2 },
} as const;

export const brushes = ["p", "s", "r", "g", "restore"] as const;
export type Brush = typeof brushes[number];
export type Tile = keyof typeof tiles;
export const conditions = ["dry", "heat", "rain"] as const;
export type Condition = typeof conditions[number];
export const strategies = ["direct", "shelter"] as const;
export type Strategy = typeof strategies[number];
export type Destination = "b" | "c";
type Trip = { destination: Destination; condition: Condition; stepFree: boolean; strategy: Strategy };
type Requirement = { trip: Trip; maxSteps: number; maxExposure: number };
type Study = {
  id: string;
  title: Copy;
  brief: Copy;
  origin: Copy;
  destinations: Record<Destination, Copy>;
  budget: number;
  minimumGardens: number;
  grid: string;
  requirements: Requirement[];
  source: string;
  sourceLabel: Copy;
};

const map = (...lines: string[]) => lines.join("");
const requirement = (destination: Destination, condition: Condition, maxSteps: number, maxExposure: number): Requirement =>
  ({ trip: { destination, condition, stepFree: true, strategy: "shelter" }, maxSteps, maxExposure });

export const districts: readonly Study[] = [
  {
    id: "station",
    title: t("From the station to the market", "从车站走到市集"),
    brief: t("A low shortcut floods first. Keep two everyday destinations within reach when the side street fills with water.", "地势低的近路最先积水。给市集和诊所各留一条能在暴雨中走通的路线。"),
    origin: t("Station entrance", "车站出口"),
    destinations: { b: t("Market hall", "市集"), c: t("Clinic", "诊所") },
    budget: 16, minimumGardens: 1,
    grid: map("exexexp", "epfpppb", "apexpex", "eeexpep", "exppppc", "eeexeee"),
    requirements: [requirement("b", "rain", 18, 4), requirement("c", "rain", 20, 6)],
    source: "/life/singapore",
    sourceLabel: t("Singapore chapter", "新加坡篇"),
  },
  {
    id: "campus",
    title: t("A campus shortcut everyone can use", "人人都能走的校园近路"),
    brief: t("Steps give the library and the studio a short crossing. Find a route with the same reach for visitors who need step-free access.", "台阶给图书馆和工作室留了一条近路。把需要无台阶通行的访客也考虑进去，再看街区怎么改。"),
    origin: t("Campus gate", "校园大门"),
    destinations: { b: t("Library entrance", "图书馆入口"), c: t("Design studio", "设计工作室") },
    budget: 14, minimumGardens: 1,
    grid: map("eepppep", "epxpppb", "aptpppp", "eeexpep", "exppppc", "eeexeee"),
    requirements: [requirement("b", "heat", 16, 4), requirement("c", "heat", 20, 5)],
    source: "/work/urban-systems",
    sourceLabel: t("Urban Systems", "城市系统"),
  },
  {
    id: "greenway",
    title: t("A greenway in two kinds of weather", "在烈日和暴雨里走一条绿道"),
    brief: t("A park entrance and a waterside square share a long exposed corridor. Make it usable on hot days and give the next rain somewhere to go.", "公园入口和滨水广场共用一段无遮蔽的长步道。烈日下需要遮荫，雨季也要给雨水腾出地方。"),
    origin: t("Neighborhood entrance", "街区入口"),
    destinations: { b: t("Park gate", "公园入口"), c: t("Waterside square", "滨水广场") },
    budget: 20, minimumGardens: 2,
    grid: map("eexeeeb", "epfppep", "apeppep", "eeexfep", "exppppc", "eeexeee"),
    requirements: [requirement("b", "heat", 20, 4), requirement("c", "rain", 20, 5)],
    source: "/work#project-greenway",
    sourceLabel: t("Cornell greenway fieldbook", "康奈尔绿道项目档案"),
  },
];

const buildable = new Set<Tile>(["p", "s", "r", "g"]);
const fixed = new Set<Tile>(["x", "a", "b", "c"]);
export const brushLabel = (brush: Brush): Copy => brush === "restore" ? t("Restore original", "还原原地块") : tiles[brush].label;
export const conditionLabel = {
  dry: t("Clear day", "普通晴天"), heat: t("Hot afternoon", "晴热午后"), rain: t("Downpour", "暴雨"),
};

export function editTile(study: Study, grid: string, index: number, brush: Brush) {
  const original = study.grid[index] as Tile | undefined;
  if (!original || fixed.has(original)) return grid;
  const next = brush === "restore" ? original : brush;
  return grid.slice(0, index) + next + grid.slice(index + 1);
}

export function validGrid(study: Study, grid: string) {
  return grid.length === columns * rows && Array.from(grid).every((item, index) => {
    const original = study.grid[index] as Tile;
    return item === original || (!fixed.has(original) && buildable.has(item as Tile));
  });
}

export function costs(study: Study, grid: string) {
  let spent = 0;
  let gardens = 0;
  for (const [index, item] of Array.from(grid).entries()) {
    if (item !== study.grid[index]) spent += tiles[item as Tile].cost;
    if (item === "g") gardens++;
  }
  return { spent, gardens };
}

function neighbors(index: number) {
  const x = index % columns;
  return [
    index >= columns ? index - columns : -1,
    x > 0 ? index - 1 : -1,
    x < columns - 1 ? index + 1 : -1,
    index < (rows - 1) * columns ? index + columns : -1,
  ].filter(next => next >= 0);
}

function isExposed(tile: Tile, condition: Condition) {
  return condition === "rain" ? tile !== "r" : condition === "heat" && tile !== "s" && tile !== "r";
}

export function findRoute(grid: string, trip: Trip, limits?: Pick<Requirement, "maxSteps" | "maxExposure">) {
  const origin = grid.indexOf("a");
  const target = grid.indexOf(trip.destination);
  const lanes = limits ? limits.maxExposure + 1 : 1;
  const trail = Array.from({ length: grid.length * lanes }, () => ({
    time: Infinity, exposure: Infinity, score: Infinity, previous: -1, visited: false,
  }));
  trail[origin * lanes] = { time: 0, exposure: 0, score: 0, previous: -1, visited: false };
  for (let turn = 0; turn < trail.length; turn++) {
    let next = -1;
    for (const [index, option] of trail.entries()) {
      if (!option.visited && Number.isFinite(option.score) && (next === -1 || option.score < trail[next].score)) next = index;
    }
    if (next === -1) break;
    const position = Math.floor(next / lanes);
    const current = trail[next];
    current.visited = true;
    if (position === target) {
      const path: number[] = [];
      for (let cursor = next; cursor >= 0; cursor = trail[cursor].previous) path.unshift(Math.floor(cursor / lanes));
      return { path, time: current.time, exposure: current.exposure };
    }
    for (const index of neighbors(position)) {
      const tile = grid[index] as Tile;
      const length = tiles[tile].steps;
      if (!length || (tile === "t" && trip.stepFree) || (tile === "f" && trip.condition === "rain")) continue;
      const time = current.time + length;
      const exposure = current.exposure + Number(isExposed(tile, trip.condition) && index !== target);
      if (limits && (time > limits.maxSteps || exposure > limits.maxExposure)) continue;
      const branch = index * lanes + (limits ? exposure : 0);
      if (trail[branch].visited) continue;
      const score = time + (trip.strategy === "shelter" ? exposure * 3 : 0);
      if (score < trail[branch].score || (score === trail[branch].score && exposure < trail[branch].exposure)) {
        trail[branch] = { time, exposure, score, previous: next, visited: false };
      }
    }
  }
  return { path: [] as number[], time: null, exposure: null };
}

export function checkBrief(study: Study, grid: string) {
  const { spent, gardens } = costs(study, grid);
  const legs = study.requirements.map(test => {
    const qualifying = findRoute(grid, test.trip, test);
    const pass = qualifying.time !== null;
    return { ...test, route: pass ? qualifying : findRoute(grid, test.trip), pass };
  });
  return { spent, gardens, legs, pass: spent <= study.budget && gardens >= study.minimumGardens && legs.every(leg => leg.pass) };
}

export type Setup = Trip & { study: string; grid: string; reference: string };
export function defaultDistrict(study: Study): Setup {
  return { study: study.id, ...study.requirements[0].trip, grid: study.grid, reference: study.grid };
}

export function districtCode(setup: Setup) {
  return ["1", setup.study, setup.destination, setup.condition, setup.strategy, setup.stepFree ? "1" : "0", setup.grid, setup.reference].join(".");
}

export function readDistrict(code: string): Setup | undefined {
  if (code.length > 170) return;
  const [version, id, destination, condition, strategy, mobility, grid, reference, ...extra] = code.split(".");
  if (version !== "1" || extra.length || (destination !== "b" && destination !== "c") ||
    !conditions.includes(condition as Condition) || !strategies.includes(strategy as Strategy) || (mobility !== "0" && mobility !== "1")) return;
  const study = districts.find(item => item.id === id);
  if (!study || !grid || !reference || !validGrid(study, grid) || !validGrid(study, reference)) return;
  return { study: id, destination, condition: condition as Condition, strategy: strategy as Strategy, stepFree: mobility === "1", grid, reference };
}

export function stressTest(grid: string, strategy: Strategy) {
  const destinations: Destination[] = ["b", "c"];
  return conditions.flatMap(condition => destinations.flatMap(destination => [false, true].map(stepFree => {
    const trip = { destination, condition, stepFree, strategy };
    return { trip, route: findRoute(grid, trip) };
  })));
}
