import { balanced, windStudies } from "@/lib/decision-wind-tunnel";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: 1, scoreRange: [0, 100], illustrative: true, defaultWeights: balanced, studies: windStudies });
}
