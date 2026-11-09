import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { SoundRoomCase } from "@/components/life/sound-room-case";
export const metadata: Metadata = { title: "Sound Room — Four Chords and a Little Room to Listen", description: "Audition notes, arrange four chords and compare inversions, timbres and arpeggios. Inspect the note timeline, export WAV and reload editable sound settings.", alternates: { canonical: "/life/sound-room", languages: { en: "/life/sound-room", "zh-CN": "/zh/life/sound-room" } } };
export default function Page() { return <SiteShell locale="en" route="life" alternateHref="/zh/life/sound-room"><SoundRoomCase locale="en"/></SiteShell>; }
