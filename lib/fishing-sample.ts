export const sampleExamples = [
  { successes: 1, windows: 5 },
  { successes: 4, windows: 20 },
  { successes: 20, windows: 100 },
] as const;

export function sampleCount(value: string) {
  if (!/^\d{1,5}$/.test(value.trim())) return null;
  const count = Number(value);
  return count <= 10000 ? count : null;
}

export function wilsonInterval(successes: number, windows: number) {
  if (!Number.isInteger(windows) || !Number.isInteger(successes) || windows < 1 ||
    windows > 10000 || successes < 0 || successes > windows) return null;
  const z = 1.959963984540054;
  const observed = successes / windows;
  const divisor = 1 + z * z / windows;
  const centre = (observed + z * z / (2 * windows)) / divisor;
  const half = z * Math.sqrt(observed * (1 - observed) / windows + z * z / (4 * windows * windows)) / divisor;
  return {
    observed,
    lower: Math.max(0, centre - half),
    upper: Math.min(1, centre + half),
  };
}

export function oneOrMore(rate: number, windows: number) {
  if (windows === 0 || rate === 0) return 0;
  if (rate === 1) return 1;
  return -Math.expm1(windows * Math.log1p(-rate));
}
