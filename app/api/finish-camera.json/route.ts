import { finishes, frameFor, standings, encodeFinish, distanceAt } from "@/lib/finish-camera";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version:1, simulated:true, lengthMetres:5,
    units:{ lanes:["nose_ms","km_h"], clocks:"ms", positions:"metres remaining, negative past line" },
    studies:finishes.map(study=>({
      ...study, code:encodeFinish(frameFor(study.race)), readings:standings(study.race),
      frames:Array.from({length:131},(_,i)=>({time:i-30,remaining:study.race.lanes.map(lane=>distanceAt(lane,i-30))}))
    }))
  });
}
