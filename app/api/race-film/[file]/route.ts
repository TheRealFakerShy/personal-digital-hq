import { filmCases, filmIds, filmRaces, filmSource, type FilmRaceId } from "@/lib/race-film";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return filmIds.map(id => ({ file: id + ".json" }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const id = file.replace(/\.json$/, "") as FilmRaceId;
  if (!filmIds.includes(id) || file !== id + ".json") return new Response(null, { status: 404 });
  const race = filmRaces[id];
  return Response.json({
    version: 1, source: { ...filmSource, api: `https://api.jolpi.ca/ergast/f1/${race.year}/${race.round}/` },
    timingColumns: ["carNumber", "positionOnLap", "lapTimeMs"],
    pitColumns: ["carNumber", "lap", "stopNumber", "durationMs"],
    race, study: filmCases[id],
  });
}
