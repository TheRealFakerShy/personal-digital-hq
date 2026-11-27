import { budgets, defaultBudget, studies } from "@/lib/resilience";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: 1, illustrative: true, budgets, defaultBudget, studies });
}
