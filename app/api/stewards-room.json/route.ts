import { frameSeconds, incidents, trackHalfWidth, verdicts } from "@/lib/stewards-room";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1, fictional: true, frameSeconds, trackHalfWidth,
    cars: ["19", "07"], positionFields: ["distanceMetres", "offsetMetres"],
    verdicts, cases: incidents,
  });
}
