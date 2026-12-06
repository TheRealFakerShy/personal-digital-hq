import { cellPreset, cellSequence, cellStudies, solveCells } from "@/lib/cell-studio";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, units: "unitless drawing coordinates", domain: [0, 0, 1000, 1000], metric: "nearest squared distance or squared distance minus radius squared", studies: cellStudies.map((study, i) => {
    const scene = cellPreset(i); return { ...study, scene, regions: solveCells(scene), centring: cellSequence(scene).map((frame, pass) => ({ pass, sites: frame.sites, regions: solveCells(frame) })) };
  }) });
}
