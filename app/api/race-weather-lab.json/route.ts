import { pointsByPlace } from "@/lib/race-championship";
import { rankings, weatherScenarios } from "@/lib/race-weather-lab";
import { stintLaps, stints } from "@/lib/race-weekend-sim";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    laps: stints * stintLaps,
    pointsByPlace,
    rankings,
    conditions: weatherScenarios.map(({ rain, safety, ...scenario }) => ({
      ...scenario, rainFromLap: rain || null, safetyCarFromLap: safety || null, safetyCarLaps: safety ? 2 : 0,
    })),
  });
}
