import { contourGrid, contourSpacing, inks, posterSize, terrainStudies } from "@/lib/contour-studies";
import { coastOffset, contourLimits, terrainExtent } from "@/lib/contour-terrain";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    fictional: true,
    grid: contourGrid,
    extent: terrainExtent,
    coastOffset,
    contourSpacing,
    limits: contourLimits,
    posterSize,
    hillFields: ["x", "y", "spreadX", "spreadY", "metres", "rotationRadians"],
    inks,
    studies: terrainStudies,
  });
}
