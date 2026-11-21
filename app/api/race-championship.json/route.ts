import { championships, pointsByPlace } from "@/lib/race-championship";
import { qualifyingScenarios } from "@/lib/qualifying-desk";
import { weekendRaces } from "@/lib/race-weekend-sim";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    pointsByPlace,
    cups: championships,
    circuits: weekendRaces.map(race => ({
      id: race.id, title: qualifyingScenarios.find(track => track.id === race.id)!.title,
      conditions: { en: race.en, zh: race.zh }, rainFrom: race.rain || null, safetyCarFrom: race.safety || null,
    })),
  });
}
