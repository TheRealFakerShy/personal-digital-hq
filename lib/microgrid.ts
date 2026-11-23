import { balancedCarbonCentsPerKg, battery, capacities, defaultSetup, gridStudies, solarScales, type GridInterval, type GridStudy } from "./microgrid-studies";

export type Objective = "cost" | "carbon" | "balanced";
export const objectives = ["cost", "carbon", "balanced"] as const;
export type GridSetup = {
  capacity: (typeof capacities)[number];
  solarScale: (typeof solarScales)[number];
  reserve: boolean;
};
export type GridPlan = GridSetup & {
  study: GridStudy;
  mode: Objective | "manual";
  actions: number[];
};

type IntervalResult = {
  solar: number;
  directSolar: number;
  solarCharge: number;
  gridLoad: number;
  gridCharge: number;
  charge: number;
  discharge: number;
  curtailment: number;
  missing: number;
  cost: number;
  carbon: number;
  stored: number;
  loss: number;
};

type Totals = Pick<IntervalResult, "cost" | "carbon" | "missing" | "curtailment" | "loss"> & { throughput: number };
export type GridResult = Totals & { stored: number; reserveGap: number; rows: IntervalResult[]; actions: number[]; imports: number };

function intervalStep(interval: GridInterval, stored: number, request: number, capacity: number): IntervalResult {
  const { solar, demand, importCap, priceCents, carbonGrams } = interval;
  const directSolar = Math.min(solar, demand);
  const deficit = demand - directSolar;
  const surplus = solar - directSolar;
  const discharge = Math.min(Math.max(0, -request), deficit, Math.floor(stored * battery.dischargeOutput / battery.stored));
  const draw = Math.ceil(discharge * battery.stored / battery.dischargeOutput);
  const gridLoad = Math.min(importCap, deficit - discharge);
  const headroom = Math.ceil((capacity - stored) * battery.chargeInput / battery.stored);
  const charge = Math.min(Math.max(request, 0), surplus + importCap - gridLoad, headroom);
  const added = Math.floor(charge * battery.stored / battery.chargeInput);
  const solarCharge = Math.min(surplus, charge);
  const gridCharge = charge - solarCharge;
  const imported = gridLoad + gridCharge;
  return {
    solar, directSolar, solarCharge, gridLoad, gridCharge, charge, discharge,
    curtailment: surplus - solarCharge, missing: deficit - discharge - gridLoad,
    cost: imported * priceCents, carbon: imported * carbonGrams,
    stored: stored - draw + added, loss: charge - added + draw - discharge,
  };
}

export function scaleIntervals(study: GridStudy, scale: GridSetup["solarScale"]) {
  return study.intervals.map(interval => ({ ...interval, solar: Math.round(interval.solar * scale / 100) }));
}

const emptyTotals: Totals = { cost: 0, carbon: 0, missing: 0, curtailment: 0, throughput: 0, loss: 0 };

function accumulate(totals: Totals, row: IntervalResult): Totals {
  return {
    cost: totals.cost + row.cost, carbon: totals.carbon + row.carbon, missing: totals.missing + row.missing,
    curtailment: totals.curtailment + row.curtailment, throughput: totals.throughput + row.charge + row.discharge,
    loss: totals.loss + row.loss,
  };
}

function reserveGap(stored: number, setup: GridSetup) {
  return setup.reserve ? Math.max(0, battery.initial - stored) : 0;
}

export function simulateGrid(study: GridStudy, setup: GridSetup, actions: readonly number[]): GridResult {
  let stored = battery.initial;
  let totals = emptyTotals;
  let imports = 0;
  const intervals = scaleIntervals(study, setup.solarScale);
  const rows = intervals.map((interval, index) => {
    const row = intervalStep(interval, stored, actions[index] ?? 0, setup.capacity);
    stored = row.stored;
    totals = accumulate(totals, row);
    imports += row.gridLoad + row.gridCharge;
    return row;
  });
  return { ...totals, stored, reserveGap: reserveGap(stored, setup), rows, imports, actions: rows.map(row => row.charge - row.discharge) };
}

function compare(a: Totals, b: Totals, objective: Objective) {
  if (objective === "cost") return a.cost - b.cost || a.carbon - b.carbon || a.throughput - b.throughput;
  if (objective === "carbon") return a.carbon - b.carbon || a.cost - b.cost || a.throughput - b.throughput;
  const combined = (a.cost - b.cost) * 1000 + (a.carbon - b.carbon) * balancedCarbonCentsPerKg;
  return combined || a.throughput - b.throughput;
}

type Label = { totals: Totals; stored: number; action: number; previous?: Label };

export function optimizeGrid(study: GridStudy, setup: GridSetup, objective: Objective) {
  // For a given interval and stored energy, the next feasible actions depend only on that energy.
  let states = new Map<number, Label>([[battery.initial, { totals: emptyTotals, stored: battery.initial, action: 0 }]]);
  for (const interval of scaleIntervals(study, setup.solarScale)) {
    const next = new Map<number, Label>();
    for (const previous of states.values()) {
      for (let action = -battery.maxDischarge; action <= battery.maxCharge; action++) {
        const row = intervalStep(interval, previous.stored, action, setup.capacity);
        if (row.charge - row.discharge !== action) continue;
        const totals = accumulate(previous.totals, row);
        const incumbent = next.get(row.stored);
        if (!incumbent || (totals.missing - incumbent.totals.missing || compare(totals, incumbent.totals, objective)) < 0) {
          next.set(row.stored, { totals, stored: row.stored, action, previous });
        }
      }
    }
    states = next;
  }
  let best: Label | undefined;
  for (const candidate of states.values()) {
    if (!best || (candidate.totals.missing - best.totals.missing
      || reserveGap(candidate.stored, setup) - reserveGap(best.stored, setup)
      || compare(candidate.totals, best.totals, objective)
      || best.stored - candidate.stored) < 0) best = candidate;
  }
  const actions: number[] = [];
  for (let label = best; label?.previous; label = label.previous) actions.push(label.action);
  return simulateGrid(study, setup, actions.reverse());
}

export function readGridPlan(search: string): GridPlan {
  const params = new URLSearchParams(search);
  const study = gridStudies.find(item => item.id === params.get("study")) ?? gridStudies[0];
  const requested = params.get("mode");
  const mode = requested === "manual" ? "manual" : objectives.find(item => item === requested) ?? "balanced";
  const raw = params.get("actions")?.slice(0, 80).split(",") ?? [];
  const actions = study.intervals.map((_, index) => {
    const text = raw[index] ?? "";
    if (!/^-?\d{1,2}$/.test(text)) return 0;
    return Math.min(battery.maxCharge, Math.max(-battery.maxDischarge, Number(text)));
  });
  return {
    study, mode, actions, capacity: capacities.find(value => String(value) === params.get("capacity")) ?? defaultSetup.capacity,
    solarScale: solarScales.find(value => String(value) === params.get("solar")) ?? defaultSetup.solarScale, reserve: params.get("reserve") !== "off",
  };
}

export function gridQuery(plan: GridPlan) {
  const params = new URLSearchParams({ study: plan.study.id });
  if (plan.mode !== "balanced") params.set("mode", plan.mode);
  if (plan.capacity !== defaultSetup.capacity) params.set("capacity", String(plan.capacity));
  if (plan.solarScale !== defaultSetup.solarScale) params.set("solar", String(plan.solarScale));
  if (!plan.reserve) params.set("reserve", "off");
  if (plan.actions.some(Boolean)) params.set("actions", plan.actions.join(","));
  return "?" + params.toString();
}
