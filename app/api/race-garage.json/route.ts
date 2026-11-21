import { garageBriefs } from "@/lib/race-garage";
import { paces, stints, stintLaps, tyres } from "@/lib/race-weekend-sim";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    laps: stints * stintLaps,
    startingTyres: tyres,
    racePaces: paces,
    pitWindows: Array.from({ length: stints - 1 }, (_, index) => (index + 1) * stintLaps + 1),
    plansPerScenario: tyres.length * paces.length * (tyres.length + 1) ** (stints - 1),
    briefs: garageBriefs,
  });
}
