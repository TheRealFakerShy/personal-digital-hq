import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {OrbitStudioCase} from "@/components/life/orbit-studio-case";
export const metadata:Metadata={title:"轨迹绘图室 · 转动的关系，留下来的线",description:"用两根旋转臂创作自己的轨迹图案，观察闭合与伸展，回放走笔、叠加对照，并导出 SVG、PNG 与可编辑参数。",alternates:{canonical:"/zh/life/orbit-studio",languages:{en:"/life/orbit-studio","zh-CN":"/zh/life/orbit-studio"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/orbit-studio"><OrbitStudioCase locale="zh"/></SiteShell>;}
