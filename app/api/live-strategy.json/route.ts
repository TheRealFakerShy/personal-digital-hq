import { liveRaceRules } from "@/lib/race-live";

export const dynamic = "force-static";

export function GET() {
  return Response.json(liveRaceRules);
}
