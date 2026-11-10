import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {GravitySlingCase} from "@/components/gaming/gravity-sling-case";
export const metadata:Metadata={title:"引力投递 — 借一道引力，送往下一站",description:"发射探针，借助行星引力依次穿过三个航标。三处原创航场，支持轨迹预览与比较、飞行回看、个人纪录和航线分享。",alternates:{canonical:"/zh/gaming/gravity-sling",languages:{en:"/gaming/gravity-sling","zh-CN":"/zh/gaming/gravity-sling"}}};
export default function Page(){return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/gravity-sling"><GravitySlingCase locale="zh"/></SiteShell>;}
