import { jsonNotes } from "@/lib/note-feeds";
export const dynamic = "force-static";
export function GET() { return new Response(JSON.stringify(jsonNotes("en")) + "\n", { headers: { "Content-Type": "application/feed+json; charset=utf-8" } }); }
