import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { SoundRoomCase } from "@/components/life/sound-room-case";
export const metadata: Metadata = { title: "声音实验室 — 四个和弦，一点自己的声音", description: "试听音符，编排四段和弦，比较转位、音色和分解演奏，查看音符时间线，导出 WAV 并保存可续改的声音配置。", alternates: { canonical: "/zh/life/sound-room", languages: { en: "/life/sound-room", "zh-CN": "/zh/life/sound-room" } } };
export default function Page() { return <SiteShell locale="zh" route="life" alternateHref="/life/sound-room"><SoundRoomCase locale="zh"/></SiteShell>; }
