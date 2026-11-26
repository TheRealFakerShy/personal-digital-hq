import { firstPair, pairs, stories } from "@/lib/parallel-stories";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: 1, progress: "editorialPercent", firstPair, pairs, stories });
}
