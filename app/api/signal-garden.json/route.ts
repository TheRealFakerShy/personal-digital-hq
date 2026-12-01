import { evolveGarden, gardenHeight, gardenSpecimens, gardenWidth, ruleCode, specimenSetup } from "@/lib/signal-garden";

export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, width: gardenWidth, height: gardenHeight, neighbourhood: "Moore (8 neighbours)", specimens: gardenSpecimens.map((specimen, i) => {
    const setup = specimenSetup(i);
    return { id: specimen.id, title: specimen.title, brief: specimen.brief, question: specimen.question, ...setup, notation: ruleCode(setup.rule), population: evolveGarden(setup, 64).map(({ alive, cooling, changed }, generation) => ({ generation, alive, cooling, changed })) };
  }) });
}
