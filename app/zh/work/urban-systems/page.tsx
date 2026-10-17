import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { UrbanSystemsCase } from "@/components/work/urban-systems-case";
export const metadata: Metadata = { title: "城市里的系统", description: "从课程原作回看绿道、Citi Bike 与 Cherry Street 项目，附虚构的三站点借还车调度实验。", alternates: { canonical: "/zh/work/urban-systems", languages: { en: "/work/urban-systems", "zh-CN": "/zh/work/urban-systems" } } };
export default function Page() { return <SiteShell locale="zh" route="work" alternateHref="/work/urban-systems"><UrbanSystemsCase locale="zh"/></SiteShell>; }
