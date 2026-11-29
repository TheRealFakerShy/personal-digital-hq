import { departureMinute, signalChapterTitles, signalLength, signalStart, signalTitle, signalVersion } from "@/lib/last-signal";
import { crossingRules, encodeSignalRoute, evaluateSignalRoute, signalLimit, signalSampleRoute, signalStages } from "@/lib/last-signal-model";
import { signalEndings, signalScenes } from "@/lib/last-signal-story";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: signalVersion,
    fictional: true,
    title: signalTitle,
    chapters: signalChapterTitles,
    decisionsPerRoute: signalLength,
    clockStartMinutesAfterMidnight: signalStart,
    crossingDeadlineElapsedMinutes: departureMinute,
    initialState: evaluateSignalRoute([])?.state,
    limits: signalLimit,
    thresholds: crossingRules,
    stages: signalStages,
    sampleRoute: encodeSignalRoute(signalSampleRoute),
    scenes: signalScenes,
    endings: signalEndings,
  });
}
