import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Ronaldo Li — 个人数字总部", template: "%s — Ronaldo Li" },
  description: "一颗心智，四种信号：工作与学习、一级方程式、游戏、生活与随笔。",
};

export default function ChineseLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="zh-CN" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
