import type { Metadata } from "next";
import { Home } from "@/components/home";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: { absolute: "Ronaldo Li — 个人数字总部" }, description: "四种热爱，同一个我。", alternates: { canonical: "/zh", languages: { en: "/", "zh-CN": "/zh" } } };
export default function Page() { return <SiteShell locale="zh"><Home locale="zh" /></SiteShell>; }

