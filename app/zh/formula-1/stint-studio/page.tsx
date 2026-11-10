import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {StintStudioCase} from "@/components/formula-1/stint-studio-case";
export const metadata:Metadata={title:"轮胎节奏沙盘 · 快一圈之后，下一段呢",description:"逐圈比较两套轮胎与进站方案，在同一个时钟下回放进度，检查胎龄与时间损失，扫描进站圈，并保存可重新编辑的实验。",alternates:{canonical:"/zh/formula-1/stint-studio",languages:{en:"/formula-1/stint-studio","zh-CN":"/zh/formula-1/stint-studio"}}};
export default function Page(){return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/stint-studio"><StintStudioCase locale="zh"/></SiteShell>;}
