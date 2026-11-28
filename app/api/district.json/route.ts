import { brushes, columns, conditions, districts, rows, strategies, tiles } from "@/lib/district";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: 1, illustrative: true, columns, rows, tiles, brushes, conditions, strategies, districts });
}
