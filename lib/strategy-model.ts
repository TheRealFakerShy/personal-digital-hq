/** A deterministic teaching model. Inputs are assumptions, not race telemetry. */
export const strategyBounds = {
  gap: [0, 10, .5],
  pit: [10, 35, .5],
  pace: [0, 3, .1],
  trend: [-.08, .12, .01],
  laps: [5, 40, 1],
  traffic: [0, 1.5, .1],
} as const;
export type StrategyKey = keyof typeof strategyBounds;
export type StrategyInputs = Record<StrategyKey, number>;
export const strategyPresets: Record<string, StrategyInputs> = {
  surge: { gap: 2, pit: 20, pace: .7, trend: .04, laps: 22, traffic: 0 },
  traffic: { gap: 2, pit: 20, pace: .7, trend: .04, laps: 22, traffic: .3 },
  converge: { gap: 2, pit: 20, pace: 1.4, trend: -.03, laps: 22, traffic: 0 },
};

export function strategySeries(p: StrategyInputs) {
  return Array.from({ length: p.laps + 1 }, (_, lap) => {
    const recovered = lap * (p.pace - p.traffic) + p.trend * lap * (lap - 1) / 2;
    return { lap, gap: p.gap + p.pit - recovered, stay: p.gap, recovered };
  });
}

export function encodeStrategy(p: StrategyInputs) {
  const query = new URLSearchParams({ lab: "v1" });
  for (const key of Object.keys(strategyBounds) as StrategyKey[]) query.set(key, String(p[key]));
  return `#${query}`;
}

/** Reject partial, nonfinite, out-of-range, and off-step scenarios. */
export function decodeStrategy(hash: string): StrategyInputs | null {
  const query = new URLSearchParams(hash.replace(/^#/, ""));
  if (query.get("lab") !== "v1") return null;
  const result = {} as StrategyInputs;
  for (const key of Object.keys(strategyBounds) as StrategyKey[]) {
    const raw = query.get(key);
    if (raw === null || !raw.trim()) return null;
    const value = Number(raw);
    const [min, max, step] = strategyBounds[key];
    if (!Number.isFinite(value) || value < min || value > max || Math.abs((value - min) / step - Math.round((value - min) / step)) > .00001) return null;
    result[key] = value;
  }
  return result;
}

export function strategyCsv(p: StrategyInputs) {
  return [
    "# Ronaldo Li — illustrative strategy model v1; not race telemetry",
    `# gap_before_stop_s=${p.gap};pit_loss_s=${p.pit};first_lap_advantage_s=${p.pace};advantage_change_s_per_lap=${p.trend};traffic_cost_s_per_lap=${p.traffic};remaining_laps=${p.laps}`,
    "# Equal-pace stay-out baseline. Negative gap is a time projection, not a predicted overtake.",
    "elapsed_laps,chase_gap_s,stay_gap_s,recovered_s",
    ...strategySeries(p).map(row => `${row.lap},${row.gap.toFixed(3)},${row.stay.toFixed(3)},${row.recovered.toFixed(3)}`),
    "",
  ].join("\n");
}
