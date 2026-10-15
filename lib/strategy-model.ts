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

export const sensitivityPits = [10, 15, 20, 25, 30, 35] as const;
export const sensitivityPaces = [0, .5, 1, 1.5, 2, 2.5, 3] as const;

/** First-lap advantage that exactly recovers the deficit at the chosen finish. */
export function strategyBreakEven(p: StrategyInputs) {
  return (p.gap + p.pit) / p.laps + p.traffic - p.trend * (p.laps - 1) / 2;
}

export function strategySensitivity(p: StrategyInputs) {
  return sensitivityPits.flatMap(pit => sensitivityPaces.map(pace => {
    const inputs = { ...p, pit, pace };
    return { pit, pace, gap: strategySeries(inputs).at(-1)!.gap };
  }));
}

export type StrategyState = { current: StrategyInputs; reference: StrategyInputs | null };

/** Both cars are compared over the same horizon and initial deficit. */
export function referenceAt(p: StrategyInputs, reference: StrategyInputs) {
  return { ...reference, gap: p.gap, laps: p.laps };
}

export function encodeStrategy(p: StrategyInputs, reference?: StrategyInputs | null) {
  const query = new URLSearchParams({ lab: reference ? "v2" : "v1" });
  for (const key of Object.keys(strategyBounds) as StrategyKey[]) query.set(key, String(p[key]));
  if (reference) for (const key of Object.keys(strategyBounds) as StrategyKey[]) query.set(`b.${key}`, String(referenceAt(p, reference)[key]));
  return `#${query}`;
}

/** Reject partial, nonfinite, out-of-range, and off-step scenarios. */
function decodeInputs(query: URLSearchParams, prefix = ""): StrategyInputs | null {
  const result = {} as StrategyInputs;
  for (const key of Object.keys(strategyBounds) as StrategyKey[]) {
    const values = query.getAll(`${prefix}${key}`);
    if (values.length !== 1) return null;
    const raw = values[0];
    if (raw === null || !raw.trim()) return null;
    const value = Number(raw);
    const [min, max, step] = strategyBounds[key];
    if (!Number.isFinite(value) || value < min || value > max || Math.abs((value - min) / step - Math.round((value - min) / step)) > .00001) return null;
    result[key] = value;
  }
  return result;
}

export function decodeStrategyState(hash: string): StrategyState | null {
  if (hash.length > 2048) return null;
  const query = new URLSearchParams(hash.replace(/^#/, ""));
  const version = query.get("lab");
  if (query.getAll("lab").length !== 1 || (version !== "v1" && version !== "v2")) return null;
  const current = decodeInputs(query);
  const reference = version === "v2" ? decodeInputs(query, "b.") : null;
  if (!current || (version === "v2" && !reference)) return null;
  return { current, reference: reference ? referenceAt(current, reference) : null };
}

export function decodeStrategy(hash: string): StrategyInputs | null {
  return decodeStrategyState(hash)?.current ?? null;
}

export function strategyCsv(p: StrategyInputs, reference?: StrategyInputs | null) {
  const ref = reference ? referenceAt(p, reference) : null;
  const refRows = ref ? strategySeries(ref) : null;
  return [
    `# Ronaldo Li — illustrative strategy model ${ref ? "v2 comparison" : "v1"}; not race telemetry`,
    `# gap_before_stop_s=${p.gap};pit_loss_s=${p.pit};first_lap_advantage_s=${p.pace};advantage_change_s_per_lap=${p.trend};traffic_cost_s_per_lap=${p.traffic};remaining_laps=${p.laps}`,
    ...(ref ? [`# A_reference:pit_loss_s=${ref.pit};first_lap_advantage_s=${ref.pace};advantage_change_s_per_lap=${ref.trend};traffic_cost_s_per_lap=${ref.traffic};shared_gap_s=${ref.gap};shared_laps=${ref.laps}`] : []),
    "# Equal-pace stay-out baseline. Negative gap is a time projection, not a predicted overtake.",
    `elapsed_laps,chase_gap_s,stay_gap_s,recovered_s${ref ? ",reference_gap_s,reference_recovered_s" : ""}`,
    ...strategySeries(p).map((row, i) => `${row.lap},${row.gap.toFixed(3)},${row.stay.toFixed(3)},${row.recovered.toFixed(3)}${refRows ? `,${refRows[i].gap.toFixed(3)},${refRows[i].recovered.toFixed(3)}` : ""}`),
    "",
  ].join("\n");
}
