import type { Metadata } from "next";
import { Home } from "@/components/home";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "首页", description: "一颗心智，四种信号。", alternates: { canonical: "/zh", languages: { en: "/", "zh-CN": "/zh" } } };
export default function Page() { return <SiteShell locale="zh"><Home locale="zh" /></SiteShell>; }
