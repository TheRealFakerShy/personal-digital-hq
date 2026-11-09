import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { EditionAtelierCase } from "@/components/exhibition/edition-atelier-case";
export const metadata: Metadata = { title: "创作装帧工坊 — 从一幅画到你的一版", description: "把角色画作做成海报、方形卡片和横版封面。编辑裁切、配色和题字，对照两版设计，导出 PNG 并保存可继续编辑的设计文件。", alternates: { canonical: "/zh/life/edition-atelier", languages: { en: "/life/edition-atelier", "zh-CN": "/zh/life/edition-atelier" } } };
export default function Page() { return <SiteShell locale="zh" route="life" alternateHref="/life/edition-atelier"><EditionAtelierCase locale="zh"/></SiteShell>; }
