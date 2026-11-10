import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {MixRoomCase} from "@/components/life/mix-room-case";
export const metadata:Metadata={title:"合奏台 — 让鼓点，遇见和弦",description:"同步编排四小节鼓点与四段和弦，调整声部音量和立体声宽度，导出合奏、对齐分轨与完整工程，继续自己的音乐创作。",alternates:{canonical:"/zh/life/mix-room",languages:{en:"/life/mix-room","zh-CN":"/zh/life/mix-room"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/mix-room"><MixRoomCase locale="zh"/></SiteShell>;}
