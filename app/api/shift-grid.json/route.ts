import { shiftCases, shiftIds } from "@/lib/shift-grid";
import { solveShift } from "@/lib/shift-grid-model";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    fictional: true,
    puzzles: Object.fromEntries(shiftIds.map(id => [id, { ...shiftCases[id], optimal: solveShift(shiftCases[id]) }])),
  });
}
