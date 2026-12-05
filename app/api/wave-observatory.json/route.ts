import { waveAt, waveCSV, waveHeight, waveHorizon, wavePreset, waveStudies, waveWidth } from "@/lib/wave-observatory";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, units: "model cells / simulation steps / arbitrary displacement", width: waveWidth, height: waveHeight, horizon: waveHorizon, studies: waveStudies.map((study, i) => {
    const recipe = wavePreset(i), engine = waveAt(recipe, study.frame);
    return { ...study, recipe, lastReading: engine.trace.at(-1), traceCSV: waveCSV(engine) };
  }) });
}
