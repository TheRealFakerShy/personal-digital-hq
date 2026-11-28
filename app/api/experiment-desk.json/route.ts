import { deskExamples, evaluateExperiment } from "@/lib/experiment-results";

export const dynamic = "force-static";

export function GET() {
  const examples = deskExamples.map(item => ({ ...item, results: item.pair.map(evaluateExperiment) }));
  return Response.json({ version: 1, illustrative: true, examples });
}
