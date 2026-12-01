import { analyseWeave, weaveCases } from "@/lib/network-weave";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, simulated: true, cases: weaveCases.map((puzzle, scenario) => ({
    ...puzzle, initial: analyseWeave(puzzle, { scenario, closed: [], upgraded: [] }),
  })) });
}
