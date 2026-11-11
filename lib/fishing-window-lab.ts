import { csvRow } from "./csv-row";
import { oneOrMore } from "./fishing-sample";

export type WindowSetup = {
  actions: number;
  intuition: number;
  setupBite: number;
  setupLand: number;
  targetBite: number;
  targetLand: number;
};

export const windowFields = ["actions", "intuition", "setupBite", "setupLand", "targetBite", "targetLand"] as const;
export const windowBounds = {
  actions: [1, 30], intuition: [1, 15],
  setupBite: [0, 100], setupLand: [0, 100], targetBite: [0, 100], targetLand: [0, 100],
} as const;

const base: WindowSetup = { actions: 12, intuition: 5, setupBite: 20, setupLand: 70, targetBite: 30, targetLand: 65 };
export type WindowExperiment = { a: WindowSetup; b: WindowSetup; windows: number; seed: number };
export const windowPresets = [
  { en: "Wait for the prerequisite", zh: "等一条前置鱼", a: base, b: { ...base, setupBite: 35 } },
  { en: "More time with Intuition", zh: "多留一点鱼识时间", a: { ...base, intuition: 2 }, b: { ...base, intuition: 7 } },
  { en: "A bite still has to land", zh: "咬钩之后，还有脱钩", a: { ...base, targetLand: 30 }, b: { ...base, targetLand: 65 } },
  { en: "Two extra actions", zh: "窗口多两次机会", a: { ...base, actions: 6 }, b: { ...base, actions: 8 } },
];

export const defaultWindowExperiment: WindowExperiment = { a: windowPresets[0].a, b: windowPresets[0].b, windows: 6, seed: 23 };

function within(value: number, min: number, max: number) {
  return Number.isInteger(value) && value >= min && value <= max;
}

export function readWindowExperiment(search: string): WindowExperiment {
  const params = new URLSearchParams(search);
  function setup(key: "a" | "b") {
    const raw = params.get(key);
    if (!raw || !/^\d{1,3}(,\d{1,3}){5}$/.test(raw)) return defaultWindowExperiment[key];
    const values = raw.split(",").map(Number);
    const valid = windowFields.every((field, index) => {
      const [min, max] = windowBounds[field];
      return within(values[index], min, max);
    });
    if (!valid) return defaultWindowExperiment[key];
    return Object.fromEntries(windowFields.map((field, index) => [field, values[index]])) as WindowSetup;
  }
  const windows = Number(params.get("windows"));
  const seed = Number(params.get("seed"));
  return {
    a: setup("a"), b: setup("b"),
    windows: within(windows, 1, 100) ? windows : defaultWindowExperiment.windows,
    seed: within(seed, 1, 9999) ? seed : defaultWindowExperiment.seed,
  };
}

export function windowExperimentSearch(experiment: WindowExperiment) {
  const params = new URLSearchParams();
  for (const side of ["a", "b"] as const) params.set(side, windowFields.map(field => experiment[side][field]).join(","));
  params.set("windows", String(experiment.windows));
  params.set("seed", String(experiment.seed));
  return "?" + params;
}

export function windowDistribution(setup: WindowSetup) {
  const setupSuccess = setup.setupBite * setup.setupLand / 10000;
  const targetSuccess = setup.targetBite * setup.targetLand / 10000;
  let waiting = 1;
  let expired = 0;
  let caught = 0;
  let active = Array<number>(setup.intuition + 1).fill(0);
  const curve = [0];
  for (let action = 0; action < setup.actions; action++) {
    const next = Array<number>(setup.intuition + 1).fill(0);
    for (let remaining = 1; remaining <= setup.intuition; remaining++) {
      caught += active[remaining] * targetSuccess;
      const failed = active[remaining] * (1 - targetSuccess);
      if (remaining === 1) expired += failed;
      else next[remaining - 1] += failed;
    }
    next[setup.intuition] += waiting * setupSuccess;
    waiting *= 1 - setupSuccess;
    active = next;
    curve.push(Math.min(1, caught));
  }
  return {
    caught: Math.min(1, caught), waiting, expired,
    closed: active.reduce((total, value) => total + value, 0), curve,
  };
}

export function windowBudget(rate: number, confidence: number) {
  if (rate <= 0) return null;
  if (rate >= 1) return 1;
  return Math.ceil(Math.log1p(-confidence) / Math.log1p(-rate));
}

export type WindowEvent = "setupMiss" | "setupSlip" | "setupLanded" | "targetMiss" | "targetSlip" | "caught";
export type WindowStep = { action: number; event: WindowEvent; remaining: number };

export function windowReplay(setup: WindowSetup, seed: number): WindowStep[] {
  let state = seed >>> 0;
  function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ state >>> 15, state | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296 * 100;
  }
  const steps: WindowStep[] = [];
  let remaining = 0;
  for (let action = 1; action <= setup.actions; action++) {
    const bite = random();
    const land = random();
    let event: WindowEvent;
    if (remaining > 0) {
      event = bite >= setup.targetBite ? "targetMiss" : land >= setup.targetLand ? "targetSlip" : "caught";
      remaining--;
      steps.push({ action, event, remaining });
      if (event === "caught" || remaining === 0) break;
    } else {
      event = bite >= setup.setupBite ? "setupMiss" : land >= setup.setupLand ? "setupSlip" : "setupLanded";
      if (event === "setupLanded") remaining = setup.intuition;
      steps.push({ action, event, remaining });
    }
  }
  return steps;
}

export function windowComparisonCsv(experiment: WindowExperiment) {
  const a = windowDistribution(experiment.a).caught;
  const b = windowDistribution(experiment.b).caught;
  return [
    csvRow(["windows", "A_caught_pct", "B_caught_pct", "A_no_catch_pct", "B_no_catch_pct"]),
    ...Array.from({ length: experiment.windows + 1 }, (_, n) => {
      const left = oneOrMore(a, n) * 100;
      const right = oneOrMore(b, n) * 100;
      return csvRow([n, left.toFixed(6), right.toFixed(6), (100 - left).toFixed(6), (100 - right).toFixed(6)]);
    }),
  ].join("\r\n");
}
