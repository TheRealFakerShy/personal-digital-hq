import { rssNotes } from "@/lib/note-feeds";
export const dynamic = "force-static";
export function GET() { return new Response(rssNotes("zh"), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } }); }
