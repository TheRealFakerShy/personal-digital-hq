import { jsonNotes } from "@/lib/note-feeds";
export const dynamic = "force-static";
export function GET() { return new Response(JSON.stringify(jsonNotes("zh")) + "\n", { headers: { "Content-Type": "application/feed+json; charset=utf-8" } }); }
