export type ProgressInput = { planned: number; earned: number; actual: number };
export type ProgressDraft = Record<keyof ProgressInput, string>;
export const progressFields = ["planned", "earned", "actual"] as const;
export const progressPresets = [
  { id: "quiet", values: { planned: 60, earned: 30, actual: 25 }, en: "Low spend, slow progress", zh: "花得少，也做得慢" },
  { id: "costly", values: { planned: 60, earned: 60, actual: 80 }, en: "On plan, higher cost", zh: "进展达标，成本偏高" },
  { id: "ahead", values: { planned: 60, earned: 75, actual: 65 }, en: "More done, more spent", zh: "多花了一些，也多做了不少" },
  { id: "start", values: { planned: 0, earned: 0, actual: 0 }, en: "Before work starts", zh: "尚未开始" },
] as const;
export function progressDraft(input: ProgressInput): ProgressDraft {
  return { planned: String(input.planned), earned: String(input.earned), actual: String(input.actual) };
}
export function progressErrors(draft: ProgressDraft) {
  return progressFields.filter(key => !/^\d+(?:\.\d{1,2})?$/.test(draft[key].trim()) || !Number.isFinite(Number(draft[key])) || Number(draft[key]) > (key === "actual" ? 200 : 100));
}
export function progressSnapshot(input: ProgressInput) {
  if (progressFields.some(key => !Number.isFinite(input[key]) || input[key] < 0 || input[key] > (key === "actual" ? 200 : 100))) throw new RangeError("Progress values are outside the demonstration bounds");
  return { ...input, cv: input.earned - input.actual, sv: input.earned - input.planned, cpi: input.actual === 0 ? null : input.earned / input.actual, spi: input.planned === 0 ? null : input.earned / input.planned };
}
export type ProgressSnapshot = ReturnType<typeof progressSnapshot>;
