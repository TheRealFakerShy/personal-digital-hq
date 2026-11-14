import { conceptCatalogue } from "@/lib/concept-routes";

export const dynamic = "force-static";

export function GET() {
  return Response.json(conceptCatalogue());
}
