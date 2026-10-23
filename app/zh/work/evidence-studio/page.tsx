import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { EvidenceCase } from "@/components/work/evidence-case";
export const metadata: Metadata = {title:'先看依据，再作决定。',description:'从 NUS 的 Kopi 个人复盘，读到可操作的证据准备台：选择问题、补问材料、对照并保存两版判断。',alternates:{canonical:"/zh/work/evidence-studio",languages:{en:"/work/evidence-studio","zh-CN":"/zh/work/evidence-studio"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/evidence-studio"><EvidenceCase locale="zh"/></SiteShell>;}
