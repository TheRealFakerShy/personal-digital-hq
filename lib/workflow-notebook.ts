export type WorkflowInput = { amount: string; purpose: string; exception: boolean };
export type WorkflowRoute = "incomplete" | "exception" | "review";
export type WorkflowRule = { threshold: number; inclusive: boolean };
export const workflowBaseline: Readonly<WorkflowRule> = Object.freeze({ threshold: 500, inclusive: false });
export function workflowFields(input: WorkflowInput) {
  const amount = Number(input.amount);
  return { amount: input.amount.trim() !== "" && Number.isFinite(amount) && amount > 0 && amount <= 100000, purpose: input.purpose.trim().length >= 3 };
}
export function readWorkflowRule(threshold: string, inclusive: boolean): WorkflowRule | null {
  const value = Number(threshold);
  return threshold.trim() !== "" && Number.isInteger(value) && value >= 1 && value <= 100000 ? { threshold: value, inclusive } : null;
}
export function evaluateWorkflow(input: WorkflowInput, rule: Readonly<WorkflowRule> = workflowBaseline): WorkflowRoute {
  const fields = workflowFields(input);
  if (!fields.amount || !fields.purpose) return "incomplete";
  const amount = Number(input.amount), above = rule.inclusive ? amount >= rule.threshold : amount > rule.threshold;
  return above && !input.exception ? "exception" : "review";
}
export const workflowExamples: readonly WorkflowInput[] = [{ amount: "350", purpose: "Workshop supplies", exception: false }, { amount: "800", purpose: "Workshop supplies", exception: false }, { amount: "800", purpose: "Workshop supplies", exception: true }, { amount: "350", purpose: "", exception: false }];
export const workflowRulePresets = [
  { id: "inclusive", threshold: 500, inclusive: true, en: "Include 500", zh: "把 500 也算进去" },
  { id: "lower", threshold: 300, inclusive: false, en: "Lower to 300", zh: "阈值调到 300" },
  { id: "higher", threshold: 800, inclusive: false, en: "Raise to 800", zh: "阈值调到 800" },
  { id: "same", threshold: 500, inclusive: false, en: "Match the baseline", zh: "与原规则相同" },
] as const;
