import { baseline, relayAssist, relayBuffer, relaySpacing, relayStudies } from "@/lib/flow-relay";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    illustrative: true,
    timeUnit: "simulation tick",
    baseline,
    settings: { buffer: relayBuffer, spacing: relaySpacing, assist: relayAssist },
    studies: relayStudies,
  });
}
