import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {LightStudioCase} from "@/components/life/light-studio-case";
export const metadata:Metadata={title:"光路画室 — 让光，画出转弯",description:"用玻璃、棱镜与反射镜画出三色光路。拖动瞄准，追踪每次折转，导出 SVG、PNG 与可继续编辑的工程。",alternates:{canonical:"/zh/life/light-studio",languages:{en:"/life/light-studio","zh-CN":"/zh/life/light-studio"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/light-studio"><LightStudioCase locale="zh"/></SiteShell>;}
