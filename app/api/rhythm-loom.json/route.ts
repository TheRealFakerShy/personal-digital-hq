import { rhythmCycle, rhythmEvents, rhythmPreset, rhythmStudies, rhythmTime } from "@/lib/rhythm-loom";
export const dynamic = "force-static";
export function GET() { return Response.json({ version: 1, tick: "eighth note", bpmUnit: "quarter note", studies: rhythmStudies.map((p, i) => { const scene = rhythmPreset(i); return { id: p.id, title: p.title, scene, commonMarkerCycle: rhythmCycle(scene), activeMarkerCycle: rhythmCycle(scene, true), windowSeconds: rhythmTime(scene, scene.window), events: rhythmEvents(scene) }; }) }); }
