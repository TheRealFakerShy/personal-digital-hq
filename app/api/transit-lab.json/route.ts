import { networks, service, transitStudies } from "@/lib/transit-network";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    fictional: true,
    service,
    timeUnit: "minutes after local midnight",
    incidentWindow: "scheduled-origin-departure, start inclusive and end exclusive",
    networks,
    studies: transitStudies,
  });
}
