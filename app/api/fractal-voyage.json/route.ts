import { fractalEscape, fractalOrbit, fractalPreset, fractalRadius, fractalWaypoints } from "@/lib/fractal-voyage";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, rule: "z(n+1)=z(n)^2+c", units: "complex coordinates / iterations", waypoints: fractalWaypoints.map((p, i) => {
    const scene = fractalPreset(i);
    return { ...p, scene, orbit: fractalOrbit(scene), juliaBailoutRadius: fractalRadius(scene.c), parameterProbe: fractalEscape("m", scene.c, [0, 0], scene.iterations) };
  }) });
}
