import { nearestPhoton, photonChapters, photonSolutions } from "@/lib/photon-relay";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, rules: "ideal grid mirrors and non-attenuating splitters; all targets lit in one arrangement", puzzles: photonChapters.map(chapter => {
    const wins = photonSolutions(chapter.board);
    return { ...chapter, minimumTurns: nearestPhoton(wins, chapter.board.initial)?.distance ?? null, winningArrangements: wins.length };
  }) });
}
