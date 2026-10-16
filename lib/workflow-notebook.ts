export type WorkflowInput = { amount: string; purpose: string; exception: boolean };
export function evaluateWorkflow(input: WorkflowInput) {
  const amount = Number(input.amount);
  const complete = input.amount.trim() !== "" && Number.isFinite(amount) && amount > 0 && amount <= 100000 && input.purpose.trim().length >= 3;
  if (!complete) return "incomplete";
  return amount > 500 && !input.exception ? "exception" : "review";
}
export const workflowExamples: readonly WorkflowInput[] = [{ amount: "350", purpose: "Workshop supplies", exception: false }, { amount: "800", purpose: "Workshop supplies", exception: false }, { amount: "800", purpose: "Workshop supplies", exception: true }, { amount: "350", purpose: "", exception: false }];
