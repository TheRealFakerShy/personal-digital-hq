import { analyseTour, tourLength, tourPreset, tourStudies } from "@/lib/route-weaver";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, units: "unitless drawing coordinates", metric: "Euclidean straight-line closed tour", exactLimit: 12, maxStops: 16, studies: tourStudies.map((study, i) => {
    const scene = tourPreset(i), result = analyseTour(scene);
    return { ...study, scene, routes: ["manual", "nearest", "improved", "exact"].map(method => { const order = result[method as "manual" | "nearest" | "improved" | "exact"]; return { method, order, length: order ? tourLength(scene.points, order) : null }; }), exchanges: result.steps, complete: result.complete };
  }) });
}
